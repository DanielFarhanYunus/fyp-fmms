'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { PreventiveSchedule, Equipment } from '@/types';
import Link from 'next/link';
import { CalendarClock, Search, PlusCircle, CheckCircle2 } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { EmptyState, StatusDot, TableSkeleton } from '@/components/ui/tactile';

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
    if (confirm(`Mark "${schedule.title}" as Completed? This logs a record in equipment maintenance history.`)) {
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

  const statCards = [
    {
      key: 'all',
      label: `Total (${complianceRate}% compliant)`,
      count: totalSchedules,
      dotColor: undefined,
    },
    {
      key: 'scheduled',
      label: 'Scheduled',
      count: scheduledCount,
      dotColor: 'var(--amber-9)',
    },
    {
      key: 'in_progress',
      label: 'In progress',
      count: inProgressCount,
      dotColor: 'var(--blue-9)',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      count: overdueCount,
      dotColor: 'var(--red-9)',
    },
    {
      key: 'completed',
      label: 'Completed',
      count: completedCount,
      dotColor: 'var(--green-9)',
    },
  ];

  return (
    <Shell>
      <Header
        title="Preventive Schedules"
        subtitle="Calendar-driven preventive routines tracked separately from corrective breakdown work orders."
        actions={
          isSupervisor ? (
            <Link href="/preventive/new" className="tactile-btn-primary">
              <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>New schedule</span>
            </Link>
          ) : undefined
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map((card, idx) => {
            const active = statusFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() =>
                  setStatusFilter(card.key !== 'all' && active ? 'all' : card.key)
                }
                className={`surface-raised tactile-card !p-4 text-left transition-all duration-[var(--dur-hover)] active:scale-[0.99] ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                } ${active ? '!bg-[var(--ink-2)] dark:!bg-[var(--ink-3)] ring-1 ring-[var(--ink-12)]' : ''}`}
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

        {/* Search & Filters */}
        <div className="surface-raised tactile-card !p-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-10)] pointer-events-none"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search routines by title, equipment, or description…"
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
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>

              <select
                value={frequencyFilter}
                onChange={(e) => setFrequencyFilter(e.target.value)}
                aria-label="Filter by Frequency"
                className="tactile-well !w-auto min-w-[130px]"
              >
                <option value="all">All frequencies</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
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
            </div>
          </div>
        </div>

        {/* Schedules Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-11)]">
            <span className="tabular-nums">{filteredSchedules.length} preventive schedules</span>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
              Calendar interval register
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : filteredSchedules.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No preventive routines found"
              description="Adjust search filters or create a new recurring preventive schedule."
            />
          ) : (
            <div className="tactile-table-shell surface-raised overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                    <th className="py-2 px-4 font-medium">Routine</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Equipment</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Interval</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Assignee</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Status</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Next due</th>
                    {isSupervisor && (
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)] w-[1%]">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                  {filteredSchedules.map((ps) => {
                    const isOverdue = ps.status === 'overdue';
                    const isCompleted = ps.status === 'completed';
                    return (
                      <tr
                        key={ps.id}
                        className="h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                      >
                        <td className="py-2.5 px-4 max-w-[260px]">
                          <div className="text-[var(--ink-12)] font-medium truncate" title={ps.title}>
                            {ps.title}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] truncate max-w-[160px]">
                          {ps.equipment?.name || 'Machine'}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] capitalize whitespace-nowrap">
                          {ps.frequency}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] truncate max-w-[150px]">
                          {ps.assignee?.full_name || 'Unassigned'}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                          <StatusDot
                            tone={getStatusTone(ps.status)}
                            label={formatStatusLabel(ps.status)}
                          />
                        </td>
                        <td
                          className={`py-2.5 px-4 border-l-[0.5px] border-[var(--line)] tabular-nums whitespace-nowrap ${
                            isOverdue ? 'text-[var(--red-11)]' : 'text-[var(--ink-11)]'
                          }`}
                        >
                          {formatDate(ps.next_due_date)}
                        </td>
                        {isSupervisor && (
                          <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] whitespace-nowrap">
                            {!isCompleted ? (
                              <button
                                type="button"
                                onClick={() => handleMarkComplete(ps)}
                                className="tactile-pill !h-[var(--control-h-inline)] !px-2.5 !text-[var(--text-meta)]"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--green-11)]" strokeWidth={1.8} aria-hidden="true" />
                                <span>Complete</span>
                              </button>
                            ) : (
                              <span className="text-[var(--text-meta)] text-[var(--ink-10)]">Logged</span>
                            )}
                          </td>
                        )}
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

export default function PreventiveSchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[var(--text-body)] text-[var(--ink-10)]">
          Loading schedules…
        </div>
      }
    >
      <PreventiveScheduleContent />
    </Suspense>
  );
}
