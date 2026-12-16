'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, Equipment, User, WorkOrderStatus } from '@/types';
import Link from 'next/link';
import {
  Wrench,
  Search,
  PlusCircle,
  Clock,
  Activity,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreateWorkOrderModal } from '@/components/modals/work-order-modal';

function WorkOrdersContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const { t } = useLanguage();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [onlyMine, setOnlyMine] = useState<boolean>(!isSupervisor);
  const [focusedStatus, setFocusedStatus] = useState<WorkOrderStatus | 'all'>(
    initialParam === 'pending' || initialParam === 'in_progress' || initialParam === 'completed'
      ? initialParam
      : 'all'
  );
  const [openGroups, setOpenGroups] = useState<Record<WorkOrderStatus, boolean>>({
    pending: true,
    in_progress: true,
    completed: initialParam === 'completed',
  });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    if (!isSupervisor) {
      setOnlyMine(true);
    }
  }, [isSupervisor]);

  const reloadData = async () => {
    const [orders, eq, users] = await Promise.all([
      dataProvider.getWorkOrders(),
      dataProvider.getEquipment(),
      dataProvider.getUsers(),
    ]);
    setWorkOrders(orders);
    setEquipmentList(eq);
    setEngineers(users.filter((u) => u.role === 'engineer'));
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [orders, eq, users] = await Promise.all([
        dataProvider.getWorkOrders(),
        dataProvider.getEquipment(),
        dataProvider.getUsers(),
      ]);
      if (!active) return;
      setWorkOrders(orders);
      setEquipmentList(eq);
      setEngineers(users.filter((u) => u.role === 'engineer'));
      setLoading(false);
    }
    loadData();

    const handleRefresh = () => {
      if (document.visibilityState === 'visible') {
        loadData();
      }
    };
    window.addEventListener('focus', loadData);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      active = false;
      window.removeEventListener('focus', loadData);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, []);

  const scopedOrders =
    (!isSupervisor || onlyMine) && user
      ? workOrders.filter((wo) => wo.assigned_to === user.id)
      : workOrders;

  const totalOrders = scopedOrders.length;
  const pendingCount = scopedOrders.filter((wo) => wo.status === 'pending').length;
  const inProgressCount = scopedOrders.filter((wo) => wo.status === 'in_progress').length;
  const completedCount = scopedOrders.filter((wo) => wo.status === 'completed').length;

  const baseFiltered = scopedOrders.filter((wo) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      wo.title.toLowerCase().includes(q) ||
      (wo.description && wo.description.toLowerCase().includes(q)) ||
      (wo.equipment?.name && wo.equipment.name.toLowerCase().includes(q)) ||
      (wo.assignee?.full_name && wo.assignee.full_name.toLowerCase().includes(q));

    const matchesEquipment = equipmentFilter === 'all' || wo.equipment_id === equipmentFilter;
    const matchesAssignee =
      !isSupervisor || assigneeFilter === 'all' || wo.assigned_to === assigneeFilter;

    return matchesSearch && matchesEquipment && matchesAssignee;
  });

  const grouped: Record<WorkOrderStatus, WorkOrder[]> = {
    pending: [],
    in_progress: [],
    completed: [],
  };

  for (const wo of baseFiltered) {
    if (wo.status === 'completed') grouped.completed.push(wo);
    else if (wo.status === 'in_progress') grouped.in_progress.push(wo);
    else grouped.pending.push(wo);
  }

  const toggleGroup = (key: WorkOrderStatus) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleKpiClick = (key: WorkOrderStatus | 'all') => {
    if (key === 'all' || focusedStatus === key) {
      setFocusedStatus('all');
    } else {
      setFocusedStatus(key);
      setOpenGroups((prev) => ({ ...prev, [key]: true }));
    }
  };

  const hasFilters =
    searchTerm.trim() !== '' ||
    equipmentFilter !== 'all' ||
    assigneeFilter !== 'all' ||
    focusedStatus !== 'all' ||
    (isSupervisor && onlyMine);

  const resetFilters = () => {
    setSearchTerm('');
    setEquipmentFilter('all');
    setAssigneeFilter('all');
    setFocusedStatus('all');
    if (isSupervisor) setOnlyMine(false);
  };

  const sections: {
    key: WorkOrderStatus;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    headerBg: string;
    badgeBg: string;
    accentBorder: string;
  }[] = [
    {
      key: 'pending',
      title: t('Pending', 'Menunggu'),
      subtitle: t('Awaiting commencement or technician pickup', 'Menunggu permulaan atau tindakan jurutera'),
      icon: <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
      headerBg: 'bg-rose-50/85 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60',
      badgeBg: 'bg-rose-600 text-white',
      accentBorder: 'border-l-rose-500',
    },
    {
      key: 'in_progress',
      title: t('In Progress', 'Dalam Proses'),
      subtitle: t('Active repairs currently underway on-site', 'Pembaikan aktif sedang dijalankan di tapak'),
      icon: <Activity className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
      headerBg: 'bg-amber-50/85 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60',
      badgeBg: 'bg-amber-500 text-slate-950',
      accentBorder: 'border-l-amber-500',
    },
    {
      key: 'completed',
      title: t('Completed', 'Selesai'),
      subtitle: t(
        'Resolved work orders with logged audit history (collapsed by default)',
        'Pesanan kerja selesai dengan sejarah audit direkodkan (ditutup secara lalai)'
      ),
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
      headerBg: 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60',
      badgeBg: 'bg-emerald-600 text-white',
      accentBorder: 'border-l-emerald-500',
    },
  ];

  const visibleSections =
    focusedStatus === 'all'
      ? sections
      : sections.filter((sec) => sec.key === focusedStatus);

  return (
    <Shell>
      <Header
        title={t('Corrective Work Orders', 'Pesanan Kerja Pembetulan')}
        subtitle={t(
          'Grouped by status (Pending, In Progress, Completed) — reversible transitions with permanent audit trail',
          'Dikumpulkan mengikut status (Menunggu, Dalam Proses, Selesai) — pertukaran fleksibel dengan jejak audit kekal'
        )}
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-xl hover:bg-[#B69147] transition shadow-xs"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              {t('Create Work Order', 'Cipta Pesanan Kerja')}
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-5">
        {/* 4 Uniform Status KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => handleKpiClick('all')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedStatus === 'all'
                ? 'border-[#0B1F3F] dark:border-[#C9A55C] ring-2 ring-[#0B1F3F]/15 dark:ring-[#C9A55C]/25'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('Total Work Orders', 'Jumlah Pesanan Kerja')}
              </span>
              <Wrench className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-[#0B1F3F] dark:text-white">
                {totalOrders}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('All corrective', 'Semua pembetulan')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('pending')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedStatus === 'pending'
                ? 'border-rose-500 ring-2 ring-rose-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-rose-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                {t('Pending Action', 'Menunggu Tindakan')}
              </span>
              <Clock className="w-4 h-4 text-rose-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-rose-700 dark:text-rose-300">
                {pendingCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Awaiting start', 'Menunggu mula')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('in_progress')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedStatus === 'in_progress'
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                {t('In Progress', 'Dalam Proses')}
              </span>
              <Activity className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-300">
                {inProgressCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Active repair', 'Pembaikan aktif')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleKpiClick('completed')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              focusedStatus === 'completed'
                ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t('Completed', 'Selesai')}
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-300">
                {completedCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Passed inspection', 'Lulus pemeriksaan')}
              </span>
            </div>
          </button>
        </div>

        {/* Single Compact Filter Strip */}
        <div className="bg-white dark:bg-[#111827] px-4 py-3 rounded-2xl border border-[#E8E2D5] dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder={t(
                'Search work orders by title, description, equipment...',
                'Cari pesanan kerja mengikut tajuk, penerangan, peralatan...'
              )}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1E293B] border border-[#E4DDD0] dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-[#C9A55C] outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={equipmentFilter}
              onChange={(e) => setEquipmentFilter(e.target.value)}
              aria-label={t('Filter by Equipment', 'Tapis mengikut Peralatan')}
              className="text-xs border border-[#E4DDD0] dark:border-slate-700 rounded-xl px-3 py-2 bg-[#FAF8F4] dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
            >
              <option value="all">{t('All Equipment', 'Semua Peralatan')}</option>
              {equipmentList.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name}
                </option>
              ))}
            </select>

            {isSupervisor && (
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                aria-label={t('Filter by Assignee', 'Tapis mengikut Jurutera')}
                className="text-xs border border-[#E4DDD0] dark:border-slate-700 rounded-xl px-3 py-2 bg-[#FAF8F4] dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Assignees', 'Semua Jurutera')}</option>
                {engineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.full_name}
                  </option>
                ))}
              </select>
            )}

            {isSupervisor && user && (
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E4DDD0] dark:border-slate-700 bg-[#FAF8F4] dark:bg-[#1E293B] cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={onlyMine}
                  onChange={(e) => setOnlyMine(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-[#0B1F3F] focus:ring-[#C9A55C]"
                />
                {t('Mine only', 'Tugasan saya sahaja')}
              </label>
            )}

            <button
              type="button"
              onClick={() => {
                const allOpen = Object.values(openGroups).every(Boolean);
                setOpenGroups({
                  pending: !allOpen,
                  in_progress: !allOpen,
                  completed: !allOpen,
                });
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-[#0B1F3F] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#E4DDD0] dark:border-slate-700 transition"
            >
              {Object.values(openGroups).every(Boolean)
                ? t('Collapse All', 'Tutup Semua')
                : t('Expand All', 'Buka Semua')}
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {t('Reset', 'Set Semula')}
              </button>
            )}
          </div>
        </div>

        {/* 3 Clean Collapsible Status Sections: Pending -> In Progress -> Completed */}
        {loading ? (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 py-16 text-center text-xs text-slate-500">
            {t('Loading corrective work orders...', 'Memuatkan pesanan kerja pembetulan...')}
          </div>
        ) : (
          <div className="space-y-4">
            {visibleSections.map((sec) => {
              const items = grouped[sec.key];
              const isOpen = openGroups[sec.key];

              return (
                <section
                  key={sec.key}
                  className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 shadow-xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(sec.key)}
                    aria-expanded={isOpen}
                    className={`w-full px-4 sm:px-5 py-3.5 border-b flex items-center justify-between gap-3 text-left transition ${sec.headerBg} ${
                      !isOpen ? 'border-b-0' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      )}
                      {sec.icon}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0B1F3F] dark:text-white">
                            {sec.title}
                          </h3>
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${sec.badgeBg}`}
                          >
                            {items.length}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {sec.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
                      {isOpen ? t('Hide', 'Tutup') : t('Show', 'Papar')}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-[#F1ECE2] dark:divide-slate-800">
                      {items.length === 0 ? (
                        <div className="px-5 py-6 text-xs text-slate-400 italic">
                          {t(
                            `No ${sec.title.toLowerCase()} work orders found.`,
                            `Tiada pesanan kerja ${sec.title.toLowerCase()} ditemui.`
                          )}
                        </div>
                      ) : (
                        items.map((wo) => {
                          const canEdit = isSupervisor || (user && wo.assigned_to === user.id);
                          return (
                            <div
                              key={wo.id}
                              className={`px-4 sm:px-5 py-4 border-l-4 ${sec.accentBorder} hover:bg-[#FAF8F4]/75 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row md:items-center justify-between gap-3`}
                            >
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Link
                                    href={`/work-orders/${wo.id}`}
                                    className="text-sm font-bold text-[#0B1F3F] dark:text-slate-100 hover:underline"
                                  >
                                    {wo.title}
                                  </Link>
                                  {wo.status_logs && wo.status_logs.length > 1 && (
                                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-[#FAF8F4] dark:bg-slate-800/70 border border-[#E4DDD0] dark:border-slate-700 px-1.5 py-0.5 rounded">
                                      {wo.status_logs.length} {t('transitions logged', 'perubahan direkod')}
                                    </span>
                                  )}
                                </div>

                                {wo.description && (
                                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                                    {wo.description}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {wo.equipment?.name || t('Facilities Equipment', 'Peralatan Fasiliti')}
                                  </span>
                                  {wo.equipment?.location && (
                                    <>
                                      <span>&bull;</span>
                                      <span>{t('Location', 'Lokasi')}: {wo.equipment.location}</span>
                                    </>
                                  )}
                                  <span>&bull;</span>
                                  <span>
                                    {t('Assignee', 'Jurutera')}: {wo.assignee?.full_name || t('Unassigned', 'Belum Ditugaskan')}
                                  </span>
                                  {wo.due_date && (
                                    <>
                                      <span>&bull;</span>
                                      <span className="font-mono">{t('Due', 'Tarikh Akhir')}: {formatDate(wo.due_date)}</span>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center self-end md:self-center flex-shrink-0">
                                <Link
                                  href={`/work-orders/${wo.id}`}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAF8F4] hover:bg-[#0B1F3F] hover:text-white dark:bg-[#1E293B] dark:hover:bg-[#C9A55C] dark:hover:text-[#0B1F3F] border border-[#E4DDD0] dark:border-slate-700 text-[#0B1F3F] dark:text-slate-100 text-xs font-semibold transition whitespace-nowrap"
                                >
                                  {canEdit ? t('Update / View', 'Kemas Kini / Lihat') : t('View Details', 'Lihat Butiran')}
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>

      <CreateWorkOrderModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={reloadData}
      />
    </Shell>
  );
}

export default function WorkOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading work orders...</div>}>
      <WorkOrdersContent />
    </Suspense>
  );
}
