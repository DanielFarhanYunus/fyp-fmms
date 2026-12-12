'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { ShieldCheck, Sun, Moon } from 'lucide-react';

export function DemoBanner() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="bg-black/20 backdrop-blur-md text-white px-4 py-1.5 text-xs font-medium border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 z-40">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono font-semibold tracking-wider uppercase bg-white/15 text-white border border-white/25 px-2 py-0.5 rounded-md text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
          AMKOR TPG
        </span>
        <span className="text-white font-semibold">
          Facilities Maintenance Management System (FMMS) &bull;{' '}
          <span className="text-emerald-100/85 font-normal hidden sm:inline">Telok Panglima Garang</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {user && (
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 px-2.5 py-1 rounded-lg text-[11px] text-white">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            <span className="hidden md:inline font-medium text-white">{user.full_name}</span>
            <span
              className={`font-mono uppercase font-bold text-[10px] px-1.5 py-0.5 rounded ${
                user.role === 'supervisor'
                  ? 'bg-white text-[#064E3B]'
                  : 'bg-emerald-400/25 text-white border border-emerald-300/40'
              }`}
            >
              {user.role}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Panel Mode' : 'Switch to Dark Panel Mode'}
          aria-label={theme === 'dark' ? 'Switch to Light Panel Mode' : 'Switch to Dark Panel Mode'}
          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 px-2.5 py-1.5 rounded-lg transition text-white font-semibold text-[11px]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Light Panel</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-emerald-200" aria-hidden="true" />
              <span className="hidden sm:inline">Dark Panel</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
