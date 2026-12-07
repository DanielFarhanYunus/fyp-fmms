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

  const filteredSchedules = schedules.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (s.equipment?.name && s.equipment.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesFrequency = frequencyFilter === 'all' || s.frequency === frequencyFilter;
    const matchesEquipment = equipmentFilter === 'all' || s.equipment_id === equipmentFilter;

    return matchesSearch && matchesStatus && matchesFrequency && matchesEquipment;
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition shadow-xs"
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
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total PM</span>
              <CalendarClock className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition" aria-hidden="true" />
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
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="text-[11px] font-bold uppercase tracking-wider">Scheduled</span>
              <Calendar className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{scheduledCount}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Upcoming checks</span>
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
              <Clock className="w-4 h-4 text-blue-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-blue-900 dark:text-white">{inProgressCount}</span>
              <span className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">Ongoing servicing</span>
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
        <div className="bg-emerald-950/95 dark:bg-gradient-to-r dark:from-emerald-950/80 dark:to-[#111827] text-emerald-100 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-xs border border-emerald-800/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400">
              <CalendarClock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Dedicated Preventive Maintenance Table (`preventive_schedules`)
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Separate from Work Orders: Triggered by scheduled calendar intervals (Weekly, Monthly, Quarterly, Yearly) — NOT by breakdown incident reports.
              </p>
            </div>
          </div>
          <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide font-mono">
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

        {/* Schedules Table */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>Showing {filteredSchedules.length} Preventive Maintenance Schedules</span>
            <span className="text-[11px] text-slate-400 font-mono">AMKOR Semiconductor PM Register</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredSchedules.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                No preventive routines match your filter criteria.
              </div>
            ) : (
              filteredSchedules.map((ps) => {
                const isOverdue = ps.status === 'overdue';
                const isCompleted = ps.status === 'completed';
                return (
                  <div
                    key={ps.id}
                    className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            ps.status
                          )}`}
                        >
                          {formatStatusLabel(ps.status)}
                        </span>
                        <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/35">
                          {ps.frequency}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ps.title}</h4>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{ps.description}</p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {ps.equipment?.name || 'Machine'}
                        </span>
                        <span>&bull;</span>
                        <span>Assignee: {ps.assignee?.full_name || 'Unassigned'}</span>
                        <span>&bull;</span>
                        <span
                          className={`font-mono font-bold ${
                            isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Next Due Date: {formatDate(ps.next_due_date)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                      {!isCompleted && isSupervisor && (
                        <button
                          type="button"
                          onClick={() => handleMarkComplete(ps)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition flex items-center gap-1.5 shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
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

