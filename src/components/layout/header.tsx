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
    <header className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={open}
          aria-label="Open Navigation Menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex-shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={toggleCollapsed}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex-shrink-0"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight truncate">
              {title || 'Facility Maintenance Management System'}
            </h1>
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {actions}

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        <NotificationMenu />

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        {/* Current User Pill */}
        <div className="hidden sm:flex items-center gap-2.5 bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs">
          {isSupervisor ? (
            <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" aria-hidden="true" />
          ) : (
            <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          )}
          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-100 leading-none">
              {user?.full_name?.replace('[DEMO] ', '') || 'Kakitangan FMMS'}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase mt-1">
              Role: {user?.role || 'Guest'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
