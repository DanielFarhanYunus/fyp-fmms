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
} from 'recharts';
import { EquipmentTypeWorkCount } from '@/types';
import { useTheme } from '@/lib/theme-context';
import { Layers, ArrowUpRight, AlertCircle } from 'lucide-react';

interface Props {
  data: EquipmentTypeWorkCount[];
}

export function ChartEquipmentType({ data }: Props) {
  const router = useRouter();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#f1f5f9';
  const axisStroke = isDark ? '#334155' : '#cbd5e1';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[280px] flex items-center justify-center bg-slate-50/50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl">
        <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasData = data && data.length > 0 && data.some((d) => d.count > 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as EquipmentTypeWorkCount;
      return (
        <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="font-bold text-slate-100 border-b border-slate-700 pb-1 mb-2">
            {item.type}
          </div>
          <div className="space-y-1 font-mono text-[11px] text-slate-300">
            <div className="flex items-center justify-between gap-4">
              <span>Total Work Orders:</span>
              <strong className="text-white">{item.count}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-emerald-400">
              <span>Completed:</span>
              <strong>{item.completed}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-amber-400">
              <span>Active / In Progress:</span>
              <strong>{item.active}</strong>
            </div>
          </div>
          <p className="text-[10px] text-emerald-300 mt-2 flex items-center gap-0.5">
            Click to view work orders <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  const handleBarClick = () => {
    router.push('/work-orders');
  };

  return (
    <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/30">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Work Orders by Machine Type
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Distribution across cleanroom semiconductor equipment families
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-full font-mono">
            {data.length} Categories
          </span>
        </div>
      </div>

      <div className="h-[250px] w-full mt-2 relative flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-slate-400 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-300 dark:text-slate-600 mb-1" aria-hidden="true" />
            <span>No data yet for selected filters</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 12, right: 10, left: -20, bottom: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="type"
                angle={-20}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 10, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(30,41,59,0.5)' : 'rgba(241,245,249,0.7)' }} />
              <Bar
                dataKey="count"
                fill="#16a34a"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={handleBarClick}
                className="hover:opacity-85 transition"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="italic">Click bars to open relevant work orders</span>
        <button
          type="button"
          onClick={() => router.push('/work-orders')}
          className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-0.5"
        >
          View all &rarr;
        </button>
      </div>
    </div>
  );
}
