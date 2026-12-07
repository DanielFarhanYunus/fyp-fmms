'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, User } from '@/types';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';

function NewWorkOrderContent() {
  const { user, isSupervisor } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const prefilledRequestId = searchParams.get('requestId') || '';
  const prefilledEquipmentId = searchParams.get('equipmentId') || '';

  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);

  const [equipmentId, setEquipmentId] = useState(prefilledEquipmentId);
  const [assignedTo, setAssignedTo] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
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

      if (engs.length > 0) setAssignedTo(engs[0].id);
      if (!equipmentId && eq.length > 0) setEquipmentId(eq[0].id);

      const d = new Date();
      d.setDate(d.getDate() + 3);
      setDueDate(d.toISOString().split('T')[0]);
    }
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user || !isSupervisor) {
      setError('Only active Supervisors can create and assign work orders.');
      return;
    }

    if (!equipmentId || !assignedTo || !title.trim() || !dueDate) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await dataProvider.createWorkOrder(
        {
          request_id: prefilledRequestId || null,
          equipment_id: equipmentId,
          assigned_to: assignedTo,
          title: title.trim(),
          description: description.trim() || null,
          due_date: new Date(dueDate).toISOString(),
        },
        user.id
      );

      router.push(`/work-orders/${created.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create work order');
      setSubmitting(false);
    }
  };

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Create Work Order"
        subtitle="Issue a corrective maintenance task and assign an Engineer."
        actions={
          <Link href="/work-orders" className="tactile-btn-secondary">
            <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to work orders</span>
          </Link>
        }
      />

      <div className="w-full max-w-[620px] mx-auto px-5 sm:px-6 pt-6 pb-16">
        <div className="surface-raised tactile-card space-y-6">
          <div>
            <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Corrective maintenance assignment
            </h2>
            <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-0.5">
              Work orders track corrective repairs. Recurring preventive routines belong under Schedules.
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

          {prefilledRequestId && (
            <div className="rounded-[var(--radius-control)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-3 text-[var(--text-body)] text-[var(--ink-11)]">
              Linked request ID: <span className="font-mono text-[var(--ink-12)]">{prefilledRequestId}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="wo-equipment" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Semiconductor equipment
              </label>
              <select
                id="wo-equipment"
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
              <label htmlFor="wo-assignee" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Assigned engineer
              </label>
              <select
                id="wo-assignee"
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
              <label htmlFor="wo-title" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Work order title
              </label>
              <input
                id="wo-title"
                type="text"
                placeholder="Clean and recalibrate Test Handler DUT site 2 contactors"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="tactile-well"
              />
            </div>

            <div>
              <label htmlFor="wo-due" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Due date
              </label>
              <input
                id="wo-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="tactile-well"
              />
            </div>

            <div>
              <label htmlFor="wo-desc" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Instructions <span className="text-[var(--ink-10)]">(optional)</span>
              </label>
              <textarea
                id="wo-desc"
                rows={4}
                placeholder="Technical steps, lockout-tagout instructions, and calibration tolerances…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="tactile-textarea"
              />
            </div>

            <div className="pt-4 relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
              <Link href="/work-orders" className="tactile-btn-secondary w-full sm:w-auto">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="tactile-btn-primary w-full sm:w-auto">
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                    <span>Creating…</span>
                  </>
                ) : (
                  <span>Create &amp; assign order</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}

export default function NewWorkOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[var(--text-body)] text-[var(--ink-10)]">
          Loading form…
        </div>
      }
    >
      <NewWorkOrderContent />
    </Suspense>
  );
}
