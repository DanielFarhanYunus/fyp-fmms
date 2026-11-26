'use client';

import React from 'react';
import { AnalyticsPeriod } from '@/types';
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
  const isFiltered = period !== '6m' || equipmentType !== 'all';

  const handleReset = () => {
    onPeriodChange('6m');
    onEquipmentTypeChange('all');
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
      {/* Left: Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Period Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs">
          <span className="px-2 text-slate-500 font-medium flex items-center gap-1.5 text-[11px]">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Timeframe:
          </span>
          <button
            type="button"
            onClick={() => onPeriodChange('30d')}
            className={`px-3 py-1 rounded-lg font-semibold transition ${
              period === '30d'
                ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('6m')}
            className={`px-3 py-1 rounded-lg font-semibold transition ${
              period === '6m'
                ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Last 6 Months
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('all')}
            className={`px-3 py-1 rounded-lg font-semibold transition ${
              period === 'all'
                ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Time
          </button>
        </div>

        {/* Equipment Type Dropdown Filter */}
        <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/80 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500 font-medium text-[11px]">Machine Type:</span>
          <select
            value={equipmentType}
            onChange={(e) => onEquipmentTypeChange(e.target.value)}
            className="bg-transparent font-semibold text-slate-800 outline-none cursor-pointer pr-2"
          >
            <option value="all">All Machine Types ({equipmentTypes.length})</option>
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
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            title="Reset filters to default (Last 6 Months, All Machines)"
          >
            <RotateCcw className="w-3 h-3 text-slate-500" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Right: Active Status & Evaluated Record Badge */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-slate-500">
          Showing <strong>{totalRecords}</strong> maintenance records evaluated
        </span>
        <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono">
          LIVE ANALYTICS
        </span>
      </div>
    </div>
  );
}
