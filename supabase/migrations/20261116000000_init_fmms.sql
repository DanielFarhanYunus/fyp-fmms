-- Facility Maintenance Management System (FMMS)
-- AMKOR Technology Malaysia Sdn. Bhd. (Telok Panglima Garang, Selangor)
-- Database Schema Migration
-- Compatible with Supabase Postgres

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Drop existing tables in reverse dependency order if re-running
drop table if exists work_order_status_log cascade;
drop table if exists notifications cascade;
drop table if exists request_images cascade;
drop table if exists maintenance_history cascade;
drop table if exists preventive_schedules cascade;
drop table if exists work_orders cascade;
drop table if exists maintenance_requests cascade;
drop table if exists equipment cascade;
drop table if exists users cascade;

-- 1. USERS
create table if costly_exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('supervisor', 'engineer')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. EQUIPMENT
create table if costly_exists equipment (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  equipment_type text not null,
  location text not null,
  description text,
  condition text not null check (condition in ('good', 'fair', 'poor', 'out_of_service')),
  created_at timestamptz not null default now()
);

-- 3. MAINTENANCE_REQUESTS
create table if costly_exists maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references users(id) on delete restrict,
  equipment_id uuid not null references equipment(id) on delete restrict,
  title text not null,
  description text not null,
  priority text not null check (priority in ('low', 'medium', 'high')),
  status text not null check (status in ('open', 'in_progress', 'resolved')) default 'open',
  created_at timestamptz not null default now()
);

-- 4. WORK_ORDERS (Corrective only)
create table if costly_exists work_orders (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique references maintenance_requests(id) on delete set null,
  equipment_id uuid not null references equipment(id) on delete restrict,
  assigned_to uuid not null references users(id) on delete restrict,
  created_by uuid not null references users(id) on delete restrict,
  title text not null,
  description text,
  type text not null check (type = 'corrective') default 'corrective',
  status text not null check (status in ('pending', 'in_progress', 'completed')) default 'pending',
  due_date timestamptz not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. PREVENTIVE_SCHEDULES (Separate table from Corrective)
create table if costly_exists preventive_schedules (
  id uuid primary key default gen_random_uuid(),
  equipment_id uuid not null references equipment(id) on delete restrict,
  assigned_to uuid not null references users(id) on delete restrict,
  created_by uuid not null references users(id) on delete restrict,
  title text not null,
  description text,
  frequency text not null check (frequency in ('weekly', 'monthly', 'quarterly', 'yearly')),
  next_due_date date not null,
  status text not null check (status in ('scheduled', 'in_progress', 'completed', 'overdue')) default 'scheduled',
  created_at timestamptz not null default now()
);

-- 6. MAINTENANCE_HISTORY
create table if costly_exists maintenance_history (
  id uuid primary key default gen_random_uuid(),
  equipment_id uuid not null references equipment(id) on delete cascade,
  work_order_id uuid references work_orders(id) on delete set null,
  preventive_schedule_id uuid references preventive_schedules(id) on delete set null,
  performed_by uuid not null references users(id) on delete restrict,
  notes text,
  performed_at timestamptz not null default now()
);

-- 7. REQUEST_IMAGES
create table if costly_exists request_images (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references maintenance_requests(id) on delete cascade,
  work_order_id uuid references work_orders(id) on delete cascade,
  storage_path text not null,
  uploaded_at timestamptz not null default now(),
  constraint chk_image_target check (
    (request_id is not null and work_order_id is null) or
    (request_id is null and work_order_id is not null)
  )
);

-- 8. NOTIFICATIONS (In-app only)
create table if costly_exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type text not null check (type in ('before_maintenance', 'after_maintenance', 'work_order_assigned', 'status_changed')),
  title text not null,
  message text not null,
  related_work_order_id uuid references work_orders(id) on delete cascade,
  related_schedule_id uuid references preventive_schedules(id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 9. WORK_ORDER_STATUS_LOG (Audit trail - mandatory)
create table if costly_exists work_order_status_log (
  id uuid primary key default gen_random_uuid(),
  work_order_id uuid not null references work_orders(id) on delete cascade,
  changed_by uuid not null references users(id) on delete restrict,
  old_status text check (old_status is null or old_status in ('pending', 'in_progress', 'completed')),
  new_status text not null check (new_status in ('pending', 'in_progress', 'completed')),
  note text,
  changed_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_equipment_condition on equipment(condition);
create index if not exists idx_maintenance_requests_status on maintenance_requests(status);
create index if not exists idx_work_orders_status on work_orders(status);
create index if not exists idx_work_orders_assigned_to on work_orders(assigned_to);
create index if not exists idx_preventive_schedules_status on preventive_schedules(status);
create index if not exists idx_preventive_schedules_assigned_to on preventive_schedules(assigned_to);
create index if not exists idx_notifications_user on notifications(user_id, is_read);
create index if not exists idx_wo_status_log_wo on work_order_status_log(work_order_id);

-- Storage bucket for request-images
insert into storage.buckets (id, name, public)
values ('request-images', 'request-images', true)
on conflict (id) do nothing;

-- RLS setup (Enable RLS on all tables)
alter table users enable row level security;
alter table equipment enable row level security;
alter table maintenance_requests enable row level security;
alter table work_orders enable row level security;
alter table preventive_schedules enable row level security;
alter table maintenance_history enable row level security;
alter table request_images enable row level security;
alter table notifications enable row level security;
alter table work_order_status_log enable row level security;

-- Helper function to check if current user is supervisor
create or replace function is_supervisor()
returns boolean as $$
  select exists (
    select 1 from users
    where id = auth.uid() and role = 'supervisor' and is_active = true
  );
$$ language sql security definer;

-- RLS Policies
-- Users: Everyone can read active users; supervisor can update/insert
create policy "Users can read profiles" on users for select using (true);
create policy "Supervisors can manage users" on users for all using (is_supervisor());

-- Equipment: All authenticated users can read; only supervisor can insert/update/delete
create policy "All users can view equipment" on equipment for select using (true);
create policy "Supervisors manage equipment" on equipment for all using (is_supervisor());

-- Maintenance Requests: All can read; reporter or supervisor can create
create policy "All users can view maintenance requests" on maintenance_requests for select using (true);
create policy "Users can create maintenance requests" on maintenance_requests for insert with check (auth.uid() = reporter_id or is_supervisor());
create policy "Supervisor or reporter can update requests" on maintenance_requests for update using (auth.uid() = reporter_id or is_supervisor());

-- Work Orders: All can view; supervisor can create/delete; supervisor and assigned engineer can update
create policy "All users view work orders" on work_orders for select using (true);
create policy "Supervisors create work orders" on work_orders for insert with check (is_supervisor());
create policy "Supervisors and assigned engineer can update work orders" on work_orders for update using (is_supervisor() or assigned_to = auth.uid());

-- Preventive Schedules: All can view; supervisor can create/update
create policy "All users view preventive schedules" on preventive_schedules for select using (true);
create policy "Supervisors manage preventive schedules" on preventive_schedules for all using (is_supervisor());

-- Maintenance History: All can view; supervisor or technician can insert
create policy "All users view maintenance history" on maintenance_history for select using (true);
create policy "Authorized users add maintenance history" on maintenance_history for insert with check (is_supervisor() or performed_by = auth.uid());

-- Request Images: All can view; authenticated users can insert
create policy "All users view images" on request_images for select using (true);
create policy "Authenticated users upload images" on request_images for insert with check (true);

-- Notifications: Users only see their own notifications
create policy "Users see own notifications" on notifications for select using (user_id = auth.uid());
create policy "Users update own notifications" on notifications for update using (user_id = auth.uid());
create policy "System can insert notifications" on notifications for insert with check (true);

-- Work Order Status Log: All can view audit trail; status updates log insertions
create policy "All users view status logs" on work_order_status_log for select using (true);
create policy "Users can insert status log" on work_order_status_log for insert with check (true);
