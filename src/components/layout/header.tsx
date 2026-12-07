'use client';

import React from 'react';
import { useMobileSidebar } from './shell';
import { NotificationMenu } from './notification-menu';
import { Menu } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { open } = useMobileSidebar();
  const pageTitle = title || 'Facility Maintenance Management System';

  return (
    <>
      {/* 52px Top Strip (surfaces-and-layering §4) */}
      <header className="sticky top-0 z-30 h-[56px] lg:h-[52px] px-5 lg:px-6 bg-[var(--panel)] flex items-center justify-between gap-3 relative flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={open}
            aria-label="Open Navigation Menu"
            className="lg:hidden tactile-btn-secondary !w-9 !h-9 !p-0 flex-shrink-0 touch-target"
          >
            <Menu className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>

          <span className="text-[var(--text-body)] leading-5 text-[var(--ink-12)] font-medium truncate">
            {pageTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <NotificationMenu />
        </div>

        {/* Hairline drawn over bottom edge so items center cleanly on full strip height */}
        <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
      </header>

      {/* In-Column Page Header Block (layout-and-hierarchy §3) */}
      {(subtitle || actions) && (
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 sm:pt-8 pb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[var(--text-section)] leading-[var(--leading-section)] text-[var(--ink-12)] font-medium tracking-[var(--tracking-label)]">
              {pageTitle}
            </h1>
            {subtitle && (
              <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-1">
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 flex-shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}
    </>
  );
}
