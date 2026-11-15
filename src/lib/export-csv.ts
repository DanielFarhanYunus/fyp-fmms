// Facility Maintenance Management System (FMMS) - AMKOR Technology Malaysia
// Standard CSV Export Generator matching PDF datasets exactly

import { WorkOrder, PreventiveSchedule, Equipment } from '@/types';
import { formatDate } from './utils';

function downloadCSV(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function escapeCSV(val: string | null | undefined): string {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

export function exportWorkOrderSummaryCSV(workOrders: WorkOrder[]): void {
  const headers = [
    'ID',
    'Title',
    'Equipment Name',
    'Equipment Type',
    'Location',
    'Assignee',
    'Created By',
    'Type',
    'Status',
    'Due Date',
    'Completed At',
    'Created At',
  ];

  const rows = workOrders.map((wo) => [
    escapeCSV(wo.id),
    escapeCSV(wo.title.replace('[DEMO] ', '')),
    escapeCSV(wo.equipment?.name?.replace('[DEMO] ', '') || ''),
    escapeCSV(wo.equipment?.equipment_type || ''),
    escapeCSV(wo.equipment?.location || ''),
    escapeCSV(wo.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned'),
    escapeCSV(wo.creator?.full_name?.replace('[DEMO] ', '') || ''),
    escapeCSV(wo.type),
    escapeCSV(wo.status),
    escapeCSV(formatDate(wo.due_date)),
    escapeCSV(wo.completed_at ? formatDate(wo.completed_at) : '—'),
    escapeCSV(formatDate(wo.created_at)),
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  downloadCSV(`AMKOR_Work_Orders_${new Date().toISOString().split('T')[0]}.csv`, csv);
}

export function exportPreventiveComplianceCSV(schedules: PreventiveSchedule[]): void {
  const headers = [
    'ID',
    'Schedule Title',
    'Equipment Name',
    'Location',
    'Frequency',
    'Next Due Date',
    'Assignee',
    'Status',
    'Created At',
  ];

  const rows = schedules.map((ps) => [
    escapeCSV(ps.id),
    escapeCSV(ps.title.replace('[DEMO] ', '')),
    escapeCSV(ps.equipment?.name?.replace('[DEMO] ', '') || ''),
    escapeCSV(ps.equipment?.location || ''),
    escapeCSV(ps.frequency),
    escapeCSV(formatDate(ps.next_due_date)),
    escapeCSV(ps.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned'),
    escapeCSV(ps.status),
    escapeCSV(formatDate(ps.created_at)),
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  downloadCSV(`AMKOR_Preventive_Compliance_${new Date().toISOString().split('T')[0]}.csv`, csv);
}

export function exportEquipmentConditionCSV(equipment: Equipment[]): void {
  const headers = [
    'ID',
    'Equipment Name',
    'Equipment Type',
    'Location',
    'Condition',
    'Description',
    'Created At',
  ];

  const rows = equipment.map((eq) => [
    escapeCSV(eq.id),
    escapeCSV(eq.name.replace('[DEMO] ', '')),
    escapeCSV(eq.equipment_type),
    escapeCSV(eq.location),
    escapeCSV(eq.condition),
    escapeCSV(eq.description || ''),
    escapeCSV(formatDate(eq.created_at)),
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  downloadCSV(`AMKOR_Equipment_Condition_${new Date().toISOString().split('T')[0]}.csv`, csv);
}
