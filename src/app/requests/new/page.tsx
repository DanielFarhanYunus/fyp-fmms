'use client';

import React, { useState, useEffect } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, RequestPriority } from '@/types';
import { useRouter } from 'next/navigation';
import {
  ClipboardList,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  X,
} from 'lucide-react';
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
      setError('Please fill in all required fields (Equipment, Title, and Description).');
      return;
    }

    setSubmitting(true);
    try {
      let imageStoragePath: string | undefined = undefined;
      if (selectedFile) {
        // Simulated or real Supabase storage path
        imageStoragePath = `request-images/${Date.now()}-${selectedFile.name.replace(/\s+/g, '_')}`;
      }

      await dataProvider.createMaintenanceRequest(
        {
          reporter_id: user.id,
          equipment_id: equipmentId,
          title: `[DEMO] ${title.trim()}`,
          description: description.trim(),
          priority,
        },
        imageStoragePath
      );

      router.push('/requests');
    } catch (err: any) {
      setError(err?.message || 'Failed to submit request');
      setSubmitting(false);
    }
  };

  return (
    <Shell>
      <Header
        title="Submit Maintenance Request"
        subtitle="Log a semiconductor equipment abnormality or repair request"
        actions={
          <Link
            href="/requests"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Requests
          </Link>
        }
      />

      <div className="p-6 max-w-3xl">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Equipment Incident Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Please specify the semiconductor machine and describe the failure mode clearly for the maintenance team.
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Equipment Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Target Semiconductor Equipment *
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

            {/* Request Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Issue Summary / Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Wire bonder capillary misfiring on leadframe index 4"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Urgency / Priority *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['low', 'medium', 'high'] as RequestPriority[]).map((p) => (
                  <label
                    key={p}
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-bold uppercase cursor-pointer transition ${
                      priority === p
                        ? p === 'high'
                          ? 'bg-rose-50 border-rose-500 text-rose-800'
                          : p === 'medium'
                          ? 'bg-amber-50 border-amber-500 text-amber-800'
                          : 'bg-slate-100 border-slate-500 text-slate-800'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={p}
                      checked={priority === p}
                      onChange={() => setPriority(p)}
                      className="sr-only"
                    />
                    <span>{p}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Detailed Incident Description *
              </label>
              <textarea
                rows={4}
                placeholder="Describe symptoms, alarm codes, error messages, and immediate impacts on cleanroom production..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-lg p-3 text-slate-900 focus:ring-2 focus:ring-emerald-600 outline-none leading-relaxed"
              />
            </div>

            {/* Optional Image Upload */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Equipment Photo (OPTIONAL)
                </label>
                <span className="text-[11px] text-emerald-700 font-medium">
                  Not required — request can be logged without photo
                </span>
              </div>

              {!previewUrl ? (
                <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50/50 hover:bg-emerald-50/20">
                  <Upload className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-semibold text-slate-700">
                    Click to select photo or drag here
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    JPEG, PNG up to 10MB (stored in Supabase Storage bucket <code>request-images</code>)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100 p-2 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Thumbnail preview */}
                    <img
                      src={previewUrl}
                      alt="Upload preview"
                      className="w-16 h-16 object-cover rounded-lg border border-slate-300"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        {selectedFile?.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {selectedFile ? (selectedFile.size / 1024).toFixed(1) : 0} KB &bull; Ready for upload
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                href="/requests"
                className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-xs transition disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Maintenance Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
