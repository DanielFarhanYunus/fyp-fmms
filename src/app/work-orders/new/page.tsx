'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, User } from '@/types';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Wrench, ArrowLeft, AlertCircle, PlusCircle } from 'lucide-react';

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

      // Default due date: 3 days from now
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
      setError('Access Denied: Only Supervisors are authorized to create and assign Work Orders.');
      return;
    }

    if (!equipmentId || !assignedTo || !title.trim() || !dueDate) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await dataProvider.createWorkOrder(
        {
          request_id: prefilledRequestId || null,
          equipment_id: equipmentId,
          assigned_to: assignedTo,
          title: `[DEMO] ${title.trim()}`,
          description: description.trim() || null,
          due_date: new Date(dueDate).toISOString(),
        },
        user.id
      );

      router.push(`/work-orders/${created.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to create work order');
      setSubmitting(false);
    }
  };

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Create Corrective Work Order"
        subtitle="Supervisor Work Order Generation & Engineer Assignment"
        actions={
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Work Orders
          </Link>
        }
      />

      <div className="p-6 max-w-3xl">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Corrective Maintenance Assignment</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Work orders are exclusively for corrective repairs (incident or defect driven). Preventive maintenance is scheduled separately.
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {prefilledRequestId && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
                <span className="font-bold">Linking Incident Request ID:</span>{' '}
                <span className="font-mono">{prefilledRequestId}</span>
              </div>
            )}

            {/* Equipment */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Semiconductor Machine / Equipment *
              </label>
              <select
                value={equipmentId}
                onChange={(e) => setEquipmentId(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
              >
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name.replace('[DEMO] ', '')} — {eq.equipment_type} ({eq.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Assignee (Engineer) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Assigned Maintenance Engineer *
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
              >
                {engineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.full_name.replace('[DEMO] ', '')} ({eng.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Work Order Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Clean and recalibrate Test Handler DUT site 2 contactors"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Target Completion Due Date *
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            {/* Description / Instructions */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Maintenance Instructions & Scope of Work
              </label>
              <textarea
                rows={4}
                placeholder="Detailed technical procedure, cleanroom safety protocols, lockout-tagout instructions, required tools and calibration metrics..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg p-3 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                href="/work-orders"
                className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
              >
                {submitting ? 'Creating Work Order...' : 'Create & Assign Work Order'}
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
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading form...</div>}>
      <NewWorkOrderContent />
    </Suspense>
  );
}

