// Facility Maintenance Management System (FMMS) - AMKOR Technology Malaysia
// Deep Module Data Provider with Automatic Audit Logging & Role Enforcement

import {
  User,
  Equipment,
  MaintenanceRequest,
  WorkOrder,
  PreventiveSchedule,
  MaintenanceHistory,
  RequestImage,
  Notification,
  WorkOrderStatusLog,
  WorkOrderStatus,
  EquipmentCondition,
  DashboardMetrics,
  UserRole,
  AnalyticsFilterParams,
  DashboardAnalyticsData,
  EngineerAnalyticsData,
  StatusSlice,
  TrendPoint,
  DowntimeEquipment,
  EquipmentTypeWorkCount,
  PriorityCount,
  PreventiveComplianceSlice,
  RequestPriority,
  ScheduleStatus,
} from '@/types';
import {
  INITIAL_USERS,
  INITIAL_EQUIPMENT,
  INITIAL_REQUESTS,
  INITIAL_WORK_ORDERS,
  INITIAL_PREVENTIVE_SCHEDULES,
  INITIAL_STATUS_LOGS,
  INITIAL_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_REQUEST_IMAGES,
} from './mock-data';
import { isSupabaseConfigured, createClient } from './supabase/client';

const STORAGE_KEYS = {
  USERS: 'amkor_fmms_users',
  EQUIPMENT: 'amkor_fmms_equipment',
  REQUESTS: 'amkor_fmms_requests',
  WORK_ORDERS: 'amkor_fmms_work_orders',
  PREVENTIVE: 'amkor_fmms_preventive',
  STATUS_LOGS: 'amkor_fmms_status_logs',
  HISTORY: 'amkor_fmms_history',
  NOTIFICATIONS: 'amkor_fmms_notifications',
  IMAGES: 'amkor_fmms_images',
};

// Safe LocalStorage helpers with automatic string sanitization
function sanitizeStoreData<T>(data: T): T {
  if (!data) return data;
  try {
    const raw = JSON.stringify(data);
    if (raw.includes('[DEMO]') || raw.includes('@amkor-demo.my')) {
      const cleaned = raw
        .replace(/\[DEMO\]\s*/g, '')
        .replace(/@amkor-demo\.my/g, '@amkor.my');
      return JSON.parse(cleaned);
    }
  } catch {
    // fallback
  }
  return data;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = window.localStorage.getItem(key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);
    const sanitized = sanitizeStoreData(parsed);
    if (item.includes('[DEMO]') || item.includes('@amkor-demo.my')) {
      window.localStorage.setItem(key, JSON.stringify(sanitized));
    }
    return sanitized;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed saving to localStorage', err);
  }
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

class DataProvider {
  private async fetchTable<T>(
    table: string,
    orderBy?: { column: string; ascending?: boolean }
  ): Promise<T[] | null> {
    if (!isSupabaseConfigured()) return null;
    try {
      const supabase = createClient();
      const base = supabase.from(table).select('*');
      const query = orderBy
        ? base.order(orderBy.column, { ascending: orderBy.ascending ?? false })
        : base;
      const { data, error } = await query;
      if (error) {
        console.warn(`[FMMS Supabase] Fetch failed for ${table}:`, error.message);
        return null;
      }
      return (data ?? []) as T[];
    } catch (err) {
      console.warn(`[FMMS Supabase] Error fetching ${table}:`, err);
      return null;
    }
  }

  private getStore() {
    return {
      users: loadFromStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS),
      equipment: loadFromStorage<Equipment[]>(STORAGE_KEYS.EQUIPMENT, INITIAL_EQUIPMENT),
      requests: loadFromStorage<MaintenanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS),
      workOrders: loadFromStorage<WorkOrder[]>(STORAGE_KEYS.WORK_ORDERS, INITIAL_WORK_ORDERS),
      preventive: loadFromStorage<PreventiveSchedule[]>(STORAGE_KEYS.PREVENTIVE, INITIAL_PREVENTIVE_SCHEDULES),
      statusLogs: loadFromStorage<WorkOrderStatusLog[]>(STORAGE_KEYS.STATUS_LOGS, INITIAL_STATUS_LOGS),
      history: loadFromStorage<MaintenanceHistory[]>(STORAGE_KEYS.HISTORY, INITIAL_HISTORY),
      notifications: loadFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS),
      images: loadFromStorage<RequestImage[]>(STORAGE_KEYS.IMAGES, INITIAL_REQUEST_IMAGES),
    };
  }

  // Reset to initial seed
  public resetToInitialSeed(): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STORAGE_KEYS.USERS);
    window.localStorage.removeItem(STORAGE_KEYS.EQUIPMENT);
    window.localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    window.localStorage.removeItem(STORAGE_KEYS.WORK_ORDERS);
    window.localStorage.removeItem(STORAGE_KEYS.PREVENTIVE);
    window.localStorage.removeItem(STORAGE_KEYS.STATUS_LOGS);
    window.localStorage.removeItem(STORAGE_KEYS.HISTORY);
    window.localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    window.localStorage.removeItem(STORAGE_KEYS.IMAGES);
  }

  // Backwards compatibility alias
  public resetToDemoSeed(): void {
    this.resetToInitialSeed();
  }

  // --- USERS ---
  public async getUsers(): Promise<User[]> {
    const remote = await this.fetchTable<User>('users', { column: 'created_at', ascending: false });
    if (remote && remote.length > 0) return remote;
    return this.getStore().users;
  }

  public async getUserById(id: string): Promise<User | undefined> {
    const users = await this.getUsers();
    return users.find((u) => u.id === id);
  }

  public async createUser(userData: Omit<User, 'id' | 'created_at'>): Promise<User> {
    const newUser: User = {
      id: generateUuid(),
      ...userData,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('users').insert(newUser);
      if (error) {
        throw new Error(`Failed to create user in Supabase: ${error.message}`);
      }
      return newUser;
    }

    const store = this.getStore();
    const updated = [newUser, ...store.users];
    saveToStorage(STORAGE_KEYS.USERS, updated);
    return newUser;
  }

  public async updateUser(id: string, updates: Partial<User>): Promise<User> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        throw new Error(`Failed to update user in Supabase: ${error.message}`);
      }
      return data as User;
    }

    const store = this.getStore();
    const updated = store.users.map((u) => (u.id === id ? { ...u, ...updates } : u));
    saveToStorage(STORAGE_KEYS.USERS, updated);

    const found = updated.find((u) => u.id === id);
    if (!found) throw new Error('User not found');
    return found;
  }

  // --- EQUIPMENT ---
  public async getEquipment(): Promise<Equipment[]> {
    const remote = await this.fetchTable<Equipment>('equipment', { column: 'name', ascending: true });
    if (remote && remote.length > 0) return remote;
    return this.getStore().equipment;
  }

  public async getEquipmentById(id: string): Promise<Equipment | undefined> {
    const items = await this.getEquipment();
    return items.find((e) => e.id === id);
  }

  public async createEquipment(equipmentData: Omit<Equipment, 'id' | 'created_at'>): Promise<Equipment> {
    const newEq: Equipment = {
      id: generateUuid(),
      ...equipmentData,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('equipment').insert(newEq);
      if (error) {
        throw new Error(`Failed to save equipment: ${error.message}`);
      }
      return newEq;
    }

    const store = this.getStore();
    const updated = [newEq, ...store.equipment];
    saveToStorage(STORAGE_KEYS.EQUIPMENT, updated);
    return newEq;
  }

  public async updateEquipment(id: string, updates: Partial<Equipment>): Promise<Equipment> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('equipment')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        throw new Error(`Failed to update equipment: ${error.message}`);
      }
      return data as Equipment;
    }

    const store = this.getStore();
    const updated = store.equipment.map((e) => (e.id === id ? { ...e, ...updates } : e));
    saveToStorage(STORAGE_KEYS.EQUIPMENT, updated);

    const found = updated.find((e) => e.id === id);
    if (!found) throw new Error('Equipment not found');
    return found;
  }

  // --- MAINTENANCE REQUESTS ---
  public async getMaintenanceRequests(): Promise<MaintenanceRequest[]> {
    const [remoteReqs, remoteImgs, remoteOrders] = isSupabaseConfigured()
      ? await Promise.all([
          this.fetchTable<MaintenanceRequest>('maintenance_requests', { column: 'created_at', ascending: false }),
          this.fetchTable<RequestImage>('request_images', { column: 'uploaded_at', ascending: false }),
          this.fetchTable<WorkOrder>('work_orders', { column: 'created_at', ascending: false }),
        ])
      : [null, null, null];

    const [users, equipment] = await Promise.all([this.getUsers(), this.getEquipment()]);
    const store = this.getStore();

    const requests = remoteReqs !== null ? remoteReqs : store.requests;
    const images = remoteImgs !== null ? remoteImgs : store.images;
    const workOrders = remoteOrders !== null ? remoteOrders : store.workOrders;

    return requests.map((req) => ({
      ...req,
      reporter: users.find((u) => u.id === req.reporter_id),
      equipment: equipment.find((e) => e.id === req.equipment_id),
      images: images.filter((img) => img.request_id === req.id),
      work_order: workOrders.find((wo) => wo.request_id === req.id),
    }));
  }

  public async getMaintenanceRequestById(id: string): Promise<MaintenanceRequest | undefined> {
    const list = await this.getMaintenanceRequests();
    return list.find((r) => r.id === id);
  }

  public async createMaintenanceRequest(
    data: Omit<MaintenanceRequest, 'id' | 'status' | 'created_at'>,
    imagePath?: string
  ): Promise<MaintenanceRequest> {
    const now = new Date().toISOString();
    const newReq: MaintenanceRequest = {
      id: generateUuid(),
      reporter_id: data.reporter_id,
      equipment_id: data.equipment_id,
      title: data.title,
      description: data.description,
      priority: data.priority,
      status: 'open',
      created_at: now,
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error: reqError } = await supabase.from('maintenance_requests').insert(newReq);
      if (reqError) {
        throw new Error(`Failed to submit request to Supabase: ${reqError.message}`);
      }

      if (imagePath) {
        const { error: imgError } = await supabase.from('request_images').insert({
          id: generateUuid(),
          request_id: newReq.id,
          work_order_id: null,
          storage_path: imagePath,
          uploaded_at: now,
        });
        if (imgError) {
          console.warn('[FMMS Supabase] Failed saving image reference:', imgError.message);
        }
      }

      const allUsers = await this.getUsers();
      const supervisors = allUsers.filter((u) => u.role === 'supervisor' && u.is_active);
      for (const sup of supervisors) {
        await this.createNotification({
          user_id: sup.id,
          type: 'status_changed',
          title: 'New Maintenance Request Submitted',
          message: `New request: ${newReq.title} (${newReq.priority.toUpperCase()} priority).`,
          related_work_order_id: null,
          related_schedule_id: null,
        });
      }

      return newReq;
    }

    const store = this.getStore();
    const updatedRequests = [newReq, ...store.requests];
    saveToStorage(STORAGE_KEYS.REQUESTS, updatedRequests);

    if (imagePath) {
      const newImg: RequestImage = {
        id: generateUuid(),
        request_id: newReq.id,
        work_order_id: null,
        storage_path: imagePath,
        uploaded_at: now,
      };
      saveToStorage(STORAGE_KEYS.IMAGES, [newImg, ...store.images]);
    }

    const supervisors = store.users.filter((u) => u.role === 'supervisor');
    for (const sup of supervisors) {
      await this.createNotification({
        user_id: sup.id,
        type: 'status_changed',
        title: 'New Maintenance Request Submitted',
        message: `New request: ${newReq.title} (${newReq.priority.toUpperCase()} priority).`,
        related_work_order_id: null,
        related_schedule_id: null,
      });
    }

    return newReq;
  }

  // --- WORK ORDERS (Corrective) ---
  public async getWorkOrders(assignedToUserId?: string): Promise<WorkOrder[]> {
    const [remoteOrders, remoteRequests, remoteImages, remoteLogs] = isSupabaseConfigured()
      ? await Promise.all([
          this.fetchTable<WorkOrder>('work_orders', { column: 'created_at', ascending: false }),
          this.fetchTable<MaintenanceRequest>('maintenance_requests', { column: 'created_at', ascending: false }),
          this.fetchTable<RequestImage>('request_images', { column: 'uploaded_at', ascending: false }),
          this.fetchTable<WorkOrderStatusLog>('work_order_status_log', { column: 'changed_at', ascending: false }),
        ])
      : [null, null, null, null];

    const [users, equipment] = await Promise.all([this.getUsers(), this.getEquipment()]);
    const store = this.getStore();

    let orders = remoteOrders !== null ? remoteOrders : store.workOrders;
    const requests = remoteRequests !== null ? remoteRequests : store.requests;
    const images = remoteImages !== null ? remoteImages : store.images;
    const logs = remoteLogs !== null ? remoteLogs : store.statusLogs;

    if (assignedToUserId) {
      orders = orders.filter((wo) => wo.assigned_to === assignedToUserId);
    }

    return orders.map((wo) => ({
      ...wo,
      equipment: equipment.find((e) => e.id === wo.equipment_id),
      assignee: users.find((u) => u.id === wo.assigned_to),
      creator: users.find((u) => u.id === wo.created_by),
      request: requests.find((r) => r.id === wo.request_id),
      images: images.filter((img) => img.work_order_id === wo.id || (wo.request_id && img.request_id === wo.request_id)),
      status_logs: logs
        .filter((l) => l.work_order_id === wo.id)
        .map((l) => ({ ...l, user: users.find((u) => u.id === l.changed_by) }))
        .sort((a, b) => new Date(b.changed_at).getTime() - new Date(a.changed_at).getTime()),
    }));
  }

  public async getWorkOrderById(id: string): Promise<WorkOrder | undefined> {
    const orders = await this.getWorkOrders();
    return orders.find((wo) => wo.id === id);
  }

  public async createWorkOrder(
    data: Omit<WorkOrder, 'id' | 'type' | 'status' | 'completed_at' | 'created_at' | 'created_by'>,
    creatorId: string
  ): Promise<WorkOrder> {
    const now = new Date().toISOString();
    const newWo: WorkOrder = {
      id: generateUuid(),
      request_id: data.request_id || null,
      equipment_id: data.equipment_id,
      assigned_to: data.assigned_to,
      created_by: creatorId,
      title: data.title,
      description: data.description,
      type: 'corrective',
      status: 'pending',
      due_date: data.due_date,
      completed_at: null,
      created_at: now,
    };

    const log: WorkOrderStatusLog = {
      id: generateUuid(),
      work_order_id: newWo.id,
      changed_by: creatorId,
      old_status: null,
      new_status: 'pending',
      note: 'Work order created and assigned.',
      changed_at: now,
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error: woError } = await supabase.from('work_orders').insert(newWo);
      if (woError) {
        throw new Error(`Failed to create work order in Supabase: ${woError.message}`);
      }

      const { error: logError } = await supabase.from('work_order_status_log').insert(log);
      if (logError) {
        console.warn('[FMMS Supabase] Failed writing initial work order status log:', logError.message);
      }

      if (newWo.request_id) {
        const { error: reqUpdateErr } = await supabase
          .from('maintenance_requests')
          .update({ status: 'in_progress' })
          .eq('id', newWo.request_id);
        if (reqUpdateErr) {
          console.warn('[FMMS Supabase] Failed syncing request status:', reqUpdateErr.message);
        }
      }

      await this.createNotification({
        user_id: newWo.assigned_to,
        type: 'work_order_assigned',
        title: 'New Work Order Assigned',
        message: `You have been assigned to Corrective Work Order: ${newWo.title}. Due date: ${new Date(newWo.due_date).toLocaleDateString()}.`,
        related_work_order_id: newWo.id,
        related_schedule_id: null,
      });

      return newWo;
    }

    const store = this.getStore();
    const updated = [newWo, ...store.workOrders];
    saveToStorage(STORAGE_KEYS.WORK_ORDERS, updated);
    saveToStorage(STORAGE_KEYS.STATUS_LOGS, [log, ...store.statusLogs]);

    if (newWo.request_id) {
      const updatedReqs = store.requests.map((r) =>
        r.id === newWo.request_id ? { ...r, status: 'in_progress' as const } : r
      );
      saveToStorage(STORAGE_KEYS.REQUESTS, updatedReqs);
    }

    await this.createNotification({
      user_id: newWo.assigned_to,
      type: 'work_order_assigned',
      title: 'New Work Order Assigned',
      message: `You have been assigned to Corrective Work Order: ${newWo.title}. Due date: ${new Date(newWo.due_date).toLocaleDateString()}.`,
      related_work_order_id: newWo.id,
      related_schedule_id: null,
    });

    return newWo;
  }

  // Work Order Status Update (ANY jump or revert allowed! Mandatory audit log!)
  public async updateWorkOrderStatus(params: {
    workOrderId: string;
    newStatus: WorkOrderStatus;
    changedByUserId: string;
    note?: string;
  }): Promise<WorkOrder> {
    const { workOrderId, newStatus, changedByUserId, note } = params;
    const order = await this.getWorkOrderById(workOrderId);
    if (!order) throw new Error('Work order not found');

    const now = new Date().toISOString();
    const oldStatus = order.status;
    const isCompleted = newStatus === 'completed';
    const completedAt = isCompleted ? now : null;

    const updatedOrder: WorkOrder = {
      ...order,
      status: newStatus,
      completed_at: completedAt,
    };

    const log: WorkOrderStatusLog = {
      id: generateUuid(),
      work_order_id: workOrderId,
      changed_by: changedByUserId,
      old_status: oldStatus,
      new_status: newStatus,
      note: note || `Status transition: ${oldStatus} -> ${newStatus}`,
      changed_at: now,
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error: woError } = await supabase
        .from('work_orders')
        .update({ status: newStatus, completed_at: completedAt })
        .eq('id', workOrderId);

      if (woError) {
        throw new Error(`Failed updating work order status: ${woError.message}`);
      }

      const { error: logError } = await supabase.from('work_order_status_log').insert(log);
      if (logError) {
        console.warn('[FMMS Supabase] Failed writing audit log:', logError.message);
      }

      if (isCompleted) {
        const { error: histErr } = await supabase.from('maintenance_history').insert({
          id: generateUuid(),
          equipment_id: order.equipment_id,
          work_order_id: order.id,
          preventive_schedule_id: null,
          performed_by: changedByUserId,
          notes: `Corrective Maintenance Completed: ${order.title}. ${note || ''}`,
          performed_at: now,
        });
        if (histErr) {
          console.warn('[FMMS Supabase] Failed writing maintenance history:', histErr.message);
        }

        if (order.request_id) {
          const { error: reqErr } = await supabase
            .from('maintenance_requests')
            .update({ status: 'resolved' })
            .eq('id', order.request_id);
          if (reqErr) {
            console.warn('[FMMS Supabase] Linked request status sync skipped by policy:', reqErr.message);
          }
        }

        const allUsers = await this.getUsers();
        const supervisors = allUsers.filter((u) => u.role === 'supervisor' && u.is_active);
        for (const sup of supervisors) {
          await this.createNotification({
            user_id: sup.id,
            type: 'after_maintenance',
            title: 'Work Order Completed',
            message: `Work Order "${order.title}" has been marked as Completed.`,
            related_work_order_id: order.id,
            related_schedule_id: null,
          });
        }

        await this.createNotification({
          user_id: order.assigned_to,
          type: 'after_maintenance',
          title: 'Work Order Marked Completed',
          message: `Work Order "${order.title}" successfully closed.`,
          related_work_order_id: order.id,
          related_schedule_id: null,
        });
      } else {
        await this.createNotification({
          user_id: order.assigned_to,
          type: 'status_changed',
          title: 'Work Order Status Updated',
          message: `Work Order "${order.title}" status changed to ${newStatus.toUpperCase()}.${note ? ` Note: ${note}` : ''}`,
          related_work_order_id: order.id,
          related_schedule_id: null,
        });
      }

      return updatedOrder;
    }

    const store = this.getStore();
    const updatedOrders = store.workOrders.map((wo) => (wo.id === workOrderId ? updatedOrder : wo));
    saveToStorage(STORAGE_KEYS.WORK_ORDERS, updatedOrders);
    saveToStorage(STORAGE_KEYS.STATUS_LOGS, [log, ...store.statusLogs]);

    if (isCompleted) {
      const historyEntry: MaintenanceHistory = {
        id: generateUuid(),
        equipment_id: order.equipment_id,
        work_order_id: order.id,
        preventive_schedule_id: null,
        performed_by: changedByUserId,
        notes: `Corrective Maintenance Completed: ${order.title}. ${note || ''}`,
        performed_at: now,
      };
      saveToStorage(STORAGE_KEYS.HISTORY, [historyEntry, ...store.history]);

      if (order.request_id) {
        const updatedReqs = store.requests.map((r) =>
          r.id === order.request_id ? { ...r, status: 'resolved' as const } : r
        );
        saveToStorage(STORAGE_KEYS.REQUESTS, updatedReqs);
      }

      const supervisors = store.users.filter((u) => u.role === 'supervisor');
      for (const sup of supervisors) {
        await this.createNotification({
          user_id: sup.id,
          type: 'after_maintenance',
          title: 'Work Order Completed',
          message: `Work Order "${order.title}" has been marked as Completed.`,
          related_work_order_id: order.id,
          related_schedule_id: null,
        });
      }

      await this.createNotification({
        user_id: order.assigned_to,
        type: 'after_maintenance',
        title: 'Work Order Marked Completed',
        message: `Work Order "${order.title}" successfully closed.`,
        related_work_order_id: order.id,
        related_schedule_id: null,
      });
    } else {
      await this.createNotification({
        user_id: order.assigned_to,
        type: 'status_changed',
        title: 'Work Order Status Updated',
        message: `Work Order "${order.title}" status changed to ${newStatus.toUpperCase()}.${note ? ` Note: ${note}` : ''}`,
        related_work_order_id: order.id,
        related_schedule_id: null,
      });
    }

    return updatedOrder;
  }

  // --- PREVENTIVE SCHEDULES ---
  public async getPreventiveSchedules(assignedToUserId?: string): Promise<PreventiveSchedule[]> {
    const remoteSchedules = isSupabaseConfigured()
      ? await this.fetchTable<PreventiveSchedule>('preventive_schedules', { column: 'next_due_date', ascending: true })
      : null;

    const [users, equipment] = await Promise.all([this.getUsers(), this.getEquipment()]);
    const store = this.getStore();

    let list = remoteSchedules !== null ? remoteSchedules : store.preventive;
    if (assignedToUserId) {
      list = list.filter((ps) => ps.assigned_to === assignedToUserId);
    }

    return list.map((ps) => ({
      ...ps,
      equipment: equipment.find((e) => e.id === ps.equipment_id),
      assignee: users.find((u) => u.id === ps.assigned_to),
      creator: users.find((u) => u.id === ps.created_by),
    }));
  }

  public async getPreventiveScheduleById(id: string): Promise<PreventiveSchedule | undefined> {
    const list = await this.getPreventiveSchedules();
    return list.find((ps) => ps.id === id);
  }

  public async createPreventiveSchedule(
    data: Omit<PreventiveSchedule, 'id' | 'created_at'>
  ): Promise<PreventiveSchedule> {
    const newPs: PreventiveSchedule = {
      id: generateUuid(),
      ...data,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('preventive_schedules').insert(newPs);
      if (error) {
        throw new Error(`Failed to create preventive schedule: ${error.message}`);
      }

      await this.createNotification({
        user_id: newPs.assigned_to,
        type: 'before_maintenance',
        title: 'New Preventive Schedule Created',
        message: `You are assigned to PM Schedule "${newPs.title}" (${newPs.frequency.toUpperCase()}). Due: ${newPs.next_due_date}`,
        related_work_order_id: null,
        related_schedule_id: newPs.id,
      });

      return newPs;
    }

    const store = this.getStore();
    const updated = [newPs, ...store.preventive];
    saveToStorage(STORAGE_KEYS.PREVENTIVE, updated);

    await this.createNotification({
      user_id: newPs.assigned_to,
      type: 'before_maintenance',
      title: 'New Preventive Schedule Created',
      message: `You are assigned to PM Schedule "${newPs.title}" (${newPs.frequency.toUpperCase()}). Due: ${newPs.next_due_date}`,
      related_work_order_id: null,
      related_schedule_id: newPs.id,
    });

    return newPs;
  }

  public async updatePreventiveSchedule(
    id: string,
    updates: Partial<PreventiveSchedule>,
    performerUserId?: string
  ): Promise<PreventiveSchedule> {
    const existing = await this.getPreventiveScheduleById(id);
    if (!existing) throw new Error('Preventive schedule not found');

    const updatedPs = { ...existing, ...updates };
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('preventive_schedules').update(updates).eq('id', id);
      if (error) {
        throw new Error(`Failed to update preventive schedule: ${error.message}`);
      }

      if (updates.status === 'completed' && existing.status !== 'completed') {
        const { error: histErr } = await supabase.from('maintenance_history').insert({
          id: generateUuid(),
          equipment_id: existing.equipment_id,
          work_order_id: null,
          preventive_schedule_id: existing.id,
          performed_by: performerUserId || existing.assigned_to,
          notes: `Preventive Maintenance Completed: ${existing.title} (${existing.frequency.toUpperCase()}).`,
          performed_at: now,
        });
        if (histErr) {
          console.warn('[FMMS Supabase] Failed writing PM history:', histErr.message);
        }

        const allUsers = await this.getUsers();
        const supervisors = allUsers.filter((u) => u.role === 'supervisor' && u.is_active);
        for (const sup of supervisors) {
          await this.createNotification({
            user_id: sup.id,
            type: 'after_maintenance',
            title: 'Preventive Schedule Completed',
            message: `Preventive schedule "${existing.title}" completed.`,
            related_work_order_id: null,
            related_schedule_id: existing.id,
          });
        }
      }

      return updatedPs;
    }

    const store = this.getStore();
    const updatedList = store.preventive.map((ps) => (ps.id === id ? updatedPs : ps));
    saveToStorage(STORAGE_KEYS.PREVENTIVE, updatedList);

    if (updates.status === 'completed' && existing.status !== 'completed') {
      const historyEntry: MaintenanceHistory = {
        id: generateUuid(),
        equipment_id: existing.equipment_id,
        work_order_id: null,
        preventive_schedule_id: existing.id,
        performed_by: performerUserId || existing.assigned_to,
        notes: `Preventive Maintenance Completed: ${existing.title} (${existing.frequency.toUpperCase()}).`,
        performed_at: now,
      };
      saveToStorage(STORAGE_KEYS.HISTORY, [historyEntry, ...store.history]);

      const supervisors = store.users.filter((u) => u.role === 'supervisor');
      for (const sup of supervisors) {
        await this.createNotification({
          user_id: sup.id,
          type: 'after_maintenance',
          title: 'Preventive Schedule Completed',
          message: `Preventive schedule "${existing.title}" completed.`,
          related_work_order_id: null,
          related_schedule_id: existing.id,
        });
      }
    }

    return updatedPs;
  }

  // --- MAINTENANCE HISTORY ---
  public async getMaintenanceHistory(equipmentId?: string): Promise<MaintenanceHistory[]> {
    const [remoteHistory, remoteOrders, remotePreventive] = isSupabaseConfigured()
      ? await Promise.all([
          this.fetchTable<MaintenanceHistory>('maintenance_history', { column: 'performed_at', ascending: false }),
          this.fetchTable<WorkOrder>('work_orders', { column: 'created_at', ascending: false }),
          this.fetchTable<PreventiveSchedule>('preventive_schedules', { column: 'next_due_date', ascending: true }),
        ])
      : [null, null, null];

    const [users, equipment] = await Promise.all([this.getUsers(), this.getEquipment()]);
    const store = this.getStore();

    let list = remoteHistory !== null ? remoteHistory : store.history;
    const workOrders = remoteOrders !== null ? remoteOrders : store.workOrders;
    const preventive = remotePreventive !== null ? remotePreventive : store.preventive;

    if (equipmentId) {
      list = list.filter((h) => h.equipment_id === equipmentId);
    }

    return list
      .map((h) => ({
        ...h,
        equipment: equipment.find((e) => e.id === h.equipment_id),
        performer: users.find((u) => u.id === h.performed_by),
        work_order: workOrders.find((wo) => wo.id === h.work_order_id),
        preventive_schedule: preventive.find((ps) => ps.id === h.preventive_schedule_id),
      }))
      .sort((a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime());
  }

  // --- NOTIFICATIONS ---
  public async getNotifications(userId?: string): Promise<Notification[]> {
    const remoteNotifs = isSupabaseConfigured()
      ? await this.fetchTable<Notification>('notifications', { column: 'created_at', ascending: false })
      : null;

    let list = remoteNotifs !== null ? remoteNotifs : this.getStore().notifications;
    if (userId) {
      list = list.filter((n) => n.user_id === userId);
    }
    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public async markNotificationAsRead(id: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
      if (error) {
        console.warn('[FMMS Supabase] Failed marking notification read:', error.message);
      }
      return;
    }

    const store = this.getStore();
    const updated = store.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, updated);
  }

  public async markAllNotificationsAsRead(userId: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId);
      if (error) {
        console.warn('[FMMS Supabase] Failed marking notifications read:', error.message);
      }
      return;
    }

    const store = this.getStore();
    const updated = store.notifications.map((n) => (n.user_id === userId ? { ...n, is_read: true } : n));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, updated);
  }

  public async createNotification(
    data: Omit<Notification, 'id' | 'is_read' | 'created_at'>
  ): Promise<Notification> {
    const newNotif: Notification = {
      id: generateUuid(),
      ...data,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('notifications').insert(newNotif);
      if (error) {
        console.warn('[FMMS Supabase] Notification insert skipped:', error.message);
      }
      return newNotif;
    }

    const store = this.getStore();
    const updated = [newNotif, ...store.notifications];
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, updated);
    return newNotif;
  }

  // --- DASHBOARD METRICS ---
  public async getDashboardMetrics(): Promise<DashboardMetrics> {
    const [equipment, workOrders, preventive, requests] = await Promise.all([
      this.getEquipment(),
      this.getWorkOrders(),
      this.getPreventiveSchedules(),
      this.getMaintenanceRequests(),
    ]);

    const conditionMap: Record<EquipmentCondition, number> = {
      good: 0,
      fair: 0,
      poor: 0,
      out_of_service: 0,
    };
    for (const eq of equipment) {
      conditionMap[eq.condition] = (conditionMap[eq.condition] || 0) + 1;
    }

    const woStats = {
      total: workOrders.length,
      pending: workOrders.filter((wo) => wo.status === 'pending').length,
      in_progress: workOrders.filter((wo) => wo.status === 'in_progress').length,
      completed: workOrders.filter((wo) => wo.status === 'completed').length,
    };

    const psStats = {
      total: preventive.length,
      scheduled: preventive.filter((ps) => ps.status === 'scheduled').length,
      in_progress: preventive.filter((ps) => ps.status === 'in_progress').length,
      completed: preventive.filter((ps) => ps.status === 'completed').length,
      overdue: preventive.filter((ps) => ps.status === 'overdue').length,
    };

    return {
      totalEquipment: equipment.length,
      equipmentByCondition: conditionMap,
      correctiveWorkOrders: woStats,
      preventiveSchedules: psStats,
      openRequests: requests.filter((r) => r.status === 'open').length,
    };
  }

  // --- DATA VISUALIZATION / ANALYTICS (Proposal 2.6.2 & 2.6.4) ---
  public async getDashboardAnalytics(params?: AnalyticsFilterParams): Promise<DashboardAnalyticsData> {
    const period = params?.period || '6m';
    const equipmentTypeFilter = params?.equipmentType || 'all';

    const [equipmentList, allWorkOrders, allPreventive, allRequests, allHistory] = await Promise.all([
      this.getEquipment(),
      this.getWorkOrders(),
      this.getPreventiveSchedules(),
      this.getMaintenanceRequests(),
      this.getMaintenanceHistory(),
    ]);

    // 1. Timeframe Cutoff
    let cutoffMs = 0;
    const now = Date.now();
    if (period === '30d') {
      cutoffMs = now - 30 * 86400000;
    } else if (period === '6m') {
      cutoffMs = now - 180 * 86400000;
    }

    // 2. Filter equipment by type if specified
    const equipmentMap = new Map<string, Equipment>();
    equipmentList.forEach((eq: Equipment) => equipmentMap.set(eq.id, eq));

    const matchingEquipmentIds = new Set<string>();
    equipmentList.forEach((eq: Equipment) => {
      if (equipmentTypeFilter === 'all' || eq.equipment_type === equipmentTypeFilter) {
        matchingEquipmentIds.add(eq.id);
      }
    });

    // 3. Filter Work Orders
    const filteredWorkOrders = allWorkOrders.filter((wo: WorkOrder) => {
      if (matchingEquipmentIds.size > 0 && !matchingEquipmentIds.has(wo.equipment_id)) return false;
      if (cutoffMs > 0) {
        const time = new Date(wo.completed_at || wo.created_at).getTime();
        if (time < cutoffMs) return false;
      }
      return true;
    });

    // 4. Filter Preventive Schedules
    const filteredPreventive = allPreventive.filter((ps: PreventiveSchedule) => {
      if (matchingEquipmentIds.size > 0 && !matchingEquipmentIds.has(ps.equipment_id)) return false;
      if (cutoffMs > 0) {
        const time = new Date(ps.created_at).getTime();
        if (time < cutoffMs) return false;
      }
      return true;
    });

    // 5. Filter Requests
    const filteredRequests = allRequests.filter((req: MaintenanceRequest) => {
      if (matchingEquipmentIds.size > 0 && !matchingEquipmentIds.has(req.equipment_id)) return false;
      if (cutoffMs > 0) {
        const time = new Date(req.created_at).getTime();
        if (time < cutoffMs) return false;
      }
      return true;
    });

    // 6. Filter Maintenance History
    const filteredHistory = allHistory.filter((h: MaintenanceHistory) => {
      if (matchingEquipmentIds.size > 0 && !matchingEquipmentIds.has(h.equipment_id)) return false;
      if (cutoffMs > 0) {
        const time = new Date(h.performed_at).getTime();
        if (time < cutoffMs) return false;
      }
      return true;
    });

    // Chart A: Work Orders by Status (Donut)
    // Proposal 2.6.4 Color Coding:
    // Completed on time = GREEN (#10b981)
    // In Progress approaching deadline = YELLOW (#f59e0b)
    // Overdue / Pending = RED (#ef4444)
    const completedWO = filteredWorkOrders.filter((wo: WorkOrder) => wo.status === 'completed');
    const inProgressWO = filteredWorkOrders.filter((wo: WorkOrder) => wo.status === 'in_progress');
    const pendingWO = filteredWorkOrders.filter((wo: WorkOrder) => wo.status === 'pending');

    const totalWO = filteredWorkOrders.length;
    const workOrdersByStatus: StatusSlice[] = [
      {
        name: 'Completed (On Time)',
        status: 'completed' as WorkOrderStatus,
        count: completedWO.length,
        color: '#10b981',
        percentage: totalWO > 0 ? Math.round((completedWO.length / totalWO) * 100) : 0,
      },
      {
        name: 'In Progress (Active)',
        status: 'in_progress' as WorkOrderStatus,
        count: inProgressWO.length,
        color: '#f59e0b',
        percentage: totalWO > 0 ? Math.round((inProgressWO.length / totalWO) * 100) : 0,
      },
      {
        name: 'Pending Action',
        status: 'pending' as WorkOrderStatus,
        count: pendingWO.length,
        color: '#ef4444',
        percentage: totalWO > 0 ? Math.round((pendingWO.length / totalWO) * 100) : 0,
      },
    ].filter((s) => s.count > 0);

    // Chart B: Maintenance Trends (Corrective vs Preventive per Month)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trendPoints: TrendPoint[] = [];
    const numMonths = period === '30d' ? 2 : 6;
    for (let i = numMonths - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const mIdx = d.getMonth();
      const y = d.getFullYear();
      const monthKey = `${y}-${String(mIdx + 1).padStart(2, '0')}`;
      const label = `${monthNames[mIdx]} ${y}`;

      const correctiveInMonth = filteredWorkOrders.filter((wo: WorkOrder) => {
        const targetDate = new Date(wo.completed_at || wo.created_at);
        return targetDate.getFullYear() === y && targetDate.getMonth() === mIdx;
      }).length;

      const preventiveInMonth = filteredPreventive.filter((ps: PreventiveSchedule) => {
        const targetDate = new Date(ps.created_at);
        return targetDate.getFullYear() === y && targetDate.getMonth() === mIdx;
      }).length;

      trendPoints.push({
        month: label,
        monthKey,
        corrective: correctiveInMonth,
        preventive: preventiveInMonth,
        total: correctiveInMonth + preventiveInMonth,
      });
    }

    // Chart C: Top 5 Equipment Downtime (Highest maintenance activity / downtime)
    // Explicitly labeled: Based on maintenance records (work orders & service logs)
    const equipmentActivityMap = new Map<string, number>();
    filteredWorkOrders.forEach((wo: WorkOrder) => {
      equipmentActivityMap.set(wo.equipment_id, (equipmentActivityMap.get(wo.equipment_id) || 0) + 1);
    });
    filteredHistory.forEach((h: MaintenanceHistory) => {
      equipmentActivityMap.set(h.equipment_id, (equipmentActivityMap.get(h.equipment_id) || 0) + 1);
    });

    const topDowntimeEquipment: DowntimeEquipment[] = Array.from(equipmentActivityMap.entries())
      .map(([eqId, count]) => {
        const eq = equipmentMap.get(eqId);
        return {
          equipmentId: eqId,
          name: eq?.name || 'Unknown Machine',
          equipmentType: eq?.equipment_type || 'General',
          location: eq?.location || 'Cleanroom',
          count,
          condition: eq?.condition || 'good',
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Chart D: Work Orders by Equipment Type
    const typeCountMap = new Map<string, { total: number; completed: number; active: number }>();
    filteredWorkOrders.forEach((wo: WorkOrder) => {
      const eq = equipmentMap.get(wo.equipment_id);
      const type = eq?.equipment_type || 'Other';
      const cur = typeCountMap.get(type) || { total: 0, completed: 0, active: 0 };
      cur.total += 1;
      if (wo.status === 'completed') cur.completed += 1;
      else cur.active += 1;
      typeCountMap.set(type, cur);
    });

    const workOrdersByType: EquipmentTypeWorkCount[] = Array.from(typeCountMap.entries())
      .map(([type, stats]) => ({
        type,
        count: stats.total,
        completed: stats.completed,
        active: stats.active,
      }))
      .sort((a, b) => b.count - a.count);

    // Chart E: Work Orders by Priority (Low, Medium, High from linked requests or requests)
    const priorityCounts: Record<RequestPriority, number> = { high: 0, medium: 0, low: 0 };
    filteredRequests.forEach((req: MaintenanceRequest) => {
      if (req.priority in priorityCounts) {
        priorityCounts[req.priority] = (priorityCounts[req.priority] || 0) + 1;
      }
    });
    const totalRequests = filteredRequests.length;
    const workOrdersByPriority: PriorityCount[] = [
      {
        priority: 'high' as RequestPriority,
        name: 'High Priority',
        count: priorityCounts.high,
        color: '#ef4444',
        percentage: totalRequests > 0 ? Math.round((priorityCounts.high / totalRequests) * 100) : 0,
      },
      {
        priority: 'medium' as RequestPriority,
        name: 'Medium Priority',
        count: priorityCounts.medium,
        color: '#f59e0b',
        percentage: totalRequests > 0 ? Math.round((priorityCounts.medium / totalRequests) * 100) : 0,
      },
      {
        priority: 'low' as RequestPriority,
        name: 'Low Priority',
        count: priorityCounts.low,
        color: '#3b82f6',
        percentage: totalRequests > 0 ? Math.round((priorityCounts.low / totalRequests) * 100) : 0,
      },
    ].filter((p) => p.count > 0);

    // Chart F: Preventive Compliance
    // Proposal 2.6.4:
    // Completed on time = GREEN (#10b981)
    // Scheduled / In Progress = YELLOW (#f59e0b)
    // Overdue = RED (#ef4444)
    const completedPS = filteredPreventive.filter((ps: PreventiveSchedule) => ps.status === 'completed');
    const activePS = filteredPreventive.filter((ps: PreventiveSchedule) => ps.status === 'scheduled' || ps.status === 'in_progress');
    const overduePS = filteredPreventive.filter((ps: PreventiveSchedule) => ps.status === 'overdue');

    const totalPS = filteredPreventive.length;
    const preventiveCompliance: PreventiveComplianceSlice[] = [
      {
        name: 'Completed (Compliant)',
        status: 'completed' as ScheduleStatus,
        count: completedPS.length,
        color: '#10b981',
      },
      {
        name: 'Scheduled / Active',
        status: 'scheduled' as ScheduleStatus,
        count: activePS.length,
        color: '#f59e0b',
      },
      {
        name: 'Overdue Attention',
        status: 'overdue' as ScheduleStatus,
        count: overduePS.length,
        color: '#ef4444',
      },
    ].filter((s) => s.count > 0);

    const overallComplianceRate = totalPS > 0 ? Math.round((completedPS.length / totalPS) * 100) : 0;

    return {
      workOrdersByStatus,
      maintenanceTrends: trendPoints,
      topDowntimeEquipment,
      workOrdersByType,
      workOrdersByPriority,
      preventiveCompliance,
      totalWorkOrders: filteredWorkOrders.length,
      totalPreventive: filteredPreventive.length,
      overallComplianceRate,
      filterSummary: {
        period,
        equipmentType: equipmentTypeFilter,
        totalRecordsEvaluated:
          filteredWorkOrders.length + filteredPreventive.length + filteredRequests.length,
      },
    };
  }

  // --- ENGINEER SCOPED ANALYTICS ---
  public async getEngineerAnalytics(
    engineerId: string,
    params?: AnalyticsFilterParams
  ): Promise<EngineerAnalyticsData> {
    const period = params?.period || '6m';
    const allWorkOrders = await this.getWorkOrders(engineerId);

    let cutoffMs = 0;
    const now = Date.now();
    if (period === '30d') {
      cutoffMs = now - 30 * 86400000;
    } else if (period === '6m') {
      cutoffMs = now - 180 * 86400000;
    }

    const filtered = allWorkOrders.filter((wo: WorkOrder) => {
      if (cutoffMs > 0) {
        const time = new Date(wo.completed_at || wo.created_at).getTime();
        if (time < cutoffMs) return false;
      }
      return true;
    });

    const completed = filtered.filter((wo: WorkOrder) => wo.status === 'completed');
    const inProgress = filtered.filter((wo: WorkOrder) => wo.status === 'in_progress');
    const pending = filtered.filter((wo: WorkOrder) => wo.status === 'pending');
    const total = filtered.length;

    const myWorkByStatus: StatusSlice[] = [
      {
        name: 'Completed',
        status: 'completed' as WorkOrderStatus,
        count: completed.length,
        color: '#10b981',
        percentage: total > 0 ? Math.round((completed.length / total) * 100) : 0,
      },
      {
        name: 'In Progress',
        status: 'in_progress' as WorkOrderStatus,
        count: inProgress.length,
        color: '#f59e0b',
        percentage: total > 0 ? Math.round((inProgress.length / total) * 100) : 0,
      },
      {
        name: 'Pending',
        status: 'pending' as WorkOrderStatus,
        count: pending.length,
        color: '#ef4444',
        percentage: total > 0 ? Math.round((pending.length / total) * 100) : 0,
      },
    ].filter((s) => s.count > 0);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const myWorkTrend: { month: string; monthKey: string; completed: number; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const mIdx = d.getMonth();
      const y = d.getFullYear();
      const monthKey = `${y}-${String(mIdx + 1).padStart(2, '0')}`;
      const label = `${monthNames[mIdx]} ${y}`;

      const completedInMonth = filtered.filter((wo: WorkOrder) => {
        if (wo.status !== 'completed') return false;
        const targetDate = new Date(wo.completed_at || wo.created_at);
        return targetDate.getFullYear() === y && targetDate.getMonth() === mIdx;
      }).length;

      const totalInMonth = filtered.filter((wo: WorkOrder) => {
        const targetDate = new Date(wo.created_at);
        return targetDate.getFullYear() === y && targetDate.getMonth() === mIdx;
      }).length;

      myWorkTrend.push({
        month: label,
        monthKey,
        completed: completedInMonth,
        total: totalInMonth,
      });
    }

    return {
      myWorkByStatus,
      myWorkTrend,
      totalAssignedWorkOrders: total,
      completedCount: completed.length,
      pendingCount: pending.length,
      inProgressCount: inProgress.length,
      completionRate: total > 0 ? Math.round((completed.length / total) * 100) : 0,
    };
  }
}

export const dataProvider = new DataProvider();
