'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { MaintenanceRequest } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ClipboardList,
  ArrowLeft,
  Wrench,
  Clock,
  User,
  Cpu,
  Image as ImageIcon,
  CheckCircle2,
  ExternalLink,
  PlusCircle,
} from 'lucide-react';
import { formatDate, formatDateTime, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';

export default function MaintenanceRequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isSupervisor } = useAuth();
  const id = params?.id as string;
  const [request, setRequest] = useState<MaintenanceRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReq() {
      if (!id) return;
      const r = await dataProvider.getMaintenanceRequestById(id);
      if (r) setRequest(r);
      setLoading(false);
    }
    loadReq();
  }, [id]);

  if (loading) {
    return (
      <Shell>
        <div className="p-8 text-center text-xs text-slate-500">Loading request details...</div>
      </Shell>
    );
  }

  if (!request) {
    return (
      <Shell>
        <div className="p-8 text-center text-xs text-slate-500">
          Request not found. <Link href="/requests" className="text-emerald-700 underline">Back to list</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Header
        title="Incident Request Record"
        subtitle={`Reference ID: ${request.id}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/requests"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Requests
            </Link>

            {isSupervisor && !request.work_order && request.status !== 'resolved' && (
              <Link
                href={`/work-orders/new?requestId=${request.id}&equipmentId=${request.equipment_id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Generate Work Order
              </Link>
            )}
          </div>
        }
      />

      <div className="p-6 max-w-4xl space-y-6">
        {/* Main Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                    request.status
                  )}`}
                >
                  {formatStatusLabel(request.status)}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                    request.priority
                  )}`}
                >
                  {request.priority.toUpperCase()} PRIORITY
                </span>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono">
                  INCIDENT REPORT
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{request.title}</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Logged at {formatDateTime(request.created_at)}
              </p>
            </div>

            {request.work_order && (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg flex items-center gap-2">
                <Wrench className="w-4 h-4 text-emerald-700" />
                <div className="text-xs">
                  <span className="text-emerald-900 font-semibold block">Converted to Work Order:</span>
                  <Link
                    href={`/work-orders/${request.work_order.id}`}
                    className="font-bold text-emerald-700 hover:underline flex items-center gap-1"
                  >
                    {request.work_order.title} <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                Target Equipment
              </span>
              <div className="font-bold text-slate-800 text-sm mt-0.5">
                {request.equipment?.name?.replace('[DEMO] ', '') || 'Equipment'}
              </div>
              <div className="text-slate-500 text-[11px] mt-0.5">
                Type: {request.equipment?.equipment_type} &bull; Location: {request.equipment?.location}
              </div>
            </div>

            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider block">
                Reported By
              </span>
              <div className="font-bold text-slate-800 text-sm mt-0.5">
                {request.reporter?.full_name?.replace('[DEMO] ', '') || 'Unknown Staff'}
              </div>
              <div className="text-slate-500 text-[11px] mt-0.5 font-mono">
                {request.reporter?.email}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Incident Breakdown & Symptoms
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
              {request.description}
            </div>
          </div>

          {/* Optional Image */}
          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Incident Inspection Image (Optional Attachment)
            </h3>
            {request.images && request.images.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {request.images.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-slate-100 p-2"
                  >
                    {/* Semiconductor visual placeholder representation */}
                    <div className="h-48 bg-slate-800 rounded-lg flex flex-col items-center justify-center text-slate-300 p-4 text-center">
                      <ImageIcon className="w-10 h-10 text-emerald-400 mb-2" />
                      <span className="text-xs font-mono font-semibold text-slate-200">
                        {img.storage_path}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-1">
                        Stored in Supabase Storage bucket <code>request-images</code>
                      </span>
                    </div>
                    <div className="mt-2 text-[10px] text-slate-500 flex justify-between px-1">
                      <span>Uploaded: {formatDate(img.uploaded_at)}</span>
                      <span className="font-mono text-emerald-700">Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                No photo was attached for this incident. As specified in PRD v1.3, image upload is optional and not mandatory for maintenance execution.
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
