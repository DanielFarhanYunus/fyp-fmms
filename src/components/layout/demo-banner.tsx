'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { dataProvider } from '@/lib/data-provider';
import { RefreshCw, UserCheck, Sun, Moon } from 'lucide-react';

export function DemoBanner() {
  const { user, quickLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleResetData = () => {
    if (confirm('Set semula rekod data sistem kepada konfigurasi asal?')) {
      dataProvider.resetToInitialSeed();
      window.location.reload();
    }
  };

  return (
    <div className="bg-[#0B1120] text-slate-200 px-4 py-2 text-xs font-medium border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 z-40">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono font-semibold tracking-wider uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 px-2 py-0.5 rounded-md text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" aria-hidden="true" />
          AMKOR TPG
        </span>
        <span className="text-slate-300">
          Facility Maintenance Management System (FMMS) &bull;{' '}
          <span className="text-slate-400 hidden sm:inline">Cleanroom &amp; Semiconductor Operations</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div
          role="group"
          aria-label="Quick Role Switcher"
          className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 p-1 rounded-lg"
        >
          <UserCheck className="w-3.5 h-3.5 text-emerald-400 ml-1 mr-0.5" aria-hidden="true" />
          <span className="text-[11px] text-slate-400 mr-1 hidden md:inline">Akses Pantas:</span>
          <button
            type="button"
            onClick={() => quickLogin('supervisor')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${user?.role === 'supervisor'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            Supervisor
          </button>
          <button
            type="button"
            onClick={() => quickLogin('engineer', 0)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${user?.role === 'engineer' && (user.email.includes('engineer1') || user.email.includes('tan'))
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            Eng. Tan
          </button>
          <button
            type="button"
            onClick={() => quickLogin('engineer', 1)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${user?.role === 'engineer' && (user.email.includes('engineer2') || user.email.includes('siti'))
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            Eng. Siti
          </button>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Cleanroom Light Mode' : 'Switch to OLED Dark Mode'}
          aria-label={theme === 'dark' ? 'Switch to Cleanroom Light Mode' : 'Switch to OLED Dark Mode'}
          className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2.5 py-1.5 rounded-lg transition text-slate-200 font-semibold text-[11px]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span className="hidden sm:inline">Cleanroom Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span className="hidden sm:inline">OLED Dark</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetData}
          title="Set semula data sistem kepada konfigurasi asal"
          className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2.5 py-1.5 rounded-lg transition text-slate-300 hover:text-white font-semibold text-[11px]"
        >
          <RefreshCw className="w-3 h-3 text-slate-400" aria-hidden="true" />
          <span className="hidden sm:inline">Reset Data</span>
        </button>
      </div>
    </div>
  );
}
