'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  CalendarClock,
  Cpu,
  FileSpreadsheet,
  Users,
  Bell,
  ShieldCheck,
  ChevronRight,
  LogOut,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, isSupervisor, isEngineer, logout } = useAuth();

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
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col flex-shrink-0 min-h-screen border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/30 text-white font-bold text-lg">
            AK
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-wide text-white">AMKOR FMMS</span>
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-medium">v1.3</span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-tight leading-none mt-0.5">
              Telok Panglima Garang
            </p>
          </div>
        </div>
      </div>

      {/* User Card */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-800/30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-700 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-200 truncate">
              {user?.full_name || 'Guest User'}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span
                className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded ${
                  isSupervisor
                    ? 'bg-purple-900/60 text-purple-300 border border-purple-700/50'
                    : 'bg-emerald-900/60 text-emerald-300 border border-emerald-700/50'
                }`}
              >
                {user?.role || 'Guest'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Core Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                item.active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${item.active ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.active && <ChevronRight className="w-3.5 h-3.5 text-emerald-200" />}
            </Link>
          );
        })}

        {/* Supervisor Administration Section */}
        {isSupervisor && (
          <>
            <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Admin & Governance
            </div>
            {supervisorNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                    item.active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${item.active ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.active && <ChevronRight className="w-3.5 h-3.5 text-emerald-200" />}
                </Link>
              );
            })}
          </>
        )}

        <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Communications
        </div>
        <Link
          href="/notifications"
          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
            pathname.startsWith('/notifications')
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-slate-400" />
            <span>In-App Notifications</span>
          </div>
        </Link>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60">
        <div className="flex items-center justify-between">
          <div className="text-[10px] text-slate-400 font-mono">
            <span>RBAC: Server & RLS</span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-medium px-2 py-1 rounded hover:bg-slate-800 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
