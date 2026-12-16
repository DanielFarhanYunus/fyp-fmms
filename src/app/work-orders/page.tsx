'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, Equipment, User } from '@/types';
import Link from 'next/link';
import {
  Search,
  PlusCircle,
  Clock,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { formatDate, formatStatusLabel } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreateWorkOrderModal } from '@/components/modals/work-order-modal';

type GroupKey = 'overdue' | 'pending' | 'in_progress' | 'completed';

function WorkOrdersContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [onlyMine, setOnlyMine] = useState<boolean>(!isSupervisor);
  const [focusedGroup, setFocusedGroup] = useState<GroupKey | 'all'>(
    initialParam === 'pending' ||
      initialParam === 'in_progress' ||
      initialParam === 'completed' ||
      initialParam === 'overdue'
      ? initialParam
      : 'all'
  );
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    overdue: true,
    pending: true,
    in_progress: true,
    completed: initialParam === 'completed',
  });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Keep non-supervisors strictly scoped to their own assigned work
  useEffect(() => {
    if (!isSupervisor) {
      setOnlyMine(true);
    }
  }, [isSupervisor]);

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

  const getDaysUntilDue = (dueDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const classifyGroup = (wo: WorkOrder): GroupKey => {
    if (wo.status === 'completed') return 'completed';
    if (wo.due_date && getDaysUntilDue(wo.due_date) < 0) return 'overdue';
    if (wo.status === 'in_progress') return 'in_progress';
    return 'pending';
  };

  const scopedOrders =
    (!isSupervisor || onlyMine) && user
      ? workOrders.filter((wo) => wo.assigned_to === user.id)
      : workOrders;

  const baseFiltered = scopedOrders.filter((wo) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      wo.title.toLowerCase().includes(q) ||
      (wo.description && wo.description.toLowerCase().includes(q)) ||
      (wo.equipment?.name && wo.equipment.name.toLowerCase().includes(q)) ||
      (wo.assignee?.full_name && wo.assignee.full_name.toLowerCase().includes(q));

    const matchesEquipment = equipmentFilter === 'all' || wo.equipment_id === equipmentFilter;
    const matchesAssignee =
      !isSupervisor || assigneeFilter === 'all' || wo.assigned_to === assigneeFilter;

    return matchesSearch && matchesEquipment && matchesAssignee;
  });

  const grouped: Record<GroupKey, WorkOrder[]> = {
    overdue: [],
    pending: [],
    in_progress: [],
    completed: [],
  };

  for (const wo of baseFiltered) {
    grouped[classifyGroup(wo)].push(wo);
  }

  // Sort active groups soonest-due first, completed newest first
  grouped.overdue.sort(
    (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  );
  grouped.pending.sort(
    (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  );
  grouped.in_progress.sort(
    (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  );
  grouped.completed.sort(
    (a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime()
  );

  // KPI totals across role-scoped orders
  const allOverdue = scopedOrders.filter((wo) => classifyGroup(wo) === 'overdue').length;
  const allPending = scopedOrders.filter((wo) => classifyGroup(wo) === 'pending').length;
  const allInProgress = scopedOrders.filter((wo) => classifyGroup(wo) === 'in_progress').length;
  const allCompleted = scopedOrders.filter((wo) => classifyGroup(wo) === 'completed').length;

  const toggleGroup = (key: GroupKey) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleKpiClick = (key: GroupKey) => {
    if (focusedGroup === key) {
      setFocusedGroup('all');
    } else {
      setFocusedGroup(key);
      setOpenGroups((prev) => ({ ...prev, [key]: true }));
    }
  };

  const hasFilters =
    searchTerm.trim() !== '' ||
    equipmentFilter !== 'all' ||
    assigneeFilter !== 'all' ||
    focusedGroup !== 'all' ||
    (isSupervisor && onlyMine);

  const resetFilters = () => {
    setSearchTerm('');
    setEquipmentFilter('all');
    setAssigneeFilter('all');
    setFocusedGroup('all');
    if (isSupervisor) setOnlyMine(false);
  };

  const sections: {
    key: GroupKey;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    headerBg: string;
    badgeBg: string;
    accentBorder: string;
    dateClass: string;
    pillClass: string;
  }[] = [
    {
      key: 'overdue',
      title: 'Overdue Work Orders',
      subtitle: 'Past due date — requires immediate breakdown resolution',
      icon: <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
      headerBg: 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200 dark:border-rose-900/60',
      badgeBg: 'bg-rose-600 text-white',
      accentBorder: 'border-l-rose-600',
      dateClass: 'text-rose-700 dark:text-rose-400',
      pillClass: 'bg-rose-600 text-white',
    },
    {
      key: 'in_progress',
      title: 'In Progress',
      subtitle: 'Active repairs currently being handled on-site',
      icon: <Activity className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
      headerBg: 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60',
      badgeBg: 'bg-amber-500 text-slate-950',
      accentBorder: 'border-l-amber-500',
      dateClass: 'text-amber-700 dark:text-amber-400',
      pillClass: 'bg-amber-500 text-slate-950',
    },
    {
      key: 'pending',
      title: 'Pending Action',
      subtitle: 'Assigned or newly reported work orders awaiting start',
      icon: <Clock className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />,
      headerBg: 'bg-[#F4F0E6] dark:bg-slate-900/80 border-[#E4DDD0] dark:border-slate-800',
      badgeBg: 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F]',
      accentBorder: 'border-l-[#0B1F3F] dark:border-l-[#C9A55C]',
      dateClass: 'text-[#0B1F3F] dark:text-white',
      pillClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    },
    {
      key: 'completed',
      title: 'Completed History',
      subtitle: 'Resolved work orders with permanent audit trail (collapsed by default)',
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
      headerBg: 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60',
      badgeBg: 'bg-emerald-600 text-white',
      accentBorder: 'border-l-emerald-500',
      dateClass: 'text-emerald-700 dark:text-emerald-300',
      pillClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
  ];

  const visibleSections =
    focusedGroup === 'all'
      ? sections
      : sections.filter((sec) => sec.key === focusedGroup);

  const getDuePillLabel = (wo: WorkOrder, group: GroupKey) => {
    if (group === 'completed') return 'Completed';
    if (!wo.due_date) return formatStatusLabel(wo.status);
    const days = getDaysUntilDue(wo.due_date);
    if (group === 'overdue') return `${Math.abs(days)}d Late`;
    if (days === 0) return 'Due Today';
    if (days === 1) return 'Due Tomorrow';
    return `In ${days} Days`;
  };

  return (
    <Shell>
      <Header
        title="Corrective Work Orders"
        subtitle="Grouped by urgency & status — reversible 3-status workflow (Pending, In Progress, Completed) with audit trail"
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-xl hover:bg-[#B69147] transition shadow-xs"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Create Work Order
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-5">
        {/* 4 Uniform Urgency & Status KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => handleKpiClick('overdue')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedGroup === 'overdue'
                ? 'border-rose-500 ring-2 ring-rose-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-rose-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                Overdue
              </span>
              <AlertTriangle className="w-4 h-4 text-rose-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-rose-700 dark:text-rose-300">
                {allOverdue}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Past due</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('in_progress')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedGroup === 'in_progress'
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                In Progress
              </span>
              <Activity className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-300">
                {allInProgress}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Active repair</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('pending')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedGroup === 'pending'
                ? 'border-[#0B1F3F] dark:border-[#C9A55C] ring-2 ring-[#0B1F3F]/15 dark:ring-[#C9A55C]/25'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-300">
                Pending Action
              </span>
              <Clock className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-[#0B1F3F] dark:text-white">
                {allPending}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Awaiting start</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('completed')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedGroup === 'completed'
                ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Completed
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-300">
                {allCompleted}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Resolved</span>
            </div>
          </button>
        </div>

        {/* Single Compact Filter Strip */}
        <div className="bg-white dark:bg-[#111827] px-4 py-3 rounded-2xl border border-[#E8E2D5] dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search work orders by title, equipment, or assignee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1E293B] border border-[#E4DDD0] dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-[#C9A55C] outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={equipmentFilter}
              onChange={(e) => setEquipmentFilter(e.target.value)}
              aria-label="Filter by Equipment"
              className="text-xs border border-[#E4DDD0] dark:border-slate-700 rounded-xl px-3 py-2 bg-[#FAF8F4] dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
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
                className="text-xs border border-[#E4DDD0] dark:border-slate-700 rounded-xl px-3 py-2 bg-[#FAF8F4] dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Engineers</option>
                {engineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.full_name}
                  </option>
                ))}
              </select>
            )}

            {isSupervisor && user && (
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E4DDD0] dark:border-slate-700 bg-[#FAF8F4] dark:bg-[#1E293B] cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={onlyMine}
                  onChange={(e) => setOnlyMine(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-[#0B1F3F] focus:ring-[#C9A55C]"
                />
                Mine only
              </label>
            )}

            <button
              type="button"
              onClick={() => {
                const allOpen = Object.values(openGroups).every(Boolean);
                setOpenGroups({
                  overdue: !allOpen,
                  pending: !allOpen,
                  in_progress: !allOpen,
                  completed: !allOpen,
                });
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-[#0B1F3F] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#E4DDD0] dark:border-slate-700 transition"
            >
              {Object.values(openGroups).every(Boolean) ? 'Collapse All' : 'Expand All'}
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Status / Urgency Sections */}
        {loading ? (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 py-16 text-center text-xs text-slate-500">
            Loading corrective work orders...
          </div>
        ) : (
          <div className="space-y-4">
            {visibleSections.map((sec) => {
              const items = grouped[sec.key];
              const isOpen = openGroups[sec.key];

              return (
                <section
                  key={sec.key}
                  className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 shadow-xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(sec.key)}
                    aria-expanded={isOpen}
                    className={`w-full px-4 sm:px-5 py-3.5 border-b flex items-center justify-between gap-3 text-left transition ${sec.headerBg} ${
                      !isOpen ? 'border-b-0' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      )}
                      {sec.icon}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0B1F3F] dark:text-white">
                            {sec.title}
                          </h3>
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${sec.badgeBg}`}
                          >
                            {items.length}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {sec.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
                      {isOpen ? 'Hide' : 'Show'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-[#F1ECE2] dark:divide-slate-800">
                      {items.length === 0 ? (
                        <div className="px-5 py-6 text-xs text-slate-400 italic">
                          No work orders in this group.
                        </div>
                      ) : (
                        items.map((wo) => {
                          const canEdit = isSupervisor || (user && wo.assigned_to === user.id);
                          return (
                            <div
                              key={wo.id}
                              className={`px-4 sm:px-5 py-3.5 border-l-4 ${sec.accentBorder} hover:bg-[#FAF8F4]/75 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row md:items-center justify-between gap-3`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Link
                                    href={`/work-orders/${wo.id}`}
                                    className="text-sm font-bold text-[#0B1F3F] dark:text-slate-100 hover:underline"
                                  >
                                    {wo.title}
                                  </Link>
                                  {sec.key === 'overdue' && (
                                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                      {formatStatusLabel(wo.status)}
                                    </span>
                                  )}
                                  {wo.status_logs && wo.status_logs.length > 1 && (
                                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-[#FAF8F4] dark:bg-slate-800/70 border border-[#E4DDD0] dark:border-slate-700 px-1.5 py-0.5 rounded">
                                      {wo.status_logs.length} audit logs
                                    </span>
                                  )}
                                </div>

                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                                    {wo.equipment?.name || 'Facilities Equipment'}
                                  </span>
                                  {wo.equipment?.location && (
                                    <>
                                      <span>&bull;</span>
                                      <span>{wo.equipment.location}</span>
                                    </>
                                  )}
                                  <span>&bull;</span>
                                  <span>{wo.assignee?.full_name || 'Unassigned'}</span>
                                  {wo.description && (
                                    <>
                                      <span className="hidden lg:inline">&bull;</span>
                                      <span className="hidden lg:inline truncate max-w-md">
                                        {wo.description}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center justify-between md:justify-end gap-3 flex-shrink-0">
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-mono font-extrabold ${sec.dateClass}`}>
                                    {formatDate(wo.due_date)}
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full whitespace-nowrap ${sec.pillClass}`}
                                  >
                                    {getDuePillLabel(wo, sec.key)}
                                  </span>
                                </div>

                                <Link
                                  href={`/work-orders/${wo.id}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1F3F] hover:bg-[#14305E] dark:bg-[#C9A55C] dark:hover:bg-[#B69147] text-white dark:text-[#0B1F3F] text-xs font-bold transition shadow-xs whitespace-nowrap"
                                >
                                  {canEdit ? 'Update' : 'View'}
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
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
