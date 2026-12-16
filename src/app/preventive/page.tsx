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
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreatePreventiveModal } from '@/components/modals/preventive-modal';

type GroupKey = 'overdue' | 'due_week' | 'upcoming' | 'completed';

function PreventiveScheduleContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [focusedGroup, setFocusedGroup] = useState<GroupKey | 'all'>(
    initialStatus === 'overdue'
      ? 'overdue'
      : initialStatus === 'completed'
      ? 'completed'
      : 'all'
  );
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    overdue: true,
    due_week: true,
    upcoming: true,
    completed: initialStatus === 'completed',
  });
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

  const classifyGroup = (s: PreventiveSchedule): GroupKey => {
    if (s.status === 'completed') return 'completed';
    const days = getDaysUntilDue(s.next_due_date);
    if (s.status === 'overdue' || days < 0) return 'overdue';
    if (days <= 7) return 'due_week';
    return 'upcoming';
  };

  const baseFiltered = schedules.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      (s.description && s.description.toLowerCase().includes(q)) ||
      (s.equipment?.name && s.equipment.name.toLowerCase().includes(q)) ||
      (s.assignee?.full_name && s.assignee.full_name.toLowerCase().includes(q));
    const matchesFrequency = frequencyFilter === 'all' || s.frequency === frequencyFilter;
    const matchesEquipment = equipmentFilter === 'all' || s.equipment_id === equipmentFilter;
    return matchesSearch && matchesFrequency && matchesEquipment;
  });

  const grouped: Record<GroupKey, PreventiveSchedule[]> = {
    overdue: [],
    due_week: [],
    upcoming: [],
    completed: [],
  };

  for (const s of baseFiltered) {
    grouped[classifyGroup(s)].push(s);
  }

  // Sort active groups soonest-first, completed newest-first
  grouped.overdue.sort(
    (a, b) => new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  );
  grouped.due_week.sort(
    (a, b) => new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  );
  grouped.upcoming.sort(
    (a, b) => new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  );
  grouped.completed.sort(
    (a, b) => new Date(b.next_due_date).getTime() - new Date(a.next_due_date).getTime()
  );

  // KPI counts across all schedules
  const allOverdue = schedules.filter((s) => classifyGroup(s) === 'overdue').length;
  const allDueWeek = schedules.filter((s) => classifyGroup(s) === 'due_week').length;
  const allUpcoming = schedules.filter((s) => classifyGroup(s) === 'upcoming').length;
  const allCompleted = schedules.filter((s) => classifyGroup(s) === 'completed').length;
  const complianceRate =
    schedules.length > 0 ? Math.round((allCompleted / schedules.length) * 100) : 0;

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
    frequencyFilter !== 'all' ||
    equipmentFilter !== 'all' ||
    focusedGroup !== 'all';

  const resetFilters = () => {
    setSearchTerm('');
    setFrequencyFilter('all');
    setEquipmentFilter('all');
    setFocusedGroup('all');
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
      title: 'Overdue Routines',
      subtitle: 'Past due date — requires immediate servicing',
      icon: <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
      headerBg: 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200 dark:border-rose-900/60',
      badgeBg: 'bg-rose-600 text-white',
      accentBorder: 'border-l-rose-600',
      dateClass: 'text-rose-700 dark:text-rose-400',
      pillClass: 'bg-rose-600 text-white',
    },
    {
      key: 'due_week',
      title: 'Due Within 7 Days',
      subtitle: 'Approaching scheduled due date this week',
      icon: <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
      headerBg: 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60',
      badgeBg: 'bg-amber-500 text-slate-950',
      accentBorder: 'border-l-amber-500',
      dateClass: 'text-amber-700 dark:text-amber-400',
      pillClass: 'bg-amber-500 text-slate-950',
    },
    {
      key: 'upcoming',
      title: 'Upcoming Later',
      subtitle: 'Scheduled beyond the next 7 days',
      icon: <CalendarClock className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />,
      headerBg: 'bg-[#F4F0E6] dark:bg-slate-900/80 border-[#E4DDD0] dark:border-slate-800',
      badgeBg: 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F]',
      accentBorder: 'border-l-[#0B1F3F] dark:border-l-[#C9A55C]',
      dateClass: 'text-[#0B1F3F] dark:text-white',
      pillClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    },
    {
      key: 'completed',
      title: 'Completed History',
      subtitle: 'Logged and compliant preventive routines (collapsed by default)',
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

  const getCountdownLabel = (ps: PreventiveSchedule, group: GroupKey) => {
    if (group === 'completed') return 'Completed';
    const days = getDaysUntilDue(ps.next_due_date);
    if (group === 'overdue') return days < 0 ? `${Math.abs(days)}d Late` : 'Overdue';
    if (days === 0) return 'Due Today';
    if (days === 1) return 'Due Tomorrow';
    return `In ${days} Days`;
  };

  return (
    <Shell>
      <Header
        title="Preventive Maintenance Schedules"
        subtitle="Grouped automatically by due urgency so critical routines are never missed"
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
        {/* 4 Uniform Urgency KPI Cards (Click to Focus Section) */}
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
            onClick={() => handleKpiClick('due_week')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedGroup === 'due_week'
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Due &le; 7 Days
              </span>
              <Clock className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-300">
                {allDueWeek}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">This week</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('upcoming')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedGroup === 'upcoming'
                ? 'border-[#0B1F3F] dark:border-[#C9A55C] ring-2 ring-[#0B1F3F]/15 dark:ring-[#C9A55C]/25'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-300">
                Upcoming Later
              </span>
              <Calendar className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-[#0B1F3F] dark:text-white">
                {allUpcoming}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Scheduled</span>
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
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {complianceRate}% compliant
              </span>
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
              placeholder="Search routine, equipment, or engineer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1E293B] border border-[#E4DDD0] dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-[#C9A55C] outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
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

            <button
              type="button"
              onClick={() => {
                const allOpen = Object.values(openGroups).every(Boolean);
                setOpenGroups({
                  overdue: !allOpen,
                  due_week: !allOpen,
                  upcoming: !allOpen,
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

        {/* Collapsible Urgency Sections */}
        {loading ? (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 py-16 text-center text-xs text-slate-500">
            Loading preventive maintenance schedules...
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
                          No routines in this group.
                        </div>
                      ) : (
                        items.map((ps) => (
                          <div
                            key={ps.id}
                            className={`px-4 sm:px-5 py-3.5 border-l-4 ${sec.accentBorder} hover:bg-[#FAF8F4]/75 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row md:items-center justify-between gap-3`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-bold text-[#0B1F3F] dark:text-slate-100">
                                  {ps.title}
                                </h4>
                                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-[#0B1F3F]/8 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C]">
                                  {ps.frequency}
                                </span>
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                  {ps.equipment?.name || 'Facilities Equipment'}
                                </span>
                                <span>&bull;</span>
                                <span>{ps.assignee?.full_name || 'Unassigned'}</span>
                                {ps.description && (
                                  <>
                                    <span className="hidden sm:inline">&bull;</span>
                                    <span className="hidden sm:inline truncate max-w-md">
                                      {ps.description}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-3 flex-shrink-0">
                              <div className="flex items-center gap-2">
                                <span className={`text-sm font-mono font-extrabold ${sec.dateClass}`}>
                                  {formatDate(ps.next_due_date)}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full whitespace-nowrap ${sec.pillClass}`}
                                >
                                  {getCountdownLabel(ps, sec.key)}
                                </span>
                              </div>

                              {sec.key !== 'completed' && isSupervisor && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkComplete(ps)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold transition shadow-xs whitespace-nowrap"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  Mark Done
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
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
