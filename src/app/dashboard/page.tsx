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
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-[#0F172A] p-4">
      <div className="flex flex-col items-center gap-4 bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md max-w-sm text-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">Directing to Dashboard...</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">If you are not redirected automatically, click below:</p>
        </div>
        <div className="flex flex-col gap-2 w-full pt-2">
          <Link
            href="/dashboard/supervisor"
            className="w-full py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition"
          >
            Supervisor Dashboard &rarr;
          </Link>
          <Link
            href="/dashboard/engineer"
            className="w-full py-2 bg-slate-100 dark:bg-[#1E293B] text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Engineer Workspace &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
