'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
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
  const { t } = useLanguage();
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
        title={t('In-App Maintenance Notifications', 'Notifikasi Penyelenggaraan Dalam Aplikasi')}
        subtitle={t(
          'Operational broadcasts, due date reminders, and work order completion alerts',
          'Siaran operasi, peringatan tarikh akhir, dan amaran penyelesaian pesanan kerja'
        )}
        actions={
          unreadCount > 0 ? (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              {t('Mark All as Read', 'Tanda Semua Dibaca')}
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl space-y-6">
        {/* Timing Protocol Notice */}
        <div className="bg-gradient-to-r from-[#0E2A57] to-[#0B1F3F] text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm border border-[#C9A55C]/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 border border-[#C9A55C]/40 text-[#C9A55C] rounded-xl">
              <Bell className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                {t('Notification Channel Protocol (In-App Only)', 'Protokol Saluran Notifikasi (Dalam Aplikasi Sahaja)')}
              </h3>
              <p className="text-xs text-blue-100/80 mt-0.5">
                {t(
                  'Engineer alerts: 1 day before + on due day (before maintenance), and when completed. Supervisor alerts: when new breakdown or work order is updated.',
                  'Amaran Jurutera: 1 hari sebelum + pada hari tarikh akhir (sebelum penyelenggaraan), dan apabila selesai. Amaran Penyelia: apabila laporan kerosakan baharu atau pesanan kerja dikemas kini.'
                )}
              </p>
            </div>
          </div>
          <span className="bg-[#C9A55C] text-[#0B1F3F] text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide font-mono">
            {t('IN-APP ONLY', 'DALAM APLIKASI')}
          </span>
        </div>

        {/* Notifications List */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>
              {t('All In-App Notifications', 'Semua Notifikasi Dalam Aplikasi')} ({notifications.length}) &bull; {unreadCount}{' '}
              {t('Unread', 'Belum Dibaca')}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {t('Real-time alerts', 'Amaran masa nyata')}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                {t('No notifications logged for your account yet.', 'Tiada notifikasi direkodkan untuk akaun anda lagi.')}
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/40 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                    !n.is_read ? 'bg-[#F9F6EF]/80 dark:bg-[#0B1F3F]/40 border-l-4 border-[#C9A55C]' : ''
                  }`}
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{n.title}</span>
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded">
                        {n.type.replace(/_/g, ' ')}
                      </span>
                      {!n.is_read && (
                        <span className="text-[9px] font-mono font-bold uppercase bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 px-1.5 py-0.5 rounded">
                          {t('New', 'Baharu')}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>

                    <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {formatDateTime(n.created_at)}
                      </span>

                      {n.related_work_order_id && (
                        <>
                          <span>&bull;</span>
                          <Link
                            href={`/work-orders/${n.related_work_order_id}`}
                            className="text-[#0B4A8B] dark:text-[#C9A55C] hover:underline font-semibold flex items-center gap-0.5"
                          >
                            {t('Open Work Order', 'Buka Pesanan Kerja')} <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                          </Link>
                        </>
                      )}

                      {n.related_schedule_id && (
                        <>
                          <span>&bull;</span>
                          <Link
                            href="/preventive"
                            className="text-[#0B4A8B] dark:text-[#C9A55C] hover:underline font-semibold flex items-center gap-0.5"
                          >
                            {t('Open PM Schedule', 'Buka Jadual PM')} <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                          </Link>
                        </>
                      )}
                    </div>
                  </div>

                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(n.id)}
                      className="px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1F3F] dark:text-[#C9A55C] bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 hover:bg-[#0B1F3F] hover:text-white dark:hover:bg-[#C9A55C] dark:hover:text-[#0B1F3F] border border-[#0B1F3F]/20 dark:border-[#C9A55C]/35 rounded-md transition flex-shrink-0 flex items-center gap-1 self-start"
                    >
                      <CheckCheck className="w-3 h-3" aria-hidden="true" /> {t('Mark read', 'Tanda dibaca')}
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
