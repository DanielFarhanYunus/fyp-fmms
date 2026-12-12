'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { useSidebar } from './shell';
import {
  LayoutDashboard,
  Cpu,
  Wrench,
  CalendarClock,
  Bell,
  FileSpreadsheet,
  UserCircle2,
  LogOut,
  X,
  type LucideIcon,
} from 'lucide-react';

interface SidebarNavItem {
  label: string;
  href: string;
  matchPrefix: string;
  icon: LucideIcon;
  supervisorOnly?: boolean;
  showUnreadBadge?: boolean;
}

export function Sidebar() {
  const pathname = usePathname();
  const { user, isSupervisor, logout } = useAuth();
  const { isOpen, close, pendingHref, startNavigation } = useSidebar();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Fetch REAL unread in-app notification count from Supabase (never hardcoded)
  useEffect(() => {
    let active = true;
    async function fetchUnread() {
      if (!user) {
        if (active) setUnreadCount(0);
        return;
      }
      try {
        const list = await dataProvider.getNotifications(user.id);
        if (active) {
          setUnreadCount(list.filter((n) => !n.is_read).length);
        }
      } catch {
        // Keep last known count on transient network error
      }
    }

    fetchUnread();
    const interval = setInterval(fetchUnread, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user, pathname]);

  const dashboardHref = isSupervisor ? '/dashboard/supervisor' : '/dashboard/engineer';

  // Exact 7 FMMS menu items in required order; Supervisor-only items are omitted completely for Engineer
  const allNavItems: SidebarNavItem[] = [
    {
      label: 'Dashboard',
      href: dashboardHref,
      matchPrefix: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Equipment',
      href: '/equipment',
      matchPrefix: '/equipment',
      icon: Cpu,
    },
    {
      label: 'Work Orders',
      href: '/work-orders',
      matchPrefix: '/work-orders',
      icon: Wrench,
    },
    {
      label: 'PM Schedule',
      href: '/preventive',
      matchPrefix: '/preventive',
      icon: CalendarClock,
      supervisorOnly: true,
    },
    {
      label: 'Notifications',
      href: '/notifications',
      matchPrefix: '/notifications',
      icon: Bell,
      showUnreadBadge: true,
    },
    {
      label: 'Reports',
      href: '/reports',
      matchPrefix: '/reports',
      icon: FileSpreadsheet,
      supervisorOnly: true,
    },
    {
      label: 'My Profile',
      href: '/profile',
      matchPrefix: '/profile',
      icon: UserCircle2,
    },
  ];

  const visibleNavItems = allNavItems.filter(
    (item) => !item.supervisorOnly || isSupervisor
  );

  // Optimistic active path updates INSTANTLY on click before the new page finishes loading
  const activePath = pendingHref || pathname;

  const isItemActive = (item: SidebarNavItem) => {
    if (item.matchPrefix === '/work-orders' && activePath.startsWith('/requests')) {
      return true;
    }
    if (item.matchPrefix === '/profile' && activePath.startsWith('/users')) {
      return true;
    }
    return activePath === item.matchPrefix || activePath.startsWith(`${item.matchPrefix}/`);
  };

  return (
    <aside
      aria-label="Primary Navigation"
      className={`fixed inset-y-0 left-0 z-50 h-[100dvh] lg:h-[calc(100%-1.5rem)] lg:my-3 lg:ml-3 w-64 bg-white/88 dark:bg-[#0B1120]/94 backdrop-blur-xl text-slate-800 dark:text-slate-100 flex flex-col flex-shrink-0 rounded-r-2xl lg:rounded-2xl border border-white/75 dark:border-slate-700/60 ring-1 ring-slate-200/80 dark:ring-slate-800/80 shadow-[0_12px_32px_-10px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_36px_-10px_rgba(0,0,0,0.55)] transition-transform duration-200 lg:static lg:translate-x-0 overflow-hidden ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Top: FMMS Wordmark + AMKOR Facilities Subtitle */}
      <div className="flex-shrink-0 px-4 py-4 border-b border-slate-200/75 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/40 flex items-center justify-between gap-2">
        <Link
          href={dashboardHref}
          onClick={() => {
            startNavigation(dashboardHref);
            close();
          }}
          className="flex items-center gap-3 min-w-0"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-600 border border-emerald-500/40 flex items-center justify-center shadow-sm shadow-emerald-900/20 text-white font-bold text-sm tracking-wide flex-shrink-0">
            AK
          </div>
          <div className="min-w-0">
            <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              FMMS
            </div>
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-tight mt-0.5 truncate">
              AMKOR Facilities
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={close}
          aria-label="Close Navigation Menu"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors duration-150"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Middle: Navigation Menu */}
      <nav
        className="flex-1 min-h-0 px-3 py-4 space-y-1.5 overflow-y-auto overflow-x-hidden"
        aria-label="Main Menu"
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                startNavigation(item.href);
                close();
              }}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm border transition-all duration-150 ${
                active
                  ? 'bg-emerald-600 border-emerald-600 text-white font-bold shadow-sm shadow-emerald-900/20'
                  : 'border-transparent text-slate-600 dark:text-slate-400 font-medium hover:bg-white/85 dark:hover:bg-slate-800/75 hover:border-slate-200/70 dark:hover:border-slate-700/70 hover:text-slate-950 dark:hover:text-white hover:translate-x-1'
              }`}
            >
              {/* Left Active Indicator Bar */}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-200"
                />
              )}

              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] flex-shrink-0 transition-colors duration-150 ${
                    active
                      ? 'text-white'
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400'
                  }`}
                  fill={active ? 'currentColor' : 'none'}
                  fillOpacity={active ? 0.25 : 0}
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </div>

              {/* Real Unread In-App Notification Count Badge */}
              {item.showUnreadBadge && unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread notifications`}
                  className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full font-mono text-[11px] font-bold flex-shrink-0 ${
                    active
                      ? 'bg-white text-emerald-700'
                      : 'bg-rose-600 text-white shadow-xs'
                  }`}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: Pinned User Profile + Role + Log Out */}
      <div className="flex-shrink-0 p-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-950/55 space-y-2.5">
        <Link
          href="/profile"
          onClick={() => {
            startNavigation('/profile');
            close();
          }}
          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/90 dark:hover:bg-slate-800/70 transition-colors duration-150 min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-600/12 dark:bg-slate-800 border border-emerald-500/25 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {user?.full_name?.replace('[DEMO] ', '') || 'FMMS User'}
            </p>
            <div className="mt-0.5">
              <span
                className={`inline-flex text-[10px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 rounded-md border ${
                  isSupervisor
                    ? 'bg-slate-900 text-white border-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-200'
                    : 'bg-emerald-500/12 text-emerald-800 border-emerald-500/30 dark:text-emerald-300'
                }`}
              >
                {user?.role || 'Guest'}
              </span>
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={logout}
          title="Log Out"
          aria-label="Log Out"
          className="w-full flex items-center justify-center gap-2 text-xs text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-200 font-semibold rounded-xl bg-rose-500/10 hover:bg-rose-500/18 border border-rose-500/25 transition-colors duration-150 min-h-[44px] px-3"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
