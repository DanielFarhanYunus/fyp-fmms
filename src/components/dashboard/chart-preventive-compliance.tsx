'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { PreventiveComplianceSlice } from '@/types';
import { ChartCard, ChartTooltipBox, useTactileChartTheme } from './chart-card';

interface Props {
  data: PreventiveComplianceSlice[];
  complianceRate: number;
  total: number;
}

export function ChartPreventiveCompliance({ data, complianceRate, total }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { tickColor } = useTactileChartTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="surface-raised tactile-card h-[340px] animate-pulse bg-[var(--ink-2)]" />;
  }

  const hasData = Boolean(data && data.length > 0 && total > 0);

  const handleClick = (entry: { status?: string }) => {
    if (entry?.status) {
      router.push(`/preventive?status=${entry.status}`);
    }
  };

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: PreventiveComplianceSlice }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
      return (
        <ChartTooltipBox>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-[var(--ink-12)]">{item.name}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4 text-[var(--text-meta)] text-[var(--ink-11)] tabular-nums">
            <span>{item.count} routines</span>
            <span>{pct}%</span>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  const badgeTone =
    complianceRate >= 80
      ? 'tactile-badge bg-[var(--green-3)] text-[var(--green-11)] tabular-nums'
      : complianceRate >= 60
      ? 'tactile-badge bg-[var(--amber-3)] text-[var(--amber-11)] tabular-nums'
      : 'tactile-badge bg-[var(--red-3)] text-[var(--red-11)] tabular-nums';

  return (
    <ChartCard
      title="Preventive compliance"
      description="Completed vs overdue vs scheduled calendar routines."
      badge={<span className={badgeTone}>{complianceRate}%</span>}
      hasData={hasData}
      footerHint="Click a slice to filter preventive schedules"
      footerAction={
        <button
          type="button"
          onClick={() => router.push('/preventive')}
          className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
        >
          Schedules
        </button>
      }
    >
      <div className="w-full h-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomTooltip />} />
            <Pie
              data={data}
              cx="50%"
              cy="48%"
              innerRadius={58}
              outerRadius={86}
              paddingAngle={3}
              dataKey="count"
              stroke="none"
              cursor="pointer"
              onClick={(_, index) => handleClick(data[index] ?? {})}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} className="hover:opacity-85 transition-opacity" />
              ))}
            </Pie>
            <Legend
              verticalAlign="bottom"
              height={32}
              formatter={(value, entry) => {
                const payloadItem = (entry as unknown as { payload?: PreventiveComplianceSlice })?.payload;
                return (
                  <span style={{ color: tickColor }} className="text-[12px] tabular-nums">
                    {value} ({payloadItem?.count ?? 0})
                  </span>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <span className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
            {complianceRate}%
          </span>
          <span className="block text-[var(--text-meta)] text-[var(--ink-10)]">
            Compliant
          </span>
        </div>
      </div>
    </ChartCard>
  );
}
