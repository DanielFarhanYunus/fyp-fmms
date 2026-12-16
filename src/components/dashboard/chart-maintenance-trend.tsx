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
import { useLanguage } from '@/lib/language-context';
import { TrendingUp, ArrowUpRight, AlertCircle } from 'lucide-react';

interface Props {
  data: TrendPoint[];
}

export function ChartMaintenanceTrend({ data }: Props) {
  const router = useRouter();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#ebe4d6';
  const axisStroke = isDark ? '#334155' : '#dfd7c7';
  const tickColor = isDark ? '#94a3b8' : '#475569';

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[320px] flex items-center justify-center glass-card">
        <div className="w-5 h-5 border-2 border-[#C9A55C] border-t-transparent rounded-full animate-spin" />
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
            {label} {t('Maintenance Operations', 'Operasi Penyelenggaraan')}
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            <div className="flex items-center justify-between gap-4 text-blue-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                {t('Corrective (Work Orders)', 'Pembetulan (Pesanan Kerja)')}:
              </span>
              <strong className="text-white">{corrective}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-teal-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0D9488]" />
                {t('Preventive Schedules', 'Jadual Pencegahan')}:
              </span>
              <strong className="text-white">{preventive}</strong>
            </div>
            <div className="pt-1 border-t border-slate-800 flex items-center justify-between gap-4 text-slate-300">
              <span>{t('Total Activity', 'Jumlah Aktiviti')}:</span>
              <strong className="text-white">{corrective + preventive}</strong>
            </div>
          </div>
          <p className="text-[10px] text-[#C9A55C] mt-2 flex items-center gap-0.5">
            {t('Click bar to view records', 'Klik bar untuk lihat rekod')} <ArrowUpRight className="w-3 h-3" />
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
    <div className="glass-card glass-card-hover p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-100 truncate">
                {t('Maintenance Trends', 'Trend Penyelenggaraan')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('Corrective Work Orders vs Preventive Schedules over time', 'Pesanan Kerja Pembetulan berbanding Jadual Pencegahan mengikut masa')}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#0B1F3F] dark:text-[#C9A55C] bg-[#F9F6EF] dark:bg-[#C9A55C]/15 border border-[#C9A55C]/50 px-2.5 py-1 rounded-full font-mono flex-shrink-0">
            {t('Corrective + PM', 'Pembetulan + PM')}
          </span>
        </div>
      </div>

      <div className="h-[260px] w-full mt-3 relative flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-1.5" aria-hidden="true" />
            <span>{t('No maintenance records yet', 'Tiada rekod penyelenggaraan lagi')}</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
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
              <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(30,41,59,0.45)' : 'rgba(226,232,240,0.45)' }} />
              <Legend
                verticalAlign="bottom"
                height={32}
                formatter={(val) => (
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    {val === 'corrective'
                      ? t('Corrective Maintenance (Work Orders)', 'Penyelenggaraan Pembetulan (Pesanan Kerja)')
                      : t('Preventive Maintenance (Schedules)', 'Penyelenggaraan Pencegahan (Jadual)')}
                  </span>
                )}
              />
              <Bar
                dataKey="corrective"
                fill="#2563EB"
                name="corrective"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={(entry) => handleBarClick(entry, 'corrective')}
              />
              <Bar
                dataKey="preventive"
                fill="#0D9488"
                name="preventive"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={(entry) => handleBarClick(entry, 'preventive')}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>{t('Comparing breakdown events vs scheduled servicing', 'Membandingkan kejadian kerosakan berbanding servis berjadual')}</span>
        <button
          type="button"
          onClick={() => router.push('/work-orders')}
          className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
        >
          {t('Work orders', 'Pesanan kerja')} &rarr;
        </button>
      </div>
    </div>
  );
}
