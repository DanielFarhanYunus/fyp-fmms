'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { dataProvider } from '@/lib/data-provider';
import {
  WorkOrder,
  PreventiveSchedule,
  Notification,
} from '@/types';
import Link from 'next/link';
import {
  Clock,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  PlusCircle,
  Bell,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { SupervisorAnalyticsSection } from '@/components/dashboard/supervisor-analytics-section';
import {
  CombinedMaintenanceTable,
  DashboardStatusFilter,
} from '@/components/dashboard/combined-maintenance-table';
import { CreateWorkOrderModal } from '@/components/modals/work-order-modal';
import { exportWorkOrderSummaryPDF } from '@/lib/export-pdf';
import { exportWorkOrderSummaryCSV } from '@/lib/export-csv';

export default function SupervisorDashboardPage() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [preventiveSchedules, setPreventiveSchedules] = useState<PreventiveSchedule[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<DashboardStatusFilter>('all');
  const [showCreateWoModal, setShowCreateWoModal] = useState(false);
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);

  const loadData = async () => {
    const [wo, ps, notifs] = await Promise.all([
      dataProvider.getWorkOrders(),
      dataProvider.getPreventiveSchedules(),
      dataProvider.getNotifications(),
    ]);

    setWorkOrders(wo);
    setPreventiveSchedules(ps);
    setNotifications(notifs.slice(0, 6));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const counts = useMemo(() => {
    const now = Date.now();
    const pending = workOrders.filter((w) => w.status === 'pending').length;
    const inProgress = workOrders.filter((w) => w.status === 'in_progress').length;
    const completed = workOrders.filter((w) => w.status === 'completed').length;

    const overdueWO = workOrders.filter((w) => {
      if (w.status === 'completed') return false;
      const due = new Date(w.due_date).getTime();
      return !Number.isNaN(due) && due < now;
    }).length;

    const overduePM = preventiveSchedules.filter((p) => {
      if (p.status === 'completed') return false;
      if (p.status === 'overdue') return true;
      const due = new Date(p.next_due_date).getTime();
      return !Number.isNaN(due) && due < now;
    }).length;

    const approachingSoon = workOrders.filter((w) => {
      if (w.status !== 'in_progress') return false;
      const due = new Date(w.due_date).getTime();
      return !Number.isNaN(due) && due >= now && due - now <= 3 * 86400000;
    }).length;

    return {
      pending,
      inProgress,
      completed,
      overdueTotal: overdueWO + overduePM,
      overdueWO,
      overduePM,
      approachingSoon,
    };
  }, [workOrders, preventiveSchedules]);

  const handleCardFilter = (target: DashboardStatusFilter) => {
    setStatusFilter((prev) => (prev === target ? 'all' : target));
  };

  const kpiCards: Array<{
    key: DashboardStatusFilter;
    label: string;
    value: number;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    accentBg: string;
    accentText: string;
    activeRing: string;
    dot: string;
  }> = [
    {
      key: 'pending',
      label: 'Pending Work Orders',
      value: counts.pending,
      hint: 'Awaiting assignment or start',
      icon: Clock,
      accentBg: 'bg-rose-500/15 border-rose-500/30',
      accentText: 'text-rose-700 dark:text-rose-400',
      activeRing: 'ring-2 ring-rose-500 border-rose-500/50',
      dot: 'bg-rose-500',
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      value: counts.inProgress,
      hint:
        counts.approachingSoon > 0
          ? `${counts.approachingSoon} approaching deadline`
          : 'Active corrective repairs',
      icon: Activity,
      accentBg: 'bg-amber-500/15 border-amber-500/35',
      accentText: 'text-amber-800 dark:text-amber-300',
      activeRing: 'ring-2 ring-amber-500 border-amber-500/50',
      dot: 'bg-amber-500',
    },
    {
      key: 'completed',
      label: 'Completed On Time',
      value: counts.completed,
      hint: 'Verified & logged in audit trail',
      icon: CheckCircle2,
      accentBg: 'bg-emerald-500/15 border-emerald-500/35',
      accentText: 'text-emerald-800 dark:text-emerald-300',
      activeRing: 'ring-2 ring-emerald-600 border-emerald-500/50',
      dot: 'bg-emerald-500',
    },
    {
      key: 'overdue',
      label: 'Overdue Alerts',
      value: counts.overdueTotal,
      hint: `${counts.overdueWO} corrective • ${counts.overduePM} preventive PM`,
      icon: AlertTriangle,
      accentBg: 'bg-rose-500/15 border-rose-500/40',
      accentText: 'text-rose-800 dark:text-rose-300',
      activeRing: 'ring-2 ring-rose-600 border-rose-500/60',
      dot: 'bg-rose-600',
    },
  ];

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Supervisor Operations Dashboard"
        subtitle="AMKOR Technology Malaysia — Facilities Maintenance Overview (Corrective & Preventive)"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reports"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] glass-control hover:bg-white dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-xl transition-colors duration-150"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              Generate Reports
            </Link>
            <button
              type="button"
              onClick={() => setShowCreateWoModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold rounded-xl shadow-sm transition-colors duration-150"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              New Work Order
            </button>
          </div>
        }
      />

      <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] w-full mx-auto">
        {/* ROW 1: Interactive Glassy Summary Cards (Click to Filter Combined Table) */}
        <section aria-label="Maintenance Summary Metrics">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              const isActive = statusFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => handleCardFilter(card.key)}
                  aria-pressed={isActive}
                  className={`text-left glass-card summary-card-lift p-5 min-h-[120px] flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    isActive ? card.activeRing : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {card.label}
                    </span>
                    <span className={`p-2 rounded-xl border ${card.accentBg} ${card.accentText}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-2 w-full">
                    <div>
                      <div className="text-3xl font-mono font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                        {loading ? '—' : card.value}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${card.dot}`} aria-hidden="true" />
                        <span>{card.hint}</span>
                      </p>
                    </div>
                    {isActive && (
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex-shrink-0">
                        Filtered
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ROW 2: Data Visualization Charts (Maintenance Trends + Equipment Downtime + Breakdowns) */}
        <SupervisorAnalyticsSection key={analyticsRefreshKey} />

        {/* ROW 3: Combined Corrective + Preventive Operations Table */}
        <CombinedMaintenanceTable
          workOrders={workOrders}
          schedules={preventiveSchedules}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          canExport
          onExportPDF={(filteredWOs) =>
            exportWorkOrderSummaryPDF(filteredWOs, {
              status: statusFilter === 'all' ? 'All Statuses' : statusFilter,
            })
          }
          onExportCSV={(filteredWOs) => exportWorkOrderSummaryCSV(filteredWOs)}
          title="Combined Corrective Work Orders & Preventive Schedules"
          subtitle="All facilities equipment maintenance in one view — click summary cards above or search below to filter"
        />

        {/* In-App Notifications Summary (In-App Only) */}
        <section className="glass-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30">
                <Bell className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-100">
                Recent In-App Notifications
              </h3>
            </div>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-[#0B4A8B] dark:text-[#C9A55C] hover:underline py-1"
            >
              All Notifications &rarr;
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400 py-4 text-center">
              No in-app notifications yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {notifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-xl glass-control text-xs"
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {n.title}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-xs mt-1 line-clamp-2">
                    {n.message}
                  </p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-mono">
                    {formatDate(n.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <CreateWorkOrderModal
        open={showCreateWoModal}
        onClose={() => setShowCreateWoModal(false)}
        onCreated={async () => {
          await loadData();
          setAnalyticsRefreshKey((k) => k + 1);
        }}
      />
    </Shell>
  );
}
