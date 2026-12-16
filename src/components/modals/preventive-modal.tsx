'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, PreventiveSchedule, ScheduleFrequency, User } from '@/types';
import { CalendarClock, AlertCircle } from 'lucide-react';
import { FormModal } from './form-modal';

interface CreatePreventiveFormProps {
  onSuccess?: (created: PreventiveSchedule) => void | Promise<void>;
  onCancel?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

export function CreatePreventiveForm({
  onSuccess,
  onCancel,
  onSubmittingChange,
}: CreatePreventiveFormProps) {
  const { user, isSupervisor } = useAuth();
  const { t } = useLanguage();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [equipmentId, setEquipmentId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<ScheduleFrequency>('monthly');
  const [nextDueDate, setNextDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [eq, users] = await Promise.all([
        dataProvider.getEquipment(),
        dataProvider.getUsers(),
      ]);
      if (!active) return;

      setEquipmentList(eq);
      const engs = users.filter((u) => u.role === 'engineer' && u.is_active);
      setEngineers(engs);

      if (eq.length > 0) setEquipmentId((prev) => prev || eq[0].id);
      if (engs.length > 0) setAssignedTo((prev) => prev || engs[0].id);
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const setSubmittingState = (val: boolean) => {
    setSubmitting(val);
    onSubmittingChange?.(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user || !isSupervisor) {
      setError('Access Denied: Only Supervisors are authorized to manage Preventive Schedules.');
      return;
    }

    if (!equipmentId || !assignedTo || !title.trim() || !nextDueDate) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    setSubmittingState(true);
    try {
      const created = await dataProvider.createPreventiveSchedule({
        equipment_id: equipmentId,
        assigned_to: assignedTo,
        created_by: user.id,
        title: title.trim(),
        description: description.trim() || null,
        frequency,
        next_due_date: nextDueDate,
        status: 'scheduled',
      });

      setSubmittingState(false);
      await onSuccess?.(created);
    } catch (err: any) {
      setError(err?.message || 'Failed to create preventive schedule');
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
          {t('Facilities Equipment *', 'Peralatan Fasiliti *')}
        </label>
        <select
          value={equipmentId}
          onChange={(e) => setEquipmentId(e.target.value)}
          required
          className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
        >
          {equipmentList.map((eq) => (
            <option key={eq.id} value={eq.id}>
              {eq.name} — {eq.equipment_type} ({eq.location})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          {t('Preventive Routine Title *', 'Tajuk Rutin Pencegahan *')}
        </label>
        <input
          type="text"
          placeholder={t(
            'e.g. Monthly AHU Filter & Air Compressor Moisture Drain Check',
            'cth. Pemeriksaan Bulanan Penapis AHU & Saliran Air Pemampat Udara'
          )}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            {t('Routine Frequency *', 'Kekerapan Rutin *')}
          </label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as ScheduleFrequency)}
            className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
          >
            <option value="weekly">{t('Weekly Routine', 'Rutin Mingguan')}</option>
            <option value="monthly">{t('Monthly Routine', 'Rutin Bulanan')}</option>
            <option value="quarterly">{t('Quarterly Routine', 'Rutin Suku Tahun')}</option>
            <option value="yearly">{t('Yearly Overhaul', 'Servis Tahunan')}</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            {t('Next Due Date *', 'Tarikh Akhir Seterusnya *')}
          </label>
          <input
            type="date"
            value={nextDueDate}
            onChange={(e) => setNextDueDate(e.target.value)}
            required
            className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          {t('Assigned Responsible Engineer *', 'Jurutera Bertanggungjawab *')}
        </label>
        <select
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          required
          className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-[#C9A55C] outline-none"
        >
          {engineers.map((eng) => (
            <option key={eng.id} value={eng.id}>
              {eng.full_name} ({eng.email})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          {t('Servicing Procedure Checklist & Notes', 'Senarai Semak Prosedur Servis & Nota')}
        </label>
        <textarea
          rows={4}
          placeholder={t(
            'Inspection checklist, lubricant specifications, filter replacement steps...',
            'Senarai semak pemeriksaan, spesifikasi pelincir, langkah penggantian penapis...'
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
            ? t('Creating Schedule...', 'Mencipta Jadual...')
            : t('Save PM Schedule', 'Simpan Jadual PM')}
        </button>
      </div>
    </form>
  );
}

interface CreatePreventiveModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (created: PreventiveSchedule) => void | Promise<void>;
}

export function CreatePreventiveModal({ open, onClose, onCreated }: CreatePreventiveModalProps) {
  const { t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      open={open}
      onClose={onClose}
      disableClose={submitting}
      title={t('Create Preventive Schedule', 'Cipta Jadual Penyelenggaraan Pencegahan')}
      subtitle={t(
        'Schedule recurring facilities equipment servicing routines',
        'Jadualkan rutin servis berkala bagi peralatan fasiliti'
      )}
      icon={<CalendarClock className="w-4 h-4" aria-hidden="true" />}
    >
      <CreatePreventiveForm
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
