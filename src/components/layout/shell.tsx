'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { DemoBanner } from './demo-banner';
import { Sidebar } from './sidebar';

export function Shell({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: 'supervisor' | 'engineer';
}) {
  const { user, isLoading, isSupervisor } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-600">Loading AMKOR FMMS...</p>
        </div>
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 antialiased font-sans">
      <DemoBanner />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
