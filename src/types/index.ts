// Facility Maintenance Management System (FMMS) - AMKOR Technology Malaysia
// Comprehensive TypeScript Data Types

export type UserRole = 'supervisor' | 'engineer';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export type EquipmentCondition = 'good' | 'fair' | 'poor' | 'out_of_service';

export interface Equipment {
  id: string;
  name: string;
  equipment_type: string;
  location: string;
  description: string | null;
  condition: EquipmentCondition;
  created_at: string;
}

export type RequestPriority = 'low' | 'medium' | 'high';
export type RequestStatus = 'open' | 'in_progress' | 'resolved';

export interface MaintenanceRequest {
  id: string;
  reporter_id: string;
  equipment_id: string;
  title: string;
  description: string;
  priority: RequestPriority;
  status: RequestStatus;
  created_at: string;
  // Hydrated joins
  reporter?: User;
  equipment?: Equipment;
  images?: RequestImage[];
  work_order?: WorkOrder;
}

export type WorkOrderStatus = 'pending' | 'in_progress' | 'completed';
export type WorkOrderType = 'corrective';

export interface WorkOrder {
  id: string;
  request_id: string | null;
  equipment_id: string;
  assigned_to: string;
  created_by: string;
  title: string;
  description: string | null;
  type: WorkOrderType;
  status: WorkOrderStatus;
  due_date: string;
  completed_at: string | null;
  created_at: string;
  // Hydrated joins
  equipment?: Equipment;
  assignee?: User;
  creator?: User;
  request?: MaintenanceRequest;
  images?: RequestImage[];
  status_logs?: WorkOrderStatusLog[];
}

export type ScheduleFrequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type ScheduleStatus = 'scheduled' | 'in_progress' | 'completed' | 'overdue';

export interface PreventiveSchedule {
  id: string;
  equipment_id: string;
  assigned_to: string;
  created_by: string;
  title: string;
  description: string | null;
  frequency: ScheduleFrequency;
  next_due_date: string;
  status: ScheduleStatus;
  created_at: string;
  // Hydrated joins
  equipment?: Equipment;
  assignee?: User;
  creator?: User;
}

export interface MaintenanceHistory {
  id: string;
  equipment_id: string;
  work_order_id: string | null;
  preventive_schedule_id: string | null;
  performed_by: string;
  notes: string | null;
  performed_at: string;
  // Hydrated joins
  equipment?: Equipment;
  performer?: User;
  work_order?: WorkOrder;
  preventive_schedule?: PreventiveSchedule;
}

export interface RequestImage {
  id: string;
  request_id: string | null;
  work_order_id: string | null;
  storage_path: string;
  uploaded_at: string;
}

export type NotificationType =
  | 'before_maintenance'
  | 'after_maintenance'
  | 'work_order_assigned'
  | 'status_changed';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_work_order_id: string | null;
  related_schedule_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface WorkOrderStatusLog {
  id: string;
  work_order_id: string;
  changed_by: string;
  old_status: WorkOrderStatus | null;
  new_status: WorkOrderStatus;
  note: string | null;
  changed_at: string;
  // Hydrated join
  user?: User;
}

export interface DashboardMetrics {
  totalEquipment: number;
  equipmentByCondition: Record<EquipmentCondition, number>;
  correctiveWorkOrders: {
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
  };
  preventiveSchedules: {
    total: number;
    scheduled: number;
    in_progress: number;
    completed: number;
    overdue: number;
  };
  openRequests: number;
}

export type AnalyticsPeriod = '30d' | '6m' | 'all';

export interface AnalyticsFilterParams {
  period?: AnalyticsPeriod;
  equipmentType?: string; // 'all' or specific type
  assignedTo?: string; // For engineer scoping
}

export interface StatusSlice {
  name: string;
  status: WorkOrderStatus;
  count: number;
  color: string;
  percentage: number;
}

export interface TrendPoint {
  month: string; // e.g. "Jun 2026"
  monthKey: string; // "2026-06"
  corrective: number;
  preventive: number;
  total: number;
}

export interface DowntimeEquipment {
  equipmentId: string;
  name: string;
  equipmentType: string;
  location: string;
  count: number; // Maintenance activity / incident count
  condition: EquipmentCondition;
}

export interface EquipmentTypeWorkCount {
  type: string;
  count: number;
  completed: number;
  active: number;
}

export interface PriorityCount {
  priority: RequestPriority;
  name: string;
  count: number;
  color: string;
  percentage: number;
}

export interface PreventiveComplianceSlice {
  name: string;
  status: ScheduleStatus;
  count: number;
  color: string;
}

export interface DashboardAnalyticsData {
  workOrdersByStatus: StatusSlice[];
  maintenanceTrends: TrendPoint[];
  topDowntimeEquipment: DowntimeEquipment[];
  workOrdersByType: EquipmentTypeWorkCount[];
  workOrdersByPriority: PriorityCount[];
  preventiveCompliance: PreventiveComplianceSlice[];
  totalWorkOrders: number;
  totalPreventive: number;
  overallComplianceRate: number;
  filterSummary: {
    period: AnalyticsPeriod;
    equipmentType: string;
    totalRecordsEvaluated: number;
  };
}

export interface EngineerAnalyticsData {
  myWorkByStatus: StatusSlice[];
  myWorkTrend: { month: string; monthKey: string; completed: number; total: number }[];
  totalAssignedWorkOrders: number;
  completedCount: number;
  pendingCount: number;
  inProgressCount: number;
  completionRate: number;
}
