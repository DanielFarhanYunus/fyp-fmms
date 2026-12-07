'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, PreventiveSchedule, Equipment } from '@/types';
import { Download, FileText, RotateCcw, FileSpreadsheet } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import {
  exportWorkOrderSummaryPDF,
  exportPreventiveCompliancePDF,
  exportEquipmentConditionPDF,
} from '@/lib/export-pdf';
import {
  exportWorkOrderSummaryCSV,
  exportPreventiveComplianceCSV,
  exportEquipmentConditionCSV,
} from '@/lib/export-csv';
import { EmptyState, SegmentedToggle, StatusDot, TableSkeleton } from '@/components/ui/tactile';

type ReportTab = 'work_orders' | 'preventive' | 'equipment';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('work_orders');

  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAll() {
      const [wo, ps, eq] = await Promise.all([
        dataProvider.getWorkOrders(),
        dataProvider.getPreventiveSchedules(),
        dataProvider.getEquipment(),
      ]);
      setWorkOrders(wo);
      setSchedules(ps);
      setEquipmentList(eq);
      setLoading(false);
    }
    loadAll();
  }, []);

  const filteredWorkOrders = workOrders.filter((wo) => {
    const matchesStatus = statusFilter === 'all' || wo.status === statusFilter;
    const matchesEq = equipmentFilter === 'all' || wo.equipment_id === equipmentFilter;
    const matchesStart = !startDate || new Date(wo.created_at) >= new Date(startDate);
    const matchesEnd = !endDate || new Date(wo.created_at) <= new Date(endDate + 'T23:59:59');
    return matchesStatus && matchesEq && matchesStart && matchesEnd;
  });

  const filteredSchedules = schedules.filter((ps) => {
    const matchesStatus = statusFilter === 'all' || ps.status === statusFilter;
    const matchesEq = equipmentFilter === 'all' || ps.equipment_id === equipmentFilter;
    const matchesStart = !startDate || new Date(ps.created_at) >= new Date(startDate);
    const matchesEnd = !endDate || new Date(ps.created_at) <= new Date(endDate + 'T23:59:59');
    return matchesStatus && matchesEq && matchesStart && matchesEnd;
  });

  const filteredEquipment = equipmentList.filter((eq) => {
    const matchesCondition = statusFilter === 'all' || eq.condition === statusFilter;
    const matchesEq = equipmentFilter === 'all' || eq.id === equipmentFilter;
    return matchesCondition && matchesEq;
  });

  const getSelectedEquipmentName = () => {
    if (equipmentFilter === 'all') return 'All Equipment';
    const found = equipmentList.find((e) => e.id === equipmentFilter);
    return found ? found.name.replace('[DEMO] ', '') : 'Selected Equipment';
  };

  const handleExportPDF = () => {
    const filters = {
      status: statusFilter !== 'all' ? formatStatusLabel(statusFilter) : 'All Statuses',
      equipmentName: getSelectedEquipmentName(),
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };

    if (activeTab === 'work_orders') {
      exportWorkOrderSummaryPDF(filteredWorkOrders, filters);
    } else if (activeTab === 'preventive') {
      exportPreventiveCompliancePDF(filteredSchedules, filters);
    } else {
      exportEquipmentConditionPDF(filteredEquipment, filters);
    }
  };

  const handleExportCSV = () => {
    if (activeTab === 'work_orders') {
      exportWorkOrderSummaryCSV(filteredWorkOrders);
    } else if (activeTab === 'preventive') {
      exportPreventiveComplianceCSV(filteredSchedules);
    } else {
      exportEquipmentConditionCSV(filteredEquipment);
    }
  };

  const handleResetFilters = () => {
    setStatusFilter('all');
    setEquipmentFilter('all');
    setStartDate('');
    setEndDate('');
  };

  const activeCount =
    activeTab === 'work_orders'
      ? filteredWorkOrders.length
      : activeTab === 'preventive'
      ? filteredSchedules.length
      : filteredEquipment.length;

  return (
    <Shell requiredRole="supervisor">
      <Header
        title="Reports & Export"
        subtitle="Generate formatted PDF summaries and CSV spreadsheets from live maintenance data."
        actions={
          <>
            <button type="button" onClick={handleExportCSV} className="tactile-btn-secondary">
              <Download className="w-4 h-4 text-[var(--ink-9)]" strokeWidth={1.6} aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button type="button" onClick={handleExportPDF} className="tactile-btn-primary">
              <FileText className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>Export PDF</span>
            </button>
          </>
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedToggle
            value={activeTab}
            onChange={(tab) => {
              setActiveTab(tab);
              handleResetFilters();
            }}
            ariaLabel="Report dataset"
            options={[
              { value: 'work_orders', label: 'Work orders' },
              { value: 'preventive', label: 'Preventive compliance' },
              { value: 'equipment', label: 'Equipment condition' },
            ]}
          />

          <button type="button" onClick={handleResetFilters} className="tactile-pill">
            <RotateCcw className="w-3.5 h-3.5 text-[var(--ink-9)]" strokeWidth={1.8} aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="surface-raised tactile-card !p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                {activeTab === 'equipment' ? 'Condition' : 'Status'}
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="tactile-well"
              >
                <option value="all">All values</option>
                {activeTab === 'work_orders' && (
                  <>
                    <option value="pending">Pending</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                  </>
                )}
                {activeTab === 'preventive' && (
                  <>
                    <option value="scheduled">Scheduled</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                  </>
                )}
                {activeTab === 'equipment' && (
                  <>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                    <option value="poor">Poor</option>
                    <option value="out_of_service">Out of service</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                Equipment
              </label>
              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                className="tactile-well"
              >
                <option value="all">All equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                From date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="tactile-well"
              />
            </div>

            <div>
              <label className="block text-[var(--text-body)] text-[var(--ink-12)] mb-1.5">
                To date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="tactile-well"
              />
            </div>
          </div>
        </div>

        {/* Live Data Preview */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-[var(--text-body)] text-[var(--ink-11)]">
            <span className="tabular-nums">{activeCount} records in preview</span>
            <span className="text-[var(--text-meta)] text-[var(--ink-10)]">
              Matches generated PDF and CSV output
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : activeCount === 0 ? (
            <EmptyState
              icon={<FileSpreadsheet className="w-[18px] h-[18px]" strokeWidth={1.6} />}
              title="No records match these report filters"
              description="Reset filters to preview and export available records."
            />
          ) : (
            <div className="tactile-table-shell surface-raised overflow-x-auto">
              {activeTab === 'work_orders' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                      <th className="py-2 px-4 font-medium w-12">#</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Title</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Equipment</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Assignee</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Status</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Due date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                    {filteredWorkOrders.map((wo, i) => (
                      <tr
                        key={wo.id}
                        className="h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                      >
                        <td className="py-2.5 px-4 text-[var(--ink-10)] tabular-nums">{i + 1}</td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-12)] font-medium max-w-[240px] truncate">
                          {wo.title}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)]">
                          {wo.equipment?.name}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)]">
                          {wo.assignee?.full_name}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                          <StatusDot tone={getStatusTone(wo.status)} label={formatStatusLabel(wo.status)} />
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] tabular-nums">
                          {formatDate(wo.due_date)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'preventive' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                      <th className="py-2 px-4 font-medium w-12">#</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Routine</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Equipment</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Frequency</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Next due</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Assignee</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                    {filteredSchedules.map((ps, i) => (
                      <tr
                        key={ps.id}
                        className="h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                      >
                        <td className="py-2.5 px-4 text-[var(--ink-10)] tabular-nums">{i + 1}</td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-12)] font-medium max-w-[240px] truncate">
                          {ps.title}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)]">
                          {ps.equipment?.name}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] capitalize">
                          {ps.frequency}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] tabular-nums">
                          {formatDate(ps.next_due_date)}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)]">
                          {ps.assignee?.full_name}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                          <StatusDot tone={getStatusTone(ps.status)} label={formatStatusLabel(ps.status)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'equipment' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="h-[var(--row-h)] border-b-[0.5px] border-[var(--line)] text-[var(--text-body)] text-[var(--ink-12)] font-medium">
                      <th className="py-2 px-4 font-medium w-12">#</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Equipment</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Type</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Location</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Condition</th>
                      <th className="py-2 px-4 font-medium border-l-[0.5px] border-[var(--line)]">Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-[0.5px] divide-[var(--line)] text-[var(--text-body)]">
                    {filteredEquipment.map((eq, i) => (
                      <tr
                        key={eq.id}
                        className="h-[var(--row-h)] transition-colors duration-[var(--dur-hover)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)]"
                      >
                        <td className="py-2.5 px-4 text-[var(--ink-10)] tabular-nums">{i + 1}</td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-12)] font-medium">
                          {eq.name}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)]">
                          {eq.equipment_type}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)]">
                          {eq.location}
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)]">
                          <StatusDot tone={getStatusTone(eq.condition)} label={formatStatusLabel(eq.condition)} />
                        </td>
                        <td className="py-2.5 px-4 border-l-[0.5px] border-[var(--line)] text-[var(--ink-11)] tabular-nums">
                          {formatDate(eq.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
