'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Notification } from '@/types';
import { Bell, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime } from '@/lib/utils';

export function NotificationMenu() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const loadNotifications = async () => {
    if (!user) return;
    const notifs = await dataProvider.getNotifications(user.id);
    setNotifications(notifs);
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await dataProvider.markNotificationAsRead(id);
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await dataProvider.markAllNotificationsAsRead(user.id);
    await loadNotifications();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="In-app notifications"
        aria-expanded={isOpen}
        title="Notifications"
        className="tactile-pill relative !px-2.5 touch-target"
      >
        <Bell className="w-3.5 h-3.5 text-[var(--ink-11)]" strokeWidth={1.8} aria-hidden="true" />
        <span className="hidden sm:inline text-[var(--text-body)]">Inbox</span>
        {unreadCount > 0 && (
          <span
            className="min-w-[18px] h-[18px] px-1 rounded-full text-[11px] leading-[18px] font-medium tabular-nums inline-flex items-center justify-center bg-[var(--red-9)] text-[var(--red-contrast)]"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="surface-overlay absolute right-0 mt-1.5 w-80 sm:w-[360px] rounded-[var(--radius-container)] bg-[var(--overlay)] shadow-[var(--shadow-menu)] z-[100] overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between relative">
              <div className="flex items-center gap-2">
                <span className="text-[var(--text-body)] font-medium text-[var(--ink-12)]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[var(--text-meta)] text-[var(--ink-11)] hover:text-[var(--ink-12)] inline-flex items-center gap-1 transition-colors duration-[var(--dur-hover)]"
                >
                  <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                  Mark all read
                </button>
              )}
              <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
            </div>

            <div className="max-h-96 overflow-y-auto divide-y-[0.5px] divide-[var(--line)]">
              {notifications.length === 0 ? (
                <div className="py-10 px-4 text-center text-[var(--text-body)] text-[var(--ink-10)]">
                  No notifications recorded yet.
                </div>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)] ${
                      !n.is_read ? 'bg-[var(--ink-2)] dark:bg-[var(--ink-3)]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {!n.is_read && (
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: 'var(--blue-9)' }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-[var(--text-body)] font-medium text-[var(--ink-12)] truncate">
                          {n.title}
                        </span>
                      </div>
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkAsRead(n.id, e)}
                          className="text-[var(--text-meta)] text-[var(--ink-11)] hover:text-[var(--ink-12)] flex-shrink-0"
                        >
                          Read
                        </button>
                      )}
                    </div>
                    <p className="text-[var(--text-body)] text-[var(--ink-11)] mt-1 line-clamp-2">
                      {n.message}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[var(--text-meta)] text-[var(--ink-10)]">
                      <span className="tabular-nums">{formatDateTime(n.created_at)}</span>
                      {n.related_work_order_id ? (
                        <Link
                          href={`/work-orders/${n.related_work_order_id}`}
                          onClick={() => setIsOpen(false)}
                          className="text-[var(--ink-12)] hover:underline"
                        >
                          View order
                        </Link>
                      ) : n.related_schedule_id ? (
                        <Link
                          href="/preventive"
                          onClick={() => setIsOpen(false)}
                          className="text-[var(--ink-12)] hover:underline"
                        >
                          View schedule
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 relative text-center">
              <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
              >
                View all notifications
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
