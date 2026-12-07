'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, EquipmentCondition } from '@/types';
import { Cpu, AlertCircle } from 'lucide-react';
import { FormModal } from './form-modal';

export const COMMON_SEMICONDUCTOR_TYPES = [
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

interface CreateEquipmentFormProps {
  onSuccess?: (created: Equipment) => void | Promise<void>;
  onCancel?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

export function CreateEquipmentForm({
  onSuccess,
  onCancel,
  onSubmittingChange,
}: CreateEquipmentFormProps) {
  const { isSupervisor } = useAuth();

  const [name, setName] = useState('');
  const [equipmentType, setEquipmentType] = useState(COMMON_SEMICONDUCTOR_TYPES[0]);
  const [location, setLocation] = useState('');
  const [condition, setCondition] = useState<EquipmentCondition>('good');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setSubmittingState = (val: boolean) => {
    setSubmitting(val);
    onSubmittingChange?.(val);
  };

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

    setSubmittingState(true);
    try {
      const created = await dataProvider.createEquipment({
        name: name.trim(),
        equipment_type: equipmentType,
        location: location.trim(),
        condition,
        description: description.trim() || null,
      });

      setSubmittingState(false);
      await onSuccess?.(created);
    } catch (err: any) {
      setError(err?.message || 'Failed to add equipment');
      setSubmittingState(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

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
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
        >
          {submitting ? 'Registering...' : 'Register Equipment'}
        </button>
      </div>
    </form>
  );
}

interface CreateEquipmentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (created: Equipment) => void | Promise<void>;
}

export function CreateEquipmentModal({ open, onClose, onCreated }: CreateEquipmentModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      open={open}
      onClose={onClose}
      disableClose={submitting}
      title="Register New Semiconductor Equipment"
      subtitle="Add a cleanroom machine to the factory maintenance inventory"
      icon={<Cpu className="w-4 h-4" aria-hidden="true" />}
    >
      <CreateEquipmentForm
        onSubmittingChange={setSubmitting}
        onCancel={onClose}
        onSuccess={async (created) => {
          onClose();
          await onCreated?.(created);
        }}
      />
    </FormModal>
  );
}
