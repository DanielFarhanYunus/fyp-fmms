'use client';

import React, { useState, useEffect } from 'react';
import { dataProvider } from '@/lib/data-provider';
import {
  DashboardAnalyticsData,
  AnalyticsPeriod,
  Equipment,
} from '@/types';
import { AnalyticsFilters } from './analytics-filters';
import { ChartWorkOrdersStatus } from './chart-work-orders-status';
import { ChartMaintenanceTrend } from './chart-maintenance-trend';
import { ChartEquipmentDowntime } from './chart-equipment-downtime';
import { ChartEquipmentType } from './chart-equipment-type';
import { ChartWorkOrdersPriority } from './chart-work-orders-priority';
import { ChartPreventiveCompliance } from './chart-preventive-compliance';
import {
  BarChart3,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export function SupervisorAnalyticsSection() {
  const [period, setPeriod] = useState<AnalyticsPeriod>('6m');
  const [equipmentType, setEquipmentType] = useState<string>('all');
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [analytics, setAnalytics] = useState<DashboardAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Load distinct equipment types once on mount
  useEffect(() => {
    async function loadEquipmentTypes() {
      try {
        const eqList = await dataProvider.getEquipment();
        const types = Array.from(new Set(eqList.map((e) => e.equipment_type))).sort();
        setEquipmentTypes(types);
      } catch (err) {
        console.error('Failed to load equipment types', err);
      }
    }
    loadEquipmentTypes();
  }, []);

  // Fetch / recompute analytics whenever filters change
  useEffect(() => {
    let isCurrent = true;
    async function fetchAnalytics() {
      setLoading(true);
      try {
        const data = await dataProvider.getDashboardAnalytics({
          period,
          equipmentType,
        });
        if (isCurrent) {
          setAnalytics(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load analytics', err);
        if (isCurrent) setLoading(false);
      }
    }
    fetchAnalytics();
    return () => {
      isCurrent = false;
    };
  }, [period, equipmentType]);

  return (
    <section className="space-y-4">
      {/* Section Header with Academic Proposal Citation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-xs">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
              Data Visualization &amp; Maintenance Analytics
            </h2>
            <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/35 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
              SECTION 2.6.2
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual maintenance trends and equipment downtime tracking from empirical service records.
          </p>
        </div>

        {/* Academic Reference Badge (Miller & Poole, 1993) */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 px-3 py-1.5 rounded-xl text-[11px] text-slate-600 dark:text-slate-300 self-start sm:self-center">
          <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" aria-hidden="true" />
          <span>
            Framework: <strong>Miller &amp; Poole (1993)</strong> — Interactive Manufacturing Data
          </span>
        </div>
      </div>

      {/* Interactive Filters Bar */}
      <AnalyticsFilters
        period={period}
        onPeriodChange={setPeriod}
        equipmentType={equipmentType}
        onEquipmentTypeChange={setEquipmentType}
        equipmentTypes={equipmentTypes}
        totalRecords={analytics?.filterSummary?.totalRecordsEvaluated ?? 0}
      />

      {/* Visual Charts Grid (6 Charts) */}
      {loading && !analytics ? (
        <div className="h-64 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Computing live maintenance metrics and Recharts visualizations...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Work Orders by Status (Donut) */}
          <ChartWorkOrdersStatus
            data={analytics?.workOrdersByStatus || []}
            total={analytics?.totalWorkOrders || 0}
          />

          {/* Chart 2: Maintenance Trends (Corrective vs Preventive) */}
          <ChartMaintenanceTrend
            data={analytics?.maintenanceTrends || []}
          />

          {/* Chart 3: Equipment Downtime (Top 5 Machines) */}
          <ChartEquipmentDowntime
            data={analytics?.topDowntimeEquipment || []}
          />

          {/* Chart 4: Work Orders by Equipment Family */}
          <ChartEquipmentType
            data={analytics?.workOrdersByType || []}
          />

          {/* Chart 5: Work Orders by Priority */}
          <ChartWorkOrdersPriority
            data={analytics?.workOrdersByPriority || []}
          />

          {/* Chart 6: Preventive Compliance & Overdue Ratio */}
          <ChartPreventiveCompliance
            data={analytics?.preventiveCompliance || []}
            complianceRate={analytics?.overallComplianceRate || 0}
            total={analytics?.totalPreventive || 0}
          />
        </div>
      )}
    </section>
  );
}
