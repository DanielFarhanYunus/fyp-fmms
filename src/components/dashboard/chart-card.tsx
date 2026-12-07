'use client';

import React from 'react';
import { useTheme } from '@/lib/theme-context';
import { EmptyState } from '@/components/ui/tactile';
import { BarChart3 } from 'lucide-react';

export function useTactileChartTheme() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return {
    isDark,
    gridStroke: isDark ? '#222221' : '#e9e8e6',
    axisStroke: isDark ? '#31312e' : '#dad9d6',
    tickColor: isDark ? '#908e87' : '#6b6a64',
    nameTickColor: isDark ? '#eeeeec' : '#21201c',
    cursorFill: isDark ? 'rgba(42, 42, 40, 0.45)' : 'rgba(241, 240, 239, 0.7)',
  };
}

export function ChartCard({
  title,
  description,
  badge,
  footerHint,
  footerAction,
  hasData,
  emptyMessage = 'No records match the current filters.',
  heightClass = 'h-[248px]',
  children,
}: {
  title: string;
  description: string;
  badge?: React.ReactNode;
  footerHint?: string;
  footerAction?: React.ReactNode;
  hasData: boolean;
  emptyMessage?: string;
  heightClass?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="surface-raised tactile-card flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
            {title}
          </h3>
          <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-0.5">
            {description}
          </p>
        </div>
        {badge && <div className="flex-shrink-0">{badge}</div>}
      </div>

      <div className={`${heightClass} w-full relative flex items-center justify-center`}>
        {!hasData ? (
          <EmptyState
            icon={<BarChart3 className="w-[18px] h-[18px]" strokeWidth={1.6} />}
            title="No data available"
            description={emptyMessage}
            className="w-full h-full !py-6"
          />
        ) : (
          children
        )}
      </div>

      {(footerHint || footerAction) && (
        <div className="pt-3 relative flex items-center justify-between gap-3 text-[var(--text-meta)] leading-[var(--leading-meta)] text-[var(--ink-10)]">
          <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
          <span>{footerHint}</span>
          {footerAction}
        </div>
      )}
    </div>
  );
}

export function ChartTooltipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="surface-overlay bg-[var(--overlay)] text-[var(--ink-12)] px-3 py-2 rounded-[var(--radius-container)] shadow-[var(--shadow-menu)] text-[var(--text-body)] leading-[var(--leading-body)]">
      {children}
    </div>
  );
}
