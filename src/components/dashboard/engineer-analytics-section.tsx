'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dataProvider } from '@/lib/data-provider';
import { EngineerAnalyticsData, StatusSlice } from '@/types';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartCard, ChartTooltipBox, useTactileChartTheme } from './chart-card';

interface Props {
  engineerId: string;
  engineerName?: string;
}

export function EngineerAnalyticsSection({ engineerId, engineerName }: Props) {
  const router = useRouter();
  const [data, setData] = useState<EngineerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const { gridStroke, axisStroke, tickColor, cursorFill } = useTactileChartTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function loadData() {
      if (!engineerId) return;
      try {
        const res = await dataProvider.getEngineerAnalytics(engineerId);
        setData(res);
      } catch (err) {
        console.error('Failed to load engineer analytics', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [engineerId]);

  if (!mounted || loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-raised tactile-card h-[320px] animate-pulse bg-[var(--ink-2)]" />
        <div className="surface-raised tactile-card h-[320px] animate-pulse bg-[var(--ink-2)]" />
      </div>
    );
  }

  const hasStatusData = Boolean(data && data.myWorkByStatus.length > 0);
  const hasTrendData = Boolean(data && data.myWorkTrend.some((t) => t.total > 0 || t.completed > 0));

  const StatusTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: StatusSlice }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <ChartTooltipBox>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-[var(--ink-12)]">{item.name}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4 text-[var(--text-meta)] text-[var(--ink-11)] tabular-nums">
            <span>{item.count} orders</span>
            <span>{item.percentage}%</span>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  const TrendTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ payload: { completed: number; total: number } }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <ChartTooltipBox>
          <div className="text-[var(--ink-12)] mb-1">{label}</div>
          <div className="space-y-0.5 text-[var(--text-meta)] text-[var(--ink-11)] tabular-nums">
            <div>
              Completed: <span className="text-[var(--green-11)]">{item.completed}</span>
            </div>
            <div>
              Assigned: <span className="text-[var(--ink-12)]">{item.total}</span>
            </div>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-[var(--text-section)] leading-[var(--leading-section)] text-[var(--ink-12)] font-medium tracking-[var(--tracking-label)]">
            Performance analytics
          </h2>
          <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-1.5">
            Personal execution metrics for {engineerName || 'your account'}.
          </p>
        </div>

        <span className="tactile-badge bg-[var(--green-3)] text-[var(--green-11)] tabular-nums self-start sm:self-end">
          Completion {data?.completionRate ?? 0}%
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="My work orders by status"
          description="Pending, in-progress, and completed breakdown."
          badge={
            <span className="tactile-badge bg-[var(--ink-3)] text-[var(--ink-11)] !shadow-none tabular-nums">
              {data?.totalAssignedWorkOrders ?? 0} orders
            </span>
          }
          hasData={hasStatusData}
          heightClass="h-[220px]"
          emptyMessage="No work orders assigned yet."
          footerHint="Click chart to view your work orders"
          footerAction={
            <button
              type="button"
              onClick={() => router.push('/work-orders')}
              className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
            >
              Work orders
            </button>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<StatusTooltip />} />
              <Pie
                data={data?.myWorkByStatus || []}
                cx="50%"
                cy="48%"
                innerRadius={50}
                outerRadius={76}
                paddingAngle={3}
                dataKey="count"
                stroke="none"
                cursor="pointer"
                onClick={() => router.push('/work-orders')}
              >
                {data?.myWorkByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} className="hover:opacity-85 transition-opacity" />
                ))}
              </Pie>
              <Legend
                verticalAlign="bottom"
                height={30}
                formatter={(value, entry) => {
                  const payloadItem = (entry as unknown as { payload?: StatusSlice })?.payload;
                  return (
                    <span style={{ color: tickColor }} className="text-[12px] tabular-nums">
                      {value} ({payloadItem?.count ?? 0})
                    </span>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Completed work trend"
          description="Monthly closures across the last 6 months."
          badge={
            <span className="tactile-badge bg-[var(--green-3)] text-[var(--green-11)] tabular-nums">
              {data?.completedCount ?? 0} completed
            </span>
          }
          hasData={hasTrendData}
          heightClass="h-[220px]"
          emptyMessage="No historical completed work orders yet."
          footerHint="Click bar to view work order history"
          footerAction={
            <button
              type="button"
              onClick={() => router.push('/work-orders')}
              className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
            >
              View log
            </button>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.myWorkTrend || []} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <Tooltip content={<TrendTooltip />} cursor={{ fill: cursorFill }} />
              <Bar
                dataKey="completed"
                name="Completed Orders"
                fill="#30a46c"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={() => router.push('/work-orders')}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}
