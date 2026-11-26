'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, WorkOrderStatus } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Wrench,
  ArrowLeft,
  Clock,
  User,
  Cpu,
  History,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  FastForward,
  MessageSquare,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { formatDate, formatDateTime, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';

export default function WorkOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isSupervisor } = useAuth();
  const id = params?.id as string;

  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);

  // Status Change Modal State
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
        <div className="p-8 text-center text-xs text-slate-500">Loading work order record...</div>
      </Shell>
    );
  }

  if (!order) {
    return (
      <Shell>
        <div className="p-8 text-center text-xs text-slate-500">
          Work order not found.{' '}
          <Link href="/work-orders" className="text-emerald-700 underline">
            Back to list
          </Link>
        </div>
      </Shell>
    );
  }

  // RBAC Permission check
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
    } catch (err: any) {
      setError(err?.message || 'Failed to update work order status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Shell>
      <Header
        title="Corrective Work Order Details"
        subtitle={`Work Order Ref: ${order.id}`}
        actions={
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Work Orders
          </Link>
        }
      />

      <div className="p-6 max-w-5xl space-y-6">
        {/* Top Header Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`text-xs font-extrabold uppercase px-2.5 py-1 rounded border ${getStatusBadgeClass(
                    order.status
                  )}`}
                >
                  Current Status: {formatStatusLabel(order.status)}
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  CORRECTIVE ONLY
                </span>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono">
                  AMKOR WO
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{order.title}</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Created at {formatDateTime(order.created_at)} &bull; Due: {formatDate(order.due_date)}
                {order.completed_at && (
                  <span className="text-emerald-700 font-semibold ml-2">
                    &bull; Completed at {formatDateTime(order.completed_at)}
                  </span>
                )}
              </p>
            </div>

            {/* Status Transition Control Buttons */}
            {canUpdateStatus ? (
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Update Status (Jump / Revert)
                  </span>
                  <span className="text-[10px] text-slate-400">All transitions allowed</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {availableStatuses.map((st) => {
                    const isCurrent = order.status === st;
                    return (
                      <button
                        key={st}
                        onClick={() => handleOpenStatusModal(st)}
                        disabled={isCurrent}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition flex items-center gap-1 ${
                          isCurrent
                            ? 'bg-slate-200 text-slate-500 cursor-default opacity-80'
                            : st === 'completed'
                            ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
                            : st === 'in_progress'
                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                            : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                        }`}
                      >
                        {isCurrent ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : st === 'pending' ? (
                          <RotateCcw className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5" />
                        )}
                        {st === order.status ? `Current: ${st}` : `Set ${st}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs text-amber-800 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  Read-only: You can only update work orders assigned to you (or as Supervisor).
                </span>
              </div>
            )}
          </div>

          {/* Machine & Technician Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                Target Semiconductor Machine
              </span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {order.equipment?.name?.replace('[DEMO] ', '') || 'Equipment'}
              </div>
              <div className="text-slate-500 text-[11px] mt-0.5">
                {order.equipment?.equipment_type} &bull; {order.equipment?.location}
              </div>
              <Link
                href={`/equipment/${order.equipment_id}`}
                className="text-emerald-700 hover:underline text-[11px] font-semibold flex items-center gap-1 mt-1"
              >
                View Equipment History &rarr;
              </Link>
            </div>

            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                Assigned Engineer
              </span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {order.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned'}
              </div>
              <div className="text-slate-500 text-[11px] mt-0.5 font-mono">
                {order.assignee?.email}
              </div>
            </div>

            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                Supervisor Issuer
              </span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {order.creator?.full_name?.replace('[DEMO] ', '') || 'Supervisor'}
              </div>
              <div className="text-slate-500 text-[11px] mt-0.5 font-mono">
                {order.creator?.email}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Work Order Scope & Engineering Instructions
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
              {order.description || 'No detailed instructions provided.'}
            </div>
          </div>

          {/* Linked Request info if any */}
          {order.request && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Triggered by Incident Report
                </span>
                <Link
                  href={`/requests/${order.request_id}`}
                  className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  View Original Request <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <p className="text-xs text-slate-700">{order.request.title}</p>
              <p className="text-[11px] text-slate-500">{order.request.description}</p>
            </div>
          )}
        </div>

        {/* MANDATORY AUDIT TRAIL (work_order_status_log) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-700" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Mandatory Status Audit Trail (work_order_status_log)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded">
              Permanent Postgres Audit Log
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {order.status_logs && order.status_logs.length > 0 ? (
              order.status_logs.map((log, idx) => (
                <div key={log.id} className="p-4 hover:bg-slate-50/60 transition text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <span className="font-bold text-slate-900">
                        {log.user?.full_name?.replace('[DEMO] ', '') || 'System Staff'}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-500 px-1.5 py-0.2 rounded bg-slate-100">
                        {log.user?.role || 'Staff'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {formatDateTime(log.changed_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    {log.old_status ? (
                      <>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            log.old_status
                          )}`}
                        >
                          {formatStatusLabel(log.old_status)}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                      </>
                    ) : (
                      <span className="text-[10px] font-bold uppercase text-slate-400">
                        [Initial Creation] &rarr;
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                        log.new_status
                      )}`}
                    >
                      {formatStatusLabel(log.new_status)}
                    </span>
                  </div>

                  {log.note && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-1">
                      {log.note}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                No status transitions recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* STATUS CHANGE MODAL */}
      {targetStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Transition Work Order Status
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Transitioning from{' '}
                <strong className="uppercase">{order.status}</strong> to{' '}
                <strong className="uppercase text-emerald-800">{targetStatus}</strong>.
              </p>
            </div>

            {error && (
              <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleConfirmStatusChange} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Audit Trail Note / Reason for Status Change *
                </label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Completed optical recalibration with golden board; or Reverting to in_progress due to secondary vacuum test failure..."
                  required
                  className="w-full text-xs border border-slate-300 rounded-lg p-3 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none leading-relaxed"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Mandatory under PRD v1.3: Audit trail will record your user identity, old status, new status, timestamp, and this note.
                </span>
              </div>

              {targetStatus === 'completed' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 inline mr-1.5" />
                  Marking as <strong>Completed</strong> will automatically create a permanent record in <strong>maintenance_history</strong> for this equipment and notify the Supervisor.
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTargetStatus(null)}
                  disabled={updating}
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
                >
                  {updating ? 'Saving Transition...' : 'Confirm Status Transition'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}
