'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { CreateWorkOrderForm } from '@/components/modals/work-order-modal';

function NewWorkOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const prefilledRequestId = searchParams.get('requestId') || '';
  const prefilledEquipmentId = searchParams.get('equipmentId') || '';

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Create Corrective Work Order"
        subtitle="Supervisor Work Order Generation & Engineer Assignment"
        actions={
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Work Orders
          </Link>
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Corrective Maintenance Assignment</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Work orders are exclusively for corrective repairs (incident or defect driven). Preventive maintenance is scheduled separately.
            </p>
          </div>

          <CreateWorkOrderForm
            initialRequestId={prefilledRequestId}
            initialEquipmentId={prefilledEquipmentId}
            onCancel={() => router.push('/work-orders')}
            onSuccess={(created) => router.push(`/work-orders/${created.id}`)}
          />
        </div>
      </div>
    </Shell>
  );
}

export default function NewWorkOrderPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading form...</div>}>
      <NewWorkOrderContent />
    </Suspense>
  );
}
