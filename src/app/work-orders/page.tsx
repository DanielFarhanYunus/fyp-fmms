'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, Equipment, User } from '@/types';
import Link from 'next/link';
import { Wrench, Search, PlusCircle } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { EmptyState, StatusDot, TableSkeleton } from '@/components/ui/tactile';

function WorkOrdersContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [onlyMine, setOnlyMine] = useState<boolean>(!isSupervisor);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [orders, eq, users] = await Promise.all([
        dataProvider.getWorkOrders(),
        dataProvider.getEquipment(),
        dataProvider.getUsers(),
      ]);

      setWorkOrders(orders);
      setEquipmentList(eq);
      setEngineers(users.filter((u) => u.role === 'engineer'));
      setLoading(false);
    }
    loadData();
  }, []);

  const scopedOrders =
    onlyMine && user ? workOrders.filter((wo) => wo.assigned_to === user.id) : workOrders;
  const totalOrders = scopedOrders.length;
  const pendingOrders = scopedOrders.filter((wo) => wo.status === 'pending').length;
  const inProgressOrders = scopedOrders.filter((wo) => wo.status === 'in_progress').length;
  const completedOrders = scopedOrders.filter((wo) => wo.status === 'completed').length;
  const overdueOrders = scopedOrders.filter(
    (wo) => wo.status !== 'completed' && new Date(wo.due_date) < new Date()
  ).length;

  const filteredOrders = workOrders.filter((wo) => {
    const matchesSearch =
      wo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (wo.description && wo.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (wo.equipment?.name && wo.equipment.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || wo.status === statusFilter;
    const matchesEquipment = equipmentFilter === 'all' || wo.equipment_id === equipmentFilter;
    const matchesAssignee = assigneeFilter === 'all' || wo.assigned_to === assigneeFilter;
    const matchesMine = !onlyMine || (user && wo.assigned_to === user.id);

    return matchesSearch && matchesStatus && matchesEquipment && matchesAssignee && matchesMine;
  });

  const statCards = [
    {
      key: 'all',
      label: overdueOrders > 0 ? `Total (${overdueOrders} overdue)` : 'Total orders',
      count: totalOrders,
      dotColor: undefined,
    },
    {
      key: 'pending',
      label: 'Pending action',
      count: pendingOrders,
      dotColor: 'var(--amber-9)',
    },
    {
      key: 'in_progress',
      label: 'In progress',
      count: inProgressOrders,
      dotColor: 'var(--blue-9)',
    },
    {
      key: 'completed',
      label: 'Completed',
      count: completedOrders,
      dotColor: 'var(--green-9)',
    },
  ];

  return (
    <Shell>
      <Header
        title="Corrective Work Orders"
        subtitle="Track unscheduled repairs, engineering execution, and immutable status audit logs."
        actions={
          isSupervisor ? (
            <Link href="/work-orders/new" className="tactile-btn-primary">
              <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>Create work order</span>
            </Link>
          ) : undefined
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        {/* Clickable Filter Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const active = statusFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() =>
                  setStatusFilter(card.key !== 'all' && active ? 'all' : card.key)
                }
                className={`surface-raised tactile-card !p-4 text-left transition-all duration-[var(--dur-hover)] active:scale-[0.99] ${
                  active ? '!bg-[var(--ink-2)] dark:!bg-[var(--ink-3)] ring-1 ring-[var(--ink-12)]' : ''
                }`}
              >
                <div className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
                  {card.count}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[var(--text-body)] text-[var(--ink-11)]">
                  {card.dotColor && (
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: card.dotColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{card.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="surface-raised tactile-card !p-4 space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-10)] pointer-events-none"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search work orders by title, description, or machine…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="tactile-well pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by Status"
                className="tactile-well !w-auto min-w-[130px]"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>

              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                aria-label="Filter by Equipment"
                className="tactile-well !w-auto min-w-[150px]"
              >
                <option value="all">All equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>

              {isSupervisor && (
                <select
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  aria-label="Filter by Assignee"
                  className="tactile-well !w-auto min-w-[150px]"
                >
                  <option value="all">All assignees</option>
                  {engineers.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.full_name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {user && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[var(--text-meta)] text-[var(--ink-10)]">
              <span>Statuses can transition and revert in any direction with full audit logging.</span>
              <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-body)] text-[var(--ink-12)]">
                <input
                  type="checkbox"
                  checked={onlyMine}
                  onChange={(e) => setOnlyMine(e.target.checked)}
                  className="rounded border-[var(--ink-6)] accent-[var(--primary-bg)]"
                />
                <span>Assigned to me only</span>
              </label>
            </div>
          )}
        </div>

        {/* Work Orders Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-11)]">
            <span className="tabular-nums">{filteredOrders.length} work orders</span>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
              Select a row to inspect or update status
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              icon={<Wrench className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No matching work orders"
              description="Try clearing filters or search keywords to see all corrective work orders."
            />
          ) : (
            <div className="tactile-table-shell surface-raised overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                    <th className="py-2 px-4 font-medium">Work order</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Equipment</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Assignee</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Status</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Due date</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)] w-[1%]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                  {filteredOrders.map((wo) => {
                    const canEdit = isSupervisor || (user && wo.assigned_to === user.id);
                    return (
                      <tr
                        key={wo.id}
                        className="h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                      >
                        <td className="py-2.5 px-4 max-w-[260px]">
                          <Link
                            href={`/work-orders/${wo.id}`}
                            className="text-[var(--ink-12)] font-medium hover:underline truncate block"
                            title={wo.title}
                          >
                            {wo.title}
                          </Link>
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] truncate max-w-[180px]">
                          {wo.equipment?.name || 'Equipment'}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] truncate max-w-[160px]">
                          {wo.assignee?.full_name || 'Unassigned'}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                          <StatusDot
                            tone={getStatusTone(wo.status)}
                            label={formatStatusLabel(wo.status)}
                          />
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] tabular-nums whitespace-nowrap">
                          {formatDate(wo.due_date)}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] whitespace-nowrap">
                          <Link
                            href={`/work-orders/${wo.id}`}
                            className="tactile-pill !h-[var(--control-h-inline)] !px-2.5 !text-[var(--text-meta)]"
                          >
                            {canEdit ? 'Manage' : 'View'}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}

export default function WorkOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[var(--text-body)] text-[var(--ink-10)]">
          Loading work orders…
        </div>
      }
    >
      <WorkOrdersContent />
    </Suspense>
  );
}
