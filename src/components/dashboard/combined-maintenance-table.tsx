'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  WorkOrder,
  PreventiveSchedule,
  RequestPriority,
} from '@/types';
import {
  formatDate,
  getMaintenanceTone,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from '@/lib/utils';
import { useLanguage } from '@/lib/language-context';
import {
  Search,
  Wrench,
  CalendarClock,
  ArrowUpDown,
  FileDown,
  FileSpreadsheet,
  ExternalLink,
  RotateCcw,
  AlertCircle,
  Flag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export type DashboardStatusFilter = 'all' | 'pending' | 'in_progress' | 'completed' | 'overdue';

interface CombinedRow {
  id: string;
  recordType: 'corrective' | 'preventive';
  equipmentName: string;
  equipmentLocation: string;
  condition: string;
  title: string;
  description: string;
  priority: RequestPriority | null;
  status: string;
  assignedName: string;
  dueDate: string;
  reportedDate: string;
  frequency?: string;
  href: string;
  actionLabel: string;
  isOverdue: boolean;
}

interface CombinedMaintenanceTableProps {
  workOrders: WorkOrder[];
  schedules: PreventiveSchedule[];
  statusFilter: DashboardStatusFilter;
  onStatusFilterChange: (next: DashboardStatusFilter) => void;
  canExport?: boolean;
  onExportPDF?: (filteredWorkOrders: WorkOrder[]) => void;
  onExportCSV?: (filteredWorkOrders: WorkOrder[]) => void;
  title?: string;
  subtitle?: string;
  pageSize?: number;
}

type SortField = 'dueDate' | 'equipmentName' | 'status' | 'priority';

const PRIORITY_RANK: Record<string, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function CombinedMaintenanceTable({
  workOrders,
  schedules,
  statusFilter,
  onStatusFilterChange,
  canExport = false,
  onExportPDF,
  onExportCSV,
  title = 'Combined Maintenance Operations (Corrective + Preventive)',
  subtitle = 'Unified view of Corrective Work Orders and Scheduled Preventive Maintenance',
  pageSize = 10,
}: CombinedMaintenanceTableProps) {
  const { t, formatStatus, formatPriority, formatFrequency, formatCondition } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | RequestPriority>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'corrective' | 'preventive'>('all');
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const combinedRows: CombinedRow[] = useMemo(() => {
    const now = Date.now();
    const woRows: CombinedRow[] = workOrders.map((wo) => {
      const dueMs = wo.due_date ? new Date(wo.due_date).getTime() : NaN;
      const isOverdue = wo.status !== 'completed' && !Number.isNaN(dueMs) && dueMs < now;
      return {
        id: `wo-${wo.id}`,
        recordType: 'corrective',
        equipmentName: wo.equipment?.name?.replace('[DEMO] ', '') || 'Facilities Equipment',
        equipmentLocation: wo.equipment?.location || 'Plant Area',
        condition: wo.equipment?.condition || 'good',
        title: wo.title.replace('[DEMO] ', ''),
        description: wo.description || '',
        priority: wo.request?.priority || null,
        status: wo.status,
        assignedName: wo.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned',
        dueDate: wo.due_date,
        reportedDate: wo.created_at,
        href: `/work-orders/${wo.id}`,
        actionLabel: 'Update Status',
        isOverdue,
      };
    });

    const pmRows: CombinedRow[] = schedules.map((ps) => {
      const dueMs = ps.next_due_date ? new Date(ps.next_due_date).getTime() : NaN;
      const isOverdue =
        ps.status === 'overdue' ||
        (ps.status !== 'completed' && !Number.isNaN(dueMs) && dueMs < now);
      return {
        id: `pm-${ps.id}`,
        recordType: 'preventive',
        equipmentName: ps.equipment?.name?.replace('[DEMO] ', '') || 'Facilities Equipment',
        equipmentLocation: ps.equipment?.location || 'Plant Area',
        condition: ps.equipment?.condition || 'good',
        title: ps.title.replace('[DEMO] ', ''),
        description: ps.description || '',
        priority: null,
        status: ps.status,
        assignedName: ps.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned',
        dueDate: ps.next_due_date,
        reportedDate: ps.created_at,
        frequency: ps.frequency,
        href: '/preventive',
        actionLabel: 'Manage PM',
        isOverdue,
      };
    });

    return [...woRows, ...pmRows];
  }, [workOrders, schedules]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return combinedRows
      .filter((row) => {
        if (typeFilter !== 'all' && row.recordType !== typeFilter) return false;

        if (statusFilter === 'pending') {
          if (row.recordType === 'corrective' && row.status !== 'pending') return false;
          if (row.recordType === 'preventive' && row.status !== 'scheduled') return false;
        } else if (statusFilter === 'in_progress') {
          if (row.status !== 'in_progress') return false;
        } else if (statusFilter === 'completed') {
          if (row.status !== 'completed') return false;
        } else if (statusFilter === 'overdue') {
          if (!row.isOverdue) return false;
        }

        if (priorityFilter !== 'all') {
          if (row.priority !== priorityFilter) return false;
        }

        if (q) {
          const hay = `${row.equipmentName} ${row.equipmentLocation} ${row.title} ${row.assignedName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const factor = sortDir === 'asc' ? 1 : -1;
        if (sortField === 'dueDate') {
          return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * factor;
        }
        if (sortField === 'equipmentName') {
          return a.equipmentName.localeCompare(b.equipmentName) * factor;
        }
        if (sortField === 'status') {
          return a.status.localeCompare(b.status) * factor;
        }
        if (sortField === 'priority') {
          const pa = PRIORITY_RANK[a.priority || ''] || 0;
          const pb = PRIORITY_RANK[b.priority || ''] || 0;
          return (pa - pb) * factor;
        }
        return 0;
      });
  }, [combinedRows, typeFilter, statusFilter, priorityFilter, searchQuery, sortField, sortDir]);

  // Reset to page 1 whenever filters, search, or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, priorityFilter, typeFilter, statusFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredRows.length);

  const paginatedRows = useMemo(
    () => filteredRows.slice(startIndex, endIndex),
    [filteredRows, startIndex, endIndex]
  );

  // Build compact page number list (with ellipsis when many pages)
  const pageNumbers = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (safePage > 3) pages.push('ellipsis');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const filteredWorkOrdersForExport = useMemo(() => {
    const ids = new Set(
      filteredRows
        .filter((r) => r.recordType === 'corrective')
        .map((r) => r.id.replace(/^wo-/, ''))
    );
    return workOrders.filter((w) => ids.has(w.id));
  }, [filteredRows, workOrders]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    typeFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const resetAll = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setTypeFilter('all');
    onStatusFilterChange('all');
  };

  return (
    <section id="combined-maintenance-table" className="glass-card overflow-hidden">
      {/* Header + Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-200/75 dark:border-slate-800 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {title}
              </h2>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full glass-control text-slate-700 dark:text-slate-200">
                {filteredRows.length} / {combinedRows.length} {t('records', 'rekod')}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{subtitle}</p>
          </div>

          {/* Supervisor-Only One-Click Export Controls */}
          {canExport && (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onExportPDF?.(filteredWorkOrdersForExport)}
                disabled={filteredWorkOrdersForExport.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] bg-[#C9A55C] hover:bg-[#B69147] disabled:opacity-50 text-[#0B1F3F] text-xs font-bold rounded-xl shadow-sm transition-colors duration-150"
              >
                <FileDown className="w-4 h-4" aria-hidden="true" />
                {t('Export PDF', 'Eksport PDF')}
              </button>
              <button
                type="button"
                onClick={() => onExportCSV?.(filteredWorkOrdersForExport)}
                disabled={filteredWorkOrdersForExport.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] glass-control hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 text-[#0B1F3F] dark:text-slate-100 text-xs font-semibold rounded-xl transition-colors duration-150"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#0B4A8B] dark:text-[#C9A55C]" aria-hidden="true" />
                {t('Export CSV', 'Eksport CSV')}
              </button>
            </div>
          )}
        </div>

        {/* Search + Type + Priority + Status Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          {/* Search by equipment name */}
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                'Search by equipment name, location, or title...',
                'Cari mengikut nama peralatan, lokasi, atau tajuk...'
              )}
              aria-label={t(
                'Search maintenance records by equipment name',
                'Cari rekod penyelenggaraan mengikut nama peralatan'
              )}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm sm:text-xs text-[#0B1F3F] dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 glass-control rounded-xl outline-none focus:ring-2 focus:ring-[#C9A55C]/50 focus:border-[#C9A55C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Combined Type Switch */}
            <div className="inline-flex items-center p-1 glass-control rounded-xl text-xs">
              {(['all', 'corrective', 'preventive'] as const).map((typeKey) => (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => setTypeFilter(typeKey)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg font-semibold transition-colors duration-150 ${
                    typeFilter === typeKey
                      ? 'bg-[#0B1F3F] text-white shadow-xs dark:bg-[#C9A55C] dark:text-[#0B1F3F]'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-[#F9F6EF] dark:hover:bg-slate-700/70'
                  }`}
                >
                  {typeKey === 'all'
                    ? t('All', 'Semua')
                    : typeKey === 'corrective'
                    ? t('Corrective', 'Pembetulan')
                    : t('Preventive', 'Pencegahan')}
                </button>
              ))}
            </div>

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | RequestPriority)}
              aria-label={t('Filter by priority', 'Tapis mengikut keutamaan')}
              className="min-h-[44px] px-3 py-2 glass-control rounded-xl text-xs font-semibold text-[#0B1F3F] dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#C9A55C]/50 focus:border-[#C9A55C] dark:[&>option]:bg-slate-900"
            >
              <option value="all">{t('All Priorities', 'Semua Keutamaan')}</option>
              <option value="high">{t('High Priority', 'Keutamaan Tinggi')}</option>
              <option value="medium">{t('Medium Priority', 'Keutamaan Sederhana')}</option>
              <option value="low">{t('Low Priority', 'Keutamaan Rendah')}</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as DashboardStatusFilter)}
              aria-label={t('Filter by status', 'Tapis mengikut status')}
              className="min-h-[44px] px-3 py-2 glass-control rounded-xl text-xs font-semibold text-[#0B1F3F] dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#C9A55C]/50 focus:border-[#C9A55C] dark:[&>option]:bg-slate-900"
            >
              <option value="all">{t('All Statuses', 'Semua Status')}</option>
              <option value="pending">{t('Pending', 'Menunggu')}</option>
              <option value="in_progress">{t('In Progress', 'Dalam Proses')}</option>
              <option value="completed">{t('Completed', 'Selesai')}</option>
              <option value="overdue">{t('Overdue Alerts', 'Amaran Lewat Tempoh')}</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 glass-control hover:bg-white dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 rounded-xl transition-colors duration-150"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {t('Reset', 'Set Semula')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredRows.length === 0 ? (
        <div className="p-10 text-center flex flex-col items-center justify-center gap-2">
          <AlertCircle className="w-7 h-7 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {combinedRows.length === 0
              ? t('No maintenance records yet', 'Tiada rekod penyelenggaraan lagi')
              : t('No matching maintenance records found', 'Tiada rekod penyelenggaraan yang sepadan ditemui')}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {combinedRows.length === 0
              ? t(
                  'Work orders and preventive schedules will appear here once created.',
                  'Pesanan kerja dan jadual pencegahan akan dipaparkan di sini selepas dicipta.'
                )
              : t(
                  'Try adjusting your search query, priority, or status filter.',
                  'Cuba laraskan carian, keutamaan, atau penapis status anda.'
                )}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Glassy Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/75 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">{t('Type', 'Jenis')}</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('equipmentName')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition"
                    >
                      {t('Equipment', 'Peralatan')} <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 px-3">{t('Title / Breakdown', 'Tajuk / Kerosakan')}</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('priority')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition"
                    >
                      {t('Priority', 'Keutamaan')} <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 px-3">{t('Condition', 'Keadaan')}</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition"
                    >
                      {t('Status', 'Status')} <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 px-3">{t('Assigned Engineer', 'Jurutera Ditugaskan')}</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('dueDate')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition"
                    >
                      {t('Due / Reported', 'Tarikh Akhir / Dilapor')} <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-5 text-right">{t('Actions', 'Tindakan')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/65 dark:divide-slate-800/80 text-xs">
                {paginatedRows.map((row) => {
                  const tone = getMaintenanceTone(row.status, row.dueDate);
                  return (
                    <tr
                      key={row.id}
                      className="group hover:bg-white/85 dark:hover:bg-slate-800/55 transition-colors duration-150"
                    >
                      <td className="py-3.5 pl-5 pr-3 whitespace-nowrap relative">
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full ${tone.barClass}`}
                        />
                        {row.recordType === 'corrective' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                            <Wrench className="w-3.5 h-3.5 text-[#0B4A8B] dark:text-[#C9A55C]" aria-hidden="true" />
                            {t('Corrective', 'Pembetulan')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <CalendarClock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                            PM ({formatFrequency(row.frequency)})
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {row.equipmentName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {row.equipmentLocation}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 max-w-[240px]">
                        <Link
                          href={row.href}
                          className="font-semibold text-[#0B1F3F] dark:text-slate-100 hover:text-[#0B4A8B] dark:hover:text-[#C9A55C] line-clamp-1 transition"
                        >
                          {row.title}
                        </Link>
                        {row.description && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {row.description}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {row.priority ? (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md border ${getPriorityBadgeClass(
                              row.priority
                            )}`}
                          >
                            <Flag className="w-2.5 h-2.5" aria-hidden="true" />
                            {formatPriority(row.priority)}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">
                            {t('Scheduled', 'Dijadualkan')}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                            row.condition
                          )}`}
                        >
                          {formatCondition(row.condition)}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-0.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${tone.badgeClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${tone.dotClass}`} aria-hidden="true" />
                            {formatStatus(row.status)}
                          </span>
                          {row.isOverdue && row.status !== 'overdue' && (
                            <span className="text-[10px] font-mono font-semibold text-rose-700 dark:text-rose-400">
                              {t('Overdue', 'Lewat Tempoh')}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-800 dark:text-slate-200 font-medium">
                        {row.assignedName === 'Unassigned' ? t('Unassigned', 'Belum Ditugaskan') : row.assignedName}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap font-mono text-[11px]">
                        <div className={row.isOverdue ? 'text-rose-700 dark:text-rose-400 font-bold' : 'text-slate-800 dark:text-slate-200'}>
                          {t('Due', 'Tarikh Akhir')}: {formatDate(row.dueDate)}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {t('Logged', 'Direkod')}: {formatDate(row.reportedDate)}
                        </div>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 whitespace-nowrap text-right">
                        <Link
                          href={row.href}
                          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#0B1F3F]/10 hover:bg-[#0B1F3F] text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] dark:hover:bg-[#C9A55C] dark:hover:text-[#0B1F3F] hover:text-white border border-[#0B1F3F]/20 dark:border-[#C9A55C]/35 font-semibold text-xs transition-colors duration-150"
                        >
                          {row.recordType === 'corrective'
                            ? t('Update Status', 'Kemas Kini Status')
                            : t('Manage PM', 'Urus PM')}
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card List (On-Site Engineer Friendly, 44px Touch Targets) */}
          <div className="md:hidden divide-y divide-slate-200/70 dark:divide-slate-800">
            {paginatedRows.map((row) => {
              const tone = getMaintenanceTone(row.status, row.dueDate);
              return (
                <div key={row.id} className="p-4 relative space-y-2.5">
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${tone.barClass}`}
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400">
                        {row.recordType === 'corrective'
                          ? t('Corrective Work Order', 'Pesanan Kerja Pembetulan')
                          : `${t('PM Schedule', 'Jadual PM')} • ${formatFrequency(row.frequency)}`}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug mt-0.5">
                        {row.title}
                      </h4>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full border flex-shrink-0 ${tone.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${tone.dotClass}`} aria-hidden="true" />
                      {formatStatus(row.status)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">{row.equipmentName}</span>
                    <span className="text-slate-400">&bull;</span>
                    <span>{row.equipmentLocation}</span>
                    {row.priority && (
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md border ${getPriorityBadgeClass(
                          row.priority
                        )}`}
                      >
                        <Flag className="w-2.5 h-2.5" aria-hidden="true" />
                        {formatPriority(row.priority)}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                        row.condition
                      )}`}
                    >
                      {formatCondition(row.condition)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs">
                    <div className="text-slate-600 dark:text-slate-400">
                      <div>
                        {t('Assignee', 'Jurutera')}:{' '}
                        <strong className="text-slate-900 dark:text-slate-200">
                          {row.assignedName === 'Unassigned' ? t('Unassigned', 'Belum Ditugaskan') : row.assignedName}
                        </strong>
                      </div>
                      <div className={`font-mono text-[11px] ${row.isOverdue ? 'text-rose-700 dark:text-rose-400 font-bold' : ''}`}>
                        {t('Due', 'Tarikh Akhir')}: {formatDate(row.dueDate)}{' '}
                        {row.isOverdue ? `• ${t('Overdue', 'Lewat Tempoh')}` : ''}
                      </div>
                    </div>
                    <Link
                      href={row.href}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] rounded-xl bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold transition-colors duration-150 flex-shrink-0"
                    >
                      {row.recordType === 'corrective'
                        ? t('Update Status', 'Kemas Kini Status')
                        : t('Manage PM', 'Urus PM')}
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Bar (10 records per page) */}
          <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t('Showing', 'Memaparkan')}{' '}
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {startIndex + 1}&ndash;{endIndex}
              </span>{' '}
              {t('of', 'daripada')}{' '}
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {filteredRows.length}
              </span>{' '}
              {t('records', 'rekod')}
              {totalPages > 1 && (
                <span className="ml-2 text-slate-500 dark:text-slate-400">
                  ({t('Page', 'Halaman')} {safePage} {t('of', 'daripada')} {totalPages})
                </span>
              )}
            </p>

            {totalPages > 1 && (
              <nav
                aria-label="Maintenance table pagination"
                className="flex items-center gap-1.5 flex-wrap"
              >
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  aria-label={t('Previous page', 'Halaman sebelumnya')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-xl glass-control hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors duration-150"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('Prev', 'Sebelum')}
                </button>

                <div className="flex items-center gap-1">
                  {pageNumbers.map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-2 text-xs text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        &hellip;
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCurrentPage(item)}
                        aria-current={item === safePage ? 'page' : undefined}
                        aria-label={`${t('Page', 'Halaman')} ${item}`}
                        className={`min-w-[36px] min-h-[40px] sm:min-h-[36px] px-2.5 rounded-xl font-mono text-xs font-bold transition-colors duration-150 ${
                          item === safePage
                            ? 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F] shadow-sm'
                            : 'glass-control text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  aria-label={t('Next page', 'Halaman seterusnya')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-xl glass-control hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors duration-150"
                >
                  {t('Next', 'Seterusnya')}
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        </>
      )}
    </section>
  );
}
