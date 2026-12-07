import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { isSupabaseConfigured } from './client';

/**
 * Node.js 20 does not expose a global WebSocket constructor, which causes
 * @supabase/supabase-js's RealtimeClient initializer to throw on construction
 * unless a transport is provided. Server Route Handlers only use Auth and REST.
 */
class DisabledServerWebSocket {
  constructor() {
    throw new Error('Realtime WebSockets are disabled in server routes.');
  }
}

const serverRealtimeOptions = {
  transport: (typeof WebSocket !== 'undefined'
    ? WebSocket
    : DisabledServerWebSocket) as unknown as typeof WebSocket,
};

export function isSupabaseAdminConfigured(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() &&
      serviceKey &&
      !serviceKey.includes('placeholder') &&
      !serviceKey.includes('your-service-role-key')
  );
}

/**
 * Creates a cookie-aware Supabase client for Server Components and Route Handlers.
 */
export function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';
  const cookieStore = cookies();

  return createServerClient(url, anonKey, {
    realtime: serverRealtimeOptions,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot mutate response cookies; middleware refreshes them.
        }
      },
    },
  });
}

/**
 * Creates a privileged server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Must only be imported inside server Route Handlers / Server Actions.
 */
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey || !isSupabaseAdminConfigured()) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  }

  return createClient(url, serviceKey, {
    realtime: serverRealtimeOptions,
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
