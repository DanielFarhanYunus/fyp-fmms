'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { CreatePreventiveForm } from '@/components/modals/preventive-modal';

export default function NewPreventiveSchedulePage() {
  const router = useRouter();

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Create Preventive Schedule"
        subtitle="Schedule recurring semiconductor equipment servicing routines"
        actions={
          <Link
            href="/preventive"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Schedules
          </Link>
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Preventive Maintenance (PM) Routine Setup
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Establishes scheduled proactive maintenance checks to reduce cleanroom equipment downtime.
            </p>
          </div>

          <CreatePreventiveForm
            onCancel={() => router.push('/preventive')}
            onSuccess={() => router.push('/preventive')}
          />
        </div>
      </div>
    </Shell>
  );
}
