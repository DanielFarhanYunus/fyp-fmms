'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, PreventiveSchedule, Notification } from '@/types';
import Link from 'next/link';
import {
  Bell,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Activity,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { EngineerAnalyticsSection } from '@/components/dashboard/engineer-analytics-section';
import {
  CombinedMaintenanceTable,
  DashboardStatusFilter,
} from '@/components/dashboard/combined-maintenance-table';
import { SubmitRequestModal } from '@/components/modals/request-modal';

export default function EngineerDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [myWorkOrders, setMyWorkOrders] = useState<WorkOrder[]>([]);
  const [mySchedules, setMySchedules] = useState<PreventiveSchedule[]>([]);
  const [myNotifications, setMyNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<DashboardStatusFilter>('all');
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
    setMyNotifications(notifs.slice(0, 6));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const counts = useMemo(() => {
    const now = Date.now();
    const pending = myWorkOrders.filter((w) => w.status === 'pending').length;
    const inProgress = myWorkOrders.filter((w) => w.status === 'in_progress').length;
    const completed = myWorkOrders.filter((w) => w.status === 'completed').length;

    const overdueWO = myWorkOrders.filter((w) => {
      if (w.status === 'completed') return false;
      const due = new Date(w.due_date).getTime();
      return !Number.isNaN(due) && due < now;
    }).length;

    const overduePM = mySchedules.filter((s) => {
      if (s.status === 'completed') return false;
      if (s.status === 'overdue') return true;
      const due = new Date(s.next_due_date).getTime();
      return !Number.isNaN(due) && due < now;
    }).length;

    const approachingSoon = myWorkOrders.filter((w) => {
      if (w.status !== 'in_progress') return false;
      const due = new Date(w.due_date).getTime();
      return !Number.isNaN(due) && due >= now && due - now <= 3 * 86400000;
    }).length;

    return {
      pending,
      inProgress,
      completed,
      overdueTotal: overdueWO + overduePM,
      overdueWO,
      overduePM,
      approachingSoon,
    };
  }, [myWorkOrders, mySchedules]);

  const handleCardFilter = (target: DashboardStatusFilter) => {
    setStatusFilter((prev) => (prev === target ? 'all' : target));
  };

  const kpiCards: Array<{
    key: DashboardStatusFilter;
    label: string;
    value: number;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    accentBg: string;
    accentText: string;
    activeRing: string;
    dot: string;
  }> = [
    {
      key: 'pending',
      label: t('My Pending Orders', 'Pesanan Menunggu Saya'),
      value: counts.pending,
      hint: t('Assigned & awaiting start', 'Ditugaskan & menunggu permulaan'),
      icon: Clock,
      accentBg: 'bg-rose-500/15 border-rose-500/30',
      accentText: 'text-rose-700 dark:text-rose-400',
      activeRing: 'ring-2 ring-rose-500 border-rose-500/50',
      dot: 'bg-rose-500',
    },
    {
      key: 'in_progress',
      label: t('My In Progress', 'Dalam Proses Saya'),
      value: counts.inProgress,
      hint:
        counts.approachingSoon > 0
          ? t(
              `${counts.approachingSoon} approaching deadline`,
              `${counts.approachingSoon} hampir tarikh akhir`
            )
          : t('Under active repair', 'Sedang dalam pembaikan aktif'),
      icon: Activity,
      accentBg: 'bg-amber-500/15 border-amber-500/35',
      accentText: 'text-amber-800 dark:text-amber-300',
      activeRing: 'ring-2 ring-amber-500 border-amber-500/50',
      dot: 'bg-amber-500',
    },
    {
      key: 'completed',
      label: t('My Completed Orders', 'Pesanan Selesai Saya'),
      value: counts.completed,
      hint: t('Completed & audit-logged', 'Selesai & direkod audit'),
      icon: CheckCircle2,
      accentBg: 'bg-emerald-500/15 border-emerald-500/35',
      accentText: 'text-emerald-800 dark:text-emerald-300',
      activeRing: 'ring-2 ring-emerald-600 border-emerald-500/50',
      dot: 'bg-emerald-500',
    },
    {
      key: 'overdue',
      label: t('My Overdue Alerts', 'Amaran Lewat Tempoh Saya'),
      value: counts.overdueTotal,
      hint: t(
        `${counts.overdueWO} corrective • ${counts.overduePM} PM due`,
        `${counts.overdueWO} pembetulan • ${counts.overduePM} PM tamat tempoh`
      ),
      icon: AlertTriangle,
      accentBg: 'bg-rose-500/15 border-rose-500/40',
      accentText: 'text-rose-800 dark:text-rose-300',
      activeRing: 'ring-2 ring-rose-600 border-rose-500/60',
      dot: 'bg-rose-600',
    },
  ];

  return (
    <Shell requiredRole="engineer">
      <Header
        title={t('Engineer Maintenance Workspace', 'Ruang Kerja Penyelenggaraan Jurutera')}
        subtitle={t(
          `Assigned Facilities Operations for ${user?.full_name || 'Engineer'} (Own Records Only)`,
          `Operasi Fasiliti Ditugaskan untuk ${user?.full_name || 'Jurutera'} (Rekod Sendiri Sahaja)`
        )}
        actions={
          <button
            type="button"
            onClick={() => setShowRequestModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold rounded-xl shadow-sm transition-colors duration-150"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            {t('Submit Incident Report', 'Hantar Laporan Kerosakan')}
          </button>
        }
      />

      <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] w-full mx-auto">
        {/* ROW 1: Engineer-Scoped Clickable Glassy Summary Cards */}
        <section aria-label="My Maintenance Summary">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              const isActive = statusFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => handleCardFilter(card.key)}
                  aria-pressed={isActive}
                  className={`text-left glass-card summary-card-lift p-5 min-h-[120px] flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A55C] ${
                    isActive ? card.activeRing : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {card.label}
                    </span>
                    <span className={`p-2 rounded-xl border ${card.accentBg} ${card.accentText}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-2 w-full">
                    <div>
                      <div className="text-3xl font-mono font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                        {loading ? '—' : card.value}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${card.dot}`} aria-hidden="true" />
                        <span>{card.hint}</span>
                      </p>
                    </div>
                    {isActive && (
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex-shrink-0">
                        {t('Filtered', 'Ditapis')}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ROW 2: Engineer-Scoped Analytics (Strictly Own Work Only) */}
        {user && (
          <EngineerAnalyticsSection
            engineerId={user.id}
            engineerName={user.full_name}
          />
        )}

        {/* ROW 3: Engineer-Scoped Combined Corrective + Preventive Table */}
        <CombinedMaintenanceTable
          workOrders={myWorkOrders}
          schedules={mySchedules}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          canExport={false}
          title={t(
            'My Assigned Maintenance (Corrective Work Orders + PM Schedules)',
            'Penyelenggaraan Ditugaskan Saya (Pesanan Kerja Pembetulan + Jadual PM)'
          )}
          subtitle={t(
            'Showing exclusively your assigned work orders and preventive schedules — click any card above to filter',
            'Memaparkan hanya pesanan kerja dan jadual pencegahan yang ditugaskan kepada anda — klik mana-mana kad di atas untuk menapis'
          )}
        />

        {/* My In-App Notifications (Strictly Own Notifications Only) */}
        <section className="glass-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30">
                <Bell className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-100">
                {t('My In-App Maintenance Notifications', 'Notifikasi Penyelenggaraan Dalam Aplikasi Saya')}
              </h3>
            </div>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-[#0B4A8B] dark:text-[#C9A55C] hover:underline py-1"
            >
              {t('View all notifications', 'Lihat semua notifikasi')} &rarr;
            </Link>
          </div>

          {myNotifications.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400 py-4 text-center">
              {t('No in-app notifications yet.', 'Tiada notifikasi dalam aplikasi lagi.')}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {myNotifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-xl glass-control text-xs"
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {n.title}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-xs mt-1 line-clamp-2">
                    {n.message}
                  </p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-mono">
                    {formatDate(n.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <SubmitRequestModal
        open={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        onCreated={loadData}
      />
    </Shell>
  );
}
