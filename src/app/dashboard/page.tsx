'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role === 'supervisor') {
        router.replace('/dashboard/supervisor');
      } else {
        router.replace('/dashboard/engineer');
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--ground)] p-5">
      <div className="surface-raised tactile-card max-w-sm w-full text-center space-y-4">
        <div className="w-6 h-6 mx-auto border-2 border-[var(--ink-10)] border-t-[var(--ink-12)] rounded-full animate-spin" />
        <div>
          <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
            Routing to workspace…
          </h2>
          <p className="text-[var(--text-body)] text-[var(--ink-11)] mt-1">
            Select a workspace below if you are not redirected automatically.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Link href="/dashboard/supervisor" className="tactile-btn-primary w-full">
            Supervisor Dashboard
          </Link>
          <Link href="/dashboard/engineer" className="tactile-btn-secondary w-full">
            Engineer Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
