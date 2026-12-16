'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { useLanguage, LanguageToggle } from '@/lib/language-context';
import { ShieldCheck, Sun, Moon } from 'lucide-react';

export function DemoBanner() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t, formatRole } = useLanguage();

  return (
    <div className="bg-black/25 backdrop-blur-md text-white px-4 py-1.5 text-xs font-medium border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 z-40">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono font-semibold tracking-wider uppercase bg-white/10 text-white border border-[#C9A55C]/45 px-2 py-0.5 rounded-md text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C9A55C]" aria-hidden="true" />
          AMKOR TPG
        </span>
        <span className="text-white font-semibold">
          {t(
            'Facilities Maintenance Management System (FMMS)',
            'Sistem Pengurusan Penyelenggaraan Fasiliti (FMMS)'
          )}{' '}
          &bull;{' '}
          <span className="text-blue-100/80 font-normal hidden sm:inline">Telok Panglima Garang</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {user && (
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-2.5 py-1 rounded-lg text-[11px] text-white">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9A55C]" aria-hidden="true" />
            <span className="hidden md:inline font-medium text-white">{user.full_name}</span>
            <span
              className={`font-mono uppercase font-bold text-[10px] px-1.5 py-0.5 rounded ${
                user.role === 'supervisor'
                  ? 'bg-[#C9A55C] text-[#0B1F3F]'
                  : 'bg-white/15 text-[#F9F6EF] border border-white/25'
              }`}
            >
              {formatRole(user.role)}
            </span>
          </div>
        )}

        <LanguageToggle variant="dark" />

        <button
          type="button"
          onClick={toggleTheme}
          title={
            theme === 'dark'
              ? t('Switch to Warm Cream Panel Mode', 'Tukar ke Mod Panel Krim')
              : t('Switch to Dark Panel Mode', 'Tukar ke Mod Panel Gelap')
          }
          aria-label={
            theme === 'dark'
              ? t('Switch to Warm Cream Panel Mode', 'Tukar ke Mod Panel Krim')
              : t('Switch to Dark Panel Mode', 'Tukar ke Mod Panel Gelap')
          }
          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-1.5 rounded-lg transition text-white font-semibold text-[11px]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#C9A55C]" aria-hidden="true" />
              <span className="hidden sm:inline">{t('Cream Panel', 'Panel Krim')}</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#C9A55C]" aria-hidden="true" />
              <span className="hidden sm:inline">{t('Dark Panel', 'Panel Gelap')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
