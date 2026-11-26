'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { dataProvider } from '@/lib/data-provider';
import {
  DashboardMetrics,
  WorkOrder,
  PreventiveSchedule,
  Equipment,
  Notification,
} from '@/types';
import Link from 'next/link';
import {
  Wrench,
  CalendarClock,
  Cpu,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet,
  PlusCircle,
  Activity,
  Layers,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { SupervisorAnalyticsSection } from '@/components/dashboard/supervisor-analytics-section';

export default function SupervisorDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentWorkOrders, setRecentWorkOrders] = useState<WorkOrder[]>([]);
  const [upcomingPreventive, setUpcomingPreventive] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [m, wo, ps, eq, notifs] = await Promise.all([
        dataProvider.getDashboardMetrics(),
        dataProvider.getWorkOrders(),
        dataProvider.getPreventiveSchedules(),
        dataProvider.getEquipment(),
        dataProvider.getNotifications(),
      ]);

      setMetrics(m);
      setRecentWorkOrders(wo.slice(0, 5));
      setUpcomingPreventive(
        ps
          .filter((p) => p.status !== 'completed')
          .sort((a, b) => new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime())
          .slice(0, 5)
      );
      setEquipmentList(eq);
      setNotifications(notifs.slice(0, 5));
      setLoading(false);
    }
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              Generate Reports
            </Link>
            <Link
              href="/work-orders/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Work Order
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Core Rule Notice */}
        <div className="bg-emerald-950 text-emerald-100 p-4 rounded-xl flex items-center justify-between shadow-xs border border-emerald-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-800/80 rounded-lg text-emerald-300">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Unified Maintenance Governance (PRD v1.3)
              </h3>
              <p className="text-xs text-emerald-300/90 mt-0.5">
                Monitoring <strong>Corrective Work Orders</strong> (triggered by machine incident reports) alongside separate <strong>Preventive Schedules</strong> (calendar-driven).
              </p>
            </div>
          </div>
          <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
            FACTORY CLEANROOM
          </span>
        </div>

        {/* METRICS ROW 1: Corrective Maintenance (Work Orders) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-700" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                1. Corrective Maintenance (Work Orders)
              </h2>
            </div>
            <Link
              href="/work-orders"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              View all orders &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/work-orders"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Work Orders</span>
                <Wrench className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {metrics?.correctiveWorkOrders.total ?? 0}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">All recorded</span>
              </div>
            </Link>

            <Link
              href="/work-orders?status=pending"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-amber-700">
                <span className="text-xs font-semibold uppercase tracking-wider">Pending Action</span>
                <Clock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-amber-900">
                  {metrics?.correctiveWorkOrders.pending ?? 0}
                </span>
                <span className="text-[11px] text-amber-700 font-medium">Awaiting commencement</span>
              </div>
            </Link>

            <Link
              href="/work-orders?status=in_progress"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-blue-700">
                <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
                <Activity className="w-4 h-4 text-blue-500 group-hover:scale-110 transition" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-blue-900">
                  {metrics?.correctiveWorkOrders.in_progress ?? 0}
                </span>
                <span className="text-[11px] text-blue-700 font-medium">Active technician repair</span>
              </div>
            </Link>

            <Link
              href="/work-orders?status=completed"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-900">
                  {metrics?.correctiveWorkOrders.completed ?? 0}
                </span>
                <span className="text-[11px] text-emerald-700 font-medium">Passed QA inspection</span>
              </div>
            </Link>
          </div>
        </div>

        {/* METRICS ROW 2: Preventive Maintenance (Separate Table) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-emerald-700" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                2. Preventive Maintenance Schedules (Calendar Routines)
              </h2>
            </div>
            <Link
              href="/preventive"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              View schedules &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/preventive?status=scheduled"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-xs font-semibold uppercase tracking-wider">Scheduled (Upcoming)</span>
                <CalendarClock className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {metrics?.preventiveSchedules.scheduled ?? 0}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">Upcoming PM checks</span>
              </div>
            </Link>

            <Link
              href="/preventive?status=in_progress"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-blue-700">
                <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
                <Activity className="w-4 h-4 text-blue-500 group-hover:scale-110 transition" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-blue-900">
                  {metrics?.preventiveSchedules.in_progress ?? 0}
                </span>
                <span className="text-[11px] text-blue-700 font-medium">Ongoing servicing</span>
              </div>
            </Link>

            <Link
              href="/preventive?status=overdue"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-rose-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-rose-700">
                <span className="text-xs font-semibold uppercase tracking-wider">Overdue</span>
                <AlertOctagon className="w-4 h-4 text-rose-500 group-hover:scale-110 transition" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-rose-900">
                  {metrics?.preventiveSchedules.overdue ?? 0}
                </span>
                <span className="text-[11px] text-rose-700 font-medium">Immediate attention</span>
              </div>
            </Link>

            <Link
              href="/preventive?status=completed"
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-semibold uppercase tracking-wider">Completed Routine</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-900">
                  {metrics?.preventiveSchedules.completed ?? 0}
                </span>
                <span className="text-[11px] text-emerald-700 font-medium">Compliant</span>
              </div>
            </Link>
          </div>
        </div>

        {/* METRICS ROW 3: Equipment Condition Breakdown */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-700" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                3. Semiconductor Equipment Health Status
              </h2>
            </div>
            <Link
              href="/equipment"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              View equipment catalog ({metrics?.totalEquipment ?? 0}) &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link
              href="/equipment?condition=good"
              className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 transition group"
            >
              <span className="text-[11px] font-bold uppercase text-emerald-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Good
              </span>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {metrics?.equipmentByCondition.good ?? 0}
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Fully operational</p>
            </Link>

            <Link
              href="/equipment?condition=fair"
              className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-amber-500 transition group"
            >
              <span className="text-[11px] font-bold uppercase text-amber-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Fair
              </span>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {metrics?.equipmentByCondition.fair ?? 0}
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Minor wear recorded</p>
            </Link>

            <Link
              href="/equipment?condition=poor"
              className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-orange-500 transition group"
            >
              <span className="text-[11px] font-bold uppercase text-orange-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-orange-500" /> Poor
              </span>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {metrics?.equipmentByCondition.poor ?? 0}
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Pending overhaul</p>
            </Link>

            <Link
              href="/equipment?condition=out_of_service"
              className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-rose-500 transition group"
            >
              <span className="text-[11px] font-bold uppercase text-rose-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Out of Service
              </span>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {metrics?.equipmentByCondition.out_of_service ?? 0}
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">LOTO locked out</p>
            </Link>
          </div>
        </div>

        {/* SECTION 2.6.2 & 2.6.4: Interactive Data Visualization & Recharts Section */}
        <SupervisorAnalyticsSection />

        {/* TWO-COLUMN DETAIL TABLES: Latest Work Orders & Upcoming Preventive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Latest Work Orders (Corrective) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Latest Corrective Work Orders
                </h3>
              </div>
              <Link
                href="/work-orders"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentWorkOrders.map((wo) => (
                <Link
                  key={wo.id}
                  href={`/work-orders/${wo.id}`}
                  className="p-3.5 block hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {wo.title}
                    </h4>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                        wo.status
                      )}`}
                    >
                      {formatStatusLabel(wo.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                    <span className="font-medium text-slate-700">
                      {wo.equipment?.name?.replace('[DEMO] ', '') || 'Semiconductor Unit'}
                    </span>
                    <span>Assignee: {wo.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned'}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Due: {formatDate(wo.due_date)}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming Preventive Schedules */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Next Scheduled Preventive Maintenance
                </h3>
              </div>
              <Link
                href="/preventive"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                View schedule &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {upcomingPreventive.map((ps) => (
                <Link
                  key={ps.id}
                  href={`/preventive`}
                  className="p-3.5 block hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {ps.title}
                    </h4>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                        ps.status
                      )}`}
                    >
                      {formatStatusLabel(ps.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                    <span className="font-medium text-slate-700">
                      {ps.equipment?.name?.replace('[DEMO] ', '') || 'Machine'} &bull;{' '}
                      <span className="uppercase text-[10px] text-emerald-700 font-bold">
                        {ps.frequency}
                      </span>
                    </span>
                    <span>Due: {formatDate(ps.next_due_date)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* LATEST NOTIFICATIONS SNIPPET */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Recent In-App Supervisor Broadcasts
            </h3>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              All Notifications &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs"
              >
                <div className="font-bold text-slate-900 line-clamp-1">{n.title}</div>
                <p className="text-slate-600 text-[11px] mt-1 line-clamp-2">{n.message}</p>
                <div className="text-[10px] text-slate-400 mt-2 font-mono">
                  {formatDate(n.created_at)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
