'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { EquipmentTypeWorkCount } from '@/types';
import { ChartCard, ChartTooltipBox, useTactileChartTheme } from './chart-card';

interface Props {
  data: EquipmentTypeWorkCount[];
}

export function ChartEquipmentType({ data }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { gridStroke, axisStroke, tickColor, cursorFill } = useTactileChartTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="surface-raised tactile-card h-[340px] animate-pulse bg-[var(--ink-2)]" />;
  }

  const hasData = Boolean(data && data.length > 0 && data.some((d) => d.count > 0));

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: EquipmentTypeWorkCount }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <ChartTooltipBox>
          <div className="text-[var(--ink-12)] mb-1">{item.type}</div>
          <div className="space-y-0.5 text-[var(--text-meta)] text-[var(--ink-11)] tabular-nums">
            <div>
              Total: <span className="text-[var(--ink-12)]">{item.count}</span>
            </div>
            <div>
              Completed: <span className="text-[var(--green-11)]">{item.completed}</span>
            </div>
            <div>
              Active: <span className="text-[var(--amber-11)]">{item.active}</span>
            </div>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  return (
    <ChartCard
      title="Work orders by machine type"
      description="Distribution across semiconductor equipment families."
      badge={
        <span className="tactile-badge bg-[var(--ink-3)] text-[var(--ink-11)] !shadow-none tabular-nums">
          {data.length} types
        </span>
      }
      hasData={hasData}
      footerHint="Click bars to open relevant work orders"
      footerAction={
        <button
          type="button"
          onClick={() => router.push('/work-orders')}
          className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
        >
          View all
        </button>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="type"
            angle={-18}
            textAnchor="end"
            interval={0}
            tick={{ fontSize: 11, fill: tickColor }}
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
          <Bar
            dataKey="count"
            fill="#30a46c"
            radius={[4, 4, 0, 0]}
            cursor="pointer"
            onClick={() => router.push('/work-orders')}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
