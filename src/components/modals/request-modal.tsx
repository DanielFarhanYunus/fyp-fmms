'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { uploadRequestImage } from '@/lib/image-upload';
import { Equipment, MaintenanceRequest, RequestPriority } from '@/types';
import { ClipboardList, Upload, AlertCircle, X } from 'lucide-react';
import { FormModal } from './form-modal';

interface SubmitRequestFormProps {
  onSuccess?: (created: MaintenanceRequest) => void | Promise<void>;
  onCancel?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

export function SubmitRequestForm({
  onSuccess,
  onCancel,
  onSubmittingChange,
}: SubmitRequestFormProps) {
  const { user } = useAuth();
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
    let active = true;
    async function loadEq() {
      const eq = await dataProvider.getEquipment();
      if (!active) return;
      setEquipmentList(eq);
      if (eq.length > 0) setEquipmentId(eq[0].id);
    }
    loadEq();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const setSubmittingState = (val: boolean) => {
    setSubmitting(val);
    onSubmittingChange?.(val);
  };

  const applySelectedFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be 10MB or smaller.');
      return;
    }
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      applySelectedFile(e.target.files[0]);
    }
  };

  const handleDropFile = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      applySelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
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

    setSubmittingState(true);
    try {
      let imageStoragePath: string | undefined = undefined;
      if (selectedFile) {
        const uploaded = await uploadRequestImage(selectedFile);
        imageStoragePath = uploaded.storagePath;
      }

      const created = await dataProvider.createMaintenanceRequest(
        {
          reporter_id: user.id,
          equipment_id: equipmentId,
          title: title.trim(),
          description: description.trim(),
          priority,
        },
        imageStoragePath
      );

      setSubmittingState(false);
      await onSuccess?.(created);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit request');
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
          Target Semiconductor Equipment *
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
          Issue Summary / Title *
        </label>
        <input
          type="text"
          placeholder="e.g. Wire bonder capillary misfiring on leadframe index 4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          Urgency / Priority *
        </label>
        <div className="grid grid-cols-3 gap-3">
          {(['low', 'medium', 'high'] as RequestPriority[]).map((p) => (
            <label
              key={p}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-mono font-bold uppercase cursor-pointer transition ${
                priority === p
                  ? p === 'high'
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-300'
                    : p === 'medium'
                    ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                    : 'bg-slate-100 dark:bg-emerald-500/15 border-slate-500 dark:border-emerald-500 text-slate-800 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300'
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

      <div>
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
          Detailed Incident Description *
        </label>
        <textarea
          rows={4}
          placeholder="Describe symptoms, alarm codes, error messages, and immediate impacts on cleanroom production..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none leading-relaxed"
        />
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
        <div className="flex items-center justify-between mb-2 gap-2">
          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Equipment Photo (OPTIONAL)
          </label>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
            Not required — request can be logged without photo
          </span>
        </div>

        {!previewUrl ? (
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropFile}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50/50 dark:bg-[#1E293B]/50 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20"
          >
            <Upload className="w-6 h-6 text-slate-400 mb-2" aria-hidden="true" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Click to select photo or drag here
            </span>
            <span className="text-[10px] text-slate-400 mt-1">
              JPEG, PNG up to 10MB (stored in Supabase Storage bucket <code>request-images</code>)
            </span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>
        ) : (
          <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-[#1E293B] p-2 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={previewUrl}
                alt="Upload preview"
                className="w-16 h-16 object-cover rounded-lg border border-slate-300 dark:border-slate-600 flex-shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {selectedFile?.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {selectedFile ? (selectedFile.size / 1024).toFixed(1) : 0} KB &bull; Ready for upload
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemoveImage}
              aria-label="Remove image"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition"
              title="Remove image"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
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
          {submitting ? 'Submitting...' : 'Submit Maintenance Request'}
        </button>
      </div>
    </form>
  );
}

interface SubmitRequestModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (created: MaintenanceRequest) => void | Promise<void>;
}

export function SubmitRequestModal({ open, onClose, onCreated }: SubmitRequestModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      open={open}
      onClose={onClose}
      disableClose={submitting}
      title="Submit Maintenance Request"
      subtitle="Log a semiconductor equipment abnormality or repair request"
      icon={<ClipboardList className="w-4 h-4" aria-hidden="true" />}
    >
      <SubmitRequestForm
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
