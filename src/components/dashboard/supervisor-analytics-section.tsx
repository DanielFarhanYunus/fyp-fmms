'use client';

import React, { useState, useEffect } from 'react';
import { dataProvider } from '@/lib/data-provider';
import { useLanguage } from '@/lib/language-context';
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
  const { t } = useLanguage();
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
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="p-2 rounded-xl bg-[#0B1F3F] text-[#C9A55C] shadow-sm">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[#0B1F3F] dark:text-white tracking-tight">
              {t('Data Visualization & Maintenance Analytics', 'Visualisasi Data & Analitik Penyelenggaraan')}
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {t(
              'Live maintenance trends and equipment downtime computed strictly from maintenance records.',
              'Trend penyelenggaraan semasa dan masa henti peralatan dikira secara langsung daripada rekod penyelenggaraan.'
            )}
          </p>
        </div>

        {/* Academic Reference Pill (Miller & Poole, 1993) */}
        <div className="flex items-center gap-2 glass-control px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 self-start sm:self-center">
          <BookOpen className="w-3.5 h-3.5 text-[#C9A55C] flex-shrink-0" aria-hidden="true" />
          <span>
            <strong>Miller &amp; Poole (1993)</strong> — {t('Visual Maintenance Analytics', 'Analitik Penyelenggaraan Visual')}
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

      {/* Visual Charts Grid: Primary Row (Trends wider left + Downtime right) + Secondary Breakdown */}
      {loading && !analytics ? (
        <div className="h-64 glass-card flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t('Computing live maintenance metrics...', 'Mengira metrik penyelenggaraan semasa...')}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Primary Charts Row: Maintenance Trends (Left, Wider) + Equipment Downtime (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <ChartMaintenanceTrend data={analytics?.maintenanceTrends || []} />
            </div>
            <div className="lg:col-span-5">
              <ChartEquipmentDowntime data={analytics?.topDowntimeEquipment || []} />
            </div>
          </div>

          {/* Secondary Breakdown Row: Status, PM Compliance, Priority, Equipment Type */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartWorkOrdersStatus
              data={analytics?.workOrdersByStatus || []}
              total={analytics?.totalWorkOrders || 0}
            />
            <ChartPreventiveCompliance
              data={analytics?.preventiveCompliance || []}
              complianceRate={analytics?.overallComplianceRate || 0}
              total={analytics?.totalPreventive || 0}
            />
            <ChartWorkOrdersPriority
              data={analytics?.workOrdersByPriority || []}
            />
            <ChartEquipmentType
              data={analytics?.workOrdersByType || []}
            />
          </div>
        </div>
      )}
    </section>
  );
}
