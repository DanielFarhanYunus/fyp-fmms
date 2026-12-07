'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { ShieldCheck, Sun, Moon } from 'lucide-react';

export function DemoBanner() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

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
        {user && (
          <div className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 px-2.5 py-1 rounded-lg text-[11px] text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span className="hidden md:inline font-medium text-slate-200">{user.full_name}</span>
            <span
              className={`font-mono uppercase font-bold text-[10px] px-1.5 py-0.5 rounded ${
                user.role === 'supervisor'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {user.role}
            </span>
          </div>
        )}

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
      </div>
    </div>
  );
}
