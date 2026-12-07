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
import { useTheme } from '@/lib/theme-context';
import { TrendingUp, ArrowUpRight, AlertCircle } from 'lucide-react';

interface Props {
  data: TrendPoint[];
}

export function ChartMaintenanceTrend({ data }: Props) {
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

  const hasData = data && data.length > 0 && data.some((d) => d.total > 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const corrective = payload.find((p: any) => p.dataKey === 'corrective')?.value || 0;
      const preventive = payload.find((p: any) => p.dataKey === 'preventive')?.value || 0;
      return (
        <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="font-bold border-b border-slate-700 pb-1 mb-2 text-slate-200">
            {label} Maintenance Operations
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            <div className="flex items-center justify-between gap-4 text-emerald-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Corrective (Work Orders):
              </span>
              <strong className="text-white">{corrective}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-blue-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Preventive Schedules:
              </span>
              <strong className="text-white">{preventive}</strong>
            </div>
            <div className="pt-1 border-t border-slate-800 flex items-center justify-between gap-4 text-slate-300">
              <span>Total Activity:</span>
              <strong className="text-white">{corrective + preventive}</strong>
            </div>
          </div>
          <p className="text-[10px] text-emerald-300 mt-2 flex items-center gap-0.5">
            Click bar to view records <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  const handleBarClick = (data: any, type: 'corrective' | 'preventive') => {
    if (type === 'corrective') {
      router.push('/work-orders');
    } else {
      router.push('/preventive');
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/30">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Maintenance Trends (Proposal 2.6.2)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Monthly Breakdown: Corrective Work Orders vs Preventive Routines
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 px-2.5 py-0.5 rounded-full font-mono">
            6-Month Progression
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
              margin={{ top: 12, right: 10, left: -20, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: tickColor }}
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
              <Legend
                verticalAlign="bottom"
                height={30}
                formatter={(val) => (
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    {val === 'corrective'
                      ? 'Corrective Maintenance (Work Orders)'
                      : 'Preventive Maintenance (Schedules)'}
                  </span>
                )}
              />
              <Bar
                dataKey="corrective"
                fill="#22c55e"
                name="corrective"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={(entry) => handleBarClick(entry, 'corrective')}
              />
              <Bar
                dataKey="preventive"
                fill="#3b82f6"
                name="preventive"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={(entry) => handleBarClick(entry, 'preventive')}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="italic">Comparing breakdown events vs scheduled servicing</span>
        <button
          type="button"
          onClick={() => router.push('/work-orders')}
          className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-0.5"
        >
          Work orders &rarr;
        </button>
      </div>
    </div>
  );
}
