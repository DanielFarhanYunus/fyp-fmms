import { createClient, isSupabaseConfigured } from './supabase/client';

const BUCKET_NAME = 'request-images';
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;

export interface UploadedImageResult {
  storagePath: string;
  source: 'supabase' | 'local';
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file: File): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return readFileAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || MAX_DIMENSION) * scale));
    const height = Math.max(1, Math.round((img.height || MAX_DIMENSION) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return readFileAsDataUrl(file);
    }

    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  } catch {
    return readFileAsDataUrl(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Uploads an incident photo to Supabase Storage (`request-images` bucket) when configured,
 * and falls back to an inline compressed JPEG data URL so images render reliably offline or without storage RLS.
 */
export async function uploadRequestImage(file: File): Promise<UploadedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file must be an image (JPEG, PNG, WebP).');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image size must be 10MB or smaller.');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `incidents/${Date.now()}-${sanitizedName}`;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(objectPath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type || undefined,
        });

      if (!error && data?.path) {
        const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);
        if (urlData?.publicUrl) {
          return { storagePath: urlData.publicUrl, source: 'supabase' };
        }
      } else if (error) {
        console.warn('Supabase storage upload unavailable, using compressed inline image:', error.message);
      }
    } catch (err) {
      console.warn('Supabase storage upload failed, falling back to inline image:', err);
    }
  }

  const dataUrl = await compressImageToDataUrl(file);
  return { storagePath: dataUrl, source: 'local' };
}

/**
 * Resolves a stored `storage_path` (data URL, public URL, or bucket key) into a renderable image src.
 */
export function resolveRequestImageUrl(storagePath?: string | null): string | null {
  if (!storagePath) return null;
  const trimmed = storagePath.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (isSupabaseConfigured() && (trimmed.startsWith('request-images/') || trimmed.startsWith('incidents/'))) {
    try {
      const key = trimmed.startsWith('request-images/')
        ? trimmed.slice('request-images/'.length)
        : trimmed;
      const supabase = createClient();
      const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(key);
      return data?.publicUrl || null;
    } catch {
      return null;
    }
  }

  return null;
}
