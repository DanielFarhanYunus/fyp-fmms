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
import { Layers, ArrowUpRight, AlertCircle } from 'lucide-react';

interface Props {
  data: EquipmentTypeWorkCount[];
}

export function ChartEquipmentType({ data }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[280px] flex items-center justify-center bg-slate-50/50 rounded-xl">
        <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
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
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Work Orders by Machine Type
              </h3>
              <p className="text-[11px] text-slate-500">
                Distribution across cleanroom semiconductor equipment families
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
            {data.length} Categories
          </span>
        </div>
      </div>

      <div className="h-[250px] w-full mt-2 relative flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-slate-400 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-300 mb-1" />
            <span>No data yet for selected filters</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 12, right: 10, left: -20, bottom: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="type"
                angle={-20}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="count"
                fill="#0f766e"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={handleBarClick}
                className="hover:opacity-85 transition"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="italic">Click bars to open relevant work orders</span>
        <button
          onClick={() => router.push('/work-orders')}
          className="text-emerald-700 font-semibold hover:underline flex items-center gap-0.5"
        >
          View all &rarr;
        </button>
      </div>
    </div>
  );
}
