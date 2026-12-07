'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { CreateEquipmentForm } from '@/components/modals/equipment-modal';

export default function NewEquipmentPage() {
  const router = useRouter();

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Register New Semiconductor Equipment"
        subtitle="Add a cleanroom machine to the factory maintenance inventory"
        actions={
          <Link
            href="/equipment"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Catalog
          </Link>
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Machine Registration Form</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Equipment is the primary maintained entity in AMKOR (no school buildings, no separate asset hierarchies).
            </p>
          </div>

          <CreateEquipmentForm
            onCancel={() => router.push('/equipment')}
            onSuccess={(created) => router.push(`/equipment/${created.id}`)}
          />
        </div>
      </div>
    </Shell>
  );
}
