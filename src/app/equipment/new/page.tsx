'use client';

import React, { useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { EquipmentCondition } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Cpu, ArrowLeft, AlertCircle } from 'lucide-react';

const COMMON_SEMICONDUCTOR_TYPES = [
  'Test Handler',
  'Oven / Curing Oven',
  'Wire Bonder',
  'Die Attach Machine',
  'Molding Machine',
  'Plating Line',
  'Automated Optical Inspection (AOI)',
  'Compressor / Chiller',
  'Wafer Dicer',
  'Laser Marker',
];

export default function NewEquipmentPage() {
  const { isSupervisor } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [equipmentType, setEquipmentType] = useState(COMMON_SEMICONDUCTOR_TYPES[0]);
  const [location, setLocation] = useState('');
  const [condition, setCondition] = useState<EquipmentCondition>('good');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupervisor) {
      setError('Access Denied: Only Supervisors are authorized to manage Equipment.');
      return;
    }

    if (!name.trim() || !equipmentType || !location.trim()) {
      setError('Please fill in Name, Equipment Type, and Location.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await dataProvider.createEquipment({
        name: name.trim(),
        equipment_type: equipmentType,
        location: location.trim(),
        condition,
        description: description.trim() || null,
      });

      router.push(`/equipment/${created.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to add equipment');
      setSubmitting(false);
    }
  };

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Register New Semiconductor Equipment"
        subtitle="Add a cleanroom machine to the factory maintenance inventory"
        actions={
          <Link
            href="/equipment"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Catalog
          </Link>
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Machine Registration Form</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Equipment is the primary maintained entity in AMKOR (no school buildings, no separate asset hierarchies).
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Equipment Name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Equipment Tag / Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Wire Bonder WB-14 or Curing Oven CO-05"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* Type & Condition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Semiconductor Equipment Type *
                </label>
                <select
                  value={equipmentType}
                  onChange={(e) => setEquipmentType(e.target.value)}
                  className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  {COMMON_SEMICONDUCTOR_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Initial Condition *
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
                  className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="good">Good (Fully Operational)</option>
                  <option value="fair">Fair (Operable with Wear)</option>
                  <option value="poor">Poor (Requires Attention)</option>
                  <option value="out_of_service">Out of Service (Lockout)</option>
                </select>
              </div>
            </div>

            {/* Factory Location */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Factory Location / Production Area *
              </label>
              <input
                type="text"
                placeholder="e.g. Cleanroom Bay 2, Line 3 or Sub-Assembly Hall A"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Technical Specifications &amp; Notes
              </label>
              <textarea
                rows={3}
                placeholder="Capacity ratings, process temperatures, supplier details, maintenance guidelines..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link
                href="/equipment"
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
              >
                {submitting ? 'Registering...' : 'Register Equipment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
