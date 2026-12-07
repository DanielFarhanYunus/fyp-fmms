'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { MaintenanceRequest } from '@/types';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Image as ImageIcon, PlusCircle } from 'lucide-react';
import { formatDate, formatDateTime, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { EmptyState, StatusDot, TableSkeleton } from '@/components/ui/tactile';

export default function MaintenanceRequestDetailPage() {
  const params = useParams();
  const { isSupervisor } = useAuth();
  const id = params?.id as string;
  const [request, setRequest] = useState<MaintenanceRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReq() {
      if (!id) return;
      const r = await dataProvider.getMaintenanceRequestById(id);
      if (r) setRequest(r);
      setLoading(false);
    }
    loadReq();
  }, [id]);

  if (loading) {
    return (
      <Shell>
        <Header title="Incident Request" />
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6">
          <TableSkeleton rows={4} columns={3} />
        </div>
      </Shell>
    );
  }

  if (!request) {
    return (
      <Shell>
        <Header title="Incident Request" />
        <div className="w-full max-w-[800px] mx-auto px-5 sm:px-6 pt-8">
          <EmptyState
            icon={<ImageIcon className="w-[18px] h-[18px]" strokeWidth={1.6} />}
            title="Request not found"
            description="This maintenance request may have been removed or the URL is invalid."
            action={
              <Link href="/requests" className="tactile-btn-secondary">
                Back to requests
              </Link>
            }
          />
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Header
        title="Incident Request"
        subtitle={`Logged ${formatDateTime(request.created_at)}`}
        actions={
          <>
            <Link href="/requests" className="tactile-btn-secondary">
              <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
              <span>All requests</span>
            </Link>

            {isSupervisor && !request.work_order && request.status !== 'resolved' && (
              <Link
                href={`/work-orders/new?requestId=${request.id}&equipmentId=${request.equipment_id}`}
                className="tactile-btn-primary"
              >
                <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                <span>Generate work order</span>
              </Link>
            )}
          </>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        <div className="surface-raised tactile-card space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 relative">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-3 text-[var(--text-body)]">
                <StatusDot tone={getStatusTone(request.status)} label={formatStatusLabel(request.status)} />
                <span className="text-[var(--ink-8)]">·</span>
                <StatusDot
                  tone={getStatusTone(request.priority)}
                  label={`${formatStatusLabel(request.priority)} priority`}
                />
              </div>
              <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
                {request.title}
              </h2>
            </div>

            {request.work_order && (
              <Link
                href={`/work-orders/${request.work_order.id}`}
                className="tactile-btn-secondary"
              >
                <span>Open work order: {request.work_order.title}</span>
              </Link>
            )}
            <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[var(--radius-container)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-4 text-[var(--text-body)]">
            <div>
              <span className="text-[var(--text-meta)] text-[var(--ink-10)] block">Equipment</span>
              <Link
                href={`/equipment/${request.equipment_id}`}
                className="text-[var(--ink-12)] font-medium hover:underline mt-0.5 block"
              >
                {request.equipment?.name || 'Equipment'}
              </Link>
              <span className="text-[var(--text-meta)] text-[var(--ink-11)] mt-0.5 block">
                {request.equipment?.equipment_type} · {request.equipment?.location}
              </span>
            </div>

            <div>
              <span className="text-[var(--text-meta)] text-[var(--ink-10)] block">Reported by</span>
              <span className="text-[var(--ink-12)] font-medium mt-0.5 block">
                {request.reporter?.full_name || 'Unknown staff'}
              </span>
              <span className="text-[var(--text-meta)] text-[var(--ink-11)] mt-0.5 block">
                {request.reporter?.email}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-[var(--text-body)] text-[var(--ink-12)] font-medium">
              Incident breakdown &amp; symptoms
            </h3>
            <div className="p-4 rounded-[var(--radius-control)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] text-[var(--text-body)] text-[var(--ink-11)] whitespace-pre-wrap">
              {request.description}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h3 className="text-[var(--text-body)] text-[var(--ink-12)] font-medium">
              Inspection photo
            </h3>
            {request.images && request.images.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {request.images.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-[var(--radius-container)] ring-[0.5px] ring-[var(--line)] bg-[var(--ink-2)] p-3 space-y-2"
                  >
                    <div className="h-44 rounded-[var(--radius-control)] bg-[var(--ink-3)] flex flex-col items-center justify-center p-4 text-center">
                      <ImageIcon className="w-7 h-7 text-[var(--ink-9)] mb-2" strokeWidth={1.6} aria-hidden="true" />
                      <span className="text-[var(--text-meta)] font-mono text-[var(--ink-12)] break-all">
                        {img.storage_path}
                      </span>
                      <span className="text-[var(--text-meta)] text-[var(--ink-10)] mt-1">
                        Bucket: request-images
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                      <span>Uploaded {formatDate(img.uploaded_at)}</span>
                      <span className="text-[var(--green-11)]">Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<ImageIcon className="w-[18px] h-[18px]" strokeWidth={1.6} />}
                title="No photo attached"
                description="Incident photos are optional and not required to issue a work order."
                className="!py-8"
              />
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
