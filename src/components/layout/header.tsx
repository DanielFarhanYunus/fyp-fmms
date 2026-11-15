'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { NotificationMenu } from './notification-menu';
import { Shield, Wrench, Building2 } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { user, isSupervisor } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30 shadow-xs">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {title || 'Facility Maintenance Management System'}
          </h1>
          <span className="badge-demo text-[10px]">DEMO</span>
        </div>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {actions}

        <div className="h-6 w-px bg-slate-200" />

        <NotificationMenu />

        <div className="h-6 w-px bg-slate-200" />

        {/* Current User Pill */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs">
          {isSupervisor ? (
            <Shield className="w-4 h-4 text-purple-700" />
          ) : (
            <Wrench className="w-4 h-4 text-emerald-700" />
          )}
          <div>
            <div className="font-semibold text-slate-800 leading-none">
              {user?.full_name?.replace('[DEMO] ', '') || 'Demo User'}
            </div>
            <div className="text-[10px] text-slate-500 font-mono uppercase mt-0.5">
              Role: {user?.role || 'Guest'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
