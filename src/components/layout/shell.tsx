'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { DemoBanner } from './demo-banner';
import { Sidebar } from './sidebar';

interface SidebarContextType {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  isCollapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

const SIDEBAR_COLLAPSED_KEY = 'amkor_sidebar_collapsed';

const SidebarContext = createContext<SidebarContextType>({
  isOpen: false,
  open: () => {},
  close: () => {},
  isCollapsed: false,
  toggleCollapsed: () => {},
  setCollapsed: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export function useMobileSidebar() {
  return useContext(SidebarContext);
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
  const [isCollapsed, setIsCollapsedState] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (saved === 'true') {
        setIsCollapsedState(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setCollapsed = (next: boolean) => {
    setIsCollapsedState(next);
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
    } catch {
      // Ignore storage access errors
    }
  };

  const toggleCollapsed = () => {
    setCollapsed(!isCollapsed);
  };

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
      <div className="min-h-screen flex items-center justify-center fmms-canvas">
        <div className="glass-card px-6 py-5 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-200">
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
    <SidebarContext.Provider
      value={{
        isOpen: mobileOpen,
        open: () => setMobileOpen(true),
        close: () => setMobileOpen(false),
        isCollapsed,
        toggleCollapsed,
        setCollapsed,
      }}
    >
      <div className="h-[100dvh] flex flex-col fmms-canvas text-slate-900 dark:text-slate-50 antialiased font-sans overflow-hidden">
        <div className="flex-shrink-0">
          <DemoBanner />
        </div>
        <div className="flex-1 min-h-0 flex overflow-hidden relative">
          {mobileOpen && (
            <div
              className="fixed inset-0 bg-slate-950/55 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-200"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
          )}
          <Sidebar />
          <main className="flex-1 min-h-0 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden overscroll-y-contain">
            {children}
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
