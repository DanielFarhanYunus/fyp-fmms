'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { AlertTriangle, RefreshCw, UserCheck } from 'lucide-react';

export function DemoBanner() {
  const { user, quickLogin, logout } = useAuth();

  const handleResetData = () => {
    if (confirm('Reset all demo data back to initial seed?')) {
      dataProvider.resetToDemoSeed();
      window.location.reload();
    }
  };

  return (
    <div className="bg-amber-500 text-amber-950 px-4 py-1.5 text-xs font-medium border-b border-amber-600 flex flex-wrap items-center justify-between gap-2 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 font-bold tracking-wide uppercase bg-amber-950 text-amber-200 px-1.5 py-0.5 rounded text-[10px]">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          FYP DEMO
        </span>
        <span>
          Facility Maintenance Management System for <strong>AMKOR Technology Malaysia</strong> (Telok Panglima Garang). All records are simulated <strong>DEMO</strong> data.
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-amber-400/60 px-2 py-0.5 rounded">
          <UserCheck className="w-3 h-3 text-amber-900" />
          <span className="text-[11px]">Quick Switch:</span>
          <button
            onClick={() => quickLogin('supervisor')}
            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition ${
              user?.role === 'supervisor'
                ? 'bg-amber-950 text-white'
                : 'bg-white/80 hover:bg-white text-amber-950'
            }`}
          >
            Supervisor
          </button>
          <button
            onClick={() => quickLogin('engineer', 0)}
            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition ${
              user?.role === 'engineer' && user.email.includes('engineer1')
                ? 'bg-amber-950 text-white'
                : 'bg-white/80 hover:bg-white text-amber-950'
            }`}
          >
            Eng. Tan
          </button>
          <button
            onClick={() => quickLogin('engineer', 1)}
            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition ${
              user?.role === 'engineer' && user.email.includes('engineer2')
                ? 'bg-amber-950 text-white'
                : 'bg-white/80 hover:bg-white text-amber-950'
            }`}
          >
            Eng. Siti
          </button>
        </div>

        <button
          onClick={handleResetData}
          title="Reset database store to default seed"
          className="flex items-center gap-1 bg-amber-950/10 hover:bg-amber-950/20 px-2 py-0.5 rounded transition text-amber-950 font-semibold"
        >
          <RefreshCw className="w-3 h-3" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
