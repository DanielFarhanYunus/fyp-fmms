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
import { Cpu, ArrowUpRight, AlertCircle, Info } from 'lucide-react';

interface Props {
  data: DowntimeEquipment[];
}

export function ChartEquipmentDowntime({ data }: Props) {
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

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as DowntimeEquipment;
      return (
        <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl border border-slate-700 text-xs">
          <div className="font-bold text-slate-100 flex items-center justify-between gap-3 border-b border-slate-700 pb-1 mb-2">
            <span>{item.name}</span>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400">
              {item.condition}
            </span>
          </div>
          <div className="space-y-1 font-mono text-[11px] text-slate-300">
            <div>Type: <strong className="text-white">{item.equipmentType}</strong></div>
            <div>Location: <strong className="text-white">{item.location}</strong></div>
            <div className="pt-1 text-amber-400 flex items-center justify-between">
              <span>Maintenance Records:</span>
              <strong className="text-white text-xs">{item.count}</strong>
            </div>
          </div>
          <p className="text-[10px] text-emerald-300 mt-2 flex items-center gap-0.5">
            Click to view equipment lifecycle history <ArrowUpRight className="w-3 h-3" />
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

  // Color gradient for ranking: highest activity gets orange/red hue, descending to emerald
  const barColors = ['#ef4444', '#f97316', '#f59e0b', '#059669', '#10b981'];

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Cpu className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Equipment Downtime & Activity (Proposal 2.6.2)
              </h3>
              <p className="text-[11px] text-slate-500">
                Top 5 Semiconductor Machines by Maintenance Interventions
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-mono">
            Ranked High &rarr; Low
          </span>
        </div>

        {/* Mandatory Scope Clarification (No IoT sensor data) */}
        <div className="mt-2.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-[10px] text-slate-600">
          <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <span>
            Computed strictly from <strong>maintenance records</strong> (corrective work orders & service logs). No IoT/sensor measurements.
          </span>
        </div>
      </div>

      <div className="h-[235px] w-full mt-2 relative flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-slate-400 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-300 mb-1" />
            <span>No data yet for selected filters</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 25, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="count"
                radius={[0, 4, 4, 0]}
                cursor="pointer"
                onClick={(entry: any) => handleClick(entry)}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`bar-${index}`}
                    fill={barColors[index % barColors.length]}
                    className="hover:opacity-80 transition cursor-pointer"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="italic">Click any machine bar to view full service history</span>
        <button
          onClick={() => router.push('/equipment')}
          className="text-emerald-700 font-semibold hover:underline flex items-center gap-0.5"
        >
          Equipment inventory &rarr;
        </button>
      </div>
    </div>
  );
}
