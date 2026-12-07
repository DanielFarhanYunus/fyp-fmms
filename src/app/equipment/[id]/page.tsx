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
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Cpu, History, MapPin, Loader2 } from 'lucide-react';
import { formatDate, formatDateTime, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { EmptyState, StatusDot, TableSkeleton, TactileModal } from '@/components/ui/tactile';

export default function EquipmentDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { isSupervisor } = useAuth();

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [history, setHistory] = useState<MaintenanceHistory[]>([]);
  const [activeOrders, setActiveOrders] = useState<WorkOrder[]>([]);
  const [activeSchedules, setActiveSchedules] = useState<PreventiveSchedule[]>([]);
  const [loading, setLoading] = useState(true);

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
        <Header title="Equipment Profile" />
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6">
          <TableSkeleton rows={5} columns={3} />
        </div>
      </Shell>
    );
  }

  if (!equipment) {
    return (
      <Shell>
        <Header title="Equipment Profile" />
        <div className="w-full max-w-[800px] mx-auto px-5 sm:px-6 pt-8">
          <EmptyState
            icon={<Cpu className="w-[18px] h-[18px]" strokeWidth={1.6} />}
            title="Equipment not found"
            description="This semiconductor unit may have been removed from the registry."
            action={
              <Link href="/equipment" className="tactile-btn-secondary">
                Back to registry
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
        title="Equipment Profile"
        subtitle={`${equipment.equipment_type} · ${equipment.location}`}
        actions={
          <>
            <Link href="/equipment" className="tactile-btn-secondary">
              <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
              <span>All equipment</span>
            </Link>

            {isSupervisor && (
              <button
                type="button"
                onClick={() => setEditingCondition(true)}
                className="tactile-btn-primary"
              >
                Update condition
              </button>
            )}
          </>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-8">
        {/* Equipment Summary Card */}
        <div className="surface-raised tactile-card space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 relative">
            <div className="space-y-1.5">
              <StatusDot
                tone={getStatusTone(equipment.condition)}
                label={formatStatusLabel(equipment.condition)}
                className="text-[var(--text-body)]"
              />
              <h2 className="text-[var(--text-section)] leading-[var(--leading-section)] text-[var(--ink-12)] font-medium">
                {equipment.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                  {equipment.location}
                </span>
                <span>·</span>
                <span>Registered {formatDate(equipment.created_at)}</span>
              </div>
            </div>

            <div className="rounded-[var(--radius-control)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] px-3.5 py-2.5 text-[var(--text-body)]">
              <span className="text-[var(--text-meta)] text-[var(--ink-10)] block">Classification</span>
              <span className="text-[var(--ink-12)] font-medium mt-0.5 block">
                {equipment.equipment_type}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-[var(--text-body)] text-[var(--ink-12)] font-medium">
              Technical description
            </h3>
            <p className="text-[var(--text-body)] text-[var(--ink-11)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] rounded-[var(--radius-control)] p-3.5">
              {equipment.description || 'No engineering specifications documented.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[var(--radius-container)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-4 space-y-2">
              <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                <span>Linked work orders</span>
                <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                  {activeOrders.length}
                </span>
              </div>
              {activeOrders.length === 0 ? (
                <p className="text-[var(--text-meta)] text-[var(--ink-10)]">No linked corrective orders.</p>
              ) : (
                <div className="divide-y-[0.5px] divide-[var(--line)] max-h-40 overflow-y-auto">
                  {activeOrders.map((wo) => (
                    <Link
                      key={wo.id}
                      href={`/work-orders/${wo.id}`}
                      className="py-2 flex items-center justify-between gap-2 text-[var(--text-body)] hover:underline"
                    >
                      <span className="text-[var(--ink-12)] truncate">{wo.title}</span>
                      <StatusDot
                        tone={getStatusTone(wo.status)}
                        label={formatStatusLabel(wo.status)}
                        className="text-[var(--text-meta)] flex-shrink-0"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[var(--radius-container)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-4 space-y-2">
              <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                <span>Linked preventive schedules</span>
                <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                  {activeSchedules.length}
                </span>
              </div>
              {activeSchedules.length === 0 ? (
                <p className="text-[var(--text-meta)] text-[var(--ink-10)]">No linked preventive schedules.</p>
              ) : (
                <div className="divide-y-[0.5px] divide-[var(--line)] max-h-40 overflow-y-auto">
                  {activeSchedules.map((ps) => (
                    <Link
                      key={ps.id}
                      href="/preventive"
                      className="py-2 flex items-center justify-between gap-2 text-[var(--text-body)] hover:underline"
                    >
                      <span className="text-[var(--ink-12)] truncate">{ps.title}</span>
                      <span className="text-[var(--text-meta)] text-[var(--ink-10)] capitalize flex-shrink-0">
                        {ps.frequency}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Maintenance History Table / Log */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Maintenance history
            </h3>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
              {history.length} records
            </span>
          </div>

          {history.length === 0 ? (
            <EmptyState
              icon={<History className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No maintenance history recorded"
              description="Completed corrective work orders and preventive schedules appear here automatically."
            />
          ) : (
            <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
              {history.map((h) => (
                <div key={h.id} className="p-4 space-y-2 text-[var(--text-body)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--ink-12)] font-medium">
                        {h.performer?.full_name || 'Maintenance Engineer'}
                      </span>
                      <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
                        · {h.work_order_id ? 'Corrective work order' : 'Preventive routine'}
                      </span>
                    </div>
                    <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                      {formatDateTime(h.performed_at)}
                    </span>
                  </div>

                  <p className="text-[var(--text-body)] text-[var(--ink-11)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] rounded-[var(--radius-control)] p-3">
                    {h.notes}
                  </p>

                  <div className="flex items-center gap-3 text-[var(--text-meta)] text-[var(--ink-11)]">
                    {h.work_order && (
                      <Link href={`/work-orders/${h.work_order.id}`} className="hover:text-[var(--ink-12)] hover:underline">
                        Ref: {h.work_order.title}
                      </Link>
                    )}
                    {h.preventive_schedule && (
                      <Link href="/preventive" className="hover:text-[var(--ink-12)] hover:underline">
                        Ref: {h.preventive_schedule.title}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Update Condition Modal */}
      <TactileModal
        open={editingCondition}
        onClose={() => setEditingCondition(false)}
        width="compact"
        title="Update equipment condition"
        description="Set current machine health status based on technical inspection."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingCondition(false)}
              disabled={updatingCondition}
              className="tactile-btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="eq-condition-form"
              disabled={updatingCondition}
              className="tactile-btn-primary w-full sm:w-auto"
            >
              {updatingCondition ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>Save condition</span>
              )}
            </button>
          </>
        }
      >
        <form id="eq-condition-form" onSubmit={handleUpdateCondition} className="space-y-4">
          <div>
            <label htmlFor="cond-select" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
              Condition status
            </label>
            <select
              id="cond-select"
              value={newCondition}
              onChange={(e) => setNewCondition(e.target.value as EquipmentCondition)}
              className="tactile-well"
            >
              <option value="good">Good (Operational)</option>
              <option value="fair">Fair (Minor wear)</option>
              <option value="poor">Poor (Requires overhaul)</option>
              <option value="out_of_service">Out of service (Lockout)</option>
            </select>
          </div>
        </form>
      </TactileModal>
    </Shell>
  );
}
