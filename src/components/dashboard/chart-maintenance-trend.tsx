'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendPoint } from '@/types';
import { ChartCard, ChartTooltipBox, useTactileChartTheme } from './chart-card';

interface Props {
  data: TrendPoint[];
}

export function ChartMaintenanceTrend({ data }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { gridStroke, axisStroke, tickColor, cursorFill } = useTactileChartTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="surface-raised tactile-card h-[340px] animate-pulse bg-[var(--ink-2)]" />;
  }

  const hasData = Boolean(data && data.length > 0 && data.some((d) => d.total > 0));

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ dataKey?: string; value?: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      const corrective = payload.find((p) => p.dataKey === 'corrective')?.value || 0;
      const preventive = payload.find((p) => p.dataKey === 'preventive')?.value || 0;
      return (
        <ChartTooltipBox>
          <div className="text-[var(--ink-12)] mb-1.5">{label}</div>
          <div className="space-y-1 text-[var(--text-meta)] tabular-nums">
            <div className="flex items-center justify-between gap-4 text-[var(--ink-11)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--green-9)' }} />
                Corrective
              </span>
              <span className="text-[var(--ink-12)]">{corrective}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[var(--ink-11)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--blue-9)' }} />
                Preventive
              </span>
              <span className="text-[var(--ink-12)]">{preventive}</span>
            </div>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  return (
    <ChartCard
      title="Maintenance trends"
      description="Monthly comparison of corrective work orders vs preventive schedules."
      badge={
        <span className="tactile-badge bg-[var(--ink-3)] text-[var(--ink-11)] !shadow-none">
          6 months
        </span>
      }
      hasData={hasData}
      footerHint="Click bars to open work orders or schedules"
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
        <BarChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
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
          <Tooltip content={<CustomTooltip />} cursor={{ fill: cursorFill }} />
          <Legend
            verticalAlign="bottom"
            height={30}
            formatter={(val) => (
              <span style={{ color: tickColor }} className="text-[12px]">
                {val === 'corrective' ? 'Corrective' : 'Preventive'}
              </span>
            )}
          />
          <Bar
            dataKey="corrective"
            fill="#30a46c"
            name="corrective"
            radius={[4, 4, 0, 0]}
            cursor="pointer"
            onClick={() => router.push('/work-orders')}
          />
          <Bar
            dataKey="preventive"
            fill="#0090ff"
            name="preventive"
            radius={[4, 4, 0, 0]}
            cursor="pointer"
            onClick={() => router.push('/preventive')}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
