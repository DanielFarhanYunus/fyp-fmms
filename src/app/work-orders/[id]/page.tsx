'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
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
import { RequestImagesGallery } from '@/components/requests/request-images-gallery';

export default function WorkOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isSupervisor } = useAuth();
  const { t, formatStatus, formatRole } = useLanguage();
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
        title={t('Corrective Work Order Details', 'Butiran Pesanan Kerja Pembetulan')}
        subtitle={`${t('Work Order Ref', 'Rujukan Pesanan Kerja')}: ${order.id}`}
        actions={
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            {t('All Work Orders', 'Semua Pesanan Kerja')}
          </Link>
        }
      />

      <div className="p-4 sm:p-6 max-w-5xl space-y-6">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`text-xs font-mono font-extrabold uppercase px-2.5 py-1 rounded border ${getStatusBadgeClass(
                    order.status
                  )}`}
                >
                  {t('Current Status', 'Status Semasa')}: {formatStatus(order.status)}
                </span>
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {t('CORRECTIVE ONLY', 'PEMBETULAN SAHAJA')}
                </span>
                <span className="bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/15 dark:text-[#C9A55C] border border-[#0B1F3F]/20 dark:border-[#C9A55C]/35 text-[9px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
                  AMKOR WO
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{order.title}</h2>
              <p className="text-xs text-slate-400 mt-1 font-mono">
                {t('Created at', 'Dicipta pada')} {formatDateTime(order.created_at)} &bull; {t('Due', 'Tarikh Akhir')}: {formatDate(order.due_date)}
                {order.completed_at && (
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold ml-2">
                    &bull; {t('Completed at', 'Selesai pada')} {formatDateTime(order.completed_at)}
                  </span>
                )}
              </p>
            </div>

            {/* Status Transition Control Buttons */}
            {canUpdateStatus ? (
              <div className="bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 p-3 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {t('Update Status (Jump / Revert)', 'Kemas Kini Status (Lompat / Undur)')}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {t('All transitions allowed', 'Semua pertukaran dibenarkan')}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {availableStatuses.map((st) => {
                    const isCurrent = order.status === st;
                    return (
                      <button
                        type="button"
                        key={st}
                        onClick={() => handleOpenStatusModal(st)}
                        disabled={isCurrent}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition flex items-center gap-1 ${isCurrent
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-default opacity-80'
                          : st === 'completed'
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : st === 'in_progress'
                              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                              : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                          }`}
                      >
                        {isCurrent ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : st === 'pending' ? (
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {st === order.status
                          ? `${t('Current', 'Semasa')}: ${formatStatus(st)}`
                          : `${t('Set', 'Tukar ke')} ${formatStatus(st)}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-3 rounded-lg text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" aria-hidden="true" />
                <span>
                  {t(
                    'Read-only: You can only update work orders assigned to you (or as Supervisor).',
                    'Baca sahaja: Anda hanya boleh mengemas kini pesanan kerja yang ditugaskan kepada anda (atau sebagai Penyelia).'
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Machine & Technician Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-[#1E293B]/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                {t('Target Facilities Equipment', 'Peralatan Fasiliti Sasaran')}
              </span>
              <div className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                {order.equipment?.name || t('Equipment', 'Peralatan')}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                {order.equipment?.equipment_type} &bull; {order.equipment?.location}
              </div>
              <Link
                href={`/equipment/${order.equipment_id}`}
                className="text-emerald-700 dark:text-emerald-400 hover:underline text-[11px] font-semibold flex items-center gap-1 mt-1"
              >
                {t('View Equipment History', 'Lihat Sejarah Peralatan')} &rarr;
              </Link>
            </div>

            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                {t('Assigned Engineer', 'Jurutera Ditugaskan')}
              </span>
              <div className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                {order.assignee?.full_name || t('Unassigned', 'Belum Ditugaskan')}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 font-mono">
                {order.assignee?.email}
              </div>
            </div>

            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                {t('Supervisor Issuer', 'Penyelia Pengeluar')}
              </span>
              <div className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                {order.creator?.full_name || t('Supervisor', 'Penyelia')}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 font-mono">
                {order.creator?.email}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              {t('Work Order Scope & Engineering Instructions', 'Skop Pesanan Kerja & Arahan Kejuruteraan')}
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {order.description || t('No detailed instructions provided.', 'Tiada arahan terperinci disediakan.')}
            </div>
          </div>

          {/* Linked Request info if any */}
          {order.request && (
            <div className="p-4 bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t('Triggered by Incident Report', 'Dicetuskan oleh Laporan Kerosakan')}
                </span>
                <Link
                  href={`/requests/${order.request_id}`}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  {t('View Original Request', 'Lihat Permintaan Asal')} <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{order.request.title}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{order.request.description}</p>
            </div>
          )}

          {order.images && order.images.length > 0 && (
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                {t('Incident Inspection Image', 'Gambar Pemeriksaan Kerosakan')}
              </h3>
              <RequestImagesGallery images={order.images} />
            </div>
          )}
        </div>

        {/* MANDATORY AUDIT TRAIL (work_order_status_log) */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50/70 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                {t('Mandatory Status Audit Trail', 'Jejak Audit Status Wajib')}
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
              {t('Permanent Postgres Audit Log', 'Log Audit Postgres Kekal')}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {order.status_logs && order.status_logs.length > 0 ? (
              order.status_logs.map((log) => (
                <div key={log.id} className="p-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {log.user?.full_name || t('System Staff', 'Kakitangan Sistem')}
                      </span>
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-300 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {formatRole(log.user?.role)}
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
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            log.old_status
                          )}`}
                        >
                          {formatStatus(log.old_status)}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                      </>
                    ) : (
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                        [{t('Initial Creation', 'Ciptaan Awal')}] &rarr;
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                        log.new_status
                      )}`}
                    >
                      {formatStatus(log.new_status)}
                    </span>
                  </div>

                  {log.note && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#1E293B]/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 mt-1">
                      {log.note}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {t('No status transitions recorded yet.', 'Tiada pertukaran status direkodkan lagi.')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* STATUS CHANGE MODAL */}
      {targetStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t('Transition Work Order Status', 'Tukar Status Pesanan Kerja')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t('Transitioning from', 'Menukar daripada')}{' '}
                <strong className="uppercase">{formatStatus(order.status)}</strong> {t('to', 'kepada')}{' '}
                <strong className="uppercase text-emerald-700 dark:text-emerald-400">{formatStatus(targetStatus)}</strong>.
              </p>
            </div>

            {error && (
              <div className="mb-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-lg p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleConfirmStatusChange} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {t('Audit Trail Note / Reason for Status Change *', 'Nota Jejak Audit / Sebab Perubahan Status *')}
                </label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder={t(
                    'e.g. Completed pump seal replacement; or Reverting to In Progress due to pressure drop...',
                    'cth. Selesai penggantian pengedap pam; atau Kembali ke Dalam Proses kerana tekanan menurun...'
                  )}
                  required
                  className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none leading-relaxed"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {t(
                    'Mandatory: Audit trail will record your user identity, old status, new status, timestamp, and this note.',
                    'Wajib: Jejak audit akan merekodkan identiti pengguna anda, status lama, status baharu, masa, dan nota ini.'
                  )}
                </span>
              </div>

              {targetStatus === 'completed' && (
                <div className="p-3 bg-[#F9F6EF] dark:bg-[#0B1F3F]/40 border border-[#C9A55C]/40 rounded-lg text-xs text-[#0B1F3F] dark:text-[#F9F6EF]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 inline mr-1.5" aria-hidden="true" />
                  {t(
                    'Marking as Completed will automatically create a permanent record in maintenance history for this equipment and notify the Supervisor.',
                    'Menandakan sebagai Selesai akan mencipta rekod kekal dalam sejarah penyelenggaraan peralatan ini dan memaklumkan Penyelia secara automatik.'
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTargetStatus(null)}
                  disabled={updating}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  {t('Cancel', 'Batal')}
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold rounded-lg shadow-xs transition disabled:opacity-50"
                >
                  {updating
                    ? t('Saving Transition...', 'Menyimpan Pertukaran...')
                    : t('Confirm Status Transition', 'Sahkan Pertukaran Status')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}
