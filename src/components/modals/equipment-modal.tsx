'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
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
  const { t } = useLanguage();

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
          {t('Equipment Tag / Name *', 'Tag / Nama Peralatan *')}
        </label>
        <input
          type="text"
          placeholder={t('e.g. Chiller CH-02 or Air Compressor AC-01', 'cth. Chiller CH-02 atau Pemampat Udara AC-01')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            {t('Equipment Type *', 'Jenis Peralatan *')}
          </label>
          <select
            value={equipmentType}
            onChange={(e) => setEquipmentType(e.target.value)}
            className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
          >
            {COMMON_SEMICONDUCTOR_TYPES.map((typeName) => (
              <option key={typeName} value={typeName}>
                {typeName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            {t('Initial Condition *', 'Keadaan Awal *')}
          </label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
            className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
          >
            <option value="good">{t('Good (Fully Operational)', 'Baik (Beroperasi Sepenuhnya)')}</option>
            <option value="fair">{t('Fair (Operable with Wear)', 'Sederhana (Beroperasi dengan Haus Kecil)')}</option>
            <option value="poor">{t('Poor (Requires Attention)', 'Rosak (Perlu Perhatian)')}</option>
            <option value="out_of_service">{t('Out of Service (Lockout)', 'Luar Perkhidmatan (Dikunci)')}</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          {t('Plant Location / Area *', 'Lokasi Kilang / Kawasan *')}
        </label>
        <input
          type="text"
          placeholder={t('e.g. Substation Utama, Bilik Loji, Control Room', 'cth. Substation Utama, Bilik Loji, Bilik Kawalan')}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          {t('Technical Specifications & Notes', 'Spesifikasi Teknikal & Nota')}
        </label>
        <textarea
          rows={3}
          placeholder={t(
            'Capacity ratings, operating temperatures, supplier details, maintenance guidelines...',
            'Kadar kapasiti, suhu operasi, butiran pembekal, panduan penyelenggaraan...'
          )}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none leading-relaxed"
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
            {t('Cancel', 'Batal')}
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 bg-[#C9A55C] hover:bg-[#B69147] text-[#0B1F3F] text-xs font-bold rounded-lg shadow-xs transition disabled:opacity-50"
        >
          {submitting
            ? t('Registering...', 'Mendaftar...')
            : t('Register Equipment', 'Daftar Peralatan')}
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
  const { t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      open={open}
      onClose={onClose}
      disableClose={submitting}
      title={t('Register New Facilities Equipment', 'Daftar Peralatan Fasiliti Baharu')}
      subtitle={t(
        'Add a facilities equipment unit to the plant maintenance registry',
        'Tambah unit peralatan fasiliti ke dalam daftar penyelenggaraan kilang'
      )}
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
