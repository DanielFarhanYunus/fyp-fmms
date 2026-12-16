'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dataProvider } from '@/lib/data-provider';
import { EngineerAnalyticsData } from '@/types';
import { useTheme } from '@/lib/theme-context';
import { useLanguage } from '@/lib/language-context';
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
  const { t, formatStatus } = useLanguage();
  const [data, setData] = useState<EngineerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisStroke = isDark ? '#334155' : '#cbd5e1';
  const tickColor = isDark ? '#94a3b8' : '#475569';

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
      <div className="h-44 glass-card flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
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
            <span className="font-bold">{formatStatus(item.status || item.name)}</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-300">
            {t('Work Orders', 'Pesanan Kerja')}: <strong>{item.count}</strong> ({item.percentage}%)
          </div>
          <p className="text-[10px] text-emerald-300 mt-1 flex items-center gap-0.5">
            {t('Click to view work orders', 'Klik untuk lihat pesanan kerja')} <ArrowUpRight className="w-3 h-3" />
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
              <span>{t('Completed by Me', 'Diselesaikan Oleh Saya')}:</span>
              <strong className="text-white">{item.completed}</strong>
            </div>
            <div className="flex items-center justify-between gap-3 text-slate-400">
              <span>{t('Total Assigned', 'Jumlah Ditugaskan')}:</span>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#0B1F3F] text-[#C9A55C] shadow-sm">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B1F3F] dark:text-white tracking-tight">
              {t('My Performance & Maintenance Analytics', 'Prestasi & Analitik Penyelenggaraan Saya')}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t(
                `Scoped exclusively to work assigned to ${engineerName || 'your account'}`,
                `Khusus untuk tugasan yang diberikan kepada ${engineerName || 'akaun anda'}`
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#0B1F3F]/10 border border-[#C9A55C]/50 dark:bg-[#C9A55C]/15 px-3 py-1.5 rounded-full text-xs font-semibold text-[#0B1F3F] dark:text-[#C9A55C] self-start sm:self-center font-mono">
          <Award className="w-3.5 h-3.5 text-[#C9A55C]" aria-hidden="true" />
          <span>{t('My Completion Rate', 'Kadar Penyelesaian Saya')}: {data?.completionRate ?? 0}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chart 1 (Wider Left): My Work Trend */}
        <div className="lg:col-span-7 glass-card glass-card-hover p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 truncate">
                  {t('My Completed Work Trend', 'Trend Kerja Selesai Saya')}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t('Your monthly work order closures (Last 6 Months)', 'Penutupan pesanan kerja bulanan anda (6 Bulan Terakhir)')}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#0B1F3F] dark:text-[#C9A55C] bg-[#F9F6EF] dark:bg-[#C9A55C]/15 border border-[#C9A55C]/50 px-2.5 py-1 rounded-full font-mono flex-shrink-0">
              {data?.completedCount ?? 0} {t('Completed', 'Selesai')}
            </span>
          </div>

          <div className="h-[230px] w-full mt-3 relative flex items-center justify-center">
            {!hasTrendData ? (
              <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
                <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-1.5" aria-hidden="true" />
                <span>{t('No maintenance records yet', 'Tiada rekod penyelenggaraan lagi')}</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data?.myWorkTrend || []}
                  margin={{ top: 12, right: 12, left: -18, bottom: 4 }}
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
                  <Tooltip content={<TrendTooltip />} cursor={{ fill: isDark ? 'rgba(30,41,59,0.45)' : 'rgba(226,232,240,0.45)' }} />
                  <Bar
                    dataKey="completed"
                    name="Completed Orders"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                    cursor="pointer"
                    onClick={() => router.push('/work-orders')}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>{t('Personal maintenance closures over time', 'Penutupan penyelenggaraan peribadi mengikut masa')}</span>
            <button
              type="button"
              onClick={() => router.push('/work-orders')}
              className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
            >
              {t('Completed log', 'Log selesai')} &rarr;
            </button>
          </div>
        </div>

        {/* Chart 2 (Right): My Work by Status */}
        <div className="lg:col-span-5 glass-card glass-card-hover p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
                <Wrench className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 truncate">
                  {t('My Work Orders by Status', 'Pesanan Kerja Saya Mengikut Status')}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t('Green (Completed) / Amber (In Progress) / Red (Pending)', 'Hijau (Selesai) / Kuning (Dalam Proses) / Merah (Menunggu)')}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 glass-control px-2.5 py-1 rounded-full font-mono flex-shrink-0">
              {data?.totalAssignedWorkOrders ?? 0} {t('Orders', 'Pesanan')}
            </span>
          </div>

          <div className="h-[230px] w-full mt-3 relative flex items-center justify-center">
            {!hasStatusData ? (
              <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
                <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-1.5" aria-hidden="true" />
                <span>{t('No maintenance records yet', 'Tiada rekod penyelenggaraan lagi')}</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<StatusTooltip />} />
                  <Pie
                    data={(data?.myWorkByStatus || []).map((item) => ({
                      ...item,
                      color:
                        item.status === 'completed'
                          ? '#10B981'
                          : item.status === 'in_progress'
                          ? '#F59E0B'
                          : '#EF4444',
                    }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={4}
                    dataKey="count"
                    stroke="none"
                    cursor="pointer"
                    onClick={() => router.push('/work-orders')}
                  >
                    {(data?.myWorkByStatus || []).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.status === 'completed'
                            ? '#10B981'
                            : entry.status === 'in_progress'
                            ? '#F59E0B'
                            : '#EF4444'
                        }
                        className="hover:opacity-85 transition cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <Legend
                    verticalAlign="bottom"
                    height={32}
                    formatter={(value, entry: any) => (
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                        {value} ({entry?.payload?.count || 0})
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>{t('Click chart to manage your work orders', 'Klik carta untuk mengurus pesanan kerja anda')}</span>
            <button
              type="button"
              onClick={() => router.push('/work-orders')}
              className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
            >
              {t('My work orders', 'Pesanan kerja saya')} &rarr;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
