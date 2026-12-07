'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { useMobileSidebar } from './shell';
import { SegmentedToggle } from '@/components/ui/tactile';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  CalendarClock,
  Cpu,
  FileSpreadsheet,
  Users,
  Bell,
  LogOut,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, isSupervisor, logout } = useAuth();
  const { theme, setTheme } = useTheme();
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
      label: 'Work Orders',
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

  const renderNavLink = (item: {
    label: string;
    href: string;
    icon: LucideIcon;
    active: boolean;
  }) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={close}
        className={`h-9 md:h-9 min-h-[44px] md:min-h-0 px-2.5 rounded-[var(--radius-control)] flex items-center gap-2 text-[var(--text-body)] leading-5 font-medium transition-colors duration-[var(--dur-hover)] ease-[var(--ease-out)] ${
          item.active
            ? 'bg-[var(--ink-3)] dark:bg-[var(--ink-2)] text-[var(--ink-12)]'
            : 'text-[var(--ink-11)] hover:bg-[var(--ink-2)] hover:text-[var(--ink-12)]'
        }`}
      >
        <Icon
          strokeWidth={1.6}
          className={`w-4 h-4 flex-shrink-0 ${
            item.active ? 'text-[var(--ink-12)]' : 'text-[var(--ink-9)]'
          }`}
        />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <aside
      aria-label="Primary Navigation"
      className={`surface-rail fixed inset-y-0 left-0 z-50 w-[264px] bg-[var(--ground)] text-[var(--ink-12)] flex flex-col flex-shrink-0 px-3 py-3 transition-transform duration-[var(--dur-swap)] ease-[var(--ease-out)] lg:static lg:translate-x-0 ${
        isOpen ? 'translate-x-0 shadow-[var(--shadow-modal)]' : '-translate-x-full'
      }`}
    >
      {/* Pinned Top: Workspace Header */}
      <div className="px-2 py-2 flex items-center justify-between gap-2">
        <Link href={dashboardHref} className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-[var(--radius-control)] bg-[var(--primary-bg)] text-[var(--primary-fg)] flex items-center justify-center text-[11px] font-medium tracking-tight flex-shrink-0 shadow-[var(--shadow-primary)]">
            AK
          </div>
          <div className="min-w-0">
            <div className="text-[var(--text-body)] leading-5 font-medium text-[var(--ink-12)] truncate">
              AMKOR FMMS
            </div>
            <div className="text-[var(--text-meta)] leading-4 text-[var(--ink-10)] truncate">
              Telok Panglima Garang
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={close}
          aria-label="Close Navigation Menu"
          className="lg:hidden w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-10)] hover:text-[var(--ink-12)] hover:bg-[var(--ink-2)] touch-target"
        >
          <X className="w-4 h-4" strokeWidth={1.6} />
        </button>
      </div>

      {/* Scrolling Middle: Navigation */}
      <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto" aria-label="Main Menu">
        <div className="px-2.5 pb-1 text-[var(--text-body)] leading-5 text-[var(--ink-9)] font-medium">
          Operations
        </div>
        <div className="space-y-0.5">{navItems.map(renderNavLink)}</div>

        {isSupervisor && (
          <>
            <div className="pt-4 px-2.5 pb-1 text-[var(--text-body)] leading-5 text-[var(--ink-9)] font-medium">
              Governance
            </div>
            <div className="space-y-0.5">{supervisorNavItems.map(renderNavLink)}</div>
          </>
        )}

        <div className="pt-4 px-2.5 pb-1 text-[var(--text-body)] leading-5 text-[var(--ink-9)] font-medium">
          Updates
        </div>
        <div className="space-y-0.5">
          {renderNavLink({
            label: 'Notifications',
            href: '/notifications',
            icon: Bell,
            active: pathname.startsWith('/notifications'),
          })}
        </div>
      </nav>

      {/* Pinned Foot: Theme Control + User Row */}
      <div className="pt-3 space-y-3">
        <SegmentedToggle
          value={theme}
          onChange={setTheme}
          ariaLabel="Appearance theme"
          fullWidth
          options={[
            { value: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" strokeWidth={1.8} /> },
            { value: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" strokeWidth={1.8} /> },
          ]}
        />

        <div className="px-2 py-1.5 rounded-[var(--radius-control)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-[var(--raised)] shadow-[var(--shadow-button)] text-[var(--ink-12)] flex items-center justify-center text-[11px] font-medium uppercase flex-shrink-0">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <div className="text-[var(--text-body)] leading-4 text-[var(--ink-12)] font-medium truncate">
                {user?.full_name || 'Staff Member'}
              </div>
              <div className="text-[var(--text-meta)] leading-4 text-[var(--ink-10)] capitalize">
                {user?.role || 'Staff'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="w-8 h-8 rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-10)] hover:text-[var(--red-11)] hover:bg-[var(--ink-2)] transition-colors duration-[var(--dur-hover)] ease-[var(--ease-out)] active:scale-[0.94] touch-target flex-shrink-0"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
