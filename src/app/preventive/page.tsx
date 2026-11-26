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
            <Link
              href="/preventive/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New PM Schedule
            </Link>
          ) : undefined
        }
      />

      <div className="p-6 space-y-6">
        {/* Core Differentiation Notice */}
        <div className="bg-emerald-950 text-emerald-100 p-4 rounded-xl flex items-center justify-between shadow-xs border border-emerald-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-800 rounded-lg text-emerald-300">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Dedicated Preventive Maintenance Table (`preventive_schedules`)
              </h3>
              <p className="text-xs text-emerald-300/90 mt-0.5">
                Separate from Work Orders: Triggered by scheduled calendar intervals (Weekly, Monthly, Quarterly, Yearly) — NOT by breakdown incident reports.
              </p>
            </div>
          </div>
          <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
            PREVENTIVE TABLE
          </span>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search preventive schedules by routine title, equipment, description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>

              {/* Frequency Filter */}
              <select
                value={frequencyFilter}
                onChange={(e) => setFrequencyFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Frequencies</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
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
            </div>
          </div>
        </div>

        {/* Schedules Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Showing {filteredSchedules.length} Preventive Maintenance Schedules</span>
            <span className="text-[11px] text-slate-400">AMKOR Semiconductor PM Register</span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredSchedules.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No preventive routines match your filter criteria.
              </div>
            ) : (
              filteredSchedules.map((ps) => {
                const isOverdue = ps.status === 'overdue';
                const isCompleted = ps.status === 'completed';
                return (
                  <div
                    key={ps.id}
                    className="p-4 hover:bg-slate-50/70 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                            ps.status
                          )}`}
                        >
                          {formatStatusLabel(ps.status)}
                        </span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {ps.frequency}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900">{ps.title}</h4>

                      <p className="text-xs text-slate-600 line-clamp-2">{ps.description}</p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {ps.equipment?.name?.replace('[DEMO] ', '') || 'Machine'}
                        </span>
                        <span>&bull;</span>
                        <span>Assignee: {ps.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned'}</span>
                        <span>&bull;</span>
                        <span
                          className={`font-mono font-bold ${
                            isOverdue ? 'text-rose-600' : 'text-slate-700'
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
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition flex items-center gap-1 shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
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

