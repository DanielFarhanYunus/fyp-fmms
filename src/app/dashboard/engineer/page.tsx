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

export default function EngineerDashboardPage() {
  const { user } = useAuth();
  const [myWorkOrders, setMyWorkOrders] = useState<WorkOrder[]>([]);
  const [mySchedules, setMySchedules] = useState<PreventiveSchedule[]>([]);
  const [myNotifications, setMyNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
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
    }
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
        subtitle={`Active Assigned Operations for ${user?.full_name?.replace('[DEMO] ', '') || 'Engineer'}`}
        actions={
          <Link
            href="/requests/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Submit Incident Report
          </Link>
        }
      />

      <div className="p-6 space-y-6">
        {/* Role Scope Notice */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-xl flex items-center justify-between shadow-xs border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/30 text-emerald-400 rounded-lg">
              <Layers className="w-5 h-5" />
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
          <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
            ENGINEER SCOPE
          </span>
        </div>

        {/* STATS OVERVIEW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between text-amber-700">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Orders</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-amber-900">{pendingCount}</span>
              <span className="text-[11px] text-amber-700 font-medium">Awaiting start</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between text-blue-700">
              <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
              <Activity className="w-4 h-4 text-blue-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-blue-900">{inProgressCount}</span>
              <span className="text-[11px] text-blue-700 font-medium">Under active repair</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between text-emerald-700">
              <span className="text-xs font-semibold uppercase tracking-wider">Completed Orders</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-900">{completedCount}</span>
              <span className="text-[11px] text-emerald-700 font-medium">History logged</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between text-slate-700">
              <span className="text-xs font-semibold uppercase tracking-wider">Assigned PM Schedules</span>
              <CalendarClock className="w-4 h-4 text-slate-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900">{mySchedules.length}</span>
              {overduePMCount > 0 && (
                <span className="text-[11px] text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded">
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
            engineerName={user.full_name?.replace('[DEMO] ', '')}
          />
        )}

        {/* TWO COLUMNS: My Corrective Work Orders & My Preventive Schedules */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Assigned Work Orders */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  My Corrective Work Orders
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
              {myWorkOrders.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No work orders currently assigned to you.
                </div>
              ) : (
                myWorkOrders.map((wo) => (
                  <div key={wo.id} className="p-4 hover:bg-slate-50/80 transition">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="text-xs font-bold text-slate-900 hover:text-emerald-700 line-clamp-1"
                      >
                        {wo.title}
                      </Link>
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          wo.status
                        )}`}
                      >
                        {formatStatusLabel(wo.status)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {wo.description}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-700">
                        {wo.equipment?.name?.replace('[DEMO] ', '') || 'Equipment'} &bull;{' '}
                        {wo.equipment?.location}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Due: {formatDate(wo.due_date)}</span>
                        <Link
                          href={`/work-orders/${wo.id}`}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded text-[11px] transition"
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
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  My Preventive Schedules (Separate Calendar Table)
                </h3>
              </div>
              <Link
                href="/preventive"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                All schedules &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {mySchedules.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No preventive routines assigned.
                </div>
              ) : (
                mySchedules.map((ps) => (
                  <div key={ps.id} className="p-4 hover:bg-slate-50/80 transition">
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

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {ps.description}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-700">
                        {ps.equipment?.name?.replace('[DEMO] ', '')} &bull;{' '}
                        <span className="uppercase font-bold text-emerald-700">
                          {ps.frequency}
                        </span>
                      </span>
                      <span className="font-mono text-slate-600">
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
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-700" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                My Maintenance Alerts (Before & After Routine Notifications)
              </h3>
            </div>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              View all notifications &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {myNotifications.map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 text-xs"
              >
                <div className="font-bold text-slate-900">{n.title}</div>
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
