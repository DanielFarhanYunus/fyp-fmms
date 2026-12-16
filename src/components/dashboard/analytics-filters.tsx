'use client';

import React from 'react';
import { AnalyticsPeriod } from '@/types';
import { useLanguage } from '@/lib/language-context';
import { Calendar, Filter, RotateCcw, Check } from 'lucide-react';

interface Props {
  period: AnalyticsPeriod;
  onPeriodChange: (p: AnalyticsPeriod) => void;
  equipmentType: string;
  onEquipmentTypeChange: (t: string) => void;
  equipmentTypes: string[];
  totalRecords: number;
}

export function AnalyticsFilters({
  period,
  onPeriodChange,
  equipmentType,
  onEquipmentTypeChange,
  equipmentTypes,
  totalRecords,
}: Props) {
  const { t } = useLanguage();
  const isFiltered = period !== '6m' || equipmentType !== 'all';

  const handleReset = () => {
    onPeriodChange('6m');
    onEquipmentTypeChange('all');
  };

  return (
    <div className="glass-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Filter Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Period Selector Tabs */}
        <div className="flex items-center gap-1 glass-control p-1 rounded-xl text-xs">
          <span className="px-2 text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5 text-[11px]">
            <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            {t('Timeframe', 'Tempoh')}:
          </span>
          <button
            type="button"
            onClick={() => onPeriodChange('30d')}
            className={`px-3 py-2 min-h-[38px] rounded-lg font-semibold transition-all duration-150 ${period === '30d'
              ? 'bg-[#0B1F3F] text-white shadow-sm dark:bg-[#C9A55C] dark:text-[#0B1F3F]'
              : 'text-slate-700 dark:text-slate-300 hover:bg-[#F9F6EF] dark:hover:bg-slate-700/70 hover:text-[#0B1F3F] dark:hover:text-white'
              }`}
          >
            {t('Last 30 Days', '30 Hari Terakhir')}
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('6m')}
            className={`px-3 py-2 min-h-[38px] rounded-lg font-semibold transition-all duration-150 ${period === '6m'
              ? 'bg-[#0B1F3F] text-white shadow-sm dark:bg-[#C9A55C] dark:text-[#0B1F3F]'
              : 'text-slate-700 dark:text-slate-300 hover:bg-[#F9F6EF] dark:hover:bg-slate-700/70 hover:text-[#0B1F3F] dark:hover:text-white'
              }`}
          >
            {t('Last 6 Months', '6 Bulan Terakhir')}
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('all')}
            className={`px-3 py-2 min-h-[38px] rounded-lg font-semibold transition-all duration-150 ${period === 'all'
              ? 'bg-[#0B1F3F] text-white shadow-sm dark:bg-[#C9A55C] dark:text-[#0B1F3F]'
              : 'text-slate-700 dark:text-slate-300 hover:bg-[#F9F6EF] dark:hover:bg-slate-700/70 hover:text-[#0B1F3F] dark:hover:text-white'
              }`}
          >
            {t('All Time', 'Sepanjang Masa')}
          </button>
        </div>

        {/* Equipment Type Dropdown Filter */}
        <div className="flex items-center gap-1.5 glass-control px-3 py-2 min-h-[44px] rounded-xl text-xs focus-within:ring-2 focus-within:ring-[#C9A55C]/50 focus-within:border-[#C9A55C]">
          <Filter className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span className="text-slate-600 dark:text-slate-300 font-medium text-[11px]">
            {t('Equipment Type', 'Jenis Peralatan')}:
          </span>
          <select
            value={equipmentType}
            onChange={(e) => onEquipmentTypeChange(e.target.value)}
            aria-label={t('Filter analytics by equipment type', 'Tapis analitik mengikut jenis peralatan')}
            className="bg-transparent font-semibold text-slate-900 dark:text-slate-100 outline-none cursor-pointer pr-2 dark:[&>option]:bg-slate-900"
          >
            <option value="all">{t('All Equipment', 'Semua Peralatan')} ({equipmentTypes.length})</option>
            {equipmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Filter Button if active */}
        {isFiltered && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white glass-control hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-colors duration-150"
            title={t('Reset filters to default', 'Set semula penapis ke lalai')}
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            {t('Reset Filters', 'Set Semula Penapis')}
          </button>
        )}
      </div>

      {/* Right: Active Status & Evaluated Record Badge */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-600 dark:text-slate-300 font-mono">
          <strong>{totalRecords}</strong> {t('records evaluated', 'rekod dinilai')}
        </span>
        <span className="bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/20 dark:border-[#C9A55C]/40 text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide font-mono">
          {t('LIVE DATA', 'DATA LANGSUNG')}
        </span>
      </div>
    </div>
  );
}
