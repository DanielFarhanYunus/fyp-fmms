'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, WorkOrderStatus } from '@/types';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, History, RotateCcw, ArrowRight, Loader2 } from 'lucide-react';
import { formatDate, formatDateTime, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { EmptyState, StatusDot, TableSkeleton, TactileModal } from '@/components/ui/tactile';

export default function WorkOrderDetailPage() {
  const params = useParams();
  const { user, isSupervisor } = useAuth();
  const id = params?.id as string;

  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);

  const [targetStatus, setTargetStatus] = useState<WorkOrderStatus | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = async () => {
    if (!id) return;
    const wo = await dataProvider.getWorkOrderById(id);
    if (wo) setOrder(wo);
    setLoading(false);
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  if (loading) {
    return (
      <Shell>
        <Header title="Work Order" />
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6">
          <TableSkeleton rows={5} columns={3} />
        </div>
      </Shell>
    );
  }

  if (!order) {
    return (
      <Shell>
        <Header title="Work Order" />
        <div className="w-full max-w-[800px] mx-auto px-5 sm:px-6 pt-8">
          <EmptyState
            icon={<History className="w-[18px] h-[18px]" strokeWidth={1.6} />}
            title="Work order not found"
            description="This corrective work order may have been removed or the URL is invalid."
            action={
              <Link href="/work-orders" className="tactile-btn-secondary">
                Back to work orders
              </Link>
            }
          />
        </div>
      </Shell>
    );
  }

  const isAssignedToMe = user && order.assigned_to === user.id;
  const canUpdateStatus = isSupervisor || isAssignedToMe;
  const availableStatuses: WorkOrderStatus[] = ['pending', 'in_progress', 'completed'];

  const handleOpenStatusModal = (status: WorkOrderStatus) => {
    setTargetStatus(status);
    setStatusNote('');
    setError(null);
  };

  const handleConfirmStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !targetStatus) return;

    if (!canUpdateStatus) {
      setError('You are not authorized to update this work order.');
      return;
    }

    setUpdating(true);
    try {
      await dataProvider.updateWorkOrderStatus({
        workOrderId: order.id,
        newStatus: targetStatus,
        changedByUserId: user.id,
        note: statusNote.trim() || undefined,
      });

      setTargetStatus(null);
      await loadOrder();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update work order status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Shell>
      <Header
        title="Work Order Details"
        subtitle={`Created ${formatDateTime(order.created_at)} · Due ${formatDate(order.due_date)}`}
        actions={
          <Link href="/work-orders" className="tactile-btn-secondary">
            <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
            <span>All work orders</span>
          </Link>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-8">
        {/* Work Order Record Card */}
        <div className="surface-raised tactile-card space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 relative">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-3 text-[var(--text-body)]">
                <StatusDot tone={getStatusTone(order.status)} label={formatStatusLabel(order.status)} />
                {order.completed_at && (
                  <span className="text-[var(--text-meta)] text-[var(--green-11)] tabular-nums">
                    · Completed {formatDateTime(order.completed_at)}
                  </span>
                )}
              </div>
              <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
                {order.title}
              </h2>
            </div>

            {canUpdateStatus ? (
              <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                {availableStatuses.map((st) => {
                  const isCurrent = order.status === st;
                  return (
                    <button
                      type="button"
                      key={st}
                      onClick={() => handleOpenStatusModal(st)}
                      disabled={isCurrent}
                      className={
                        isCurrent
                          ? 'tactile-btn-secondary opacity-50 cursor-default'
                          : st === 'completed'
                          ? 'tactile-btn-primary'
                          : 'tactile-btn-secondary'
                      }
                    >
                      {isCurrent ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--green-11)]" strokeWidth={1.8} aria-hidden="true" />
                      ) : st === 'pending' ? (
                        <RotateCcw className="w-3.5 h-3.5 text-[var(--ink-9)]" strokeWidth={1.8} aria-hidden="true" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-9)]" strokeWidth={1.8} aria-hidden="true" />
                      )}
                      <span>{isCurrent ? formatStatusLabel(st) : `Set ${formatStatusLabel(st)}`}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[var(--radius-control)] bg-[var(--amber-3)] text-[var(--amber-11)] ring-[0.5px] ring-[var(--amber-6)] px-3 py-2 text-[var(--text-meta)]">
                Read-only: only the assigned engineer or a Supervisor can update status.
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-[var(--radius-container)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-4 text-[var(--text-body)]">
            <div>
              <span className="text-[var(--text-meta)] text-[var(--ink-10)] block">Equipment</span>
              <Link
                href={`/equipment/${order.equipment_id}`}
                className="text-[var(--ink-12)] font-medium hover:underline mt-0.5 block"
              >
                {order.equipment?.name || 'Equipment'}
              </Link>
              <span className="text-[var(--text-meta)] text-[var(--ink-11)] mt-0.5 block">
                {order.equipment?.equipment_type} · {order.equipment?.location}
              </span>
            </div>

            <div>
              <span className="text-[var(--text-meta)] text-[var(--ink-10)] block">Assigned engineer</span>
              <span className="text-[var(--ink-12)] font-medium mt-0.5 block">
                {order.assignee?.full_name || 'Unassigned'}
              </span>
              <span className="text-[var(--text-meta)] text-[var(--ink-11)] mt-0.5 block">
                {order.assignee?.email}
              </span>
            </div>

            <div>
              <span className="text-[var(--text-meta)] text-[var(--ink-10)] block">Issued by</span>
              <span className="text-[var(--ink-12)] font-medium mt-0.5 block">
                {order.creator?.full_name || 'Supervisor'}
              </span>
              <span className="text-[var(--text-meta)] text-[var(--ink-11)] mt-0.5 block">
                {order.creator?.email}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-[var(--text-body)] text-[var(--ink-12)] font-medium">
              Scope &amp; engineering instructions
            </h3>
            <div className="p-4 rounded-[var(--radius-control)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] text-[var(--text-body)] text-[var(--ink-11)] whitespace-pre-wrap">
              {order.description || 'No detailed instructions provided.'}
            </div>
          </div>

          {order.request && (
            <div className="rounded-[var(--radius-container)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
                  Linked incident request
                </span>
                <Link
                  href={`/requests/${order.request_id}`}
                  className="text-[var(--text-meta)] text-[var(--ink-12)] hover:underline"
                >
                  Open request
                </Link>
              </div>
              <div className="text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                {order.request.title}
              </div>
              <p className="text-[var(--text-meta)] text-[var(--ink-11)]">{order.request.description}</p>
            </div>
          )}
        </div>

        {/* Status Audit Trail */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Status audit trail
            </h3>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
              {order.status_logs?.length ?? 0} entries
            </span>
          </div>

          {!order.status_logs || order.status_logs.length === 0 ? (
            <EmptyState
              icon={<History className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No status transitions logged yet"
              description="Every change in work order status is recorded permanently here."
            />
          ) : (
            <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
              {order.status_logs.map((log) => (
                <div key={log.id} className="p-4 space-y-2 text-[var(--text-body)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--ink-12)] font-medium">
                        {log.user?.full_name || 'System staff'}
                      </span>
                      <span className="text-[var(--text-meta)] text-[var(--ink-10)] capitalize">
                        · {log.user?.role || 'Staff'}
                      </span>
                    </div>
                    <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                      {formatDateTime(log.changed_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[var(--text-meta)]">
                    {log.old_status ? (
                      <>
                        <StatusDot tone={getStatusTone(log.old_status)} label={formatStatusLabel(log.old_status)} />
                        <ArrowRight className="w-3 h-3 text-[var(--ink-10)]" aria-hidden="true" />
                      </>
                    ) : (
                      <span className="text-[var(--ink-10)]">Created →</span>
                    )}
                    <StatusDot tone={getStatusTone(log.new_status)} label={formatStatusLabel(log.new_status)} />
                  </div>

                  {log.note && (
                    <p className="text-[var(--text-body)] text-[var(--ink-11)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] rounded-[var(--radius-control)] p-3">
                      {log.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Status Transition Modal */}
      <TactileModal
        open={Boolean(targetStatus)}
        onClose={() => setTargetStatus(null)}
        width="compact"
        preventBackdropClose={Boolean(statusNote)}
        title="Transition work order status"
        description={
          targetStatus
            ? `Change status from ${formatStatusLabel(order.status)} to ${formatStatusLabel(targetStatus)}.`
            : undefined
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setTargetStatus(null)}
              disabled={updating}
              className="tactile-btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="status-transition-form"
              disabled={updating}
              className="tactile-btn-primary w-full sm:w-auto"
            >
              {updating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>Confirm transition</span>
              )}
            </button>
          </>
        }
      >
        <form id="status-transition-form" onSubmit={handleConfirmStatusChange} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] bg-[var(--red-3)] text-[var(--red-11)] ring-[0.5px] ring-[var(--red-6)] p-3 text-[var(--text-body)]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="wo-note" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
              Audit trail note
            </label>
            <textarea
              id="wo-note"
              rows={3}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Document completed steps, calibration findings, or reason for reverting…"
              required
              className="tactile-textarea"
            />
            <p className="text-[var(--text-meta)] text-[var(--ink-10)] mt-1.5">
              Audit trail permanently records your identity, old status, new status, and note.
            </p>
          </div>

          {targetStatus === 'completed' && (
            <div className="rounded-[var(--radius-control)] bg-[var(--green-3)] text-[var(--green-11)] ring-[0.5px] ring-[var(--green-6)] p-3 text-[var(--text-body)]">
              Completing this work order automatically logs a record in equipment maintenance history and notifies the Supervisor.
            </div>
          )}
        </form>
      </TactileModal>
    </Shell>
  );
}
