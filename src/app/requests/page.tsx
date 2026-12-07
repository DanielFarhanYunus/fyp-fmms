'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { dataProvider } from '@/lib/data-provider';
import { MaintenanceRequest, Equipment } from '@/types';
import Link from 'next/link';
import { ClipboardList, Search, PlusCircle, Image as ImageIcon } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { EmptyState, StatusDot, TableSkeleton } from '@/components/ui/tactile';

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

  const summaryCards = [
    {
      key: 'all',
      label: highPriorityActive > 0 ? `Total (${highPriorityActive} high)` : 'Total requests',
      count: totalRequests,
      dotColor: undefined,
    },
    {
      key: 'open',
      label: 'Open',
      count: openRequests,
      dotColor: 'var(--amber-9)',
    },
    {
      key: 'in_progress',
      label: 'In progress',
      count: inProgressRequests,
      dotColor: 'var(--blue-9)',
    },
    {
      key: 'resolved',
      label: 'Resolved',
      count: resolvedRequests,
      dotColor: 'var(--green-9)',
    },
  ];

  return (
    <Shell>
      <Header
        title="Maintenance Requests"
        subtitle="Submit and track semiconductor equipment incident reports and breakdown requests."
        actions={
          <Link href="/requests/new" className="tactile-btn-primary">
            <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span>Submit request</span>
          </Link>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((card) => {
            const active =
              card.key === 'all'
                ? statusFilter === 'all' && priorityFilter === 'all'
                : statusFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => {
                  if (card.key === 'all') {
                    setStatusFilter('all');
                    setPriorityFilter('all');
                  } else {
                    setStatusFilter(statusFilter === card.key ? 'all' : card.key);
                  }
                }}
                className={`surface-raised tactile-card !p-4 text-left transition-all duration-[var(--dur-hover)] active:scale-[0.99] ${
                  active ? '!bg-[var(--ink-2)] dark:!bg-[var(--ink-3)] ring-1 ring-[var(--ink-12)]' : ''
                }`}
              >
                <div className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
                  {card.count}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[var(--text-body)] text-[var(--ink-11)]">
                  {card.dotColor && (
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: card.dotColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{card.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="surface-raised tactile-card !p-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-10)] pointer-events-none"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search incident reports by title, description, or machine…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="tactile-well pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by Status"
                className="tactile-well !w-auto min-w-[130px]"
              >
                <option value="all">All statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by Priority"
                className="tactile-well !w-auto min-w-[130px]"
              >
                <option value="all">All priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                aria-label="Filter by Equipment"
                className="tactile-well !w-auto min-w-[150px]"
              >
                <option value="all">All equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-11)]">
            <span className="tabular-nums">{filteredRequests.length} incident reports</span>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
              Image attachments optional
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={6} />
          ) : filteredRequests.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No maintenance requests match filters"
              description="Try clearing search or filter criteria, or submit a new incident report."
            />
          ) : (
            <div className="tactile-table-shell surface-raised overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                    <th className="py-2 px-4 font-medium">Request title</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Equipment</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Priority</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Status</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Reporter</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Submitted</th>
                    <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)] w-[1%]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                  {filteredRequests.map((req) => (
                    <tr
                      key={req.id}
                      className="h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                    >
                      <td className="py-2.5 px-4 max-w-[260px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <Link
                            href={`/requests/${req.id}`}
                            className="text-[var(--ink-12)] font-medium hover:underline truncate"
                            title={req.title}
                          >
                            {req.title}
                          </Link>
                          {req.images && req.images.length > 0 && (
                            <ImageIcon
                              className="w-3.5 h-3.5 text-[var(--ink-10)] flex-shrink-0"
                              aria-label="Has attached photo"
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] truncate max-w-[160px]">
                        {req.equipment?.name || 'Equipment'}
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                        <StatusDot
                          tone={getStatusTone(req.priority)}
                          label={formatStatusLabel(req.priority)}
                        />
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                        <StatusDot
                          tone={getStatusTone(req.status)}
                          label={formatStatusLabel(req.status)}
                        />
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] truncate max-w-[150px]">
                        {req.reporter?.full_name || 'Staff'}
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] tabular-nums whitespace-nowrap">
                        {formatDate(req.created_at)}
                      </td>
                      <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] whitespace-nowrap">
                        <Link
                          href={`/requests/${req.id}`}
                          className="tactile-pill !h-[var(--control-h-inline)] !px-2.5 !text-[var(--text-meta)]"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
