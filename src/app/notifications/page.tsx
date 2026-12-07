'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Notification } from '@/types';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { EmptyState, TableSkeleton } from '@/components/ui/tactile';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    if (!user) return;
    const notifs = await dataProvider.getNotifications(user.id);
    setNotifications(notifs);
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const handleMarkAsRead = async (id: string) => {
    await dataProvider.markNotificationAsRead(id);
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await dataProvider.markAllNotificationsAsRead(user.id);
    await loadNotifications();
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <Shell>
      <Header
        title="Notifications"
        subtitle="Work order updates, preventive schedule reminders, and completion alerts."
        actions={
          unreadCount > 0 ? (
            <button type="button" onClick={handleMarkAllRead} className="tactile-btn-secondary">
              <CheckCheck className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
              <span>Mark all read</span>
            </button>
          ) : undefined
        }
      />

      <div className="w-full max-w-[800px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-4">
        <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-11)]">
          <span className="tabular-nums">
            {notifications.length} total · {unreadCount} unread
          </span>
          <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
            In-app notifications
          </span>
        </div>

        {loading ? (
          <TableSkeleton rows={5} columns={3} />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-[18px] h-[18px]" strokeWidth={1.6} />}
            title="No notifications recorded"
            description="Alerts for assigned work orders and due preventive checks will appear here."
          />
        ) : (
          <div className="tactile-table-shell surface-raised divide-y-[0.5px] divide-[var(--line)]">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)] flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                  !n.is_read ? 'bg-[var(--ink-2)] dark:bg-[var(--ink-3)]' : ''
                }`}
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!n.is_read && (
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: 'var(--blue-9)' }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-[var(--text-body)] font-medium text-[var(--ink-12)] truncate">
                      {n.title}
                    </span>
                    <span className="text-[var(--text-meta)] text-[var(--ink-10)] capitalize flex-shrink-0">
                      · {n.type.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <p className="text-[var(--text-body)] text-[var(--ink-11)]">{n.message}</p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                    <span>{formatDateTime(n.created_at)}</span>

                    {n.related_work_order_id && (
                      <Link
                        href={`/work-orders/${n.related_work_order_id}`}
                        className="text-[var(--ink-12)] hover:underline"
                      >
                        Open work order
                      </Link>
                    )}

                    {n.related_schedule_id && (
                      <Link href="/preventive" className="text-[var(--ink-12)] hover:underline">
                        Open schedule
                      </Link>
                    )}
                  </div>
                </div>

                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(n.id)}
                    className="tactile-pill !h-[var(--control-h-inline)] !px-2.5 !text-[var(--text-meta)] flex-shrink-0 self-start"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
