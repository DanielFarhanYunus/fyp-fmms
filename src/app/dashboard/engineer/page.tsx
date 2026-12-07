'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, PreventiveSchedule, Notification } from '@/types';
import Link from 'next/link';
import {
  Wrench,
  CalendarClock,
  Bell,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  Activity,
  Layers,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { EngineerAnalyticsSection } from '@/components/dashboard/engineer-analytics-section';
import { SubmitRequestModal } from '@/components/modals/request-modal';

export default function EngineerDashboardPage() {
  const { user } = useAuth();
  const [myWorkOrders, setMyWorkOrders] = useState<WorkOrder[]>([]);
  const [mySchedules, setMySchedules] = useState<PreventiveSchedule[]>([]);
  const [myNotifications, setMyNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const loadData = async () => {
    if (!user) return;
    const [wo, ps, notifs] = await Promise.all([
      dataProvider.getWorkOrders(user.id),
      dataProvider.getPreventiveSchedules(user.id),
      dataProvider.getNotifications(user.id),
    ]);

    setMyWorkOrders(wo);
    setMySchedules(ps);
    setMyNotifications(notifs.slice(0, 5));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const pendingCount = myWorkOrders.filter((w) => w.status === 'pending').length;
  const inProgressCount = myWorkOrders.filter((w) => w.status === 'in_progress').length;
  const completedCount = myWorkOrders.filter((w) => w.status === 'completed').length;
  const overduePMCount = mySchedules.filter((s) => s.status === 'overdue').length;

  return (
    <Shell requiredRole="engineer">
      <Header
        title="Engineer Maintenance Workspace"
        subtitle={`Active Assigned Operations for ${user?.full_name || 'Engineer'}`}
        actions={
          <button
            type="button"
            onClick={() => setShowRequestModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Submit Incident Report
          </button>
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Role Scope Notice */}
        <div className="bg-slate-900 dark:bg-gradient-to-r dark:from-emerald-950/70 dark:to-[#111827] text-slate-100 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-xs border border-slate-800 dark:border-emerald-800/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-xl">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Role Boundary: Equipment Maintenance Execution
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Showing exclusively work items assigned directly to you. You can update and revert work status with full audit logging.
              </p>
            </div>
          </div>
          <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide font-mono">
            ENGINEER SCOPE
          </span>
        </div>

        {/* STATS OVERVIEW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Orders</span>
              <Clock className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-900 dark:text-white">{pendingCount}</span>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">Awaiting start</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
              <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
              <Activity className="w-4 h-4 text-blue-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-blue-900 dark:text-white">{inProgressCount}</span>
              <span className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">Under active repair</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Completed Orders</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-emerald-900 dark:text-white">{completedCount}</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">History logged</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span className="text-xs font-semibold uppercase tracking-wider">Assigned PM Schedules</span>
              <CalendarClock className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{mySchedules.length}</span>
              {overduePMCount > 0 && (
                <span className="text-[11px] text-rose-700 dark:text-rose-300 font-mono font-bold bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-1.5 py-0.5 rounded">
                  {overduePMCount} Overdue
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 2.6.2: Engineer Scoped Performance & Maintenance Analytics */}
        {user && (
          <EngineerAnalyticsSection
            engineerId={user.id}
            engineerName={user.full_name}
          />
        )}

        {/* TWO COLUMNS: My Corrective Work Orders & My Preventive Schedules */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Assigned Work Orders */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  My Corrective Work Orders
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
              {myWorkOrders.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No work orders currently assigned to you.
                </div>
              ) : (
                myWorkOrders.map((wo) => (
                  <div key={wo.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 line-clamp-1"
                      >
                        {wo.title}
                      </Link>
                      <span
                        className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded border flex-shrink-0 ${getStatusBadgeClass(
                          wo.status
                        )}`}
                      >
                        {formatStatusLabel(wo.status)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {wo.description}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {wo.equipment?.name || 'Equipment'} &bull;{' '}
                        {wo.equipment?.location}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-mono">Due: {formatDate(wo.due_date)}</span>
                        <Link
                          href={`/work-orders/${wo.id}`}
                          className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 font-bold rounded text-[11px] transition"
                        >
                          Update Status &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* My Assigned Preventive Maintenance Schedules */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  My Preventive Schedules (Separate Calendar Table)
                </h3>
              </div>
              <Link
                href="/preventive"
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                All schedules &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mySchedules.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No preventive routines assigned.
                </div>
              ) : (
                mySchedules.map((ps) => (
                  <div key={ps.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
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

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {ps.description}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {ps.equipment?.name} &bull;{' '}
                        <span className="uppercase font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {ps.frequency}
                        </span>
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        Next Due: {formatDate(ps.next_due_date)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* My In-App Notifications */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                My Maintenance Alerts (Before &amp; After Routine Notifications)
              </h3>
            </div>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              View all notifications &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {myNotifications.map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#1E293B]/60 text-xs"
              >
                <div className="font-bold text-slate-900 dark:text-slate-100">{n.title}</div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] mt-1 line-clamp-2">{n.message}</p>
                <div className="text-[10px] text-slate-400 mt-2 font-mono">
                  {formatDate(n.created_at)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SubmitRequestModal
        open={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        onCreated={loadData}
      />
    </Shell>
  );
}
