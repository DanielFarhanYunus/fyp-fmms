'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { dataProvider } from '@/lib/data-provider';
import { MaintenanceRequest, Equipment, RequestPriority, RequestStatus } from '@/types';
import Link from 'next/link';
import {
  ClipboardList,
  Search,
  PlusCircle,
  Filter,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';

export default function MaintenanceRequestsPage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [reqs, eq] = await Promise.all([
        dataProvider.getMaintenanceRequests(),
        dataProvider.getEquipment(),
      ]);
      setRequests(reqs);
      setEquipmentList(eq);
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.equipment?.name && r.equipment.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || r.priority === priorityFilter;
    const matchesEquipment = equipmentFilter === 'all' || r.equipment_id === equipmentFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesEquipment;
  });

  return (
    <Shell>
      <Header
        title="Maintenance Requests (Incident Reports)"
        subtitle="Submit and track semiconductor equipment breakdowns and corrective assistance requests"
        actions={
          <Link
            href="/requests/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Submit Request
          </Link>
        }
      />

      <div className="p-6 space-y-6">
        {/* Search and Filters Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search requests by title, description or machine..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              {/* Equipment Filter */}
              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name.replace('[DEMO] ', '')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Requests Table / Cards */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Showing {filteredRequests.length} incident reports</span>
            <span className="text-[11px] text-slate-400">Image upload is optional</span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredRequests.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No maintenance requests match the current filters.
              </div>
            ) : (
              filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 hover:bg-slate-50/70 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          req.status
                        )}`}
                      >
                        {formatStatusLabel(req.status)}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          req.priority
                        )}`}
                      >
                        {req.priority.toUpperCase()} PRIORITY
                      </span>
                      {req.images && req.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                          <ImageIcon className="w-3 h-3 text-slate-500" />
                          Has Image
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/requests/${req.id}`}
                      className="text-sm font-bold text-slate-900 hover:text-emerald-700 block"
                    >
                      {req.title}
                    </Link>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {req.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {req.equipment?.name?.replace('[DEMO] ', '') || 'Equipment'}
                      </span>
                      <span>&bull;</span>
                      <span>Location: {req.equipment?.location}</span>
                      <span>&bull;</span>
                      <span>Reported by: {req.reporter?.full_name?.replace('[DEMO] ', '')}</span>
                      <span>&bull;</span>
                      <span>{formatDate(req.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                    <Link
                      href={`/requests/${req.id}`}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
