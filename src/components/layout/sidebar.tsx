'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useMobileSidebar } from './shell';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  CalendarClock,
  Cpu,
  FileSpreadsheet,
  Users,
  Bell,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, isSupervisor, logout } = useAuth();
  const { isOpen, close } = useMobileSidebar();

  const dashboardHref = isSupervisor ? '/dashboard/supervisor' : '/dashboard/engineer';

  const navItems = [
    {
      label: 'Dashboard',
      href: dashboardHref,
      icon: LayoutDashboard,
      active: pathname.startsWith('/dashboard'),
    },
    {
      label: 'Maintenance Requests',
      href: '/requests',
      icon: ClipboardList,
      active: pathname.startsWith('/requests'),
    },
    {
      label: 'Work Orders (Corrective)',
      href: '/work-orders',
      icon: Wrench,
      active: pathname.startsWith('/work-orders'),
    },
    {
      label: 'Preventive Schedule',
      href: '/preventive',
      icon: CalendarClock,
      active: pathname.startsWith('/preventive'),
    },
    {
      label: 'Equipment Inventory',
      href: '/equipment',
      icon: Cpu,
      active: pathname.startsWith('/equipment'),
    },
  ];

  const supervisorNavItems = [
    {
      label: 'Reports & Export',
      href: '/reports',
      icon: FileSpreadsheet,
      active: pathname.startsWith('/reports'),
    },
    {
      label: 'User Management',
      href: '/users',
      icon: Users,
      active: pathname.startsWith('/users'),
    },
  ];

  return (
    <aside
      aria-label="Primary Navigation"
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B1120] text-slate-100 flex flex-col flex-shrink-0 border-r border-slate-800/90 transition-transform duration-200 lg:static lg:translate-x-0 ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 bg-[#080D1A] flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 border border-emerald-400/30 flex items-center justify-center shadow-lg shadow-emerald-950/60 text-white font-bold text-base tracking-wide">
            AK
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[15px] tracking-wide text-white">AMKOR FMMS</span>
              <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold">
                v1.3
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-tight leading-none mt-1">
              Telok Panglima Garang
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Close Navigation Menu"
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* User Card */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-100 truncate">
              {user?.full_name || 'Guest User'}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span
                className={`text-[10px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 rounded ${
                  isSupervisor
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/35'
                    : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                }`}
              >
                {user?.role || 'Guest'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto" aria-label="Main Menu">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Core Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 min-h-[42px] rounded-lg text-[13px] font-medium border transition ${
                item.active
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-semibold shadow-xs'
                  : 'border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 flex-shrink-0 ${item.active ? 'text-emerald-400' : 'text-slate-400'}`} aria-hidden="true" />
                <span>{item.label}</span>
              </div>
              {item.active && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />}
            </Link>
          );
        })}

        {/* Supervisor Administration Section */}
        {isSupervisor && (
          <>
            <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Admin &amp; Governance
            </div>
            {supervisorNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 min-h-[42px] rounded-lg text-[13px] font-medium border transition ${
                    item.active
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-semibold shadow-xs'
                      : 'border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${item.active ? 'text-emerald-400' : 'text-slate-400'}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                  {item.active && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />}
                </Link>
              );
            })}
          </>
        )}

        <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Communications
        </div>
        <Link
          href="/notifications"
          className={`flex items-center justify-between px-3 py-2.5 min-h-[42px] rounded-lg text-[13px] font-medium border transition ${
            pathname.startsWith('/notifications')
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-semibold shadow-xs'
              : 'border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <Bell className={`w-4 h-4 flex-shrink-0 ${pathname.startsWith('/notifications') ? 'text-emerald-400' : 'text-slate-400'}`} aria-hidden="true" />
            <span>In-App Notifications</span>
          </div>
          {pathname.startsWith('/notifications') && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />}
        </Link>
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 bg-[#080D1A]">
        <div className="flex items-center justify-between">
          <div className="text-[10px] text-slate-400 font-mono">
            <span>RBAC: Server &amp; RLS</span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
