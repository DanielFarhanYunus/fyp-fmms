'use client';

import React from 'react';
import { useTheme } from '@/lib/theme-context';
import { SegmentedToggle } from '@/components/ui/tactile';
import { Sun, Moon } from 'lucide-react';

export function DemoBanner() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="bg-[var(--ground)] text-[var(--ink-11)] px-4 py-2 text-[var(--text-meta)] flex items-center justify-between gap-2 relative">
      <span>AMKOR Technology Malaysia · Facility Maintenance Management System</span>
      <SegmentedToggle
        value={theme}
        onChange={setTheme}
        ariaLabel="Theme switcher"
        options={[
          { value: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" strokeWidth={1.8} /> },
          { value: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" strokeWidth={1.8} /> },
        ]}
      />
      <div className="absolute inset-x-0 bottom-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
    </div>
  );
}
