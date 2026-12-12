'use client';

import React from 'react';
import Link from 'next/link';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { formatDate } from '@/lib/utils';
import {
  UserCircle2,
  Mail,
  Shield,
  Wrench,
  Calendar,
  CheckCircle2,
  Users,
  ArrowRight,
  LogOut,
} from 'lucide-react';

export default function MyProfilePage() {
  const { user, isSupervisor, logout } = useAuth();

  return (
    <Shell>
      <Header
        title="My Profile"
        subtitle="Account identity and role permissions in AMKOR FMMS"
      />

      <div className="p-4 sm:p-6 space-y-6 max-w-4xl w-full mx-auto">
        {/* Profile Overview Glass Card */}
        <section className="glass-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/75 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#0B1F3F]/10 border border-[#C9A55C]/50 text-[#0B1F3F] dark:bg-[#C9A55C]/20 dark:text-[#C9A55C] flex items-center justify-center font-bold text-xl uppercase flex-shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {user?.full_name?.replace('[DEMO] ', '') || 'FMMS User'}
                </h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      isSupervisor
                        ? 'bg-slate-900 text-white border-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-200'
                        : 'bg-[#C9A55C]/20 text-[#0B1F3F] border-[#C9A55C]/50 dark:text-[#C9A55C]'
                    }`}
                  >
                    {isSupervisor ? (
                      <Shield className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                    )}
                    {user?.role || 'Guest'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/35">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Active Account
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors duration-150"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Log Out
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl glass-control space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Full Name
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                {user?.full_name?.replace('[DEMO] ', '') || '—'}
              </div>
            </div>

            <div className="p-4 rounded-xl glass-control space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Email Address (Read-Only)
              </div>
              <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 break-all">
                {user?.email || '—'}
              </div>
            </div>

            <div className="p-4 rounded-xl glass-control space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                Assigned Role (Read-Only)
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                {user?.role || '—'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isSupervisor
                  ? 'Full administrative control across facilities equipment, work orders, PM schedules, reports, and user accounts.'
                  : 'Scoped access to your assigned work orders, own PM schedules, and own in-app notifications.'}
              </p>
            </div>

            <div className="p-4 rounded-xl glass-control space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                Account Created
              </div>
              <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatDate(user?.created_at)}
              </div>
            </div>
          </div>
        </section>

        {/* Supervisor-Only Account Provisioning Shortcut (Never Rendered for Engineer) */}
        {isSupervisor && (
          <section className="glass-card glass-card-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#0B1F3F]/10 border border-[#0B1F3F]/20 text-[#0B1F3F] dark:bg-[#C9A55C]/15 dark:border-[#C9A55C]/30 dark:text-[#C9A55C] flex-shrink-0">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Supervisor User Account Administration
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Create and manage Supervisor &amp; Engineer accounts for AMKOR Facilities Department.
                </p>
              </div>
            </div>

            <Link
              href="/users"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold shadow-sm transition-colors duration-150 flex-shrink-0"
            >
              Manage Users
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </section>
        )}
      </div>
    </Shell>
  );
}
