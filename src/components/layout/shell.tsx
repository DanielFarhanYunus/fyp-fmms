'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { DemoBanner } from './demo-banner';
import { Sidebar } from './sidebar';

interface MobileSidebarContextType {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const MobileSidebarContext = createContext<MobileSidebarContextType>({
  isOpen: false,
  open: () => {},
  close: () => {},
});

export function useMobileSidebar() {
  return useContext(MobileSidebarContext);
}

export function Shell({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: 'supervisor' | 'engineer';
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isLoading && !user && pathname !== '/login') {
      router.push('/login');
    }

    if (!isLoading && user && requiredRole && user.role !== requiredRole) {
      if (user.role === 'engineer' && requiredRole === 'supervisor') {
        router.push('/dashboard/engineer');
      }
    }
  }, [user, isLoading, requiredRole, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-[#0F172A]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
            Loading AMKOR FMMS...
          </p>
        </div>
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    return null;
  }

  return (
    <MobileSidebarContext.Provider
      value={{
        isOpen: mobileOpen,
        open: () => setMobileOpen(true),
        close: () => setMobileOpen(false),
      }}
    >
      <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-[#0F172A] text-slate-900 dark:text-slate-50 antialiased font-sans">
        <DemoBanner />
        <div className="flex-1 flex overflow-hidden relative">
          {mobileOpen && (
            <div
              className="fixed inset-0 bg-slate-950/70 z-40 lg:hidden backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
          )}
          <Sidebar />
          <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </MobileSidebarContext.Provider>
  );
}
