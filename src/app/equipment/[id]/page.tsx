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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Equipment
            </Link>

            {isSupervisor && (
              <button
                onClick={() => setEditingCondition(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
              >
                Update Condition
              </button>
            )}
          </div>
        }
      />

      <div className="p-6 max-w-5xl space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded border ${getStatusBadgeClass(
                    equipment.condition
                  )}`}
                >
                  Condition: {formatStatusLabel(equipment.condition)}
                </span>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono">
                  AMKOR ASSET
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{equipment.name}</h2>
              <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{equipment.location}</span>
                <span>&bull;</span>
                <span className="font-mono">Registered {formatDate(equipment.created_at)}</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs">
              <span className="text-slate-400 uppercase font-bold text-[10px] block">
                Machine Classification
              </span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {equipment.equipment_type}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Technical Description & Operational Notes
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
              {equipment.description || 'No engineering specifications documented.'}
            </p>
          </div>

          {/* Quick Active Work Order & PM Schedules Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-700 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-emerald-700" /> Linked Corrective Work Orders
                </span>
                <span>{activeOrders.length}</span>
              </div>
              <div className="mt-2 divide-y divide-slate-200/60 max-h-40 overflow-y-auto">
                {activeOrders.length === 0 ? (
                  <p className="text-[11px] text-slate-500 py-1">No active work orders</p>
                ) : (
                  activeOrders.map((wo) => (
                    <Link
                      key={wo.id}
                      href={`/work-orders/${wo.id}`}
                      className="py-1.5 flex items-center justify-between text-xs text-slate-700 hover:text-emerald-700"
                    >
                      <span className="truncate max-w-xs">{wo.title}</span>
                      <span
                        className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded border ${getStatusBadgeClass(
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

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-700 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-emerald-700" /> Linked Preventive Schedules
                </span>
                <span>{activeSchedules.length}</span>
              </div>
              <div className="mt-2 divide-y divide-slate-200/60 max-h-40 overflow-y-auto">
                {activeSchedules.length === 0 ? (
                  <p className="text-[11px] text-slate-500 py-1">No preventive routines</p>
                ) : (
                  activeSchedules.map((ps) => (
                    <Link
                      key={ps.id}
                      href="/preventive"
                      className="py-1.5 flex items-center justify-between text-xs text-slate-700 hover:text-emerald-700"
                    >
                      <span className="truncate max-w-xs">{ps.title}</span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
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
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-700" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Equipment Maintenance History (`maintenance_history`)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded">
              Permanent Machine Lifecycle Log
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {history.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No completed maintenance records in this equipment's history yet. When a Work Order or Preventive Schedule is marked Completed, its history entry will automatically appear here.
              </div>
            ) : (
              history.map((h) => (
                <div key={h.id} className="p-4 hover:bg-slate-50/70 transition space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <span className="font-bold text-slate-900">
                        {h.performer?.full_name?.replace('[DEMO] ', '') || 'Maintenance Engineer'}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                        {h.work_order_id ? 'Corrective Work Order' : 'Preventive Routine'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Completed: {formatDateTime(h.performed_at)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-1 leading-relaxed">
                    {h.notes}
                  </p>

                  <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-400">
                    {h.work_order && (
                      <Link
                        href={`/work-orders/${h.work_order.id}`}
                        className="text-emerald-700 hover:underline flex items-center gap-0.5 font-semibold"
                      >
                        Ref: {h.work_order.title} <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    )}
                    {h.preventive_schedule && (
                      <Link
                        href="/preventive"
                        className="text-emerald-700 hover:underline flex items-center gap-0.5 font-semibold"
                      >
                        Ref: {h.preventive_schedule.title} <ExternalLink className="w-2.5 h-2.5" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Update Equipment Condition
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Update machine operational health status based on technical inspection.
            </p>

            <form onSubmit={handleUpdateCondition} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Condition Status
                </label>
                <select
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value as EquipmentCondition)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
                >
                  <option value="good">Good (100% Operational)</option>
                  <option value="fair">Fair (Operable, Minor Drift/Wear)</option>
                  <option value="poor">Poor (Sub-optimal, Pending Overhaul)</option>
                  <option value="out_of_service">Out of Service (Lockout / Tagout)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCondition(false)}
                  disabled={updatingCondition}
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingCondition}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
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
