'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, User, WorkOrder } from '@/types';
import { Wrench, AlertCircle } from 'lucide-react';
import { FormModal } from './form-modal';

interface CreateWorkOrderFormProps {
  initialRequestId?: string;
  initialEquipmentId?: string;
  initialTitle?: string;
  onSuccess?: (created: WorkOrder) => void | Promise<void>;
  onCancel?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

export function CreateWorkOrderForm({
  initialRequestId = '',
  initialEquipmentId = '',
  initialTitle = '',
  onSuccess,
  onCancel,
  onSubmittingChange,
}: CreateWorkOrderFormProps) {
  const { user, isSupervisor } = useAuth();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [equipmentId, setEquipmentId] = useState(initialEquipmentId);
  const [assignedTo, setAssignedTo] = useState('');
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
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

      if (engs.length > 0) setAssignedTo((prev) => prev || engs[0].id);
      if (initialEquipmentId) {
        setEquipmentId(initialEquipmentId);
      } else if (eq.length > 0) {
        setEquipmentId((prev) => prev || eq[0].id);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [initialEquipmentId]);

  const setSubmittingState = (val: boolean) => {
    setSubmitting(val);
    onSubmittingChange?.(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user || !isSupervisor) {
      setError('Access Denied: Only Supervisors are authorized to create and assign Work Orders.');
      return;
    }

    if (!equipmentId || !assignedTo || !title.trim() || !dueDate) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    setSubmittingState(true);
    try {
      const created = await dataProvider.createWorkOrder(
        {
          request_id: initialRequestId || null,
          equipment_id: equipmentId,
          assigned_to: assignedTo,
          title: title.trim(),
          description: description.trim() || null,
          due_date: new Date(dueDate).toISOString(),
        },
        user.id
      );

      setSubmittingState(false);
      await onSuccess?.(created);
    } catch (err: any) {
      setError(err?.message || 'Failed to create work order');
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

      {initialRequestId && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-emerald-900 dark:text-emerald-200">
          <span className="font-bold">Linking Incident Request ID:</span>{' '}
          <span className="font-mono break-all">{initialRequestId}</span>
        </div>
      )}

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          Semiconductor Machine / Equipment *
        </label>
        <select
          value={equipmentId}
          onChange={(e) => setEquipmentId(e.target.value)}
          required
          className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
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
          Assigned Maintenance Engineer *
        </label>
        <select
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          required
          className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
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
          Work Order Title *
        </label>
        <input
          type="text"
          placeholder="e.g. Clean and recalibrate Test Handler DUT site 2 contactors"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          Target Completion Due Date *
        </label>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          Maintenance Instructions &amp; Scope of Work
        </label>
        <textarea
          rows={4}
          placeholder="Detailed technical procedure, cleanroom safety protocols, lockout-tagout instructions, required tools and calibration metrics..."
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
          {submitting ? 'Creating Work Order...' : 'Create & Assign Work Order'}
        </button>
      </div>
    </form>
  );
}

interface CreateWorkOrderModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (created: WorkOrder) => void | Promise<void>;
  initialRequestId?: string;
  initialEquipmentId?: string;
  initialTitle?: string;
}

export function CreateWorkOrderModal({
  open,
  onClose,
  onCreated,
  initialRequestId,
  initialEquipmentId,
  initialTitle,
}: CreateWorkOrderModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      open={open}
      onClose={onClose}
      disableClose={submitting}
      title="Create Corrective Work Order"
      subtitle="Supervisor Work Order Generation & Engineer Assignment"
      icon={<Wrench className="w-4 h-4" aria-hidden="true" />}
    >
      <CreateWorkOrderForm
        initialRequestId={initialRequestId}
        initialEquipmentId={initialEquipmentId}
        initialTitle={initialTitle}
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
