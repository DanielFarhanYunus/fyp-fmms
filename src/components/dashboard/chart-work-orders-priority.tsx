'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { PriorityCount } from '@/types';
import { ChartCard, ChartTooltipBox, useTactileChartTheme } from './chart-card';

interface Props {
  data: PriorityCount[];
}

export function ChartWorkOrdersPriority({ data }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { tickColor } = useTactileChartTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="surface-raised tactile-card h-[340px] animate-pulse bg-[var(--ink-2)]" />;
  }

  const hasData = Boolean(data && data.length > 0 && data.some((d) => d.count > 0));
  const total = data.reduce((acc, cur) => acc + cur.count, 0);

  const handleClick = (entry: { priority?: string }) => {
    if (entry?.priority) {
      router.push(`/requests?priority=${entry.priority}`);
    }
  };

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: PriorityCount }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <ChartTooltipBox>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-[var(--ink-12)]">{item.name}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4 text-[var(--text-meta)] text-[var(--ink-11)] tabular-nums">
            <span>{item.count} requests</span>
            <span>{item.percentage}%</span>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  return (
    <ChartCard
      title="Work orders by priority"
      description="Severity distribution across machine incident reports."
      badge={
        <span className="tactile-badge bg-[var(--ink-3)] text-[var(--ink-11)] !shadow-none tabular-nums">
          {total} total
        </span>
      }
      hasData={hasData}
      footerHint="Click a segment to filter incident reports"
      footerAction={
        <button
          type="button"
          onClick={() => router.push('/requests')}
          className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
        >
          Incident reports
        </button>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<CustomTooltip />} />
          <Pie
            data={data}
            cx="50%"
            cy="48%"
            innerRadius={56}
            outerRadius={84}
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
              const payloadItem = (entry as unknown as { payload?: PriorityCount })?.payload;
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
  );
}
