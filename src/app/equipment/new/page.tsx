'use client';

import React, { useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { EquipmentCondition } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';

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
      setError('Only active Supervisors are authorized to add equipment.');
      return;
    }

    if (!name.trim() || !equipmentType || !location.trim()) {
      setError('Please fill in Name, Type, and Location.');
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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to register equipment');
      setSubmitting(false);
    }
  };

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Register Equipment"
        subtitle="Add a semiconductor production machine to the AMKOR registry."
        actions={
          <Link href="/equipment" className="tactile-btn-secondary">
            <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to registry</span>
          </Link>
        }
      />

      <div className="w-full max-w-[620px] mx-auto px-5 sm:px-6 pt-6 pb-16">
        <div className="surface-raised tactile-card space-y-6">
          <div>
            <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Machine specifications
            </h2>
            <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-0.5">
              Equipment records link incident requests, corrective work orders, and PM history.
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
              <label htmlFor="eq-name" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Equipment tag / name
              </label>
              <input
                id="eq-name"
                type="text"
                placeholder="Wire Bonder WB-14"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="tactile-well"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="eq-type" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                  Equipment type
                </label>
                <select
                  id="eq-type"
                  value={equipmentType}
                  onChange={(e) => setEquipmentType(e.target.value)}
                  className="tactile-well"
                >
                  {COMMON_SEMICONDUCTOR_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="eq-cond" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                  Initial condition
                </label>
                <select
                  id="eq-cond"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
                  className="tactile-well"
                >
                  <option value="good">Good (Operational)</option>
                  <option value="fair">Fair (Minor wear)</option>
                  <option value="poor">Poor (Needs attention)</option>
                  <option value="out_of_service">Out of service (Lockout)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="eq-loc" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Factory location
              </label>
              <input
                id="eq-loc"
                type="text"
                placeholder="Cleanroom Bay 2, Line 3"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="tactile-well"
              />
            </div>

            <div>
              <label htmlFor="eq-desc" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Technical notes <span className="text-[var(--ink-10)]">(optional)</span>
              </label>
              <textarea
                id="eq-desc"
                rows={3}
                placeholder="Capacity ratings, process temperatures, and maintenance guidelines…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="tactile-textarea"
              />
            </div>

            <div className="pt-4 relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
              <Link href="/equipment" className="tactile-btn-secondary w-full sm:w-auto">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="tactile-btn-primary w-full sm:w-auto">
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                    <span>Registering…</span>
                  </>
                ) : (
                  <span>Register equipment</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
