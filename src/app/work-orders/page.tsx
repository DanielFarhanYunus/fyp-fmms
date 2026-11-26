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
            <Link
              href="/work-orders/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Create Work Order
            </Link>
          ) : undefined
        }
      />

      <div className="p-6 space-y-6">
        {/* Work Order Rule Reminder */}
        <div className="bg-slate-100 border border-slate-200 p-3.5 rounded-xl text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono">
              CORRECTIVE ONLY
            </span>
            <span>
              Allowed statuses: <strong>Pending &bull; In Progress &bull; Completed</strong>. Statuses can jump and revert in any direction. Every transition is permanently logged.
            </span>
          </div>
          {user && (
            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-800 text-xs">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Show only work orders assigned to me
            </label>
          )}
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search work orders by title, description, machine..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Status Tabs */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>

              {/* Equipment Filter */}
              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name.replace('[DEMO] ', '')}
                  </option>
                ))}
              </select>

              {/* Assignee Filter */}
              {isSupervisor && (
                <select
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
                >
                  <option value="all">All Assignees</option>
                  {engineers.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.full_name.replace('[DEMO] ', '')}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Work Orders List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Showing {filteredOrders.length} Corrective Work Orders</span>
            <span className="text-[11px] text-slate-400">Click any order to view details & audit trail</span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No corrective work orders found matching the filter criteria.
              </div>
            ) : (
              filteredOrders.map((wo) => {
                const canEdit = isSupervisor || (user && wo.assigned_to === user.id);
                return (
                  <div
                    key={wo.id}
                    className="p-4 hover:bg-slate-50/70 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            wo.status
                          )}`}
                        >
                          {formatStatusLabel(wo.status)}
                        </span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          CORRECTIVE
                        </span>
                        {wo.status_logs && wo.status_logs.length > 1 && (
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                            {wo.status_logs.length} transitions logged
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="text-sm font-bold text-slate-900 hover:text-emerald-700 block"
                      >
                        {wo.title}
                      </Link>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {wo.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {wo.equipment?.name?.replace('[DEMO] ', '') || 'Equipment'}
                        </span>
                        <span>&bull;</span>
                        <span>Location: {wo.equipment?.location}</span>
                        <span>&bull;</span>
                        <span>Assignee: {wo.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned'}</span>
                        <span>&bull;</span>
                        <span className="font-mono">Due: {formatDate(wo.due_date)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                      >
                        {canEdit ? 'Update / View' : 'View Details'} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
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

