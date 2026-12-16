'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { Notification } from '@/types';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime } from '@/lib/utils';

export function NotificationMenu() {
  const { user } = useAuth();
  const { t } = useLanguage();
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
        aria-label={t('In-app Notifications', 'Notifikasi Dalam Aplikasi')}
        aria-expanded={isOpen}
        className="relative inline-flex items-center justify-center w-11 h-11 text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white glass-control hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all duration-150"
        title={t('In-app Notifications', 'Notifikasi Dalam Aplikasi')}
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 font-mono text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl border border-white/80 dark:border-slate-700/80 ring-1 ring-slate-200/80 dark:ring-slate-800 z-50 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                  {t('Notifications', 'Notifikasi')}
                </span>
                {unreadCount > 0 && (
                  <span className="bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-mono px-2 py-0.5 rounded-full font-bold">
                    {unreadCount} {t('unread', 'belum dibaca')}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('Mark all read', 'Tanda semua dibaca')}
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {t('No notifications recorded yet.', 'Tiada notifikasi direkodkan lagi.')}
                </div>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                      !n.is_read ? 'bg-[#F9F6EF]/80 dark:bg-[#0B1F3F]/40 border-l-4 border-[#C9A55C]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {n.title}
                      </h4>
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkAsRead(n.id, e)}
                          title="Mark as read"
                          aria-label="Mark notification as read"
                          className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 p-0.5"
                        >
                          <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100/60 dark:border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {formatDateTime(n.created_at)}
                      </span>
                      {n.related_work_order_id && (
                        <Link
                          href={`/work-orders/${n.related_work_order_id}`}
                          onClick={() => setIsOpen(false)}
                          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                        >
                          {t('View Work Order', 'Lihat Pesanan Kerja')} <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                        </Link>
                      )}
                      {n.related_schedule_id && (
                        <Link
                          href={`/preventive`}
                          onClick={() => setIsOpen(false)}
                          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                        >
                          {t('View PM Schedule', 'Lihat Jadual PM')} <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-2.5 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800 text-center">
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline block py-1"
              >
                {t('View all notifications', 'Lihat semua notifikasi')} &rarr;
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
