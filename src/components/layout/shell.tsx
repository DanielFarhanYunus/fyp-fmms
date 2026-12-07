'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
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
      <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--ground)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-[var(--ink-10)] border-t-[var(--ink-12)] rounded-full animate-spin" />
          <p className="text-[var(--text-body)] text-[var(--ink-11)] font-medium">
            Loading AMKOR FMMS…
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
      <div className="min-h-[100dvh] lg:h-[100dvh] flex bg-[var(--ground)] text-[var(--ink-12)] antialiased font-sans overflow-hidden">
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-[var(--backdrop)] z-40 lg:hidden backdrop-blur-[2px] transition-opacity duration-[var(--dur-swap)] ease-[var(--ease-out)]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        <Sidebar />

        {/* Main Workspace Panel floats 8px off the top, right and bottom edges on desktop */}
        <div className="flex-1 flex flex-col min-w-0 surface-panel bg-[var(--panel)] lg:my-2 lg:mr-2 lg:rounded-[var(--radius-container)] lg:shadow-[var(--shadow-panel)] overflow-hidden">
          <main className="flex-1 flex flex-col min-w-0 overflow-y-auto overscroll-none">
            {children}
          </main>
        </div>
      </div>
    </MobileSidebarContext.Provider>
  );
}
