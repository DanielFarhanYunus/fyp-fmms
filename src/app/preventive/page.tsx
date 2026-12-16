'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { PreventiveSchedule, Equipment } from '@/types';
import {
  CalendarClock,
  Search,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar as CalendarIcon,
  List,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreatePreventiveModal } from '@/components/modals/preventive-modal';

type ViewMode = 'calendar' | 'list';
type ListTab = 'active' | 'completed';
type UrgencyFilter = 'all' | 'overdue' | 'due_soon';

const PAGE_SIZE = 10;
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_MS = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];

function toDateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDueKey(dueDateStr: string) {
  const d = new Date(dueDateStr);
  if (Number.isNaN(d.getTime())) return '';
  return toDateKey(d);
}

function PreventiveScheduleContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('status') || 'all';

  const { user, isSupervisor } = useAuth();
  const { lang, t, formatFrequency } = useLanguage();
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [listTab, setListTab] = useState<ListTab>(
    initialParam === 'completed' ? 'completed' : 'active'
  );
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>(
    initialParam === 'overdue' ? 'overdue' : 'all'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [page, setPage] = useState(1);

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() => toDateKey(new Date()));

  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadData = async () => {
    const [ps, eq] = await Promise.all([
      dataProvider.getPreventiveSchedules(),
      dataProvider.getEquipment(),
    ]);
    setSchedules(ps);
    setEquipmentList(eq);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [listTab, urgencyFilter, searchTerm, frequencyFilter, equipmentFilter]);

  const handleMarkComplete = async (schedule: PreventiveSchedule) => {
    if (!user) return;
    if (
      confirm(
        t(
          `Mark "${schedule.title}" as Completed? This will log a record in equipment maintenance history.`,
          `Tandakan "${schedule.title}" sebagai Selesai? Rekod ini akan disimpan dalam sejarah penyelenggaraan peralatan.`
        )
      )
    ) {
      await dataProvider.updatePreventiveSchedule(
        schedule.id,
        { status: 'completed' },
        user.id
      );
      await loadData();
    }
  };

  const getDaysUntilDue = (dueDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const isScheduleOverdue = (s: PreventiveSchedule) =>
    s.status !== 'completed' && (s.status === 'overdue' || getDaysUntilDue(s.next_due_date) < 0);

  const isScheduleDueSoon = (s: PreventiveSchedule) => {
    if (s.status === 'completed' || isScheduleOverdue(s)) return false;
    const days = getDaysUntilDue(s.next_due_date);
    return days >= 0 && days <= 3;
  };

  const activeSchedules = schedules.filter((s) => s.status !== 'completed');
  const completedSchedules = schedules.filter((s) => s.status === 'completed');

  const overdueCount = activeSchedules.filter(isScheduleOverdue).length;
  const dueSoonCount = activeSchedules.filter(isScheduleDueSoon).length;
  const activeCount = activeSchedules.length;
  const completedCount = completedSchedules.length;
  const complianceRate =
    schedules.length > 0 ? Math.round((completedCount / schedules.length) * 100) : 0;

  // Common text/frequency/equipment filter across both views
  const commonFiltered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return schedules.filter((s) => {
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q)) ||
        (s.equipment?.name && s.equipment.name.toLowerCase().includes(q)) ||
        (s.assignee?.full_name && s.assignee.full_name.toLowerCase().includes(q));
      const matchesFrequency = frequencyFilter === 'all' || s.frequency === frequencyFilter;
      const matchesEquipment = equipmentFilter === 'all' || s.equipment_id === equipmentFilter;
      return matchesSearch && matchesFrequency && matchesEquipment;
    });
  }, [schedules, searchTerm, frequencyFilter, equipmentFilter]);

  // List view filtered items
  const listItems = useMemo(() => {
    return commonFiltered
      .filter((s) => {
        if (listTab === 'completed') return s.status === 'completed';
        if (s.status === 'completed') return false;
        if (urgencyFilter === 'overdue') return isScheduleOverdue(s);
        if (urgencyFilter === 'due_soon') return isScheduleDueSoon(s);
        return true;
      })
      .sort((a, b) =>
        listTab === 'completed'
          ? new Date(b.next_due_date).getTime() - new Date(a.next_due_date).getTime()
          : new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
      );
  }, [commonFiltered, listTab, urgencyFilter]);

  const totalPages = Math.max(1, Math.ceil(listItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedList = listItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Calendar map: YYYY-MM-DD -> PreventiveSchedule[]
  const schedulesByDay = useMemo(() => {
    const map = new Map<string, PreventiveSchedule[]>();
    for (const s of commonFiltered) {
      if (urgencyFilter === 'overdue' && !isScheduleOverdue(s)) continue;
      if (urgencyFilter === 'due_soon' && !isScheduleDueSoon(s)) continue;
      const key = parseDueKey(s.next_due_date);
      if (!key) continue;
      const arr = map.get(key) || [];
      arr.push(s);
      map.set(key, arr);
    }
    return map;
  }, [commonFiltered, urgencyFilter]);

  // Build 42-cell (6-week) calendar grid for current month
  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startOffset);

    const cells: { date: Date; key: string; inMonth: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      cells.push({
        date: d,
        key: toDateKey(d),
        inMonth: d.getMonth() === month,
      });
    }
    return cells;
  }, [calendarMonth]);

  const monthScheduleCount = useMemo(() => {
    const y = calendarMonth.getFullYear();
    const m = calendarMonth.getMonth();
    let count = 0;
    schedulesByDay.forEach((items, key) => {
      const [ky, km] = key.split('-').map(Number);
      if (ky === y && km - 1 === m) count += items.length;
    });
    return count;
  }, [calendarMonth, schedulesByDay]);

  const nextAvailableDate = useMemo(() => {
    const keys = Array.from(schedulesByDay.keys()).sort();
    if (keys.length === 0) return null;
    const todayKey = toDateKey(new Date());
    return keys.find((k) => k >= todayKey) || keys[0];
  }, [schedulesByDay]);

  const selectedDayItems = schedulesByDay.get(selectedDayKey) || [];
  const todayKey = toDateKey(new Date());

  const hasFilters =
    searchTerm.trim() !== '' ||
    urgencyFilter !== 'all' ||
    frequencyFilter !== 'all' ||
    equipmentFilter !== 'all';

  const resetFilters = () => {
    setSearchTerm('');
    setUrgencyFilter('all');
    setFrequencyFilter('all');
    setEquipmentFilter('all');
  };

  const getStatusMeta = (ps: PreventiveSchedule) => {
    const isCompleted = ps.status === 'completed';
    const days = getDaysUntilDue(ps.next_due_date);
    const overdue = isScheduleOverdue(ps);
    const dueSoon = isScheduleDueSoon(ps);

    if (isCompleted) {
      return {
        label: t('Completed', 'Selesai'),
        dotClass: 'bg-emerald-500',
        chipClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
        pillClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        dateClass: 'text-emerald-800 dark:text-emerald-300',
        barClass: 'border-l-emerald-500',
      };
    }
    if (overdue) {
      return {
        label:
          days < 0
            ? t(`${Math.abs(days)}d Overdue`, `${Math.abs(days)}h Lewat`)
            : t('Overdue', 'Lewat Tempoh'),
        dotClass: 'bg-rose-600',
        chipClass: 'bg-rose-600 text-white',
        pillClass: 'bg-rose-600 text-white',
        dateClass: 'text-rose-700 dark:text-rose-400',
        barClass: 'border-l-rose-600',
      };
    }
    if (dueSoon) {
      return {
        label:
          days === 0
            ? t('Due Today', 'Hari Ini')
            : days === 1
            ? t('Due Tomorrow', 'Esok')
            : t(`In ${days}d`, `Dalam ${days}h`),
        dotClass: 'bg-amber-500',
        chipClass: 'bg-amber-400 text-slate-950',
        pillClass: 'bg-amber-500 text-slate-950',
        dateClass: 'text-amber-700 dark:text-amber-400',
        barClass: 'border-l-amber-500',
      };
    }
    return {
      label: t(`In ${days} Days`, `Dalam ${days} Hari`),
      dotClass: 'bg-[#0B1F3F] dark:bg-[#C9A55C]',
      chipClass: 'bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#F9F6EF]',
      pillClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
      dateClass: 'text-[#0B1F3F] dark:text-white',
      barClass: 'border-l-[#0B1F3F] dark:border-l-[#C9A55C]',
    };
  };

  const monthLabel = calendarMonth.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY', {
    month: 'long',
    year: 'numeric',
  });
  const weekdays = lang === 'ms' ? WEEKDAYS_MS : WEEKDAYS_EN;

  const jumpToDate = (key: string) => {
    const [y, m] = key.split('-').map(Number);
    setCalendarMonth(new Date(y, m - 1, 1));
    setSelectedDayKey(key);
  };

  return (
    <Shell>
      <Header
        title={t('Preventive Maintenance Schedules', 'Jadual Penyelenggaraan Pencegahan')}
        subtitle={t(
          'Switch between interactive Calendar Month and clean List views for all recurring plant routines',
          'Tukar antara paparan Kalendar Bulanan interaktif dan Senarai kemas untuk semua rutin kilang berkala'
        )}
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-xl hover:bg-[#B69147] transition shadow-xs"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              {t('New PM Schedule', 'Jadual PM Baharu')}
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-5">
        {/* 4 Clean Uniform KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => {
              setListTab('active');
              setUrgencyFilter(urgencyFilter === 'overdue' ? 'all' : 'overdue');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              urgencyFilter === 'overdue'
                ? 'border-rose-500 ring-2 ring-rose-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-rose-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                {t('Overdue', 'Lewat Tempoh')}
              </span>
              <AlertTriangle className="w-4 h-4 text-rose-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-rose-700 dark:text-rose-300">
                {overdueCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Immediate action', 'Tindakan segera')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setListTab('active');
              setUrgencyFilter(urgencyFilter === 'due_soon' ? 'all' : 'due_soon');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              urgencyFilter === 'due_soon'
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                {t('Due Soon (≤ 3d)', 'Hampir Tamat (≤ 3h)')}
              </span>
              <Clock className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-300">
                {dueSoonCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Approaching due', 'Hampir tarikh akhir')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setListTab('active');
              setUrgencyFilter('all');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              urgencyFilter === 'all' && listTab === 'active'
                ? 'border-[#0B1F3F] dark:border-[#C9A55C] ring-2 ring-[#0B1F3F]/15 dark:ring-[#C9A55C]/25'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-300">
                {t('Active Routines', 'Rutin Aktif')}
              </span>
              <CalendarClock className="w-4 h-4 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-[#0B1F3F] dark:text-white">
                {activeCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Pending & scheduled', 'Menunggu & dijadualkan')}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('list');
              setListTab('completed');
              setUrgencyFilter('all');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-2xl border transition shadow-xs ${
              viewMode === 'list' && listTab === 'completed'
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
                {complianceRate}% {t('compliant', 'patuh')}
              </span>
            </div>
          </button>
        </div>

        {/* Main Unified Card with View Mode Toggle (Calendar / List) */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 shadow-xs overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 border-b border-[#EFEAE0] dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Left: View Switcher (Calendar vs List) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex p-1 rounded-xl bg-[#F4F0E6] dark:bg-slate-900 border border-[#E8E2D5] dark:border-slate-800"
                role="tablist"
                aria-label="Schedule display mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'calendar'}
                  onClick={() => setViewMode('calendar')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 ${
                    viewMode === 'calendar'
                      ? 'bg-[#0B1F3F] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3F]'
                  }`}
                >
                  <CalendarIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('Calendar View', 'Paparan Kalendar')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 ${
                    viewMode === 'list'
                      ? 'bg-[#0B1F3F] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3F]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('List View', 'Paparan Senarai')}
                </button>
              </div>

              {viewMode === 'list' && (
                <div className="inline-flex p-1 rounded-xl bg-[#FAF8F4] dark:bg-slate-900/60 border border-[#E8E2D5] dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setListTab('active')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      listTab === 'active'
                        ? 'bg-white dark:bg-slate-800 text-[#0B1F3F] dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('Active', 'Aktif')} ({activeCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setListTab('completed');
                      setUrgencyFilter('all');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      listTab === 'completed'
                        ? 'bg-white dark:bg-slate-800 text-[#0B1F3F] dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('Completed', 'Selesai')} ({completedCount})
                  </button>
                </div>
              )}
            </div>

            {/* Right: Compact Search + Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 xl:max-w-xl xl:justify-end">
              <div className="relative flex-1 min-w-[180px]">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder={t('Search routine, equipment...', 'Cari rutin, peralatan...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1E293B] border border-[#E4DDD0] dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-[#C9A55C] outline-none"
                />
              </div>

              <select
                value={frequencyFilter}
                onChange={(e) => setFrequencyFilter(e.target.value)}
                aria-label={t('Filter by Frequency', 'Tapis mengikut Kekerapan')}
                className="text-xs border border-[#E4DDD0] dark:border-slate-700 rounded-xl px-3 py-2 bg-[#FAF8F4] dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Frequencies', 'Semua Kekerapan')}</option>
                <option value="weekly">{t('Weekly', 'Mingguan')}</option>
                <option value="monthly">{t('Monthly', 'Bulanan')}</option>
                <option value="quarterly">{t('Quarterly', 'Suku Tahun')}</option>
                <option value="yearly">{t('Yearly', 'Tahunan')}</option>
              </select>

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

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#E4DDD0] dark:border-slate-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('Reset', 'Set Semula')}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-slate-500">
              {t('Loading preventive maintenance schedules...', 'Memuatkan jadual penyelenggaraan pencegahan...')}
            </div>
          ) : viewMode === 'calendar' ? (
            /* ==================== CALENDAR MONTH VIEW ==================== */
            <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-[#EFEAE0] dark:divide-slate-800">
              {/* Left 8 cols: Monthly Grid */}
              <div className="xl:col-span-8 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-[#0B1F3F] dark:text-white tracking-tight">
                      {monthLabel}
                    </h3>
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#F4F0E6] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {monthScheduleCount} {t('due this month', 'tamat bulan ini')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {monthScheduleCount === 0 && nextAvailableDate && (
                      <button
                        type="button"
                        onClick={() => jumpToDate(nextAvailableDate)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#C9A55C]/25 text-[#0B1F3F] dark:text-[#C9A55C] hover:bg-[#C9A55C]/40 transition"
                      >
                        {t('Jump to next due', 'Lompat ke tarikh seterusnya')} &rarr;
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                        setSelectedDayKey(toDateKey(now));
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#E4DDD0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 transition"
                    >
                      {t('Today', 'Hari Ini')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                        )
                      }
                      className="p-1.5 rounded-lg border border-[#E4DDD0] dark:border-slate-700 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 transition"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                        )
                      }
                      className="p-1.5 rounded-lg border border-[#E4DDD0] dark:border-slate-700 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 transition"
                      aria-label="Next month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  {weekdays.map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>

                {/* 42 Calendar Day Cells */}
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarCells.map((cell) => {
                    const dayItems = schedulesByDay.get(cell.key) || [];
                    const isSelected = cell.key === selectedDayKey;
                    const isToday = cell.key === todayKey;

                    return (
                      <button
                        key={cell.key}
                        type="button"
                        onClick={() => setSelectedDayKey(cell.key)}
                        className={`min-h-[76px] sm:min-h-[88px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                          isSelected
                            ? 'border-[#0B1F3F] dark:border-[#C9A55C] ring-2 ring-[#0B1F3F]/20 dark:ring-[#C9A55C]/30 bg-[#FAF8F4] dark:bg-slate-800/80'
                            : cell.inMonth
                            ? 'border-[#EFEAE0] dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-[#C9A55C]'
                            : 'border-transparent bg-slate-50/60 dark:bg-slate-900/30 opacity-45'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={`text-xs font-mono font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                              isToday
                                ? 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F]'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {cell.date.getDate()}
                          </span>
                          {dayItems.length > 0 && (
                            <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                              {dayItems.length}
                            </span>
                          )}
                        </div>

                        {/* Compact Status Chips Inside Day */}
                        {dayItems.length > 0 && (
                          <div className="space-y-1 w-full mt-1">
                            {dayItems.slice(0, 2).map((ps) => {
                              const meta = getStatusMeta(ps);
                              return (
                                <div
                                  key={ps.id}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate ${meta.chipClass}`}
                                  title={`${ps.title} (${ps.equipment?.name || 'Equipment'})`}
                                >
                                  {ps.equipment?.name || ps.title}
                                </div>
                              );
                            })}
                            {dayItems.length > 2 && (
                              <div className="text-[10px] font-mono text-slate-400 pl-1">
                                +{dayItems.length - 2} more
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Compact Legend */}
                <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> {t('Overdue', 'Lewat Tempoh')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> {t('Due ≤ 3 Days', 'Tamat ≤ 3 Hari')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3F] dark:bg-[#C9A55C]" /> {t('Scheduled', 'Dijadualkan')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> {t('Completed', 'Selesai')}
                  </span>
                </div>
              </div>

              {/* Right 4 cols: Selected Day Detail Panel */}
              <div className="xl:col-span-4 p-4 sm:p-5 bg-[#FAF8F4]/60 dark:bg-[#0B1120]/40 flex flex-col">
                <div className="pb-3 border-b border-[#EFEAE0] dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      {t('Selected Date', 'Tarikh Dipilih')}
                    </div>
                    <h4 className="text-base font-bold text-[#0B1F3F] dark:text-white mt-0.5">
                      {formatDate(selectedDayKey)}
                    </h4>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-[#E4DDD0] dark:border-slate-700 text-[#0B1F3F] dark:text-slate-200">
                    {selectedDayItems.length} {t(selectedDayItems.length === 1 ? 'routine' : 'routines', 'rutin')}
                  </span>
                </div>

                <div className="mt-4 space-y-3 flex-1">
                  {selectedDayItems.length === 0 ? (
                    <div className="py-10 text-center space-y-2">
                      <CalendarIcon className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" aria-hidden="true" />
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t('No PM routines due on this date', 'Tiada rutin PM tamat pada tarikh ini')}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {t(
                          'Click any highlighted date on the calendar to inspect its routines.',
                          'Klik mana-mana tarikh bertanda pada kalendar untuk melihat rutinnya.'
                        )}
                      </p>
                    </div>
                  ) : (
                    selectedDayItems.map((ps) => {
                      const meta = getStatusMeta(ps);
                      const isCompleted = ps.status === 'completed';
                      return (
                        <div
                          key={ps.id}
                          className={`bg-white dark:bg-[#111827] rounded-xl p-3.5 border border-[#E8E2D5] dark:border-slate-800 border-l-4 ${meta.barClass} shadow-xs space-y-2`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0B1F3F]/8 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C]">
                              {formatFrequency(ps.frequency)}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${meta.pillClass}`}
                            >
                              {meta.label}
                            </span>
                          </div>

                          <h5 className="text-sm font-bold text-[#0B1F3F] dark:text-white leading-snug">
                            {ps.title}
                          </h5>

                          {ps.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                              {ps.description}
                            </p>
                          )}

                          <div className="text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-[#F1ECE2] dark:border-slate-800 flex items-center justify-between gap-2">
                            <div className="min-w-0 truncate">
                              <strong>{ps.equipment?.name || t('Equipment', 'Peralatan')}</strong> &bull;{' '}
                              {ps.assignee?.full_name || t('Unassigned', 'Belum Ditugaskan')}
                            </div>
                          </div>

                          {!isCompleted && isSupervisor && (
                            <button
                              type="button"
                              onClick={() => handleMarkComplete(ps)}
                              className="w-full mt-1 py-2 rounded-lg bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold transition inline-flex items-center justify-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              {t('Mark Completed', 'Tandakan Selesai')}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* ==================== LIST TABLE VIEW ==================== */
            <>
              {pagedList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">
                  {t('No preventive schedules match your filters.', 'Tiada jadual pencegahan yang sepadan dengan penapis anda.')}
                </div>
              ) : (
                <>
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#FAF8F4] dark:bg-[#0B1120]/60 border-b border-[#EFEAE0] dark:border-slate-800 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <th className="py-3 pl-5 pr-4">{t('Routine & Equipment', 'Rutin & Peralatan')}</th>
                          <th className="py-3 px-4 w-28">{t('Frequency', 'Kekerapan')}</th>
                          <th className="py-3 px-4 w-48">{t('Assignee', 'Jurutera')}</th>
                          <th className="py-3 px-4 w-56">{t('Next Due Date', 'Tarikh Akhir Seterusnya')}</th>
                          {listTab === 'active' && isSupervisor && (
                            <th className="py-3 pl-4 pr-5 w-36 text-right">{t('Action', 'Tindakan')}</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1ECE2] dark:divide-slate-800">
                        {pagedList.map((ps) => {
                          const meta = getStatusMeta(ps);
                          return (
                            <tr
                              key={ps.id}
                              className={`border-l-4 ${meta.barClass} hover:bg-[#FAF8F4]/80 dark:hover:bg-slate-800/40 transition`}
                            >
                              <td className="py-3.5 pl-4 pr-4">
                                <div className="font-bold text-sm text-[#0B1F3F] dark:text-slate-100">
                                  {ps.title}
                                </div>
                                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                                    {ps.equipment?.name || t('Facilities Equipment', 'Peralatan Fasiliti')}
                                  </span>
                                  {ps.description && ` • ${ps.description}`}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="inline-block text-[11px] font-mono font-bold uppercase px-2.5 py-1 rounded-lg bg-[#0B1F3F]/8 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C]">
                                  {formatFrequency(ps.frequency)}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                                {ps.assignee?.full_name || t('Unassigned', 'Belum Ditugaskan')}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-mono font-extrabold ${meta.dateClass}`}>
                                    {formatDate(ps.next_due_date)}
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full whitespace-nowrap ${meta.pillClass}`}
                                  >
                                    {meta.label}
                                  </span>
                                </div>
                              </td>
                              {listTab === 'active' && isSupervisor && (
                                <td className="py-3.5 pl-4 pr-5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleMarkComplete(ps)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold transition shadow-xs whitespace-nowrap"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    {t('Mark Done', 'Tanda Selesai')}
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile List Cards */}
                  <div className="lg:hidden divide-y divide-[#F1ECE2] dark:divide-slate-800">
                    {pagedList.map((ps) => {
                      const meta = getStatusMeta(ps);
                      return (
                        <div key={ps.id} className={`p-4 border-l-4 ${meta.barClass} space-y-2`}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold text-[#0B1F3F] dark:text-white">
                                {ps.title}
                              </h4>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {ps.equipment?.name || t('Equipment', 'Peralatan')} &bull;{' '}
                                {ps.assignee?.full_name || t('Unassigned', 'Belum Ditugaskan')}
                              </p>
                            </div>
                            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0B1F3F]/10 text-[#0B1F3F] dark:text-[#C9A55C]">
                              {formatFrequency(ps.frequency)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-mono font-extrabold ${meta.dateClass}`}>
                                {formatDate(ps.next_due_date)}
                              </span>
                              <span
                                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${meta.pillClass}`}
                              >
                                {meta.label}
                              </span>
                            </div>
                            {listTab === 'active' && isSupervisor && (
                              <button
                                type="button"
                                onClick={() => handleMarkComplete(ps)}
                                className="px-3 py-1.5 rounded-lg bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold"
                              >
                                {t('Done', 'Selesai')}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  <div className="px-5 py-3 bg-[#FAF8F4] dark:bg-[#0B1120]/60 border-t border-[#EFEAE0] dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {t('Showing', 'Memaparkan')} {(safePage - 1) * PAGE_SIZE + 1}&ndash;
                      {Math.min(safePage * PAGE_SIZE, listItems.length)} {t('of', 'daripada')}{' '}
                      <strong className="text-slate-800 dark:text-slate-200">{listItems.length}</strong>
                    </span>
                    {totalPages > 1 && (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safePage === 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="p-1.5 rounded-lg border border-[#E4DDD0] disabled:opacity-40"
                          aria-label="Previous page"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-[11px] font-semibold px-1.5">
                          {safePage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={safePage === totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          className="p-1.5 rounded-lg border border-[#E4DDD0] disabled:opacity-40"
                          aria-label="Next page"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <CreatePreventiveModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={loadData}
      />
    </Shell>
  );
}

export default function PreventiveSchedulePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading schedules...</div>}>
      <PreventiveScheduleContent />
    </Suspense>
  );
}
