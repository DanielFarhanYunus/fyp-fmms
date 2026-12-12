'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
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
  pendingHref: string | null;
  isNavigating: boolean;
  startNavigation: (href: string) => void;
  inPersistentFrame: boolean;
}

const SidebarContext = createContext<SidebarContextType>({
  isOpen: false,
  open: () => {},
  close: () => {},
  isCollapsed: false,
  toggleCollapsed: () => {},
  setCollapsed: () => {},
  pendingHref: null,
  isNavigating: false,
  startNavigation: () => {},
  inPersistentFrame: false,
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export function useMobileSidebar() {
  return useContext(SidebarContext);
}

function ContentLoadingSkeleton() {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      className="p-4 sm:p-6 space-y-5 max-w-[1600px] w-full mx-auto"
    >
      <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/50 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/50 animate-pulse"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 h-72 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/50 animate-pulse" />
        <div className="lg:col-span-5 h-72 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/50 animate-pulse" />
      </div>
    </div>
  );
}

/**
 * Mounted ONCE in RootLayout so the Sidebar stays FIXED and never unmounts or re-animates
 * when navigating between pages. Only the <main> content area fades + slides smoothly.
 */
export function PersistentAppFrame({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPublicRoute = pathname === '/login' || pathname === '/';

  // Clear optimistic pending state & mobile drawer as soon as route changes
  useEffect(() => {
    setMobileOpen(false);
    setPendingHref(null);
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, []);

  // Auth guard for non-login routes
  useEffect(() => {
    if (!isLoading && !user && !isPublicRoute) {
      router.push('/login');
    }
  }, [user, isLoading, isPublicRoute, router]);

  const startNavigation = (href: string) => {
    if (!href || href === pathname) return;
    setPendingHref(href);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    // Safety fallback so subtle skeleton never gets stuck if navigation is aborted
    clearTimerRef.current = setTimeout(() => {
      setPendingHref(null);
    }, 1800);
  };

  if (isPublicRoute) {
    return <>{children}</>;
  }

  const isNavigating = Boolean(pendingHref && pendingHref !== pathname);

  return (
    <SidebarContext.Provider
      value={{
        isOpen: mobileOpen,
        open: () => setMobileOpen(true),
        close: () => setMobileOpen(false),
        isCollapsed: false,
        toggleCollapsed: () => {},
        setCollapsed: () => {},
        pendingHref,
        isNavigating,
        startNavigation,
        inPersistentFrame: true,
      }}
    >
      {/* OUTER SHELL: Whole page is DEEP NAVY (#0B1F3F) corporate frame */}
      <div
        style={{
          backgroundColor: '#0B1F3F',
          backgroundImage:
            'radial-gradient(circle at 10% 12%, rgba(29, 99, 184, 0.26) 0%, transparent 45%), radial-gradient(circle at 90% 88%, rgba(201, 165, 92, 0.14) 0%, transparent 44%), linear-gradient(145deg, #0E2A57 0%, #0B1F3F 52%, #07152B 100%)',
        }}
        className="h-[100dvh] flex flex-col fmms-dark-shell text-slate-900 dark:text-slate-50 antialiased font-sans overflow-hidden"
      >
        <div className="flex-shrink-0">
          <DemoBanner />
        </div>
        <div className="flex-1 min-h-0 flex overflow-hidden relative p-2.5 sm:p-3.5 lg:py-4 lg:pr-4 lg:pl-2 gap-0">
          {mobileOpen && (
            <div
              className="fixed inset-0 bg-slate-950/60 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-200"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* NARROW FIXED DEEP NAVY SIDEBAR — flush against warm cream content panel so active cream tab merges seamlessly */}
          <Sidebar />

          {/* LARGE FLOATING WARM CREAM PANEL (#F9F6EF) — exact match to active connected tab, pure white cards inside */}
          <div className="flex-1 min-h-0 min-w-0 flex flex-col bg-[#F9F6EF] dark:bg-[#0b1220] rounded-[24px] lg:rounded-[28px] shadow-[0_24px_60px_-15px_rgba(4,12,28,0.7)] overflow-hidden relative z-10">
            {/* Scrollable inner workspace — ONLY this inner content transitions (220ms ease-out) */}
            <main className="flex-1 min-h-0 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden overscroll-y-contain relative">
              {isLoading || !user ? (
                <ContentLoadingSkeleton />
              ) : (
                <>
                  {isNavigating && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 z-20 bg-[#F9F6EF]/85 dark:bg-slate-950/85 backdrop-blur-[2px] pointer-events-none transition-opacity duration-150"
                    >
                      <ContentLoadingSkeleton />
                    </div>
                  )}
                  <div
                    key={pathname}
                    className="fmms-page-enter flex-1 min-h-0 flex flex-col"
                  >
                    {children}
                  </div>
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}

/**
 * Page-level wrapper kept for backwards compatibility on every page.
 * When inside PersistentAppFrame, enforces requiredRole without remounting the Sidebar.
 */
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
  const { inPersistentFrame } = useSidebar();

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

  if (inPersistentFrame) {
    if (isLoading || !user) {
      return <ContentLoadingSkeleton />;
    }
    if (requiredRole && user.role !== requiredRole) {
      return <ContentLoadingSkeleton />;
    }
    return <>{children}</>;
  }

  // Fallback if rendered outside PersistentAppFrame
  if (isLoading || !user) {
    return <ContentLoadingSkeleton />;
  }

  return <>{children}</>;
}
