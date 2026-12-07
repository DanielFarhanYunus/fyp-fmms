'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { User, UserRole } from '@/types';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { resolveUserProfile } from '@/lib/supabase/profile';
import { useRouter } from 'next/navigation';

export interface LoginResult {
  ok: boolean;
  error?: string;
  role?: UserRole;
}

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  isSupervisor: boolean;
  isEngineer: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  isLoading: true,
  isConfigured: false,
  login: async () => ({ ok: false, error: 'AuthProvider not initialized.' }),
  logout: async () => {},
  isSupervisor: false,
  isEngineer: false,
});

function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mel atau kata laluan tidak sah. Sila semak semula kelayakan anda.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-mel akaun belum disahkan. Sila sahkan e-mel atau hubungi Facility Supervisor.';
  }
  if (lower.includes('too many requests')) {
    return 'Terlalu banyak percubaan log masuk. Sila tunggu sebentar dan cuba lagi.';
  }
  return message;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isConfigured = useMemo(() => isSupabaseConfigured(), []);
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const syncAuthenticatedUser = useCallback(async () => {
    if (!isConfigured) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const {
        data: { user: authUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !authUser) {
        setUser(null);
        return;
      }

      const profile = await resolveUserProfile(supabase, authUser);
      if (!profile || !profile.is_active) {
        await supabase.auth.signOut();
        setUser(null);
        return;
      }

      setUser(profile);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured, supabase]);

  useEffect(() => {
    // Clear legacy client-only demo storage if present
    try {
      localStorage.removeItem('amkor_fmms_active_user');
    } catch {
      // Ignore storage access errors
    }

    if (!isConfigured) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    void syncAuthenticatedUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void (async () => {
          const profile = await resolveUserProfile(supabase, session.user);
          if (!profile || !profile.is_active) {
            await supabase.auth.signOut();
            setUser(null);
          } else {
            setUser(profile);
          }
          setIsLoading(false);
        })();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured, supabase, syncAuthenticatedUser]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    if (!isConfigured) {
      return {
        ok: false,
        error:
          'Supabase Auth belum dikonfigurasi. Sila tetapkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY dalam .env.local atau Vercel.',
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return {
        ok: false,
        error: 'Sila masukkan e-mel kerja dan kata laluan.',
      };
    }

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (signInError || !data.user) {
      return {
        ok: false,
        error: signInError ? mapSupabaseAuthError(signInError.message) : 'Log masuk gagal.',
      };
    }

    const profile = await resolveUserProfile(supabase, data.user);
    if (!profile) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error:
          'Akaun Auth berjaya disahkan, tetapi profil staf tiada dalam jadual users. Hubungi Supervisor.',
      };
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: 'Akaun anda telah dinyahaktifkan. Sila hubungi Facility Supervisor.',
      };
    }

    setUser(profile);
    router.refresh();
    return { ok: true, role: profile.role };
  };

  const logout = async () => {
    try {
      localStorage.removeItem('amkor_fmms_active_user');
    } catch {
      // Ignore storage access errors
    }

    if (isConfigured) {
      await supabase.auth.signOut();
    }

    setUser(null);
    router.push('/login');
    router.refresh();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isLoading,
        isConfigured,
        login,
        logout,
        isSupervisor: user?.role === 'supervisor',
        isEngineer: user?.role === 'engineer',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
