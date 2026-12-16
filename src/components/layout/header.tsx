'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { useSidebar } from './shell';
import { NotificationMenu } from './notification-menu';
import { Shield, Wrench, Menu } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { user, isSupervisor } = useAuth();
  const { t, tr, formatRole } = useLanguage();
  const { open } = useSidebar();

  return (
    <header className="bg-[#F9F6EF]/95 dark:bg-slate-900/85 backdrop-blur-xl border-b border-[#E8E2D5] dark:border-slate-800/80 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={open}
          aria-label="Open Navigation Menu"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl glass-control text-[#0B1F3F] dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition flex-shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold text-[#0B1F3F] dark:text-slate-50 tracking-tight truncate">
              {tr(title) || t('Facility Maintenance Management System', 'Sistem Pengurusan Penyelenggaraan Fasiliti')}
            </h1>
            <span
              className={`hidden md:inline-flex items-center text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                isSupervisor
                  ? 'bg-[#0B1F3F] text-[#F9F6EF] border-[#0B1F3F] dark:bg-[#C9A55C] dark:text-[#0B1F3F] dark:border-[#C9A55C]'
                  : 'bg-[#C9A55C]/20 text-[#0B1F3F] border-[#C9A55C]/50 dark:text-[#C9A55C]'
              }`}
            >
              {formatRole(user?.role)}
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">{tr(subtitle)}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        {actions}

        <div className="h-6 w-px bg-[#E4DDD0] dark:bg-slate-700/80 hidden sm:block" />

        <NotificationMenu />

        <div className="h-6 w-px bg-[#E4DDD0] dark:bg-slate-700/80 hidden sm:block" />

        {/* Current User Pill */}
        <div className="hidden sm:flex items-center gap-2.5 glass-control px-3 py-1.5 rounded-xl text-xs min-h-[44px]">
          <div className="w-7 h-7 rounded-lg bg-[#0B1F3F]/10 border border-[#0B1F3F]/20 dark:bg-[#C9A55C]/20 dark:border-[#C9A55C]/35 flex items-center justify-center flex-shrink-0">
            {isSupervisor ? (
              <Shield className="w-3.5 h-3.5 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            ) : (
              <Wrench className="w-3.5 h-3.5 text-[#0B1F3F] dark:text-[#C9A55C]" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="font-semibold text-[#0B1F3F] dark:text-slate-100 leading-none">
              {user?.full_name?.replace('[DEMO] ', '') || 'Kakitangan FMMS'}
            </div>
            <div className="text-[10px] text-slate-600 dark:text-slate-400 font-mono uppercase mt-1">
              {t('Role', 'Peranan')}: {formatRole(user?.role)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
