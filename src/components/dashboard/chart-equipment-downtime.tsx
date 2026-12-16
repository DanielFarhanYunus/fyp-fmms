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
import { useTheme } from '@/lib/theme-context';
import { useLanguage } from '@/lib/language-context';
import { Cpu, ArrowUpRight, AlertCircle, Info } from 'lucide-react';

interface Props {
  data: DowntimeEquipment[];
}

export function ChartEquipmentDowntime({ data }: Props) {
  const router = useRouter();
  const { theme } = useTheme();
  const { t, formatCondition } = useLanguage();
  const [mounted, setMounted] = useState(false);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#ebe4d6';
  const axisStroke = isDark ? '#334155' : '#dfd7c7';
  const tickColor = isDark ? '#94a3b8' : '#475569';
  const nameTickColor = isDark ? '#e2e8f0' : '#0B1F3F';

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

  const hasData = data && data.length > 0 && data.some((d) => d.count > 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as DowntimeEquipment;
      return (
        <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="font-bold text-slate-100 flex items-center justify-between gap-3 border-b border-slate-700 pb-1 mb-2">
            <span>{item.name}</span>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400">
              {formatCondition(item.condition)}
            </span>
          </div>
          <div className="space-y-1 font-mono text-[11px] text-slate-300">
            <div>{t('Type', 'Jenis')}: <strong className="text-white">{item.equipmentType}</strong></div>
            <div>{t('Location', 'Lokasi')}: <strong className="text-white">{item.location}</strong></div>
            <div className="pt-1 text-amber-400 flex items-center justify-between">
              <span>{t('Maintenance Records', 'Rekod Penyelenggaraan')}:</span>
              <strong className="text-white text-xs">{item.count}</strong>
            </div>
          </div>
          <p className="text-[10px] text-[#C9A55C] mt-2 flex items-center gap-0.5">
            {t('Click to view equipment lifecycle history', 'Klik untuk lihat sejarah kitaran hayat peralatan')} <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  const handleClick = (item: DowntimeEquipment) => {
    if (item && item.equipmentId) {
      router.push(`/equipment/${item.equipmentId}`);
    }
  };

  // Intuitive intensity ranking (highest breakdown frequency -> lowest)
  const barColors = ['#E11D48', '#F97316', '#F59E0B', '#3B82F6', '#64748B'];

  return (
    <div className="glass-card glass-card-hover p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
              <Cpu className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3F] dark:text-slate-100 truncate">
                {t('Equipment Downtime & Activity', 'Masa Henti & Aktiviti Peralatan')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('Top 5 facilities equipment by maintenance records', '5 peralatan fasiliti teratas mengikut rekod penyelenggaraan')}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#0B1F3F] dark:text-[#C9A55C] bg-[#F9F6EF] dark:bg-[#C9A55C]/15 border border-[#C9A55C]/50 px-2.5 py-1 rounded-full font-mono flex-shrink-0">
            {t('High → Low', 'Tinggi → Rendah')}
          </span>
        </div>

        {/* Mandatory Scope Clarification (No IoT sensor data) */}
        <div className="mt-2.5 glass-control rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
          <Info className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" aria-hidden="true" />
          <span>
            {t(
              'Based on maintenance records only (work orders & service logs). No IoT/sensor data.',
              'Berdasarkan rekod penyelenggaraan sahaja (pesanan kerja & log servis). Tiada data IoT/sensor.'
            )}
          </span>
        </div>
      </div>

      <div className="h-[225px] w-full mt-2 relative flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-1.5" aria-hidden="true" />
            <span>{t('No maintenance records yet', 'Tiada rekod penyelenggaraan lagi')}</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11, fill: nameTickColor, fontWeight: 600 }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(30,41,59,0.45)' : 'rgba(226,232,240,0.45)' }} />
              <Bar
                dataKey="count"
                radius={[0, 6, 6, 0]}
                cursor="pointer"
                onClick={(entry: any) => handleClick(entry)}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`bar-${index}`}
                    fill={barColors[index % barColors.length]}
                    className="hover:opacity-85 transition cursor-pointer"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>{t('Click any bar to inspect service history', 'Klik mana-mana bar untuk semak sejarah servis')}</span>
        <button
          type="button"
          onClick={() => router.push('/equipment')}
          className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
        >
          {t('Equipment', 'Peralatan')} &rarr;
        </button>
      </div>
    </div>
  );
}
