'use client';

import React, { useEffect, useState } from 'react';
import { RequestImage } from '@/types';
import { resolveRequestImageUrl } from '@/lib/image-upload';
import { formatDate } from '@/lib/utils';
import { Image as ImageIcon, Maximize2, X } from 'lucide-react';

interface RequestImagesGalleryProps {
  images?: RequestImage[];
  emptyMessage?: string;
}

export function RequestImagesGallery({
  images,
  emptyMessage = 'No photo attached — incident reports can be logged cleanly without optional photos.',
}: RequestImagesGalleryProps) {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSrc(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxSrc]);

  if (!images || images.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1E293B]/60 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 text-center">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {images.map((img) => {
          const resolvedSrc = resolveRequestImageUrl(img.storage_path);
          const isInline = img.storage_path.startsWith('data:image/');
          const canShow = Boolean(resolvedSrc) && !failedIds[img.id];

          return (
            <div
              key={img.id}
              className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-[#1E293B] p-2"
            >
              {canShow && resolvedSrc ? (
                <button
                  type="button"
                  onClick={() => setLightboxSrc(resolvedSrc)}
                  className="group relative w-full h-56 bg-slate-950 rounded-lg overflow-hidden flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  aria-label="Enlarge incident inspection photo"
                >
                  <img
                    src={resolvedSrc}
                    alt="Incident inspection photo"
                    onError={() => setFailedIds((prev) => ({ ...prev, [img.id]: true }))}
                    className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-950/80 text-white text-[10px] font-semibold opacity-90 group-hover:opacity-100 border border-slate-700">
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    Zoom
                  </span>
                </button>
              ) : (
                <div className="h-48 bg-slate-900 rounded-lg flex flex-col items-center justify-center text-slate-300 p-4 text-center">
                  <ImageIcon className="w-9 h-9 text-amber-400 mb-2" aria-hidden="true" />
                  <span className="text-xs font-mono font-semibold text-slate-200 break-all line-clamp-2">
                    {isInline ? 'Embedded image' : img.storage_path}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    Preview unavailable for this path (bucket: <code>request-images</code>)
                  </span>
                </div>
              )}

              <div className="mt-2 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2 px-1">
                <span>Uploaded: {formatDate(img.uploaded_at)}</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">
                  {canShow ? (isInline ? 'Ready' : 'Supabase Storage') : 'Reference only'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Incident photo full view"
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Close image preview"
              className="absolute -top-10 right-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Close
            </button>
            <img
              src={lightboxSrc}
              alt="Incident inspection photo enlarged"
              className="max-w-full max-h-[82vh] object-contain rounded-xl border border-slate-700 bg-slate-950 shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
