// Facility Maintenance Management System (FMMS) - AMKOR Technology Malaysia
// Official PDF Export Module using jsPDF and jspdf-autotable ONLY

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { WorkOrder, PreventiveSchedule, Equipment } from '@/types';
import { formatDate, formatDateTime } from './utils';

interface PDFExportFilterOptions {
  status?: string;
  equipmentId?: string;
  equipmentName?: string;
  startDate?: string;
  endDate?: string;
}

export function exportWorkOrderSummaryPDF(
  workOrders: WorkOrder[],
  filters: PDFExportFilterOptions = {}
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;

  // Header Title & Semiconductor Branding
  doc.setFillColor(6, 78, 59); // AMKOR deep emerald
  doc.rect(margin, 35, pageWidth - margin * 2, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(6, 78, 59);
  doc.text('AMKOR TECHNOLOGY MALAYSIA SDN. BHD.', margin, 60);

  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text('Facility Maintenance Management System (FMMS)', margin, 78);

  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('WORK ORDER SUMMARY REPORT (CORRECTIVE)', margin, 105);

  // Meta & Applied Filters
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Generated At: ${formatDateTime(new Date().toISOString())}`, margin, 122);
  doc.text(`Status Filter: ${filters.status || 'All Statuses'}`, margin, 134);
  doc.text(
    `Equipment Filter: ${filters.equipmentName || 'All Equipment'}`,
    margin + 200,
    134
  );
  if (filters.startDate || filters.endDate) {
    doc.text(
      `Date Range: ${filters.startDate || 'Start'} to ${filters.endDate || 'Now'}`,
      margin,
      146
    );
  }

  // Summary Metrics Banner
  const total = workOrders.length;
  const pending = workOrders.filter((w) => w.status === 'pending').length;
  const inProgress = workOrders.filter((w) => w.status === 'in_progress').length;
  const completed = workOrders.filter((w) => w.status === 'completed').length;

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, 155, pageWidth - margin * 2, 28, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total: ${total}   |   Pending: ${pending}   |   In Progress: ${inProgress}   |   Completed: ${completed}`,
    margin + 12,
    172
  );

  // AutoTable
  const head = [['#', 'Title', 'Equipment', 'Assignee', 'Status', 'Due Date']];
  const body = workOrders.map((wo, i) => [
    (i + 1).toString(),
    wo.title.replace('[DEMO] ', ''),
    wo.equipment?.name?.replace('[DEMO] ', '') || '—',
    wo.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned',
    wo.status.toUpperCase().replace('_', ' '),
    formatDate(wo.due_date),
  ]);

  autoTable(doc, {
    startY: 195,
    margin: { left: margin, right: margin, bottom: 50 },
    head: head,
    body: body,
    theme: 'grid',
    headStyles: {
      fillColor: [6, 78, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8,
      cellPadding: 5,
      overflow: 'linebreak',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      // Footer on every page
      const pageNumber = (doc as any).internal.getNumberOfPages();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'AMKOR FMMS — Confidential Maintenance Report — For Stakeholder Demonstration Only',
        margin,
        pageHeight - 20
      );
      doc.text(
        `Page ${data.pageNumber} of ${pageNumber}`,
        pageWidth - margin - 50,
        pageHeight - 20
      );
    },
  });

  doc.save(`AMKOR_Work_Order_Summary_${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportPreventiveCompliancePDF(
  schedules: PreventiveSchedule[],
  filters: PDFExportFilterOptions = {}
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;

  // Header
  doc.setFillColor(6, 78, 59);
  doc.rect(margin, 35, pageWidth - margin * 2, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(6, 78, 59);
  doc.text('AMKOR TECHNOLOGY MALAYSIA SDN. BHD.', margin, 60);

  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text('Facility Maintenance Management System (FMMS)', margin, 78);

  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('PREVENTIVE MAINTENANCE COMPLIANCE REPORT', margin, 105);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Generated At: ${formatDateTime(new Date().toISOString())}`, margin, 122);
  doc.text(`Status Filter: ${filters.status || 'All Statuses'}`, margin, 134);
  doc.text(`Equipment Filter: ${filters.equipmentName || 'All Equipment'}`, margin + 200, 134);

  // Summary Metrics
  const total = schedules.length;
  const scheduled = schedules.filter((s) => s.status === 'scheduled').length;
  const inProgress = schedules.filter((s) => s.status === 'in_progress').length;
  const completed = schedules.filter((s) => s.status === 'completed').length;
  const overdue = schedules.filter((s) => s.status === 'overdue').length;

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, 148, pageWidth - margin * 2, 28, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total: ${total}   |   Scheduled: ${scheduled}   |   In Progress: ${inProgress}   |   Overdue: ${overdue}   |   Completed: ${completed}`,
    margin + 10,
    165
  );

  const head = [['#', 'PM Title', 'Equipment', 'Frequency', 'Next Due', 'Assignee', 'Status']];
  const body = schedules.map((ps, i) => [
    (i + 1).toString(),
    ps.title.replace('[DEMO] ', ''),
    ps.equipment?.name?.replace('[DEMO] ', '') || '—',
    ps.frequency.toUpperCase(),
    formatDate(ps.next_due_date),
    ps.assignee?.full_name?.replace('[DEMO] ', '') || 'Unassigned',
    ps.status.toUpperCase(),
  ]);

  autoTable(doc, {
    startY: 188,
    margin: { left: margin, right: margin, bottom: 50 },
    head: head,
    body: body,
    theme: 'grid',
    headStyles: {
      fillColor: [6, 78, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8,
      cellPadding: 5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      const pageNumber = (doc as any).internal.getNumberOfPages();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'AMKOR FMMS — Confidential Maintenance Report — For Stakeholder Demonstration Only',
        margin,
        pageHeight - 20
      );
      doc.text(
        `Page ${data.pageNumber} of ${pageNumber}`,
        pageWidth - margin - 50,
        pageHeight - 20
      );
    },
  });

  doc.save(`AMKOR_Preventive_Compliance_${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportEquipmentConditionPDF(
  equipment: Equipment[],
  filters: PDFExportFilterOptions = {}
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;

  doc.setFillColor(6, 78, 59);
  doc.rect(margin, 35, pageWidth - margin * 2, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(6, 78, 59);
  doc.text('AMKOR TECHNOLOGY MALAYSIA SDN. BHD.', margin, 60);

  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text('Facility Maintenance Management System (FMMS)', margin, 78);

  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('EQUIPMENT CONDITION & ASSET HEALTH REPORT', margin, 105);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Generated At: ${formatDateTime(new Date().toISOString())}`, margin, 122);
  doc.text(`Condition Filter: ${filters.status || 'All Conditions'}`, margin, 134);

  const good = equipment.filter((e) => e.condition === 'good').length;
  const fair = equipment.filter((e) => e.condition === 'fair').length;
  const poor = equipment.filter((e) => e.condition === 'poor').length;
  const oos = equipment.filter((e) => e.condition === 'out_of_service').length;

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, 148, pageWidth - margin * 2, 28, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total Machines: ${equipment.length}   |   Good: ${good}   |   Fair: ${fair}   |   Poor: ${poor}   |   Out of Service: ${oos}`,
    margin + 10,
    165
  );

  const head = [['#', 'Equipment Name', 'Type', 'Factory Location', 'Condition', 'Added Date']];
  const body = equipment.map((eq, i) => [
    (i + 1).toString(),
    eq.name.replace('[DEMO] ', ''),
    eq.equipment_type,
    eq.location,
    eq.condition.toUpperCase().replace('_', ' '),
    formatDate(eq.created_at),
  ]);

  autoTable(doc, {
    startY: 188,
    margin: { left: margin, right: margin, bottom: 50 },
    head: head,
    body: body,
    theme: 'grid',
    headStyles: {
      fillColor: [6, 78, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8,
      cellPadding: 5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      const pageNumber = (doc as any).internal.getNumberOfPages();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'AMKOR FMMS — Semiconductor Equipment Health Audit — For Stakeholder Demo',
        margin,
        pageHeight - 20
      );
      doc.text(
        `Page ${data.pageNumber} of ${pageNumber}`,
        pageWidth - margin - 50,
        pageHeight - 20
      );
    },
  });

  doc.save(`AMKOR_Equipment_Condition_${new Date().toISOString().split('T')[0]}.pdf`);
}
