'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, PreventiveSchedule, Notification } from '@/types';
import Link from 'next/link';
import { PlusCircle, Wrench, CalendarClock, Bell } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { EngineerAnalyticsSection } from '@/components/dashboard/engineer-analytics-section';
import { EmptyState, StatusDot } from '@/components/ui/tactile';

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
        title="Engineer Workspace"
        subtitle={`Assigned corrective work orders and preventive schedules for ${user?.full_name || 'Engineer'}.`}
        actions={
          <Link href="/requests/new" className="tactile-btn-primary">
            <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span>Submit incident report</span>
          </Link>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-8">
        {/* Quiet Tactile KPI Strip (layout-and-hierarchy: 24/32 figure over 13/20 label) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="surface-raised tactile-card !p-5">
            <div className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
              {pendingCount}
            </div>
            <div className="mt-1 flex items-center gap-2 text-[var(--text-body)] text-[var(--ink-11)]">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--amber-9)' }} aria-hidden="true" />
              <span>Pending orders</span>
            </div>
          </div>

          <div className="surface-raised tactile-card !p-5">
            <div className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
              {inProgressCount}
            </div>
            <div className="mt-1 flex items-center gap-2 text-[var(--text-body)] text-[var(--ink-11)]">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--blue-9)' }} aria-hidden="true" />
              <span>In progress</span>
            </div>
          </div>

          <div className="surface-raised tactile-card !p-5">
            <div className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
              {completedCount}
            </div>
            <div className="mt-1 flex items-center gap-2 text-[var(--text-body)] text-[var(--ink-11)]">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--green-9)' }} aria-hidden="true" />
              <span>Completed</span>
            </div>
          </div>

          <div className="surface-raised tactile-card !p-5">
            <div className="flex items-baseline gap-2">
              <span className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
                {mySchedules.length}
              </span>
              {overduePMCount > 0 && (
                <span className="text-[var(--text-meta)] text-[var(--red-11)] tabular-nums">
                  {overduePMCount} overdue
                </span>
              )}
            </div>
            <div className="mt-1 text-[var(--text-body)] text-[var(--ink-11)]">
              Assigned schedules
            </div>
          </div>
        </div>

        {user && (
          <EngineerAnalyticsSection engineerId={user.id} engineerName={user.full_name} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
                My corrective work orders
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
            ) : myWorkOrders.length === 0 ? (
              <EmptyState
                icon={<Wrench className="w-[18px] h-[18px]" strokeWidth={1.6} />}
                title="No assigned work orders"
                description="Corrective repairs assigned by your Supervisor will appear here."
              />
            ) : (
              <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
                {myWorkOrders.slice(0, 5).map((wo) => (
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
                        {wo.equipment?.name || 'Equipment'} · {wo.equipment?.location}
                      </span>
                      <span className="flex-shrink-0">Due {formatDate(wo.due_date)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
                My preventive schedules
              </h2>
              <Link
                href="/preventive"
                className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
              >
                All schedules
              </Link>
            </div>

            {loading ? (
              <div className="tactile-table-shell surface-raised h-[240px] animate-pulse bg-[var(--ink-2)]" />
            ) : mySchedules.length === 0 ? (
              <EmptyState
                icon={<CalendarClock className="w-[18px] h-[18px]" strokeWidth={1.6} />}
                title="No preventive schedules assigned"
                description="Scheduled calendar routines assigned to you will appear here."
              />
            ) : (
              <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
                {mySchedules.slice(0, 5).map((ps) => (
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
                      <span className="flex-shrink-0">Next {formatDate(ps.next_due_date)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Recent maintenance alerts
            </h2>
            <Link
              href="/notifications"
              className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
            >
              All notifications
            </Link>
          </div>

          {myNotifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No maintenance alerts"
              description="Notifications for new work orders and upcoming PM dates appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {myNotifications.slice(0, 3).map((n) => (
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
