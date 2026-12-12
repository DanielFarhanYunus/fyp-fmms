'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useSidebar } from './shell';
import { NotificationMenu } from './notification-menu';
import { Shield, Wrench, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { user, isSupervisor } = useAuth();
  const { open, isCollapsed, toggleCollapsed } = useSidebar();

  return (
    <header className="bg-white/78 dark:bg-slate-900/80 backdrop-blur-xl border-b border-white/70 dark:border-slate-800/80 ring-1 ring-slate-200/60 dark:ring-slate-800/60 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={open}
          aria-label="Open Navigation Menu"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl glass-control text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition flex-shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={toggleCollapsed}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-xl glass-control text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition flex-shrink-0"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight truncate">
              {title || 'Facility Maintenance Management System'}
            </h1>
            <span
              className={`hidden md:inline-flex items-center text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                isSupervisor
                  ? 'bg-slate-900 text-white border-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-200'
                  : 'bg-emerald-500/12 text-emerald-800 border-emerald-500/35 dark:text-emerald-300'
              }`}
            >
              {user?.role || 'Guest'}
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        {actions}

        <div className="h-6 w-px bg-slate-200/80 dark:bg-slate-700/80 hidden sm:block" />

        <NotificationMenu />

        <div className="h-6 w-px bg-slate-200/80 dark:bg-slate-700/80 hidden sm:block" />

        {/* Current User Pill */}
        <div className="hidden sm:flex items-center gap-2.5 glass-control px-3 py-1.5 rounded-xl text-xs min-h-[44px]">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
            {isSupervisor ? (
              <Shield className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200" aria-hidden="true" />
            ) : (
              <Wrench className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 leading-none">
              {user?.full_name?.replace('[DEMO] ', '') || 'Kakitangan FMMS'}
            </div>
            <div className="text-[10px] text-slate-600 dark:text-slate-400 font-mono uppercase mt-1">
              Role: {user?.role || 'Guest'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
