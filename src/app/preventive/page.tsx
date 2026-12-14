'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { PreventiveSchedule, Equipment, ScheduleFrequency, ScheduleStatus } from '@/types';
import Link from 'next/link';
import {
  CalendarClock,
  Search,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreatePreventiveModal } from '@/components/modals/preventive-modal';

function PreventiveScheduleContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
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
    if (confirm(`Mark "${schedule.title}" as Completed? This will log a record in equipment maintenance history.`)) {
      await dataProvider.updatePreventiveSchedule(
        schedule.id,
        { status: 'completed' },
        user.id
      );
      await loadData();
    }
  };

  const totalSchedules = schedules.length;
  const scheduledCount = schedules.filter((s) => s.status === 'scheduled').length;
  const inProgressCount = schedules.filter((s) => s.status === 'in_progress').length;
  const overdueCount = schedules.filter((s) => s.status === 'overdue').length;
  const completedCount = schedules.filter((s) => s.status === 'completed').length;
  const complianceRate =
    totalSchedules > 0 ? Math.round((completedCount / totalSchedules) * 100) : 0;

  const getDaysUntilDue = (dueDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const dueSoonCount = schedules.filter((s) => {
    if (s.status === 'completed' || s.status === 'overdue') return false;
    const days = getDaysUntilDue(s.next_due_date);
    return days >= 0 && days <= 3;
  }).length;

  const filteredSchedules = schedules
    .filter((s) => {
      const matchesSearch =
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.equipment?.name && s.equipment.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'urgent'
          ? s.status === 'overdue' ||
            (s.status !== 'completed' && getDaysUntilDue(s.next_due_date) <= 3)
          : s.status === statusFilter);
      const matchesFrequency = frequencyFilter === 'all' || s.frequency === frequencyFilter;
      const matchesEquipment = equipmentFilter === 'all' || s.equipment_id === equipmentFilter;

      return matchesSearch && matchesStatus && matchesFrequency && matchesEquipment;
    })
    .sort((a, b) => {
      // Surface urgent / overdue / soonest due dates first, completed at bottom
      const rank = (s: PreventiveSchedule) => {
        if (s.status === 'completed') return 3;
        const d = getDaysUntilDue(s.next_due_date);
        if (s.status === 'overdue' || d < 0) return 0;
        if (d <= 3) return 1;
        return 2;
      };
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
      return new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime();
    });

  return (
    <Shell>
      <Header
        title="Preventive Maintenance Schedules"
        subtitle="Dedicated calendar routine management for semiconductor equipment reliability"
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-lg hover:bg-[#B69147] transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
              New PM Schedule
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'all'
                ? 'border-[#0B1F3F] ring-1 ring-[#0B1F3F]/30 dark:border-[#C9A55C] dark:ring-[#C9A55C]/30'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C] dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total PM</span>
              <CalendarClock className="w-4 h-4 text-slate-400 group-hover:text-[#0B1F3F] dark:group-hover:text-[#C9A55C] transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{totalSchedules}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{complianceRate}% compliant</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'scheduled' ? 'all' : 'scheduled')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'scheduled'
                ? 'border-[#0B1F3F] ring-1 ring-[#0B1F3F]/30 dark:border-[#C9A55C] dark:ring-[#C9A55C]/30'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C] dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="text-[11px] font-bold uppercase tracking-wider">Scheduled</span>
              <Calendar className="w-4 h-4 text-slate-400 group-hover:text-[#0B1F3F] dark:group-hover:text-[#C9A55C] transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{scheduledCount}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Upcoming checks</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'in_progress' ? 'all' : 'in_progress')}
            className={`text-left glass-card glass-card-hover p-4 transition group ${
              statusFilter === 'in_progress'
                ? 'border-amber-500 ring-2 ring-amber-500/30'
                : ''
            }`}
          >
            <div className="flex items-center justify-between text-amber-800 dark:text-amber-300">
              <span className="text-[11px] font-bold uppercase tracking-wider">In Progress</span>
              <Clock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{inProgressCount}</span>
              <span className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">Ongoing servicing</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'overdue' ? 'all' : 'overdue')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'overdue'
                ? 'border-rose-500 ring-1 ring-rose-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-rose-700 dark:text-rose-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Overdue</span>
              <AlertTriangle className="w-4 h-4 text-rose-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-rose-900 dark:text-white">{overdueCount}</span>
              <span className="text-[11px] text-rose-700 dark:text-rose-400 font-medium">Immediate attention</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group col-span-2 sm:col-span-1 ${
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
              <span className="text-2xl font-mono font-bold text-emerald-900 dark:text-white">{completedCount}</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">Compliant</span>
            </div>
          </button>
        </div>

        {/* Core Differentiation Notice */}
        <div className="bg-gradient-to-r from-[#0E2A57] to-[#0B1F3F] text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm border border-[#C9A55C]/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 border border-[#C9A55C]/40 rounded-xl text-[#C9A55C]">
              <CalendarClock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Dedicated Preventive Maintenance Table (`preventive_schedules`)
              </h3>
              <p className="text-xs text-blue-100/80 mt-0.5">
                Separate from Work Orders: Triggered by scheduled calendar intervals (Weekly, Monthly, Quarterly, Yearly) — NOT by breakdown incident reports.
              </p>
            </div>
          </div>
          <span className="bg-[#C9A55C] text-[#0B1F3F] text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide font-mono">
            PREVENTIVE TABLE
          </span>
        </div>

        {/* Filters and Search */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search preventive schedules by routine title, equipment, description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-[#C9A55C] outline-none"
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
                <option value="urgent">Urgent (Overdue / Due ≤ 3d)</option>
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>

              <select
                value={frequencyFilter}
                onChange={(e) => setFrequencyFilter(e.target.value)}
                aria-label="Filter by Frequency"
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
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
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* High-Visibility Urgent Due Date Banner (Overdue / Due Within 3 Days) */}
        {(overdueCount > 0 || dueSoonCount > 0) && (
          <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-600 text-white flex-shrink-0 shadow-xs">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-rose-900 dark:text-rose-200 tracking-tight">
                  Urgent PM Due Alert &mdash; Immediate Action Required
                </h3>
                <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5">
                  {overdueCount > 0 && (
                    <span className="font-bold">{overdueCount} Overdue</span>
                  )}
                  {overdueCount > 0 && dueSoonCount > 0 && ' · '}
                  {dueSoonCount > 0 && (
                    <span className="font-bold text-amber-800 dark:text-amber-300">
                      {dueSoonCount} Due within 3 days
                    </span>
                  )}{' '}
                  &mdash; sorted automatically to the top of the register below.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === 'urgent' ? 'all' : 'urgent')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex-shrink-0 ${
                statusFilter === 'urgent'
                  ? 'bg-[#0B1F3F] text-white'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              {statusFilter === 'urgent' ? 'Show All Schedules' : 'View Urgent Only'}
            </button>
          </div>
        )}

        {/* Schedules Table */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>Showing {filteredSchedules.length} Preventive Maintenance Schedules</span>
            <span className="text-[11px] text-slate-400 font-mono">Sorted by Due Urgency</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredSchedules.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                No preventive routines match your filter criteria.
              </div>
            ) : (
              filteredSchedules.map((ps) => {
                const isCompleted = ps.status === 'completed';
                const daysUntil = getDaysUntilDue(ps.next_due_date);
                const isOverdue = !isCompleted && (ps.status === 'overdue' || daysUntil < 0);
                const isDueSoon = !isCompleted && !isOverdue && daysUntil <= 3;

                const dueBadgeText = isCompleted
                  ? 'COMPLETED'
                  : isOverdue
                  ? daysUntil < 0
                    ? `OVERDUE · ${Math.abs(daysUntil)}D LATE`
                    : 'OVERDUE'
                  : daysUntil === 0
                  ? 'DUE TODAY'
                  : daysUntil === 1
                  ? 'DUE TOMORROW'
                  : `DUE IN ${daysUntil} DAYS`;

                const rowBorderClass = isOverdue
                  ? 'border-l-4 border-l-rose-600 bg-rose-50/35 dark:bg-rose-950/15'
                  : isDueSoon
                  ? 'border-l-4 border-l-amber-500 bg-amber-50/35 dark:bg-amber-950/15'
                  : isCompleted
                  ? 'border-l-4 border-l-emerald-500'
                  : 'border-l-4 border-l-[#0B1F3F] dark:border-l-[#C9A55C]';

                const dueBoxClass = isOverdue
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100'
                  : isDueSoon
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100'
                  : isCompleted
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                  : 'bg-[#F9F6EF] dark:bg-[#1E293B] border-[#DDD5C5] dark:border-slate-700 text-[#0B1F3F] dark:text-white';

                const duePillClass = isOverdue
                  ? 'bg-rose-600 text-white'
                  : isDueSoon
                  ? 'bg-amber-500 text-slate-950'
                  : isCompleted
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#0B1F3F] text-[#F9F6EF] dark:bg-[#C9A55C] dark:text-[#0B1F3F]';

                return (
                  <div
                    key={ps.id}
                    className={`p-4 sm:p-5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${rowBorderClass}`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            ps.status
                          )}`}
                        >
                          {formatStatusLabel(ps.status)}
                        </span>
                        <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C] border border-[#0B1F3F]/20 dark:border-[#C9A55C]/35">
                          {ps.frequency}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">{ps.title}</h4>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{ps.description}</p>

                      <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {ps.equipment?.name || 'Facilities Equipment'}
                        </span>
                        <span>&bull;</span>
                        <span>Assignee: <strong className="text-slate-700 dark:text-slate-200">{ps.assignee?.full_name || 'Unassigned'}</strong></span>
                      </div>
                    </div>

                    {/* Prominent Next Due Date Callout + Action */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto flex-shrink-0">
                      <div
                        className={`px-4 py-2.5 rounded-xl border-2 min-w-[205px] flex flex-col justify-center shadow-xs ${dueBoxClass}`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider opacity-75">
                            {isOverdue ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                            ) : (
                              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            Next Due Date
                          </span>
                          <span className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full tracking-wide ${duePillClass}`}>
                            {dueBadgeText}
                          </span>
                        </div>
                        <div className="text-base sm:text-lg font-mono font-extrabold tracking-tight leading-tight">
                          {formatDate(ps.next_due_date)}
                        </div>
                      </div>

                      {!isCompleted && isSupervisor && (
                        <button
                          type="button"
                          onClick={() => handleMarkComplete(ps)}
                          className="px-4 py-3 bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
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

