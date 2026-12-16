'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { MaintenanceRequest, Equipment, RequestPriority, RequestStatus } from '@/types';
import Link from 'next/link';
import {
  ClipboardList,
  Search,
  PlusCircle,
  Filter,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { SubmitRequestModal } from '@/components/modals/request-modal';

export default function MaintenanceRequestsPage() {
  const { t, formatPriority } = useLanguage();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const reloadData = async () => {
    const [reqs, eq] = await Promise.all([
      dataProvider.getMaintenanceRequests(),
      dataProvider.getEquipment(),
    ]);
    setRequests(reqs);
    setEquipmentList(eq);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [reqs, eq] = await Promise.all([
        dataProvider.getMaintenanceRequests(),
        dataProvider.getEquipment(),
      ]);
      if (!active) return;
      setRequests(reqs);
      setEquipmentList(eq);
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

  const totalRequests = requests.length;
  const openRequests = requests.filter((r) => r.status === 'open').length;
  const inProgressRequests = requests.filter((r) => r.status === 'in_progress').length;
  const resolvedRequests = requests.filter((r) => r.status === 'resolved').length;
  const highPriorityActive = requests.filter(
    (r) => r.priority === 'high' && r.status !== 'resolved'
  ).length;

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.equipment?.name && r.equipment.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || r.priority === priorityFilter;
    const matchesEquipment = equipmentFilter === 'all' || r.equipment_id === equipmentFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesEquipment;
  });

  return (
    <Shell>
      <Header
        title={t('Maintenance Requests (Incident Reports)', 'Permintaan Penyelenggaraan (Laporan Kerosakan)')}
        subtitle={t(
          'Submit and track facilities equipment breakdowns and corrective assistance requests',
          'Hantar dan pantau kerosakan peralatan fasiliti serta permintaan bantuan pembetulan'
        )}
        actions={
          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-lg hover:bg-[#B69147] transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            {t('Submit Request', 'Hantar Permintaan')}
          </button>
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setPriorityFilter('all');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'all' && priorityFilter === 'all'
                ? 'border-[#0B1F3F] ring-1 ring-[#0B1F3F]/30 dark:border-[#C9A55C] dark:ring-[#C9A55C]/30'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C] dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {t('Total Requests', 'Jumlah Permintaan')}
              </span>
              <ClipboardList className="w-4 h-4 text-slate-400 group-hover:text-[#0B1F3F] dark:group-hover:text-[#C9A55C] transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{totalRequests}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {highPriorityActive > 0
                  ? t(`${highPriorityActive} active high priority`, `${highPriorityActive} keutamaan tinggi aktif`)
                  : t('All incident logs', 'Semua log kerosakan')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'open' ? 'all' : 'open')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'open'
                ? 'border-amber-500 ring-1 ring-amber-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">{t('Open', 'Terbuka')}</span>
              <AlertCircle className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-900 dark:text-white">{openRequests}</span>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                {t('Awaiting assignment', 'Menunggu tugasan')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'in_progress' ? 'all' : 'in_progress')}
            className={`text-left glass-card glass-card-hover p-4 transition group ${
              statusFilter === 'in_progress'
                ? 'border-amber-500 ring-2 ring-amber-500/30'
                : ''
            }`}
          >
            <div className="flex items-center justify-between text-amber-800 dark:text-amber-300">
              <span className="text-[11px] font-bold uppercase tracking-wider">{t('In Progress', 'Dalam Proses')}</span>
              <Clock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{inProgressRequests}</span>
              <span className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                {t('Work order active', 'Pesanan kerja aktif')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'resolved' ? 'all' : 'resolved')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'resolved'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">{t('Resolved', 'Diselesaikan')}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-emerald-900 dark:text-white">{resolvedRequests}</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                {t('Closed & verified', 'Ditutup & disahkan')}
              </span>
            </div>
          </button>
        </div>

        {/* Search and Filters Bar */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder={t(
                  'Search requests by title, description or equipment...',
                  'Cari permintaan mengikut tajuk, penerangan atau peralatan...'
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-[#C9A55C] outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label={t('Filter by Status', 'Tapis mengikut Status')}
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Statuses', 'Semua Status')}</option>
                <option value="open">{t('Open', 'Terbuka')}</option>
                <option value="in_progress">{t('In Progress', 'Dalam Proses')}</option>
                <option value="resolved">{t('Resolved', 'Diselesaikan')}</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label={t('Filter by Priority', 'Tapis mengikut Keutamaan')}
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Priorities', 'Semua Keutamaan')}</option>
                <option value="high">{t('High', 'Tinggi')}</option>
                <option value="medium">{t('Medium', 'Sederhana')}</option>
                <option value="low">{t('Low', 'Rendah')}</option>
              </select>

              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                aria-label={t('Filter by Equipment', 'Tapis mengikut Peralatan')}
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Equipment', 'Semua Peralatan')}</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Requests Table / Cards */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>
              {t('Showing', 'Memaparkan')} {filteredRequests.length} {t('incident reports', 'laporan kerosakan')}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {t('Image upload optional', 'Muat naik gambar pilihan')}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredRequests.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                {t('No maintenance requests match the current filters.', 'Tiada permintaan penyelenggaraan yang sepadan dengan penapis semasa.')}
              </div>
            ) : (
              filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          req.status
                        )}`}
                      >
                        {req.status === 'open'
                          ? t('Open', 'Terbuka')
                          : req.status === 'in_progress'
                          ? t('In Progress', 'Dalam Proses')
                          : req.status === 'resolved'
                          ? t('Resolved', 'Diselesaikan')
                          : formatStatusLabel(req.status)}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          req.priority
                        )}`}
                      >
                        {formatPriority(req.priority)} {t('PRIORITY', 'KEUTAMAAN')}
                      </span>
                      {req.images && req.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded">
                          <ImageIcon className="w-3 h-3 text-slate-400" aria-hidden="true" />
                          {t('Has Image', 'Ada Gambar')}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/requests/${req.id}`}
                      className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 block"
                    >
                      {req.title}
                    </Link>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {req.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {req.equipment?.name || t('Equipment', 'Peralatan')}
                      </span>
                      <span>&bull;</span>
                      <span>{t('Location', 'Lokasi')}: {req.equipment?.location}</span>
                      <span>&bull;</span>
                      <span>{t('Reported by', 'Dilaporkan oleh')}: {req.reporter?.full_name}</span>
                      <span>&bull;</span>
                      <span className="font-mono">{formatDate(req.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                    <Link
                      href={`/requests/${req.id}`}
                      className="px-3.5 py-2 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                    >
                      {t('View Details', 'Lihat Butiran')} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <SubmitRequestModal
        open={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onCreated={reloadData}
      />
    </Shell>
  );
}
