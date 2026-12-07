'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dataProvider } from '@/lib/data-provider';
import { EngineerAnalyticsData } from '@/types';
import { useTheme } from '@/lib/theme-context';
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
import {
  Activity,
  Award,
  TrendingUp,
  Wrench,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  engineerId: string;
  engineerName?: string;
}

export function EngineerAnalyticsSection({ engineerId, engineerName }: Props) {
  const router = useRouter();
  const { theme } = useTheme();
  const [data, setData] = useState<EngineerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#f1f5f9';
  const axisStroke = isDark ? '#334155' : '#cbd5e1';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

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
      <div className="h-44 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasStatusData = data && data.myWorkByStatus.length > 0;
  const hasTrendData = data && data.myWorkTrend.some((t) => t.total > 0 || t.completed > 0);

  const StatusTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-bold">{item.name}</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-300">
            Work Orders: <strong>{item.count}</strong> ({item.percentage}%)
          </div>
          <p className="text-[10px] text-emerald-300 mt-1 flex items-center gap-0.5">
            Click to view work orders <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  const TrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="font-bold border-b border-slate-700 pb-1 mb-1.5 text-slate-200">
            {label}
          </div>
          <div className="font-mono text-[11px] space-y-1">
            <div className="flex items-center justify-between gap-3 text-emerald-400">
              <span>Completed by Me:</span>
              <strong className="text-white">{item.completed}</strong>
            </div>
            <div className="flex items-center justify-between gap-3 text-slate-400">
              <span>Total Assigned:</span>
              <strong className="text-white">{item.total}</strong>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-xs">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
              My Performance &amp; Maintenance Analytics
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personal execution metrics scoped exclusively to {engineerName || 'your account'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 px-3 py-1 rounded-xl text-xs font-semibold text-emerald-900 dark:text-emerald-300 self-start sm:self-center font-mono">
          <Award className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>Completion Rate: {data?.completionRate ?? 0}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: My Work by Status */}
        <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/30">
                <Wrench className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                  My Work Orders by Status
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Pending vs Under Repair vs Completed
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-full font-mono">
              {data?.totalAssignedWorkOrders ?? 0} Orders
            </span>
          </div>

          <div className="h-[220px] w-full mt-2 relative flex items-center justify-center">
            {!hasStatusData ? (
              <div className="flex flex-col items-center justify-center text-slate-400 text-xs">
                <AlertCircle className="w-6 h-6 text-slate-300 dark:text-slate-600 mb-1" aria-hidden="true" />
                <span>No work orders assigned yet</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<StatusTooltip />} />
                  <Pie
                    data={data?.myWorkByStatus || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="count"
                    stroke="none"
                    cursor="pointer"
                    onClick={() => router.push('/work-orders')}
                  >
                    {data?.myWorkByStatus.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        className="hover:opacity-80 transition cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <Legend
                    verticalAlign="bottom"
                    height={30}
                    formatter={(value, entry: any) => (
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                        {value} ({entry?.payload?.count || 0})
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="italic">Click chart to manage your work orders</span>
            <button
              type="button"
              onClick={() => router.push('/work-orders')}
              className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-0.5"
            >
              My work orders &rarr;
            </button>
          </div>
        </div>

        {/* Chart 2: My Work Trend */}
        <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/30">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                  My Completed Work Trend
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Monthly work order closures completed by you (Last 6 Months)
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 px-2.5 py-0.5 rounded-full font-mono">
              {data?.completedCount ?? 0} Completed
            </span>
          </div>

          <div className="h-[220px] w-full mt-2 relative flex items-center justify-center">
            {!hasTrendData ? (
              <div className="flex flex-col items-center justify-center text-slate-400 text-xs">
                <AlertCircle className="w-6 h-6 text-slate-300 dark:text-slate-600 mb-1" aria-hidden="true" />
                <span>No historical completed work orders</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data?.myWorkTrend || []}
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
                  <Tooltip content={<TrendTooltip />} cursor={{ fill: isDark ? 'rgba(30,41,59,0.5)' : 'rgba(241,245,249,0.7)' }} />
                  <Bar
                    dataKey="completed"
                    name="Completed Orders"
                    fill="#22c55e"
                    radius={[4, 4, 0, 0]}
                    cursor="pointer"
                    onClick={() => router.push('/work-orders')}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="italic">Track your maintenance productivity over time</span>
            <button
              type="button"
              onClick={() => router.push('/work-orders')}
              className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-0.5"
            >
              Completed log &rarr;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
