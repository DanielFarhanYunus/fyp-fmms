'use client';

import React, { useState, useEffect } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, RequestPriority } from '@/types';
import { useRouter } from 'next/navigation';
import { Upload, ArrowLeft, X, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function NewMaintenanceRequestPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [equipmentId, setEquipmentId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<RequestPriority>('medium');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEq() {
      const eq = await dataProvider.getEquipment();
      setEquipmentList(eq);
      if (eq.length > 0) setEquipmentId(eq[0].id);
    }
    loadEq();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      setError('You must be signed in to submit a request.');
      return;
    }
    if (!equipmentId || !title.trim() || !description.trim()) {
      setError('Please fill in Equipment, Title, and Description.');
      return;
    }

    setSubmitting(true);
    try {
      let imageStoragePath: string | undefined = undefined;
      if (selectedFile) {
        imageStoragePath = `request-images/${Date.now()}-${selectedFile.name.replace(/\s+/g, '_')}`;
      }

      await dataProvider.createMaintenanceRequest(
        {
          reporter_id: user.id,
          equipment_id: equipmentId,
          title: title.trim(),
          description: description.trim(),
          priority,
        },
        imageStoragePath
      );

      router.push('/requests');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit request');
      setSubmitting(false);
    }
  };

  return (
    <Shell>
      <Header
        title="Submit Maintenance Request"
        subtitle="Log a semiconductor equipment abnormality or breakdown incident."
        actions={
          <Link href="/requests" className="tactile-btn-secondary">
            <ArrowLeft className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to requests</span>
          </Link>
        }
      />

      <div className="w-full max-w-[620px] mx-auto px-5 sm:px-6 pt-6 pb-16">
        <div className="surface-raised tactile-card space-y-6">
          <div>
            <h2 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium">
              Incident details
            </h2>
            <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--ink-11)] mt-0.5">
              Select the affected machine and describe symptoms clearly for review.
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
              <label htmlFor="req-equipment" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Semiconductor equipment
              </label>
              <select
                id="req-equipment"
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
              <label htmlFor="req-title" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Issue summary
              </label>
              <input
                id="req-title"
                type="text"
                placeholder="Wire bonder capillary misfiring on leadframe index 4"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="tactile-well"
              />
            </div>

            <div>
              <span className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Priority
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(['low', 'medium', 'high'] as RequestPriority[]).map((p) => {
                  const selected = priority === p;
                  const dotColor =
                    p === 'high' ? 'var(--red-9)' : p === 'medium' ? 'var(--amber-9)' : 'var(--ink-8)';
                  return (
                    <label
                      key={p}
                      className={`h-[var(--control-h)] px-3 rounded-[var(--radius-control)] cursor-pointer transition-colors flex items-center justify-center gap-2 text-[var(--text-body)] capitalize ${
                        selected
                          ? 'bg-[var(--ink-3)] dark:bg-[var(--ink-4)] ring-[0.5px] ring-[var(--ink-8)] text-[var(--ink-12)]'
                          : 'bg-[var(--ink-2)] hover:bg-[var(--ink-3)] text-[var(--ink-11)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={p}
                        checked={selected}
                        onChange={() => setPriority(p)}
                        className="sr-only"
                      />
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }} aria-hidden="true" />
                      <span>{p}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="req-desc" className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Incident description
              </label>
              <textarea
                id="req-desc"
                rows={4}
                placeholder="Describe symptoms, alarm codes, and cleanroom impact…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="tactile-textarea"
              />
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[var(--text-body)] text-[var(--ink-12)]">
                  Equipment photo <span className="text-[var(--ink-10)]">(optional)</span>
                </span>
              </div>

              {!previewUrl ? (
                <label className="rounded-[var(--radius-container)] border-[0.5px] border-dashed border-[var(--line)] hover:border-[var(--ink-8)] bg-[var(--ink-2)] p-6 flex flex-col items-center justify-center cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-[var(--ink-9)] mb-2" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-[var(--text-body)] text-[var(--ink-12)]">
                    Select photo to attach
                  </span>
                  <span className="text-[var(--text-meta)] text-[var(--ink-10)] mt-0.5">
                    JPEG or PNG up to 10 MB
                  </span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                </label>
              ) : (
                <div className="rounded-[var(--radius-container)] bg-[var(--ink-2)] ring-[0.5px] ring-[var(--line)] p-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={previewUrl}
                      alt="Upload preview"
                      className="w-14 h-14 object-cover rounded-[var(--radius-control)] ring-[0.5px] ring-[var(--line)]"
                    />
                    <div className="min-w-0">
                      <p className="text-[var(--text-body)] text-[var(--ink-12)] truncate">
                        {selectedFile?.name}
                      </p>
                      <p className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                        {selectedFile ? (selectedFile.size / 1024).toFixed(1) : 0} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="Remove image"
                    className="w-7 h-7 rounded-[var(--radius-control)] inline-flex items-center justify-center text-[var(--ink-10)] hover:text-[var(--red-11)] hover:bg-[var(--ink-3)] touch-target"
                  >
                    <X className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
              <Link href="/requests" className="tactile-btn-secondary w-full sm:w-auto">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="tactile-btn-primary w-full sm:w-auto">
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                    <span>Submitting…</span>
                  </>
                ) : (
                  <span>Submit request</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
