'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useSidebar } from './shell';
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
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, isSupervisor, logout } = useAuth();
  const { isOpen, close, isCollapsed, toggleCollapsed } = useSidebar();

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
      className={`fixed inset-y-0 left-0 z-50 h-[100dvh] lg:h-full w-64 bg-white/92 dark:bg-[#0B1120]/95 backdrop-blur-xl text-slate-800 dark:text-slate-100 flex flex-col flex-shrink-0 border-r border-slate-200/85 dark:border-slate-800/90 shadow-[4px_0_24px_-10px_rgba(15,23,42,0.08)] dark:shadow-[4px_0_24px_-10px_rgba(0,0,0,0.5)] transition-[transform,width] duration-200 lg:static lg:translate-x-0 overflow-hidden ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      } ${isCollapsed ? 'lg:w-[76px]' : 'lg:w-64'}`}
    >
      {/* Pinned Top: Brand Header + Collapse Toggle */}
      <div
        className={`flex-shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#080D1A]/80 flex gap-2 ${
          isCollapsed
            ? 'p-4 items-center justify-between lg:px-2 lg:py-3.5 lg:flex-col lg:items-center'
            : 'p-4 items-center justify-between'
        }`}
      >
        <Link
          href={dashboardHref}
          onClick={close}
          title="AMKOR FMMS — Telok Panglima Garang"
          className="flex items-center gap-3 min-w-0"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-600 border border-emerald-500/40 flex items-center justify-center shadow-sm shadow-emerald-900/20 text-white font-bold text-base tracking-wide flex-shrink-0">
            AK
          </div>
          <div className={isCollapsed ? 'min-w-0 lg:hidden' : 'min-w-0'}>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[15px] tracking-tight text-slate-900 dark:text-white truncate">AMKOR FMMS</span>
              <span className="bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[9px] px-1.5 py-0.5 rounded-md font-mono font-semibold flex-shrink-0">
                v1.3
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tracking-tight leading-none mt-1 truncate">
              Telok Panglima Garang
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={toggleCollapsed}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors duration-150"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={close}
            aria-label="Close Navigation Menu"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Pinned User Card */}
      <div
        title={`${user?.full_name || 'Guest User'} (${user?.role || 'Guest'})`}
        className={`flex-shrink-0 py-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 ${
          isCollapsed ? 'px-4 lg:px-2 lg:flex lg:justify-center' : 'px-4'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600/12 dark:bg-slate-800 border border-emerald-500/25 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className={isCollapsed ? 'overflow-hidden lg:hidden' : 'overflow-hidden'}>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {user?.full_name || 'Guest User'}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span
                className={`text-[10px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 rounded-md border ${
                  isSupervisor
                    ? 'bg-slate-900 text-white border-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-200'
                    : 'bg-emerald-500/12 text-emerald-800 border-emerald-500/30 dark:text-emerald-300'
                }`}
              >
                {user?.role || 'Guest'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Middle Nav Menu (min-h-0 keeps Sign Out pinned at viewport bottom) */}
      <nav
        className={`flex-1 min-h-0 py-4 space-y-1 overflow-y-auto overflow-x-hidden ${
          isCollapsed ? 'px-2.5 lg:px-2' : 'px-3'
        }`}
        aria-label="Main Menu"
      >
        <div
          className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${
            isCollapsed ? 'lg:hidden' : ''
          }`}
        >
          Core Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              title={item.label}
              aria-label={item.label}
              className={`relative flex items-center py-2.5 min-h-[44px] rounded-xl text-[13px] font-medium border transition-all duration-150 ${
                isCollapsed
                  ? 'justify-between px-3 lg:justify-center lg:px-0 lg:w-11 lg:mx-auto'
                  : 'justify-between px-3'
              } ${
                item.active
                  ? 'bg-emerald-600 border-emerald-600 text-white font-semibold shadow-sm shadow-emerald-900/20'
                  : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-200/65 dark:hover:bg-slate-800/75 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-200"
                />
              )}
              <div className={`flex items-center ${isCollapsed ? 'gap-3 lg:gap-0' : 'gap-3'}`}>
                <Icon className={`w-4 h-4 flex-shrink-0 ${item.active ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} aria-hidden="true" />
                <span className={isCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
              </div>
              {item.active && (
                <ChevronRight
                  className={`w-3.5 h-3.5 text-emerald-100 ${isCollapsed ? 'lg:hidden' : ''}`}
                  aria-hidden="true"
                />
              )}
            </Link>
          );
        })}

        {/* Supervisor Administration Section */}
        {isSupervisor && (
          <>
            <div
              className={`pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${
                isCollapsed ? 'lg:hidden' : ''
              }`}
            >
              Admin &amp; Governance
            </div>
            {isCollapsed && (
              <div className="hidden lg:block my-2.5 mx-2 border-t border-slate-200 dark:border-slate-800/80" aria-hidden="true" />
            )}
            {supervisorNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative flex items-center py-2.5 min-h-[44px] rounded-xl text-[13px] font-medium border transition-all duration-150 ${
                    isCollapsed
                      ? 'justify-between px-3 lg:justify-center lg:px-0 lg:w-11 lg:mx-auto'
                      : 'justify-between px-3'
                  } ${
                    item.active
                      ? 'bg-emerald-600 border-emerald-600 text-white font-semibold shadow-sm shadow-emerald-900/20'
                      : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-200/65 dark:hover:bg-slate-800/75 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-200"
                    />
                  )}
                  <div className={`flex items-center ${isCollapsed ? 'gap-3 lg:gap-0' : 'gap-3'}`}>
                    <Icon className={`w-4 h-4 flex-shrink-0 ${item.active ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} aria-hidden="true" />
                    <span className={isCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
                  </div>
                  {item.active && (
                    <ChevronRight
                      className={`w-3.5 h-3.5 text-emerald-100 ${isCollapsed ? 'lg:hidden' : ''}`}
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </>
        )}

        <div
          className={`pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${
            isCollapsed ? 'lg:hidden' : ''
          }`}
        >
          Communications
        </div>
        {isCollapsed && (
          <div className="hidden lg:block my-2.5 mx-2 border-t border-slate-200 dark:border-slate-800/80" aria-hidden="true" />
        )}
        <Link
          href="/notifications"
          onClick={close}
          title="In-App Notifications"
          aria-label="In-App Notifications"
          className={`relative flex items-center py-2.5 min-h-[44px] rounded-xl text-[13px] font-medium border transition-all duration-150 ${
            isCollapsed
              ? 'justify-between px-3 lg:justify-center lg:px-0 lg:w-11 lg:mx-auto'
              : 'justify-between px-3'
          } ${
            pathname.startsWith('/notifications')
              ? 'bg-emerald-600 border-emerald-600 text-white font-semibold shadow-sm shadow-emerald-900/20'
              : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-200/65 dark:hover:bg-slate-800/75 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          {pathname.startsWith('/notifications') && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-200"
            />
          )}
          <div className={`flex items-center ${isCollapsed ? 'gap-3 lg:gap-0' : 'gap-3'}`}>
            <Bell className={`w-4 h-4 flex-shrink-0 ${pathname.startsWith('/notifications') ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} aria-hidden="true" />
            <span className={isCollapsed ? 'lg:hidden' : ''}>In-App Notifications</span>
          </div>
          {pathname.startsWith('/notifications') && (
            <ChevronRight
              className={`w-3.5 h-3.5 text-emerald-100 ${isCollapsed ? 'lg:hidden' : ''}`}
              aria-hidden="true"
            />
          )}
        </Link>
      </nav>

      {/* Pinned Bottom Footer: Always Visible Sign Out Without Scrolling */}
      <div className="flex-shrink-0 p-3 border-t border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-[#080D1A]/85">
        <div className={`flex items-center gap-2 ${isCollapsed ? 'justify-between lg:justify-center' : 'justify-between'}`}>
          <div className={`text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate ${isCollapsed ? 'lg:hidden' : ''}`}>
            <span>RBAC: Server &amp; RLS</span>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            aria-label="Sign Out"
            className={`flex items-center justify-center gap-1.5 text-xs text-rose-700 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 font-semibold rounded-xl bg-rose-500/10 hover:bg-rose-500/18 border border-rose-500/25 transition-colors duration-150 min-h-[44px] ${
              isCollapsed ? 'px-3 py-1.5 lg:w-11 lg:px-0' : 'px-3.5 py-1.5'
            }`}
          >
            <LogOut className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span className={isCollapsed ? 'lg:hidden' : ''}>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
