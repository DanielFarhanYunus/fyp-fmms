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
  Cell,
} from 'recharts';
import { DowntimeEquipment } from '@/types';
import { ChartCard, ChartTooltipBox, useTactileChartTheme } from './chart-card';

interface Props {
  data: DowntimeEquipment[];
}

export function ChartEquipmentDowntime({ data }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { gridStroke, axisStroke, tickColor, nameTickColor, cursorFill } = useTactileChartTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="surface-raised tactile-card h-[340px] animate-pulse bg-[var(--ink-2)]" />;
  }

  const hasData = Boolean(data && data.length > 0 && data.some((d) => d.count > 0));
  const barColors = ['#e5484d', '#f76b15', '#ffc53d', '#30a46c', '#2b9a66'];

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: DowntimeEquipment }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <ChartTooltipBox>
          <div className="text-[var(--ink-12)] mb-1">{item.name}</div>
          <div className="space-y-0.5 text-[var(--text-meta)] text-[var(--ink-11)] tabular-nums">
            <div>
              {item.equipmentType} · {item.location}
            </div>
            <div>
              Interventions: <span className="text-[var(--ink-12)]">{item.count}</span>
            </div>
          </div>
        </ChartTooltipBox>
      );
    }
    return null;
  };

  const handleClick = (entry: DowntimeEquipment) => {
    if (entry?.equipmentId) {
      router.push(`/equipment/${entry.equipmentId}`);
    }
  };

  return (
    <ChartCard
      title="Equipment interventions"
      description="Top machines ranked by recorded corrective and service log volume."
      badge={
        <span className="tactile-badge bg-[var(--ink-3)] text-[var(--ink-11)] !shadow-none">
          Top 5
        </span>
      }
      hasData={hasData}
      footerHint="Derived from service records"
      footerAction={
        <button
          type="button"
          onClick={() => router.push('/equipment')}
          className="text-[var(--text-body)] text-[var(--ink-11)] hover:text-[var(--ink-12)]"
        >
          Equipment
        </button>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 6, right: 16, left: 20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 12, fill: tickColor }}
            axisLine={{ stroke: axisStroke }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={110}
            tick={{ fontSize: 12, fill: nameTickColor }}
            axisLine={{ stroke: axisStroke }}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: cursorFill }} />
          <Bar
            dataKey="count"
            radius={[0, 4, 4, 0]}
            cursor="pointer"
            onClick={(entry) => handleClick(entry as unknown as DowntimeEquipment)}
          >
            {data.map((_, index) => (
              <Cell
                key={`bar-${index}`}
                fill={barColors[index % barColors.length]}
                className="hover:opacity-85 transition-opacity"
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
