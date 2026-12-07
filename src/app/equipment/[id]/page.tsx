'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import {
  Equipment,
  MaintenanceHistory,
  WorkOrder,
  PreventiveSchedule,
  EquipmentCondition,
} from '@/types';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Cpu,
  ArrowLeft,
  Clock,
  History,
  Wrench,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { formatDate, formatDateTime, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';

export default function EquipmentDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { isSupervisor } = useAuth();

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [history, setHistory] = useState<MaintenanceHistory[]>([]);
  const [activeOrders, setActiveOrders] = useState<WorkOrder[]>([]);
  const [activeSchedules, setActiveSchedules] = useState<PreventiveSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  // Condition Update Modal
  const [editingCondition, setEditingCondition] = useState(false);
  const [newCondition, setNewCondition] = useState<EquipmentCondition>('good');
  const [updatingCondition, setUpdatingCondition] = useState(false);

  const loadData = async () => {
    if (!id) return;
    const [eq, hist, wo, ps] = await Promise.all([
      dataProvider.getEquipmentById(id),
      dataProvider.getMaintenanceHistory(id),
      dataProvider.getWorkOrders(),
      dataProvider.getPreventiveSchedules(),
    ]);

    if (eq) {
      setEquipment(eq);
      setNewCondition(eq.condition);
    }
    setHistory(hist);
    setActiveOrders(wo.filter((w) => w.equipment_id === id));
    setActiveSchedules(ps.filter((s) => s.equipment_id === id));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleUpdateCondition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipment) return;
    setUpdatingCondition(true);
    await dataProvider.updateEquipment(equipment.id, { condition: newCondition });
    setEditingCondition(false);
    setUpdatingCondition(false);
    await loadData();
  };

  if (loading) {
    return (
      <Shell>
        <div className="p-8 text-center text-xs text-slate-500">Loading equipment dossier...</div>
      </Shell>
    );
  }

  if (!equipment) {
    return (
      <Shell>
        <div className="p-8 text-center text-xs text-slate-500">
          Equipment not found.{' '}
          <Link href="/equipment" className="text-emerald-700 underline">
            Back to Catalog
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Header
        title="Equipment Profile & History"
        subtitle={`Semiconductor Unit Tag: ${equipment.name.replace('[DEMO] ', '')}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/equipment"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              All Equipment
            </Link>

            {isSupervisor && (
              <button
                type="button"
                onClick={() => setEditingCondition(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition shadow-xs"
              >
                Update Condition
              </button>
            )}
          </div>
        }
      />

      <div className="p-4 sm:p-6 max-w-5xl space-y-6">
        {/* Profile Card */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded border ${getStatusBadgeClass(
                    equipment.condition
                  )}`}
                >
                  Condition: {formatStatusLabel(equipment.condition)}
                </span>
                <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/35 text-[9px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
                  AMKOR ASSET
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{equipment.name}</h2>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>{equipment.location}</span>
                <span>&bull;</span>
                <span className="font-mono">Registered {formatDate(equipment.created_at)}</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-xs">
              <span className="text-slate-400 uppercase font-bold text-[10px] block">
                Machine Classification
              </span>
              <span className="font-bold text-slate-800 dark:text-white text-sm mt-0.5 block">
                {equipment.equipment_type}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Technical Description &amp; Operational Notes
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-[#1E293B]/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
              {equipment.description || 'No engineering specifications documented.'}
            </p>
          </div>

          {/* Quick Active Work Order & PM Schedules Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-200 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> Linked Corrective Work Orders
                </span>
                <span className="font-mono">{activeOrders.length}</span>
              </div>
              <div className="mt-2 divide-y divide-slate-200/60 dark:divide-slate-800 max-h-40 overflow-y-auto">
                {activeOrders.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 py-1">No active work orders</p>
                ) : (
                  activeOrders.map((wo) => (
                    <Link
                      key={wo.id}
                      href={`/work-orders/${wo.id}`}
                      className="py-1.5 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <span className="truncate max-w-xs">{wo.title}</span>
                      <span
                        className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${getStatusBadgeClass(
                          wo.status
                        )}`}
                      >
                        {wo.status}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-200 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> Linked Preventive Schedules
                </span>
                <span className="font-mono">{activeSchedules.length}</span>
              </div>
              <div className="mt-2 divide-y divide-slate-200/60 dark:divide-slate-800 max-h-40 overflow-y-auto">
                {activeSchedules.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 py-1">No preventive routines</p>
                ) : (
                  activeSchedules.map((ps) => (
                    <Link
                      key={ps.id}
                      href="/preventive"
                      className="py-1.5 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <span className="truncate max-w-xs">{ps.title}</span>
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
                        {ps.frequency}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* EQUIPMENT MAINTENANCE HISTORY (Table: maintenance_history) */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50/70 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Equipment Maintenance History (`maintenance_history`)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
              Permanent Machine Lifecycle Log
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                No completed maintenance records in this equipment&apos;s history yet. When a Work Order or Preventive Schedule is marked Completed, its history entry will automatically appear here.
              </div>
            ) : (
              history.map((h) => (
                <div key={h.id} className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {h.performer?.full_name || 'Maintenance Engineer'}
                      </span>
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {h.work_order_id ? 'Corrective Work Order' : 'Preventive Routine'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Completed: {formatDateTime(h.performed_at)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#1E293B]/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 mt-1 leading-relaxed">
                    {h.notes}
                  </p>

                  <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-400">
                    {h.work_order && (
                      <Link
                        href={`/work-orders/${h.work_order.id}`}
                        className="text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5 font-semibold"
                      >
                        Ref: {h.work_order.title} <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                      </Link>
                    )}
                    {h.preventive_schedule && (
                      <Link
                        href="/preventive"
                        className="text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5 font-semibold"
                      >
                        Ref: {h.preventive_schedule.title} <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* UPDATE CONDITION MODAL (Supervisor only) */}
      {editingCondition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Update Equipment Condition
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Update machine operational health status based on technical inspection.
            </p>

            <form onSubmit={handleUpdateCondition} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Condition Status
                </label>
                <select
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value as EquipmentCondition)}
                  className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="good">Good (100% Operational)</option>
                  <option value="fair">Fair (Operable, Minor Drift/Wear)</option>
                  <option value="poor">Poor (Sub-optimal, Pending Overhaul)</option>
                  <option value="out_of_service">Out of Service (Lockout / Tagout)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingCondition(false)}
                  disabled={updatingCondition}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingCondition}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
                >
                  {updatingCondition ? 'Updating...' : 'Save Condition'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}
