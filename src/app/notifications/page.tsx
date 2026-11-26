'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Notification } from '@/types';
import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  Clock,
  ExternalLink,
  CalendarClock,
  Wrench,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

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
        title="In-App Maintenance Notifications"
        subtitle="Operational broadcasts, due date reminders, and work order completion alerts"
        actions={
          unreadCount > 0 ? (
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-700" />
              Mark All as Read
            </button>
          ) : undefined
        }
      />

      <div className="p-6 max-w-4xl space-y-6">
        {/* Timing Protocol Notice */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-xl flex items-center justify-between shadow-xs border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/30 text-emerald-400 rounded-lg">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Notification Channel Protocol (In-App Only)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Engineer alerts: <strong>1 day before + on due day</strong> (before maintenance), and <strong>when completed</strong>. Supervisor alerts: <strong>when work order is closed</strong>.
              </p>
            </div>
          </div>
          <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
            IN-APP ONLY
          </span>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>
              All In-App Notifications ({notifications.length}) &bull; {unreadCount} Unread
            </span>
            <span className="text-[11px] text-slate-400">Real-time alerts</span>
          </div>

          <div className="divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No notifications logged for your account yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 transition hover:bg-slate-50 flex items-start justify-between gap-4 ${
                    !n.is_read ? 'bg-emerald-50/30 border-l-4 border-emerald-600' : ''
                  }`}
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{n.title}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                        {n.type.replace(/_/g, ' ')}
                      </span>
                      {!n.is_read && (
                        <span className="text-[9px] font-bold uppercase bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded">
                          New
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>

                    <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(n.created_at)}
                      </span>

                      {n.related_work_order_id && (
                        <>
                          <span>&bull;</span>
                          <Link
                            href={`/work-orders/${n.related_work_order_id}`}
                            className="text-emerald-700 hover:underline font-semibold flex items-center gap-0.5"
                          >
                            Open Work Order <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        </>
                      )}

                      {n.related_schedule_id && (
                        <>
                          <span>&bull;</span>
                          <Link
                            href="/preventive"
                            className="text-emerald-700 hover:underline font-semibold flex items-center gap-0.5"
                          >
                            Open PM Schedule <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        </>
                      )}
                    </div>
                  </div>

                  {!n.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100/70 hover:bg-emerald-200/70 rounded-md transition flex-shrink-0 flex items-center gap-1"
                    >
                      <CheckCheck className="w-3 h-3" /> Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
