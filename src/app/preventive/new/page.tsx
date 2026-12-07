'use client';

import React, { useState, useEffect } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, User, ScheduleFrequency } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function NewPreventiveSchedulePage() {
  const { user, isSupervisor } = useAuth();
  const router = useRouter();

  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [equipmentId, setEquipmentId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<ScheduleFrequency>('monthly');
  const [nextDueDate, setNextDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      const [eq, users] = await Promise.all([
        dataProvider.getEquipment(),
        dataProvider.getUsers(),
      ]);

      setEquipmentList(eq);
      const engs = users.filter((u) => u.role === 'engineer' && u.is_active);
      setEngineers(engs);

      if (eq.length > 0) setEquipmentId(eq[0].id);
      if (engs.length > 0) setAssignedTo(engs[0].id);

      const d = new Date();
      d.setDate(d.getDate() + 7);
      setNextDueDate(d.toISOString().split('T')[0]);
    }
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user || !isSupervisor) {
      setError('Only active Supervisors can manage preventive schedules.');
      return;
    }

    if (!equipmentId || !assignedTo || !title.trim() || !nextDueDate) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      await dataProvider.createPreventiveSchedule({
        equipment_id: equipmentId,
        assigned_to: assignedTo,
        created_by: user.id,
        title: title.trim(),
        description: description.trim() || null,
        frequency,
        next_due_date: nextDueDate,
        status: 'scheduled',
      });

      router.push('/preventive');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create preventive schedule');
      setSubmitting(false);
    }
  };

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="New Preventive Schedule"
        subtitle="Set up a calendar-driven preventive routine for semiconductor equipment."
        actions={
          <Link href="/preventive" className="tactile-btn-secondary">
            <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to schedules</span>
          </Link>
        }
      />

      <div className="w-full max-w-[620px] mx-auto px-5 sm:px-6 pt-6 pb-16">
        <div className="surface-raised tactile-card space-y-6">
          <div>
            <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Routine configuration
            </h2>
            <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-0.5">
              Establishes scheduled proactive checks to keep cleanroom machinery compliant.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] bg-[var(--red-3)] text-[var(--red-11)] ring-[0.5px] ring-[var(--red-6)] p-3 text-[var(--text-body)]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="pm-eq" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Semiconductor equipment
              </label>
              <select
                id="pm-eq"
                value={equipmentId}
                onChange={(e) => setEquipmentId(e.target.value)}
                required
                className="tactile-well"
              >
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name} · {eq.equipment_type} ({eq.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pm-title" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Routine title
              </label>
              <input
                id="pm-title"
                type="text"
                placeholder="Monthly oven exhaust damper and HEPA velocity test"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="tactile-well"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pm-freq" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                  Frequency
                </label>
                <select
                  id="pm-freq"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as ScheduleFrequency)}
                  className="tactile-well"
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div>
                <label htmlFor="pm-due" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                  Next due date
                </label>
                <input
                  id="pm-due"
                  type="date"
                  value={nextDueDate}
                  onChange={(e) => setNextDueDate(e.target.value)}
                  required
                  className="tactile-well"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pm-assignee" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Assigned engineer
              </label>
              <select
                id="pm-assignee"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                required
                className="tactile-well"
              >
                {engineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.full_name} ({eng.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pm-notes" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Servicing checklist <span className="text-[var(--ink-10)]">(optional)</span>
              </label>
              <textarea
                id="pm-notes"
                rows={4}
                placeholder="Calibration tolerances, sensor cleaning steps, and filter checks…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="tactile-textarea"
              />
            </div>

            <div className="pt-4 relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
              <Link href="/preventive" className="tactile-btn-secondary w-full sm:w-auto">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="tactile-btn-primary w-full sm:w-auto">
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <span>Save schedule</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
