'use client';

import React, { useEffect, useState } from 'react';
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
  Wrench,
  CalendarClock,
  FileSpreadsheet,
  PlusCircle,
  Layers,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { SupervisorAnalyticsSection } from '@/components/dashboard/supervisor-analytics-section';
import { CreateWorkOrderModal } from '@/components/modals/work-order-modal';

export default function SupervisorDashboardPage() {
  const [recentWorkOrders, setRecentWorkOrders] = useState<WorkOrder[]>([]);
  const [upcomingPreventive, setUpcomingPreventive] = useState<PreventiveSchedule[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateWoModal, setShowCreateWoModal] = useState(false);
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);

  const loadData = async () => {
    const [wo, ps, notifs] = await Promise.all([
      dataProvider.getWorkOrders(),
      dataProvider.getPreventiveSchedules(),
      dataProvider.getNotifications(),
    ]);

    setRecentWorkOrders(wo.slice(0, 5));
    setUpcomingPreventive(
      ps
        .filter((p) => p.status !== 'completed')
        .sort((a, b) => new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime())
        .slice(0, 5)
    );
    setNotifications(notifs.slice(0, 5));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Supervisor Operations Dashboard"
        subtitle="AMKOR Semiconductor Facilities — Global Corrective & Preventive Overview"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reports"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Generate Reports
            </Link>
            <button
              type="button"
              onClick={() => setShowCreateWoModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
              New Work Order
            </button>
          </div>
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Core Rule Notice */}
        <div className="bg-emerald-950/95 dark:bg-gradient-to-r dark:from-emerald-950/80 dark:to-[#111827] text-emerald-100 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-xs border border-emerald-800/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Unified Maintenance Governance (PRD v1.3)
              </h3>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Monitoring <strong>Corrective Work Orders</strong> (triggered by machine incident reports) alongside separate <strong>Preventive Schedules</strong> (calendar-driven).
              </p>
            </div>
          </div>
          <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide font-mono">
            FACTORY CLEANROOM
          </span>
        </div>

        {/* SECTION 2.6.2 & 2.6.4: Interactive Data Visualization & Recharts Section */}
        <SupervisorAnalyticsSection key={analyticsRefreshKey} />

        {/* TWO-COLUMN DETAIL TABLES: Latest Work Orders & Upcoming Preventive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Latest Work Orders (Corrective) */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  Latest Corrective Work Orders
                </h3>
              </div>
              <Link
                href="/work-orders"
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentWorkOrders.map((wo) => (
                <Link
                  key={wo.id}
                  href={`/work-orders/${wo.id}`}
                  className="p-4 block hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {wo.title}
                    </h4>
                    <span
                      className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded border flex-shrink-0 ${getStatusBadgeClass(
                        wo.status
                      )}`}
                    >
                      {formatStatusLabel(wo.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {wo.equipment?.name || 'Semiconductor Unit'}
                    </span>
                    <span>Assignee: {wo.assignee?.full_name || 'Unassigned'}</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">
                    Due: {formatDate(wo.due_date)}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming Preventive Schedules */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  Next Scheduled Preventive Maintenance
                </h3>
              </div>
              <Link
                href="/preventive"
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                View schedule &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingPreventive.map((ps) => (
                <Link
                  key={ps.id}
                  href={`/preventive`}
                  className="p-4 block hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {ps.title}
                    </h4>
                    <span
                      className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded border flex-shrink-0 ${getStatusBadgeClass(
                        ps.status
                      )}`}
                    >
                      {formatStatusLabel(ps.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {ps.equipment?.name || 'Machine'} &bull;{' '}
                      <span className="uppercase font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                        {ps.frequency}
                      </span>
                    </span>
                    <span className="font-mono">Due: {formatDate(ps.next_due_date)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* LATEST NOTIFICATIONS SNIPPET */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              Recent In-App Supervisor Broadcasts
            </h3>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              All Notifications &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#1E293B]/60 text-xs"
              >
                <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-1">{n.title}</div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] mt-1 line-clamp-2">{n.message}</p>
                <div className="text-[10px] text-slate-400 mt-2 font-mono">
                  {formatDate(n.created_at)}
                </div>
              </div>
            ))}
          </div>
        </div>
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
