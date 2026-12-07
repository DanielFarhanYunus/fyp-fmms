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
import { SubmitRequestModal } from '@/components/modals/request-modal';

export default function MaintenanceRequestsPage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const reloadData = async () => {
    const [reqs, eq] = await Promise.all([
      dataProvider.getMaintenanceRequests(),
      dataProvider.getEquipment(),
    ]);
    setRequests(reqs);
    setEquipmentList(eq);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [reqs, eq] = await Promise.all([
        dataProvider.getMaintenanceRequests(),
        dataProvider.getEquipment(),
      ]);
      if (!active) return;
      setRequests(reqs);
      setEquipmentList(eq);
      setLoading(false);
    }
    loadData();

    const handleRefresh = () => {
      if (document.visibilityState === 'visible') {
        loadData();
      }
    };
    window.addEventListener('focus', loadData);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      active = false;
      window.removeEventListener('focus', loadData);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, []);

  const totalRequests = requests.length;
  const openRequests = requests.filter((r) => r.status === 'open').length;
  const inProgressRequests = requests.filter((r) => r.status === 'in_progress').length;
  const resolvedRequests = requests.filter((r) => r.status === 'resolved').length;
  const highPriorityActive = requests.filter(
    (r) => r.priority === 'high' && r.status !== 'resolved'
  ).length;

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
          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Submit Request
          </button>
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setPriorityFilter('all');
            }}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'all' && priorityFilter === 'all'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total Requests</span>
              <ClipboardList className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{totalRequests}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {highPriorityActive > 0 ? `${highPriorityActive} active high priority` : 'All incident logs'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'open' ? 'all' : 'open')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'open'
                ? 'border-amber-500 ring-1 ring-amber-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Open</span>
              <AlertCircle className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-amber-900 dark:text-white">{openRequests}</span>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">Awaiting assignment</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'in_progress' ? 'all' : 'in_progress')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'in_progress'
                ? 'border-blue-500 ring-1 ring-blue-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">In Progress</span>
              <Clock className="w-4 h-4 text-blue-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-blue-900 dark:text-white">{inProgressRequests}</span>
              <span className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">Work order active</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'resolved' ? 'all' : 'resolved')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              statusFilter === 'resolved'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Resolved</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold text-emerald-900 dark:text-white">{resolvedRequests}</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">Closed &amp; verified</span>
            </div>
          </button>
        </div>

        {/* Search and Filters Bar */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search requests by title, description or machine..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by Status"
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by Priority"
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                aria-label="Filter by Equipment"
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">All Equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Requests Table / Cards */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
            <span>Showing {filteredRequests.length} incident reports</span>
            <span className="text-[11px] text-slate-400 font-mono">Image upload optional</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredRequests.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                No maintenance requests match the current filters.
              </div>
            ) : (
              filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          req.status
                        )}`}
                      >
                        {formatStatusLabel(req.status)}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                          req.priority
                        )}`}
                      >
                        {req.priority.toUpperCase()} PRIORITY
                      </span>
                      {req.images && req.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded">
                          <ImageIcon className="w-3 h-3 text-slate-400" aria-hidden="true" />
                          Has Image
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/requests/${req.id}`}
                      className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 block"
                    >
                      {req.title}
                    </Link>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {req.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {req.equipment?.name || 'Equipment'}
                      </span>
                      <span>&bull;</span>
                      <span>Location: {req.equipment?.location}</span>
                      <span>&bull;</span>
                      <span>Reported by: {req.reporter?.full_name}</span>
                      <span>&bull;</span>
                      <span className="font-mono">{formatDate(req.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                    <Link
                      href={`/requests/${req.id}`}
                      className="px-3.5 py-2 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <SubmitRequestModal
        open={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onCreated={reloadData}
      />
    </Shell>
  );
}
