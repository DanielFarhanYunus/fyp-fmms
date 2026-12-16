'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { PreventiveComplianceSlice } from '@/types';
import { useLanguage } from '@/lib/language-context';
import { CalendarCheck2, ArrowUpRight, AlertCircle, ShieldCheck } from 'lucide-react';

interface Props {
  data: PreventiveComplianceSlice[];
  complianceRate: number;
  total: number;
}

export function ChartPreventiveCompliance({ data, complianceRate, total }: Props) {
  const router = useRouter();
  const { t, formatStatus } = useLanguage();
  const [mounted, setMounted] = useState(false);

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

  // Clean semantic status colors (Green = Completed, Amber = Scheduled/In Progress, Red = Overdue)
  const compliancePalette: Record<string, string> = {
    completed: '#10B981',
    scheduled: '#F59E0B',
    in_progress: '#F59E0B',
    overdue: '#EF4444',
  };

  const styledData = data.map((item) => ({
    ...item,
    name: formatStatus(item.status || item.name),
    color: compliancePalette[item.status] || item.color,
  }));

  const hasData = styledData && styledData.length > 0 && total > 0;

  const handleClick = (entry: any) => {
    if (entry && entry.status) {
      router.push(`/preventive?status=${entry.status}`);
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as PreventiveComplianceSlice;
      const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
      return (
        <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-bold">{item.name}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-3 font-mono text-[11px] text-slate-300">
            <span>{t('Routines', 'Rutin')}: <strong>{item.count}</strong></span>
            <span>({pct}%)</span>
          </div>
          <p className="text-[10px] text-[#C9A55C] mt-1 flex items-center gap-0.5">
            {t('Click to view preventive schedule', 'Klik untuk lihat jadual pencegahan')} <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  // Badge color based on compliance
  const getBadgeClass = (rate: number) => {
    if (rate >= 80)
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35';
    if (rate >= 60)
      return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35';
    return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35';
  };

  return (
    <div className="glass-card glass-card-hover p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
              <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 truncate">
                {t('Preventive Compliance', 'Pematuhan Pencegahan')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('Green (Completed) / Amber (Scheduled) / Red (Overdue)', 'Hijau (Selesai) / Kuning (Dijadualkan) / Merah (Lewat Tempoh)')}
              </p>
            </div>
          </div>
          <span
            className={`text-[10px] font-bold border px-2.5 py-1 rounded-full font-mono flex items-center gap-1 flex-shrink-0 ${getBadgeClass(
              complianceRate
            )}`}
          >
            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            {complianceRate}% {t('Rate', 'Kadar')}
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
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={styledData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={88}
                  paddingAngle={4}
                  dataKey="count"
                  stroke="none"
                  cursor="pointer"
                  onClick={handleClick}
                >
                  {styledData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      className="hover:opacity-80 transition cursor-pointer"
                    />
                  ))}
                </Pie>
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value, entry: any) => (
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                      {value} ({entry?.payload?.count || 0})
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Compliance Gauge Callout */}
            <div className="absolute top-[37%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {complianceRate}%
              </span>
              <span className="block text-[9px] font-bold uppercase text-slate-400 -mt-0.5">
                {t('Compliant', 'Patuh')}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>{t('Click any slice to open PM schedule', 'Klik mana-mana segmen untuk buka jadual PM')}</span>
        <button
          type="button"
          onClick={() => router.push('/preventive')}
          className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
        >
          {t('PM schedules', 'Jadual PM')} &rarr;
        </button>
      </div>
    </div>
  );
}
