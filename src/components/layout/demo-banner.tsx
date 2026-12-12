'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { ShieldCheck, Sun, Moon } from 'lucide-react';

export function DemoBanner() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="bg-white/82 dark:bg-slate-950/90 backdrop-blur-xl text-slate-800 dark:text-slate-200 px-4 py-2 text-xs font-medium border-b border-slate-200/80 dark:border-slate-800/90 flex flex-wrap items-center justify-between gap-2.5 z-40">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono font-semibold tracking-wider uppercase bg-indigo-600/10 text-indigo-700 dark:text-indigo-300 border border-indigo-600/25 px-2 py-0.5 rounded-md text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" aria-hidden="true" />
          AMKOR TPG
        </span>
        <span className="text-slate-800 dark:text-slate-200 font-semibold">
          Facilities Maintenance Management System (FMMS) &bull;{' '}
          <span className="text-slate-500 dark:text-slate-400 font-normal hidden sm:inline">Telok Panglima Garang</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {user && (
          <div className="inline-flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/80 px-2.5 py-1 rounded-lg text-[11px] text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span className="hidden md:inline font-medium text-slate-800 dark:text-slate-200">{user.full_name}</span>
            <span
              className={`font-mono uppercase font-bold text-[10px] px-1.5 py-0.5 rounded ${
                user.role === 'supervisor'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-indigo-600/10 text-indigo-700 dark:text-indigo-300 border border-indigo-600/25'
              }`}
            >
              {user.role}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Glass Mode' : 'Switch to Dark Mode'}
          aria-label={theme === 'dark' ? 'Switch to Light Glass Mode' : 'Switch to Dark Mode'}
          className="inline-flex items-center gap-1.5 bg-white/80 dark:bg-slate-900 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 px-2.5 py-1.5 rounded-lg transition text-slate-700 dark:text-slate-200 font-semibold text-[11px]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
              <span className="hidden sm:inline">Light Glass</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
              <span className="hidden sm:inline">Dark Mode</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
