'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, Equipment, User, WorkOrderStatus } from '@/types';
import Link from 'next/link';
import {
  Wrench,
  Search,
  PlusCircle,
  Clock,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreateWorkOrderModal } from '@/components/modals/work-order-modal';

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
  const [showCreateModal, setShowCreateModal] = useState(false);

  const reloadData = async () => {
    const [orders, eq, users] = await Promise.all([
      dataProvider.getWorkOrders(),
      dataProvider.getEquipment(),
      dataProvider.getUsers(),
    ]);
    setWorkOrders(orders);
    setEquipmentList(eq);
    setEngineers(users.filter((u) => u.role === 'engineer'));
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [orders, eq, users] = await Promise.all([
        dataProvider.getWorkOrders(),
        dataProvider.getEquipment(),
        dataProvider.getUsers(),
      ]);
      if (!active) return;
      setWorkOrders(orders);
      setEquipmentList(eq);
      setEngineers(users.filter((u) => u.role === 'engineer'));
      setLoading(false);
    }
    loadData();

    const handleRefresh = () => {
      if (document.visibilityState === 'visible') {
        loadData();
      }
    };
    window.addEventListener('focus', loadData);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      active = false;
      window.removeEventListener('focus', loadData);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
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

  return (
    <Shell>
      <Header
        title="Corrective Work Orders"
        subtitle="Manage and track unscheduled repairs, corrective actions, and equipment recovery"
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Create Work Order
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'all'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total Work Orders</span>
              <Wrench className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{totalOrders}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {overdueOrders > 0 ? `${overdueOrders} overdue` : 'All corrective orders'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'pending'
                ? 'border-amber-500 ring-1 ring-amber-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Pending Action</span>
              <Clock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-900 dark:text-white">{pendingOrders}</span>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">Awaiting commencement</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'in_progress' ? 'all' : 'in_progress')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'in_progress'
                ? 'border-blue-500 ring-1 ring-blue-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">In Progress</span>
              <Activity className="w-4 h-4 text-blue-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-blue-900 dark:text-white">{inProgressOrders}</span>
              <span className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">Active technician repair</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'completed'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Completed</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-emerald-900 dark:text-white">{completedOrders}</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">Passed QA inspection</span>
            </div>
          </button>
        </div>

        {/* Work Order Rule Reminder */}
        <div className="bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl text-xs text-slate-700 dark:text-slate-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/35 text-[9px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
              CORRECTIVE ONLY
            </span>
            <span>
              Allowed statuses: <strong>Pending &bull; In Progress &bull; Completed</strong>. Statuses can jump and revert in any direction. Every transition is permanently logged.
            </span>
          </div>
          {user && (
            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-800 dark:text-slate-200 text-xs">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              Show only work orders assigned to me
            </label>
          )}
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search work orders by title, description, machine..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by Status"
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>

              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                aria-label="Filter by Equipment"
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Equipment</option>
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
                  className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
                >
                  <option value="all">All Assignees</option>
                  {engineers.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.full_name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Work Orders List */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>Showing {filteredOrders.length} Corrective Work Orders</span>
            <span className="text-[11px] text-slate-400 font-mono">Click any order to view audit trail</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                No corrective work orders found matching the filter criteria.
              </div>
            ) : (
              filteredOrders.map((wo) => {
                const canEdit = isSupervisor || (user && wo.assigned_to === user.id);
                return (
                  <div
                    key={wo.id}
                    className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            wo.status
                          )}`}
                        >
                          {formatStatusLabel(wo.status)}
                        </span>
                        <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          CORRECTIVE
                        </span>
                        {wo.status_logs && wo.status_logs.length > 1 && (
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded">
                            {wo.status_logs.length} transitions logged
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 block"
                      >
                        {wo.title}
                      </Link>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {wo.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {wo.equipment?.name || 'Equipment'}
                        </span>
                        <span>&bull;</span>
                        <span>Location: {wo.equipment?.location}</span>
                        <span>&bull;</span>
                        <span>Assignee: {wo.assignee?.full_name || 'Unassigned'}</span>
                        <span>&bull;</span>
                        <span className="font-mono">Due: {formatDate(wo.due_date)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="px-3.5 py-2 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                      >
                        {canEdit ? 'Update / View' : 'View Details'} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <CreateWorkOrderModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={reloadData}
      />
    </Shell>
  );
}

export default function WorkOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading work orders...</div>}>
      <WorkOrdersContent />
    </Suspense>
  );
}

