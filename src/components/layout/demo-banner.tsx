'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Building2, RefreshCw, UserCheck } from 'lucide-react';

export function DemoBanner() {
  const { user, quickLogin } = useAuth();

  const handleResetData = () => {
    if (confirm('Set semula rekod data sistem kepada konfigurasi asal?')) {
      dataProvider.resetToInitialSeed();
      window.location.reload();
    }
  };

  return (
    <div className="bg-slate-900 text-slate-200 px-4 py-1.5 text-xs font-medium border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold tracking-wide uppercase bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded text-[10px]">
          <Building2 className="w-3 h-3 text-emerald-400" />
          AMKOR TPG
        </span>
        <span className="text-slate-300">
          Facility Maintenance Management System (FMMS) &bull;{' '}
          <span className="text-slate-400">Cleanroom &amp; Semiconductor Operations</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700/80 px-2 py-0.5 rounded-md">
          <UserCheck className="w-3 h-3 text-emerald-400" />
          <span className="text-[11px] text-slate-400">Akses Pantas:</span>
          <button
            onClick={() => quickLogin('supervisor')}
            className={`px-2 py-0.5 rounded text-[11px] font-semibold transition cursor-pointer ${
              user?.role === 'supervisor'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-700/70 hover:bg-slate-700 text-slate-200'
            }`}
          >
            Supervisor
          </button>
          <button
            onClick={() => quickLogin('engineer', 0)}
            className={`px-2 py-0.5 rounded text-[11px] font-semibold transition cursor-pointer ${
              user?.role === 'engineer' && (user.email.includes('engineer1') || user.email.includes('tan'))
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-700/70 hover:bg-slate-700 text-slate-200'
            }`}
          >
            Eng. Tan
          </button>
          <button
            onClick={() => quickLogin('engineer', 1)}
            className={`px-2 py-0.5 rounded text-[11px] font-semibold transition cursor-pointer ${
              user?.role === 'engineer' && (user.email.includes('engineer2') || user.email.includes('siti'))
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-700/70 hover:bg-slate-700 text-slate-200'
            }`}
          >
            Eng. Siti
          </button>
        </div>

        <button
          onClick={handleResetData}
          title="Set semula data sistem kepada konfigurasi asal"
          className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-0.5 rounded-md transition text-slate-300 hover:text-white font-medium text-[11px] cursor-pointer"
        >
          <RefreshCw className="w-3 h-3 text-slate-400" />
          Reset Data Store
        </button>
      </div>
    </div>
  );
}
