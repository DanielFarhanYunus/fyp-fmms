'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { EquipmentTypeWorkCount } from '@/types';
import { useTheme } from '@/lib/theme-context';
import { useLanguage } from '@/lib/language-context';
import { Layers, ArrowUpRight, AlertCircle } from 'lucide-react';

interface Props {
  data: EquipmentTypeWorkCount[];
}

export function ChartEquipmentType({ data }: Props) {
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
      <div className="h-[280px] flex items-center justify-center glass-card">
        <div className="w-5 h-5 border-2 border-[#C9A55C] border-t-transparent rounded-full animate-spin" />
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
              <span>{t('Total Work Orders', 'Jumlah Pesanan Kerja')}:</span>
              <strong className="text-white">{item.count}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-emerald-400">
              <span>{t('Completed', 'Selesai')}:</span>
              <strong>{item.completed}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-amber-400">
              <span>{t('Active / In Progress', 'Aktif / Dalam Proses')}:</span>
              <strong>{item.active}</strong>
            </div>
          </div>
          <p className="text-[10px] text-[#C9A55C] mt-2 flex items-center gap-0.5">
            {t('Click to view work orders', 'Klik untuk lihat pesanan kerja')} <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  const categoryColors = [
    '#2563EB',
    '#0D9488',
    '#7C3AED',
    '#EA580C',
    '#0284C7',
    '#D97706',
    '#4F46E5',
    '#059669',
  ];

  const handleBarClick = () => {
    router.push('/work-orders');
  };

  return (
    <div className="glass-card glass-card-hover p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 truncate">
                {t('Work Orders by Equipment Type', 'Pesanan Kerja Mengikut Jenis Peralatan')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('Distribution across facilities equipment categories', 'Taburan merentasi kategori peralatan fasiliti')}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 glass-control px-2.5 py-1 rounded-full font-mono flex-shrink-0">
            {data.length} {t('Categories', 'Kategori')}
          </span>
        </div>
      </div>

      <div className="h-[245px] w-full mt-2 relative flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-1.5" aria-hidden="true" />
            <span>{t('No maintenance records yet', 'Tiada rekod penyelenggaraan lagi')}</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 12, right: 10, left: -18, bottom: 25 }}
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
              <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(30,41,59,0.45)' : 'rgba(226,232,240,0.45)' }} />
              <Bar
                dataKey="count"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={handleBarClick}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cat-bar-${index}`}
                    fill={categoryColors[index % categoryColors.length]}
                    className="hover:opacity-85 transition cursor-pointer"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>{t('Click bars to open relevant work orders', 'Klik bar untuk buka pesanan kerja berkaitan')}</span>
        <button
          type="button"
          onClick={() => router.push('/work-orders')}
          className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
        >
          {t('View all', 'Lihat semua')} &rarr;
        </button>
      </div>
    </div>
  );
}
