'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { PreventiveSchedule, Equipment } from '@/types';
import {
  CalendarClock,
  Search,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreatePreventiveModal } from '@/components/modals/preventive-modal';

type ViewTab = 'active' | 'completed';
type UrgencyFilter = 'all' | 'overdue' | 'due_soon';

const PAGE_SIZE = 10;

function PreventiveScheduleContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  const [activeTab, setActiveTab] = useState<ViewTab>(
    initialParam === 'completed' ? 'completed' : 'active'
  );
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>(
    initialParam === 'overdue' ? 'overdue' : 'all'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadData = async () => {
    const [ps, eq] = await Promise.all([
      dataProvider.getPreventiveSchedules(),
      dataProvider.getEquipment(),
    ]);
    setSchedules(ps);
    setEquipmentList(eq);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [activeTab, urgencyFilter, searchTerm, frequencyFilter, equipmentFilter]);

  const handleMarkComplete = async (schedule: PreventiveSchedule) => {
    if (!user) return;
    if (
      confirm(
        `Mark "${schedule.title}" as Completed? This will log a record in equipment maintenance history.`
      )
    ) {
      await dataProvider.updatePreventiveSchedule(
        schedule.id,
        { status: 'completed' },
        user.id
      );
      await loadData();
    }
  };

  const getDaysUntilDue = (dueDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const isScheduleOverdue = (s: PreventiveSchedule) =>
    s.status !== 'completed' && (s.status === 'overdue' || getDaysUntilDue(s.next_due_date) < 0);

  const isScheduleDueSoon = (s: PreventiveSchedule) => {
    if (s.status === 'completed' || isScheduleOverdue(s)) return false;
    const days = getDaysUntilDue(s.next_due_date);
    return days >= 0 && days <= 3;
  };

  const activeSchedules = schedules.filter((s) => s.status !== 'completed');
  const completedSchedules = schedules.filter((s) => s.status === 'completed');

  const overdueCount = activeSchedules.filter(isScheduleOverdue).length;
  const dueSoonCount = activeSchedules.filter(isScheduleDueSoon).length;
  const activeCount = activeSchedules.length;
  const completedCount = completedSchedules.length;
  const complianceRate =
    schedules.length > 0 ? Math.round((completedCount / schedules.length) * 100) : 0;

  const baseList = activeTab === 'active' ? activeSchedules : completedSchedules;

  const filteredSchedules = baseList
    .filter((s) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q)) ||
        (s.equipment?.name && s.equipment.name.toLowerCase().includes(q)) ||
        (s.assignee?.full_name && s.assignee.full_name.toLowerCase().includes(q));

      const matchesUrgency =
        activeTab === 'completed' ||
        urgencyFilter === 'all' ||
        (urgencyFilter === 'overdue' && isScheduleOverdue(s)) ||
        (urgencyFilter === 'due_soon' && isScheduleDueSoon(s));

      const matchesFrequency = frequencyFilter === 'all' || s.frequency === frequencyFilter;
      const matchesEquipment = equipmentFilter === 'all' || s.equipment_id === equipmentFilter;

      return matchesSearch && matchesUrgency && matchesFrequency && matchesEquipment;
    })
    .sort((a, b) => {
      if (activeTab === 'completed') {
        return new Date(b.next_due_date).getTime() - new Date(a.next_due_date).getTime();
      }
      return new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime();
    });

  const totalPages = Math.max(1, Math.ceil(filteredSchedules.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedSchedules = filteredSchedules.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasFilters =
    searchTerm.trim() !== '' ||
    urgencyFilter !== 'all' ||
    frequencyFilter !== 'all' ||
    equipmentFilter !== 'all';

  const resetFilters = () => {
    setSearchTerm('');
    setUrgencyFilter('all');
    setFrequencyFilter('all');
    setEquipmentFilter('all');
  };

  const getDueMeta = (ps: PreventiveSchedule) => {
    const isCompleted = ps.status === 'completed';
    const days = getDaysUntilDue(ps.next_due_date);
    const overdue = isScheduleOverdue(ps);
    const dueSoon = isScheduleDueSoon(ps);

    if (isCompleted) {
      return {
        label: 'Completed',
        pillClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        dateClass: 'text-emerald-800 dark:text-emerald-300',
        barClass: 'border-l-emerald-500',
      };
    }
    if (overdue) {
      return {
        label: days < 0 ? `${Math.abs(days)}d Overdue` : 'Overdue',
        pillClass: 'bg-rose-600 text-white',
        dateClass: 'text-rose-700 dark:text-rose-400',
        barClass: 'border-l-rose-600',
      };
    }
    if (dueSoon) {
      return {
        label: days === 0 ? 'Due Today' : days === 1 ? 'Due Tomorrow' : `In ${days} Days`,
        pillClass: 'bg-amber-500 text-slate-950',
        dateClass: 'text-amber-700 dark:text-amber-400',
        barClass: 'border-l-amber-500',
      };
    }
    return {
      label: `In ${days} Days`,
      pillClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
      dateClass: 'text-[#0B1F3F] dark:text-white',
      barClass: 'border-l-[#0B1F3F] dark:border-l-[#C9A55C]',
    };
  };

  return (
    <Shell>
      <Header
        title="Preventive Maintenance Schedules"
        subtitle="Scheduled calendar routines (Weekly, Monthly, Quarterly, Yearly) for AMKOR Facilities equipment"
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-xl hover:bg-[#B69147] transition shadow-xs"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              New PM Schedule
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-5">
        {/* 4 Clean Uniform KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('active');
              setUrgencyFilter(urgencyFilter === 'overdue' ? 'all' : 'overdue');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              activeTab === 'active' && urgencyFilter === 'overdue'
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
                {overdueCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Immediate action
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('active');
              setUrgencyFilter(urgencyFilter === 'due_soon' ? 'all' : 'due_soon');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              activeTab === 'active' && urgencyFilter === 'due_soon'
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Due Soon (&le; 3d)
              </span>
              <Clock className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-300">
                {dueSoonCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Approaching due
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('active');
              setUrgencyFilter('all');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              activeTab === 'active' && urgencyFilter === 'all'
                ? 'border-[#0B1F3F] dark:border-[#C9A55C] ring-2 ring-[#0B1F3F]/15 dark:ring-[#C9A55C]/25'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-300">
                Active Routines
              </span>
              <CalendarClock className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-[#0B1F3F] dark:text-white">
                {activeCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Pending &amp; scheduled
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('completed');
              setUrgencyFilter('all');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              activeTab === 'completed'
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
                {completedCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {complianceRate}% compliant
              </span>
            </div>
          </button>
        </div>

        {/* Main Unified Register Card: Tabs + Compact Filters + Structured Table */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 shadow-xs overflow-hidden">
          {/* Top Bar: Segmented Tabs + Search & Dropdowns */}
          <div className="p-4 border-b border-[#EFEAE0] dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Active vs Completed Segmented Tabs */}
            <div
              className="inline-flex p-1 rounded-xl bg-[#F4F0E6] dark:bg-slate-900 border border-[#E8E2D5] dark:border-slate-800 self-start"
              role="tablist"
              aria-label="PM Schedule Views"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'active'}
                onClick={() => setActiveTab('active')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'active'
                    ? 'bg-[#0B1F3F] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3F]'
                }`}
              >
                <span>Active &amp; Upcoming</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                    activeTab === 'active'
                      ? 'bg-white/20 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {activeCount}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'completed'}
                onClick={() => {
                  setActiveTab('completed');
                  setUrgencyFilter('all');
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'completed'
                    ? 'bg-[#0B1F3F] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3F]'
                }`}
              >
                <span>Completed History</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                    activeTab === 'completed'
                      ? 'bg-white/20 text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {completedCount}
                </span>
              </button>
            </div>

            {/* Compact Search + Dropdown Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 xl:max-w-2xl xl:justify-end">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search routine, equipment, or engineer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1E293B] border border-[#E4DDD0] dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-[#C9A55C] outline-none"
                />
              </div>

              <select
                value={frequencyFilter}
                onChange={(e) => setFrequencyFilter(e.target.value)}
                aria-label="Filter by Frequency"
                className="text-xs border border-[#E4DDD0] dark:border-slate-700 rounded-xl px-3 py-2 bg-[#FAF8F4] dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Frequencies</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>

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

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#E4DDD0] dark:border-slate-700 transition"
                  title="Reset filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Active Urgency Filter Pill Indicator */}
          {activeTab === 'active' && urgencyFilter !== 'all' && (
            <div className="px-4 py-2.5 bg-[#FAF8F4] dark:bg-slate-900/60 border-b border-[#EFEAE0] dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Filtered by:{' '}
                <strong className={urgencyFilter === 'overdue' ? 'text-rose-600' : 'text-amber-700'}>
                  {urgencyFilter === 'overdue' ? 'Overdue Only' : 'Due Soon (≤ 3 Days)'}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setUrgencyFilter('all')}
                className="text-[#0B1F3F] dark:text-[#C9A55C] font-bold hover:underline"
              >
                Show all active
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400">
              Loading preventive maintenance schedules...
            </div>
          ) : pagedSchedules.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-2">
              <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {activeTab === 'active'
                  ? 'No active preventive schedules found'
                  : 'No completed preventive routines yet'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasFilters
                  ? 'Try clearing your search or filter criteria.'
                  : 'Create a new PM schedule to start tracking recurring routines.'}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Clean Structured Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF8F4] dark:bg-[#0B1120]/60 border-b border-[#EFEAE0] dark:border-slate-800 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3 pl-5 pr-4">Routine &amp; Equipment</th>
                      <th className="py-3 px-4 w-28">Frequency</th>
                      <th className="py-3 px-4 w-48">Assignee</th>
                      <th className="py-3 px-4 w-56">Next Due Date</th>
                      {activeTab === 'active' && isSupervisor && (
                        <th className="py-3 pl-4 pr-5 w-36 text-right">Action</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1ECE2] dark:divide-slate-800">
                    {pagedSchedules.map((ps) => {
                      const meta = getDueMeta(ps);
                      return (
                        <tr
                          key={ps.id}
                          className={`border-l-4 ${meta.barClass} hover:bg-[#FAF8F4]/80 dark:hover:bg-slate-800/40 transition`}
                        >
                          <td className="py-3.5 pl-4 pr-4">
                            <div className="font-bold text-sm text-[#0B1F3F] dark:text-slate-100 leading-snug">
                              {ps.title}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                {ps.equipment?.name || 'Facilities Equipment'}
                              </span>
                              {ps.description && (
                                <>
                                  <span>&bull;</span>
                                  <span className="truncate max-w-md">{ps.description}</span>
                                </>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="inline-block text-[11px] font-mono font-bold uppercase px-2.5 py-1 rounded-lg bg-[#0B1F3F]/8 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C]">
                              {ps.frequency}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                            {ps.assignee?.full_name || (
                              <span className="text-slate-400 italic">Unassigned</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <span className={`text-sm font-mono font-extrabold ${meta.dateClass}`}>
                                {formatDate(ps.next_due_date)}
                              </span>
                              <span
                                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full whitespace-nowrap ${meta.pillClass}`}
                              >
                                {meta.label}
                              </span>
                            </div>
                          </td>

                          {activeTab === 'active' && isSupervisor && (
                            <td className="py-3.5 pl-4 pr-5 text-right">
                              <button
                                type="button"
                                onClick={() => handleMarkComplete(ps)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold transition shadow-xs whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Mark Done
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Clean Compact Cards */}
              <div className="lg:hidden divide-y divide-[#F1ECE2] dark:divide-slate-800">
                {pagedSchedules.map((ps) => {
                  const meta = getDueMeta(ps);
                  return (
                    <div key={ps.id} className={`p-4 border-l-4 ${meta.barClass} space-y-2.5`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#0B1F3F] dark:text-white leading-snug">
                            {ps.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {ps.equipment?.name || 'Facilities Equipment'} &bull;{' '}
                            {ps.assignee?.full_name || 'Unassigned'}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C] flex-shrink-0">
                          {ps.frequency}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-mono font-extrabold ${meta.dateClass}`}>
                            {formatDate(ps.next_due_date)}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${meta.pillClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        {activeTab === 'active' && isSupervisor && (
                          <button
                            type="button"
                            onClick={() => handleMarkComplete(ps)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clean Pagination Footer */}
              <div className="px-5 py-3 bg-[#FAF8F4] dark:bg-[#0B1120]/60 border-t border-[#EFEAE0] dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Showing {(safePage - 1) * PAGE_SIZE + 1}&ndash;
                  {Math.min(safePage * PAGE_SIZE, filteredSchedules.length)} of{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {filteredSchedules.length}
                  </strong>{' '}
                  {activeTab === 'active' ? 'active routines' : 'completed routines'}
                </span>

                {totalPages > 1 && (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded-lg border border-[#E4DDD0] dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-[11px] font-semibold px-1.5">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="p-1.5 rounded-lg border border-[#E4DDD0] dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <CreatePreventiveModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={loadData}
      />
    </Shell>
  );
}

export default function PreventiveSchedulePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading schedules...</div>}>
      <PreventiveScheduleContent />
    </Suspense>
  );
}
