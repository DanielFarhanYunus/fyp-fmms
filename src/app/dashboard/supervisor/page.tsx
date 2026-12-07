'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, PreventiveSchedule, Notification } from '@/types';
import Link from 'next/link';
import { FileSpreadsheet, PlusCircle, Wrench, CalendarClock, Bell } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { SupervisorAnalyticsSection } from '@/components/dashboard/supervisor-analytics-section';
import { EmptyState, StatusDot } from '@/components/ui/tactile';

export default function SupervisorDashboardPage() {
  const [recentWorkOrders, setRecentWorkOrders] = useState<WorkOrder[]>([]);
  const [upcomingPreventive, setUpcomingPreventive] = useState<PreventiveSchedule[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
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
    }
    loadData();
  }, []);

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Supervisor Operations Dashboard"
        subtitle="Global corrective work orders, preventive maintenance schedules, and equipment health."
        actions={
          <>
            <Link href="/reports" className="tactile-btn-secondary">
              <FileSpreadsheet className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
              <span>Export reports</span>
            </Link>
            <Link href="/work-orders/new" className="tactile-btn-primary">
              <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>New work order</span>
            </Link>
          </>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-8">
        <SupervisorAnalyticsSection />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Work Orders (max 5 rows, header outside/flush cleanly) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
                Latest corrective work orders
              </h2>
              <Link
                href="/work-orders"
                className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <div className="tactile-table-shell surface-raised h-[240px] animate-pulse bg-[var(--ink-2)]" />
            ) : recentWorkOrders.length === 0 ? (
              <EmptyState
                icon={<Wrench className="w-[18px] h-[18px]" strokeWidth={1.6} />}
                title="No corrective work orders yet"
                description="Create a work order from an incident report to assign repairs."
              />
            ) : (
              <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
                {recentWorkOrders.map((wo) => (
                  <Link
                    key={wo.id}
                    href={`/work-orders/${wo.id}`}
                    className="px-4 py-3 block transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[var(--text-body)] text-[var(--ink-12)] font-medium truncate">
                        {wo.title}
                      </span>
                      <StatusDot
                        tone={getStatusTone(wo.status)}
                        label={formatStatusLabel(wo.status)}
                        className="text-[var(--text-meta)] flex-shrink-0"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 mt-1 text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                      <span className="truncate">
                        {wo.equipment?.name || 'Equipment'} · {wo.assignee?.full_name || 'Unassigned'}
                      </span>
                      <span className="flex-shrink-0">Due {formatDate(wo.due_date)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Preventive Schedules */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
                Upcoming preventive schedules
              </h2>
              <Link
                href="/preventive"
                className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
              >
                View schedule
              </Link>
            </div>

            {loading ? (
              <div className="tactile-table-shell surface-raised h-[240px] animate-pulse bg-[var(--ink-2)]" />
            ) : upcomingPreventive.length === 0 ? (
              <EmptyState
                icon={<CalendarClock className="w-[18px] h-[18px]" strokeWidth={1.6} />}
                title="No upcoming preventive schedules"
                description="All calendar routines are completed or none are scheduled yet."
              />
            ) : (
              <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
                {upcomingPreventive.map((ps) => (
                  <Link
                    key={ps.id}
                    href="/preventive"
                    className="px-4 py-3 block transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[var(--text-body)] text-[var(--ink-12)] font-medium truncate">
                        {ps.title}
                      </span>
                      <StatusDot
                        tone={getStatusTone(ps.status)}
                        label={formatStatusLabel(ps.status)}
                        className="text-[var(--text-meta)] flex-shrink-0"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 mt-1 text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                      <span className="truncate capitalize">
                        {ps.equipment?.name || 'Machine'} · {ps.frequency}
                      </span>
                      <span className="flex-shrink-0">Due {formatDate(ps.next_due_date)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Recent Notifications */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Recent alerts
            </h2>
            <Link
              href="/notifications"
              className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
            >
              All notifications
            </Link>
          </div>

          {notifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No notifications yet"
              description="Work order assignments and preventive reminders will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="surface-raised tactile-card !p-4 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[var(--text-body)] text-[var(--ink-12)] font-medium truncate">
                      {n.title}
                    </div>
                    <p className="text-[var(--text-body)] text-[var(--ink-11)] mt-1 line-clamp-2">
                      {n.message}
                    </p>
                  </div>
                  <div className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                    {formatDate(n.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
