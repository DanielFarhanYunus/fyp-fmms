'use client';

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { WorkOrder, PreventiveSchedule, Equipment } from '@/types';
import {
  FileSpreadsheet,
  Download,
  FileText,
  Filter,
  Calendar,
  Cpu,
  Wrench,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { formatDate, formatDateTime, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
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

type ReportTab = 'work_orders' | 'preventive' | 'equipment';

export default function ReportsPage() {
  const { isSupervisor } = useAuth();
  const { t, formatStatus, formatFrequency, formatCondition } = useLanguage();
  const [activeTab, setActiveTab] = useState<ReportTab>('work_orders');

  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  // Filter States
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

  // Filter logic for Work Orders
  const filteredWorkOrders = workOrders.filter((wo) => {
    const matchesStatus = statusFilter === 'all' || wo.status === statusFilter;
    const matchesEq = equipmentFilter === 'all' || wo.equipment_id === equipmentFilter;
    const matchesStart = !startDate || new Date(wo.created_at) >= new Date(startDate);
    const matchesEnd = !endDate || new Date(wo.created_at) <= new Date(endDate + 'T23:59:59');
    return matchesStatus && matchesEq && matchesStart && matchesEnd;
  });

  // Filter logic for Preventive Schedules
  const filteredSchedules = schedules.filter((ps) => {
    const matchesStatus = statusFilter === 'all' || ps.status === statusFilter;
    const matchesEq = equipmentFilter === 'all' || ps.equipment_id === equipmentFilter;
    const matchesStart = !startDate || new Date(ps.created_at) >= new Date(startDate);
    const matchesEnd = !endDate || new Date(ps.created_at) <= new Date(endDate + 'T23:59:59');
    return matchesStatus && matchesEq && matchesStart && matchesEnd;
  });

  // Filter logic for Equipment Condition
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

  // Export handlers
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

  return (
    <Shell requiredRole="supervisor">
      <Header
        title={t('Maintenance Reports & Audit Exports', 'Laporan Penyelenggaraan & Eksport Audit')}
        subtitle={t(
          'Generate formatted PDF & CSV reports for management review, compliance audits, and meetings',
          'Jana laporan PDF & CSV berformat untuk semakan pengurusan, audit pematuhan, dan mesyuarat'
        )}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-lg hover:bg-[#B69147] transition shadow-xs"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              {t('Export PDF (jsPDF)', 'Eksport PDF (jsPDF)')}
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              {t('Export CSV', 'Eksport CSV')}
            </button>
          </div>
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Report Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('work_orders');
              handleResetFilters();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'work_orders'
                ? 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F] shadow-xs'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Wrench className="w-4 h-4" aria-hidden="true" />
            {t('(a) Work Order Summary (Corrective)', '(a) Ringkasan Pesanan Kerja (Pembetulan)')}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('preventive');
              handleResetFilters();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'preventive'
                ? 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F] shadow-xs'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <CalendarClock className="w-4 h-4" aria-hidden="true" />
            {t('(b) Preventive Compliance (Schedule)', '(b) Pematuhan Pencegahan (Jadual PM)')}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('equipment');
              handleResetFilters();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'equipment'
                ? 'bg-[#0B1F3F] text-white dark:bg-[#C9A55C] dark:text-[#0B1F3F] shadow-xs'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-4 h-4" aria-hidden="true" />
            {t('(c) Equipment Condition Report', '(c) Laporan Keadaan Peralatan')}
          </button>
        </div>

        {/* Working Filters Box */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              {t('Active Report Filters', 'Penapis Laporan Aktif')}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-medium flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" /> {t('Reset Filters', 'Set Semula Penapis')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {/* Status / Condition Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">
                {activeTab === 'equipment'
                  ? t('Equipment Condition', 'Keadaan Peralatan')
                  : t('Maintenance Status', 'Status Penyelenggaraan')}
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-800 dark:text-slate-100 font-medium outline-none"
              >
                <option value="all">{t('All Values', 'Semua Nilai')}</option>
                {activeTab === 'work_orders' && (
                  <>
                    <option value="pending">{t('Pending', 'Menunggu')}</option>
                    <option value="in_progress">{t('In Progress', 'Dalam Proses')}</option>
                    <option value="completed">{t('Completed', 'Selesai')}</option>
                  </>
                )}
                {activeTab === 'preventive' && (
                  <>
                    <option value="scheduled">{t('Scheduled', 'Dijadualkan')}</option>
                    <option value="in_progress">{t('In Progress', 'Dalam Proses')}</option>
                    <option value="completed">{t('Completed', 'Selesai')}</option>
                    <option value="overdue">{t('Overdue', 'Lewat Tempoh')}</option>
                  </>
                )}
                {activeTab === 'equipment' && (
                  <>
                    <option value="good">{t('Good', 'Baik')}</option>
                    <option value="fair">{t('Fair', 'Sederhana')}</option>
                    <option value="poor">{t('Poor', 'Rosak')}</option>
                    <option value="out_of_service">{t('Out of Service', 'Luar Perkhidmatan')}</option>
                  </>
                )}
              </select>
            </div>

            {/* Equipment Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">
                {t('Filter by Equipment', 'Tapis mengikut Peralatan')}
              </label>
              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value)}
                className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-800 dark:text-slate-100 font-medium outline-none"
              >
                <option value="all">{t('All Equipment', 'Semua Peralatan')}</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Start */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">
                {t('From Date', 'Dari Tarikh')}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-800 dark:text-slate-100 font-medium outline-none"
              />
            </div>

            {/* Date Range End */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">
                {t('To Date', 'Hingga Tarikh')}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-800 dark:text-slate-100 font-medium outline-none"
              />
            </div>
          </div>
        </div>

        {/* Live Data Table Preview */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-[#0B1120]/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                {activeTab === 'work_orders' && t('Work Order Summary (Corrective) Preview', 'Pratonton Ringkasan Pesanan Kerja (Pembetulan)')}
                {activeTab === 'preventive' && t('Preventive Maintenance Compliance Preview', 'Pratonton Pematuhan Penyelenggaraan Pencegahan')}
                {activeTab === 'equipment' && t('Equipment Health & Condition Preview', 'Pratonton Keadaan & Kesihatan Peralatan')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t(
                  'Exact dataset that will be generated into the single PDF / CSV file.',
                  'Set data tepat yang akan dijana ke dalam satu fail PDF / CSV.'
                )}
              </p>
            </div>

            <div className="text-xs font-mono font-semibold text-[#0B1F3F] dark:text-[#C9A55C] bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 px-2.5 py-1 rounded border border-[#0B1F3F]/20 dark:border-[#C9A55C]/35">
              {activeTab === 'work_orders' && `${filteredWorkOrders.length} ${t('records', 'rekod')}`}
              {activeTab === 'preventive' && `${filteredSchedules.length} ${t('routines', 'rutin')}`}
              {activeTab === 'equipment' && `${filteredEquipment.length} ${t('units', 'unit')}`}
            </div>
          </div>

          <div className="overflow-x-auto">
            {activeTab === 'work_orders' && (
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-100 dark:bg-[#0B1120] text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">#</th>
                    <th className="py-2.5 px-4">{t('Title', 'Tajuk')}</th>
                    <th className="py-2.5 px-4">{t('Equipment', 'Peralatan')}</th>
                    <th className="py-2.5 px-4">{t('Assignee', 'Jurutera')}</th>
                    <th className="py-2.5 px-4">{t('Status', 'Status')}</th>
                    <th className="py-2.5 px-4">{t('Due Date', 'Tarikh Akhir')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredWorkOrders.map((wo, i) => (
                    <tr key={wo.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-mono text-slate-400">{i + 1}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-slate-100">{wo.title}</td>
                      <td className="py-2.5 px-4">{wo.equipment?.name}</td>
                      <td className="py-2.5 px-4">{wo.assignee?.full_name}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${getStatusBadgeClass(
                            wo.status
                          )}`}
                        >
                          {formatStatus(wo.status)}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono">{formatDate(wo.due_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'preventive' && (
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-100 dark:bg-[#0B1120] text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">#</th>
                    <th className="py-2.5 px-4">{t('PM Routine Title', 'Tajuk Rutin PM')}</th>
                    <th className="py-2.5 px-4">{t('Equipment', 'Peralatan')}</th>
                    <th className="py-2.5 px-4">{t('Frequency', 'Kekerapan')}</th>
                    <th className="py-2.5 px-4">{t('Next Due Date', 'Tarikh Akhir Seterusnya')}</th>
                    <th className="py-2.5 px-4">{t('Assignee', 'Jurutera')}</th>
                    <th className="py-2.5 px-4">{t('Status', 'Status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredSchedules.map((ps, i) => (
                    <tr key={ps.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-mono text-slate-400">{i + 1}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-slate-100">{ps.title}</td>
                      <td className="py-2.5 px-4">{ps.equipment?.name}</td>
                      <td className="py-2.5 px-4 font-mono uppercase font-bold text-emerald-700 dark:text-emerald-400">
                        {formatFrequency(ps.frequency)}
                      </td>
                      <td className="py-2.5 px-4 font-mono">{formatDate(ps.next_due_date)}</td>
                      <td className="py-2.5 px-4">{ps.assignee?.full_name}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${getStatusBadgeClass(
                            ps.status
                          )}`}
                        >
                          {formatStatus(ps.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'equipment' && (
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-100 dark:bg-[#0B1120] text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">#</th>
                    <th className="py-2.5 px-4">{t('Equipment Tag', 'Tag Peralatan')}</th>
                    <th className="py-2.5 px-4">{t('Type', 'Jenis')}</th>
                    <th className="py-2.5 px-4">{t('Location', 'Lokasi')}</th>
                    <th className="py-2.5 px-4">{t('Condition', 'Keadaan')}</th>
                    <th className="py-2.5 px-4">{t('Added Date', 'Tarikh Ditambah')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEquipment.map((eq, i) => (
                    <tr key={eq.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-mono text-slate-400">{i + 1}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-slate-100">{eq.name}</td>
                      <td className="py-2.5 px-4">{eq.equipment_type}</td>
                      <td className="py-2.5 px-4">{eq.location}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${getStatusBadgeClass(
                            eq.condition
                          )}`}
                        >
                          {formatCondition(eq.condition)}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono">{formatDate(eq.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
