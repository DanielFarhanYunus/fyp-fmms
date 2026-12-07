'use client';

import React, { useState, useEffect } from 'react';
import { dataProvider } from '@/lib/data-provider';
import { DashboardAnalyticsData, AnalyticsPeriod } from '@/types';
import { AnalyticsFilters } from './analytics-filters';
import { ChartWorkOrdersStatus } from './chart-work-orders-status';
import { ChartMaintenanceTrend } from './chart-maintenance-trend';
import { ChartEquipmentDowntime } from './chart-equipment-downtime';
import { ChartEquipmentType } from './chart-equipment-type';
import { ChartWorkOrdersPriority } from './chart-work-orders-priority';
import { ChartPreventiveCompliance } from './chart-preventive-compliance';

export function SupervisorAnalyticsSection() {
  const [period, setPeriod] = useState<AnalyticsPeriod>('6m');
  const [equipmentType, setEquipmentType] = useState<string>('all');
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [analytics, setAnalytics] = useState<DashboardAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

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
    <section className="space-y-6">
      <div>
        <h2 className="text-[var(--text-section)] leading-[var(--leading-section)] text-[var(--ink-12)] font-medium tracking-[var(--tracking-label)]">
          Maintenance analytics
        </h2>
        <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-1.5">
          Corrective breakdowns, equipment intervention rankings, and preventive schedule compliance.
        </p>
      </div>

      <AnalyticsFilters
        period={period}
        onPeriodChange={setPeriod}
        equipmentType={equipmentType}
        onEquipmentTypeChange={setEquipmentType}
        equipmentTypes={equipmentTypes}
        totalRecords={analytics?.filterSummary?.totalRecordsEvaluated ?? 0}
      />

      {loading && !analytics ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="surface-raised tactile-card h-[340px] flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="h-4 w-40 rounded-[var(--radius-control)] bg-[var(--ink-4)] animate-pulse" />
                <div className="h-3 w-64 rounded-[var(--radius-control)] bg-[var(--ink-3)] animate-pulse" />
              </div>
              <div className="h-48 w-full rounded-[var(--radius-control)] bg-[var(--ink-3)] animate-pulse" />
              <div className="h-3 w-32 rounded-[var(--radius-control)] bg-[var(--ink-3)] animate-pulse" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartWorkOrdersStatus
            data={analytics?.workOrdersByStatus || []}
            total={analytics?.totalWorkOrders || 0}
          />

          <ChartMaintenanceTrend
            data={analytics?.maintenanceTrends || []}
          />

          <ChartEquipmentDowntime
            data={analytics?.topDowntimeEquipment || []}
          />

          <ChartEquipmentType
            data={analytics?.workOrdersByType || []}
          />

          <ChartWorkOrdersPriority
            data={analytics?.workOrdersByPriority || []}
          />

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
