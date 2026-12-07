import type { SupabaseClient, User as AuthUser } from '@supabase/supabase-js';
import type { User } from '@/types';

/**
 * Resolves the FMMS `public.users` record corresponding to a Supabase Auth user.
 * Checks by UUID first, then falls back to case-insensitive email match so
 * manually-created Dashboard auth accounts map cleanly to seeded staff rows.
 */
export async function resolveUserProfile(
  supabase: SupabaseClient,
  authUser: Pick<AuthUser, 'id' | 'email'>
): Promise<User | null> {
  const { data: byId, error: byIdError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (byId) {
    return byId as User;
  }

  if (byIdError) {
    console.warn('[FMMS Auth] Profile lookup by id failed:', byIdError.message);
  }

  if (!authUser.email) {
    return null;
  }

  const { data: byEmail, error: byEmailError } = await supabase
    .from('users')
    .select('*')
    .ilike('email', authUser.email.trim())
    .maybeSingle();

  if (byEmailError) {
    console.warn('[FMMS Auth] Profile lookup by email failed:', byEmailError.message);
    return null;
  }

  return (byEmail as User | null) ?? null;
}
