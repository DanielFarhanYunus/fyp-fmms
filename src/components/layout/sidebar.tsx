'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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

  // Refs & state for the gliding solid-white active pill
  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pill, setPill] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 44,
    ready: false,
  });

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

  // Optimistic active path updates INSTANTLY on click so the white pill glides right away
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

  const activeIndex = visibleNavItems.findIndex((item) => isItemActive(item));

  // Measure active item position so the solid WHITE pill glides smoothly on click
  useLayoutEffect(() => {
    const updatePill = () => {
      if (activeIndex < 0) {
        setPill((prev) => ({ ...prev, ready: false }));
        return;
      }
      const el = itemRefs.current[activeIndex];
      if (!el) return;
      setPill({
        top: el.offsetTop,
        height: el.offsetHeight,
        ready: true,
      });
    };

    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeIndex, visibleNavItems.length, isOpen]);

  return (
    <aside
      aria-label="Primary Navigation"
      style={{
        background:
          'linear-gradient(180deg, rgba(6, 95, 70, 0.84) 0%, rgba(5, 72, 54, 0.90) 52%, rgba(3, 46, 35, 0.95) 100%)',
      }}
      className={`fixed inset-y-0 left-0 z-50 h-[100dvh] lg:h-full w-60 lg:w-[228px] bg-[#064E3B] backdrop-blur-xl text-white flex flex-col flex-shrink-0 rounded-r-2xl lg:rounded-[24px] border border-white/15 ring-1 ring-emerald-300/10 shadow-[0_14px_38px_-10px_rgba(2,22,16,0.55)] transition-transform duration-200 lg:static lg:translate-x-0 overflow-hidden ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Top: FMMS Wordmark + AMKOR Facilities Subtitle */}
      <div className="flex-shrink-0 px-4 py-4 border-b border-white/15 bg-black/15 flex items-center justify-between gap-2">
        <Link
          href={dashboardHref}
          onClick={() => {
            startNavigation(dashboardHref);
            close();
          }}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-white text-[#064E3B] flex items-center justify-center shadow-sm font-extrabold text-sm tracking-tight flex-shrink-0">
            AK
          </div>
          <div className="min-w-0">
            <div className="font-bold text-base tracking-tight text-white leading-tight truncate">
              FMMS
            </div>
            <p className="text-[11px] font-medium text-emerald-100/90 leading-tight mt-0.5 truncate">
              AMKOR Facilities
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={close}
          aria-label="Close Navigation Menu"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-white/85 hover:text-white hover:bg-white/15 transition-colors duration-150"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Middle: Navigation Menu with Gliding Solid White Active Pill */}
      <nav
        className="flex-1 min-h-0 px-2.5 py-4 overflow-y-auto overflow-x-hidden"
        aria-label="Main Menu"
      >
        <div ref={navContainerRef} className="relative space-y-1.5">
          {/* Gliding SOLID WHITE Pill behind active item */}
          {activeIndex >= 0 && pill.ready && (
            <div
              aria-hidden="true"
              style={{
                transform: `translateY(${pill.top}px)`,
                height: `${pill.height}px`,
                transition:
                  'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), height 240ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none absolute left-0 right-0 top-0 z-0 rounded-2xl bg-white shadow-[0_8px_22px_-6px_rgba(2,22,16,0.45)]"
            />
          )}

          {visibleNavItems.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIndex;
            return (
              <Link
                key={item.href}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.href}
                onClick={() => {
                  startNavigation(item.href);
                  close();
                }}
                aria-current={active ? 'page' : undefined}
                className={`group relative z-10 flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] rounded-2xl text-sm transition-colors duration-200 ${
                  active
                    ? `${!pill.ready ? 'bg-white shadow-[0_8px_22px_-6px_rgba(2,22,16,0.45)]' : ''} text-[#064E3B] font-bold`
                    : 'text-white/85 font-medium hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] flex-shrink-0 transition-colors duration-200 ${
                      active
                        ? 'text-[#064E3B]'
                        : 'text-emerald-100/85 group-hover:text-white'
                    }`}
                    fill={active ? 'currentColor' : 'none'}
                    fillOpacity={active ? 0.18 : 0}
                    strokeWidth={active ? 2.3 : 1.85}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {/* Real Unread In-App Notification Count Badge */}
                {item.showUnreadBadge && unreadCount > 0 && (
                  <span
                    aria-label={`${unreadCount} unread notifications`}
                    className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full font-mono text-[11px] font-bold flex-shrink-0 transition-colors duration-200 ${
                      active
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-rose-500 text-white shadow-xs'
                    }`}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom: Pinned User Profile + Role + Log Out */}
      <div className="flex-shrink-0 p-3 border-t border-white/15 bg-black/20 space-y-2.5">
        <Link
          href="/profile"
          onClick={() => {
            startNavigation('/profile');
            close();
          }}
          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/15 transition-colors duration-150 min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 text-white flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {user?.full_name?.replace('[DEMO] ', '') || 'FMMS User'}
            </p>
            <div className="mt-0.5">
              <span
                className={`inline-flex text-[10px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 rounded-md border ${
                  isSupervisor
                    ? 'bg-white text-[#064E3B] border-white'
                    : 'bg-emerald-400/25 text-white border-emerald-300/40'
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
          className="w-full flex items-center justify-center gap-2 text-xs text-white hover:text-white font-semibold rounded-xl bg-white/10 hover:bg-rose-600/80 border border-white/20 hover:border-rose-400/60 transition-colors duration-150 min-h-[44px] px-3"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
