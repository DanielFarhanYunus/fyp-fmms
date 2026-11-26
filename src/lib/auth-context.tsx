'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '@/types';
import { INITIAL_USERS } from './mock-data';
import { dataProvider } from './data-provider';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  quickLogin: (role: UserRole, index?: number) => void;
  isSupervisor: boolean;
  isEngineer: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  isLoading: true,
  login: async () => false,
  logout: () => {},
  quickLogin: () => {},
  isSupervisor: false,
  isEngineer: false,
});

const AUTH_USER_KEY = 'amkor_fmms_active_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check saved session
    const saved = localStorage.getItem(AUTH_USER_KEY);
    if (saved) {
      try {
        let parsed = JSON.parse(saved) as User;
        if (parsed.full_name?.includes('[DEMO]') || parsed.email?.includes('@amkor-demo.my')) {
          parsed = {
            ...parsed,
            full_name: parsed.full_name.replace(/\[DEMO\]\s*/g, ''),
            email: parsed.email.replace('@amkor-demo.my', '@amkor.my'),
          };
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(parsed));
        }
        setUser(parsed);
      } catch {
        // Fallback to supervisor default
        setUser(INITIAL_USERS[0]);
      }
    } else {
      // Default initial login: Supervisor
      setUser(INITIAL_USERS[0]);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(INITIAL_USERS[0]));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string): Promise<boolean> => {
    setIsLoading(true);
    const users = await dataProvider.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail && u.is_active);

    if (found) {
      setUser(found);
      if (typeof window !== 'undefined') {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(found));
        const dest = found.role === 'supervisor' ? '/dashboard/supervisor' : '/dashboard/engineer';
        window.location.href = dest;
      }
      setIsLoading(false);
      return true;
    }
    setIsLoading(false);
    return false;
  };

  const quickLogin = (targetRole: UserRole, index = 0) => {
    const candidates = INITIAL_USERS.filter((u) => u.role === targetRole);
    const chosen = candidates[index] || candidates[0];
    if (chosen) {
      setUser(chosen);
      if (typeof window !== 'undefined') {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(chosen));
        const dest = chosen.role === 'supervisor' ? '/dashboard/supervisor' : '/dashboard/engineer';
        window.location.href = dest;
      }
    }
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_USER_KEY);
      window.location.href = '/login';
    }
  };

  const isSupervisor = user?.role === 'supervisor';
  const isEngineer = user?.role === 'engineer';

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isLoading,
        login,
        logout,
        quickLogin,
        isSupervisor,
        isEngineer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
