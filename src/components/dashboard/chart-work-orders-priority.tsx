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
import { PriorityCount } from '@/types';
import { useLanguage } from '@/lib/language-context';
import { AlertTriangle, ArrowUpRight, AlertCircle } from 'lucide-react';

interface Props {
  data: PriorityCount[];
}

export function ChartWorkOrdersPriority({ data }: Props) {
  const router = useRouter();
  const { t, formatPriority } = useLanguage();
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

  // Intuitive urgency palette (clearly distinct from status Green/Amber/Red)
  const priorityPalette: Record<string, string> = {
    high: '#E11D48',
    medium: '#F97316',
    low: '#38BDF8',
  };

  const styledData = data.map((item) => ({
    ...item,
    name: formatPriority(item.priority || item.name),
    color: priorityPalette[item.priority] || item.color,
  }));

  const hasData = styledData && styledData.length > 0 && styledData.some((d) => d.count > 0);
  const total = styledData.reduce((acc, cur) => acc + cur.count, 0);

  const handleClick = (entry: any) => {
    if (entry && entry.priority) {
      router.push(`/requests?priority=${entry.priority}`);
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as PriorityCount;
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
            <span>{t('Requests', 'Permintaan')}: <strong>{item.count}</strong></span>
            <span>({item.percentage}%)</span>
          </div>
          <p className="text-[10px] text-[#C9A55C] mt-1 flex items-center gap-0.5">
            {t('Click to filter incident requests', 'Klik untuk tapis laporan kerosakan')} <ArrowUpRight className="w-3 h-3" />
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card glass-card-hover p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-[#0B1F3F]/10 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] border border-[#0B1F3F]/15 dark:border-[#C9A55C]/30 flex-shrink-0">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 truncate">
                {t('Work Orders by Priority', 'Pesanan Kerja Mengikut Keutamaan')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('Urgency split: High / Medium / Low (distinct from status)', 'Pecahan keutamaan: Tinggi / Sederhana / Rendah (berbeza daripada status)')}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 glass-control px-2.5 py-1 rounded-full font-mono flex-shrink-0">
            {total} {t('Evaluated', 'Dinilai')}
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
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Pie
                data={styledData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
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
                    className="hover:opacity-85 transition cursor-pointer"
                  />
                ))}
              </Pie>
              <Legend
                verticalAlign="bottom"
                height={36}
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
        <span>{t('Rose (High) / Orange (Medium) / Sky Blue (Low)', 'Merah (Tinggi) / Oren (Sederhana) / Biru (Rendah)')}</span>
        <button
          type="button"
          onClick={() => router.push('/requests')}
          className="text-[#0B4A8B] dark:text-[#C9A55C] font-semibold hover:underline flex items-center gap-0.5 py-1"
        >
          {t('Incident reports', 'Laporan kerosakan')} &rarr;
        </button>
      </div>
    </div>
  );
}
