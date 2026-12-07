'use client';

import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';

/**
 * Tactile StatusDot used inside tables and compact status summaries.
 */
export function StatusDot({
  tone,
  label,
  className,
}: {
  tone: 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'neutral';
  label: string;
  className?: string;
}) {
  const colorVar =
    tone === 'green'
      ? 'var(--green-9)'
      : tone === 'blue'
      ? 'var(--blue-9)'
      : tone === 'amber'
      ? 'var(--amber-9)'
      : tone === 'red'
      ? 'var(--red-9)'
      : tone === 'purple'
      ? 'var(--purple-9)'
      : 'var(--ink-8)';

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[var(--ink-12)] whitespace-nowrap', className)}>
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: colorVar }}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

/**
 * Segmented Pill Toggle following tactile-design §8 Selection controls.
 */
export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export function SegmentedToggle<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  fullWidth = false,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-full bg-[var(--ink-3)] overflow-hidden',
        fullWidth && 'w-full flex',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'h-[var(--control-h-pill)] px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-[var(--text-body)] leading-5 tracking-[var(--tracking-label)] font-medium select-none transition-[background-color,color,box-shadow,transform] duration-[var(--dur-hover)] ease-[var(--ease-out)] active:scale-[0.97]',
              fullWidth && 'flex-1',
              active
                ? 'bg-[var(--surface-top)] dark:bg-[var(--ink-4)] text-[var(--ink-12)] shadow-[var(--shadow-toggle)]'
                : 'text-[var(--ink-11)] hover:text-[var(--ink-12)]'
            )}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Bare centered EmptyState panel matching surfaces-and-layering §6.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-container)] bg-[var(--ink-2)] dark:ring-[0.5px] dark:ring-[var(--ink-6)] py-11 px-6 flex flex-col items-center justify-center text-center',
        className
      )}
    >
      <div className="text-[var(--ink-9)] mb-3" aria-hidden="true">
        {icon}
      </div>
      <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] font-medium">
        {title}
      </p>
      <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-10)] mt-1 max-w-md">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/**
 * Tactile Table Skeleton matching row layout without jumping.
 */
export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="tactile-table-shell surface-raised">
      <div className="divide-y-[0.5px] divide-[var(--line)]">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="h-[var(--row-h)] px-4 flex items-center gap-4">
            {Array.from({ length: columns }).map((_, cIdx) => (
              <div
                key={cIdx}
                className={cn(
                  'h-3 rounded-[var(--radius-control)] bg-[var(--ink-4)] animate-pulse',
                  cIdx === 0 ? 'w-36' : 'flex-1 max-w-[120px]'
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Desktop modal + Mobile bottom sheet wrapper adhering to surfaces-and-layering §7 & §9.
 */
export function TactileModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'default',
  preventBackdropClose = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: 'default' | 'confirm' | 'compact';
  preventBackdropClose?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const maxW =
    width === 'confirm'
      ? 'sm:max-w-[460px]'
      : width === 'compact'
      ? 'sm:max-w-[440px]'
      : 'sm:max-w-[620px]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tactile-modal-title"
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--backdrop)] backdrop-blur-[2px] transition-opacity duration-[var(--dur-swap)] ease-[var(--ease-out)]"
        onClick={() => {
          if (!preventBackdropClose) onClose();
        }}
        aria-hidden="true"
      />

      {/* Modal / Sheet Card */}
      <div
        className={cn(
          'surface-overlay relative z-[101] w-full flex flex-col max-h-[calc(100dvh-32px)] overflow-hidden',
          'bg-[var(--overlay)] shadow-[var(--shadow-modal)]',
          'rounded-t-[var(--radius-sheet)] sm:rounded-[var(--radius-container)]',
          maxW
        )}
      >
        {/* Mobile bottom sheet grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-[5px] rounded-full bg-[var(--ink-4)] shadow-[var(--shadow-button)] touch-target"
          />
        </div>

        {/* Header Band */}
        <div className="px-5 pt-5 pb-4 bg-[var(--surface-top)] dark:bg-[var(--ink-3)] relative">
          <h3
            id="tactile-modal-title"
            className="text-[var(--text-section)] sm:text-[var(--text-title)] leading-[var(--leading-section)] sm:leading-[var(--leading-title)] font-medium text-[var(--ink-12)]"
          >
            {title}
          </h3>
          {description && (
            <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-1">
              {description}
            </p>
          )}
          <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto flex-1">{children}</div>

        {/* Footer Band */}
        {footer && (
          <div className="px-5 py-3 bg-[var(--overlay)] relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
            <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
