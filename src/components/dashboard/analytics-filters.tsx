'use client';

import React from 'react';
import { AnalyticsPeriod } from '@/types';
import { SegmentedToggle } from '@/components/ui/tactile';
import { RotateCcw } from 'lucide-react';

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
    <div className="surface-raised bg-[var(--raised)] shadow-[var(--shadow-card)] rounded-[var(--radius-container)] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <SegmentedToggle
          value={period}
          onChange={onPeriodChange}
          ariaLabel="Analytics timeframe"
          options={[
            { value: '30d', label: '30 days' },
            { value: '6m', label: '6 months' },
            { value: 'all', label: 'All time' },
          ]}
        />

        <select
          value={equipmentType}
          onChange={(e) => onEquipmentTypeChange(e.target.value)}
          aria-label="Filter analytics by machine type"
          className="h-[var(--control-h)] px-3 rounded-[var(--radius-control)] bg-[var(--ink-3)] text-[var(--ink-12)] text-[var(--text-body)] border-0 focus:bg-[var(--ink-4)] focus:outline-none focus:shadow-[0_0_0_2px_var(--focus-ring)]"
        >
          <option value="all">All machine types ({equipmentTypes.length})</option>
          {equipmentTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        {isFiltered && (
          <button
            type="button"
            onClick={handleReset}
            className="tactile-pill"
            title="Reset filters to default"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--ink-9)]" strokeWidth={1.8} aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="text-[var(--text-meta)] leading-[var(--leading-meta)] text-[var(--ink-10)] tabular-nums">
        <span className="text-[var(--ink-12)]">{totalRecords}</span> records evaluated
      </div>
    </div>
  );
}
