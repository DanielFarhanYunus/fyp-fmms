-- Migration: Real Supabase Auth RLS hardening & profile UUID/email resolution
-- Maps authenticated auth.users (by UUID or email) cleanly onto public.users
-- so seeded staff accounts and Dashboard-created auth accounts both enforce RBAC.

create or replace function public.current_app_user_id()
returns uuid as $$
  select coalesce(
    (select id from public.users where id = auth.uid() limit 1),
    (select id from public.users where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1)
  );
$$ language sql security definer stable set search_path = public;

create or replace function public.is_supervisor()
returns boolean as $$
  select exists (
    select 1 from public.users
    where id = public.current_app_user_id()
      and role = 'supervisor'
      and is_active = true
  );
$$ language sql security definer stable set search_path = public;

create or replace function public.is_active_staff()
returns boolean as $$
  select exists (
    select 1 from public.users
    where id = public.current_app_user_id()
      and is_active = true
  );
$$ language sql security definer stable set search_path = public;

-- Users table policies
drop policy if exists "Users can read profiles" on users;
create policy "Users can read profiles" on users
  for select using (auth.uid() is not null);

drop policy if exists "Supervisors can manage users" on users;
create policy "Supervisors can manage users" on users
  for all using (public.is_supervisor());

-- Equipment table policies
drop policy if exists "All users can view equipment" on equipment;
create policy "All users can view equipment" on equipment
  for select using (public.is_active_staff());

drop policy if exists "Supervisors manage equipment" on equipment;
create policy "Supervisors manage equipment" on equipment
  for all using (public.is_supervisor());

-- Maintenance requests policies
drop policy if exists "All users can view maintenance requests" on maintenance_requests;
create policy "All users can view maintenance requests" on maintenance_requests
  for select using (public.is_active_staff());

drop policy if exists "Users can create maintenance requests" on maintenance_requests;
create policy "Users can create maintenance requests" on maintenance_requests
  for insert with check (
    public.is_active_staff()
    and (reporter_id = public.current_app_user_id() or public.is_supervisor())
  );

drop policy if exists "Supervisor or reporter can update requests" on maintenance_requests;
create policy "Supervisor or reporter can update requests" on maintenance_requests
  for update using (
    public.is_supervisor()
    or (public.is_active_staff() and reporter_id = public.current_app_user_id())
  );

-- Work orders policies
drop policy if exists "All users view work orders" on work_orders;
create policy "All users view work orders" on work_orders
  for select using (public.is_active_staff());

drop policy if exists "Supervisors create work orders" on work_orders;
create policy "Supervisors create work orders" on work_orders
  for insert with check (public.is_supervisor());

drop policy if exists "Supervisors and assigned engineer can update work orders" on work_orders;
create policy "Supervisors and assigned engineer can update work orders" on work_orders
  for update using (
    public.is_supervisor()
    or (public.is_active_staff() and assigned_to = public.current_app_user_id())
  );

-- Preventive schedules policies
drop policy if exists "All users view preventive schedules" on preventive_schedules;
create policy "All users view preventive schedules" on preventive_schedules
  for select using (public.is_active_staff());

drop policy if exists "Supervisors manage preventive schedules" on preventive_schedules;
create policy "Supervisors manage preventive schedules" on preventive_schedules
  for all using (public.is_supervisor());

-- Maintenance history policies
drop policy if exists "All users view maintenance history" on maintenance_history;
create policy "All users view maintenance history" on maintenance_history
  for select using (public.is_active_staff());

drop policy if exists "Authorized users add maintenance history" on maintenance_history;
create policy "Authorized users add maintenance history" on maintenance_history
  for insert with check (
    public.is_supervisor()
    or (public.is_active_staff() and performed_by = public.current_app_user_id())
  );

-- Request images policies
drop policy if exists "All users view images" on request_images;
create policy "All users view images" on request_images
  for select using (public.is_active_staff());

drop policy if exists "Authenticated users upload images" on request_images;
create policy "Authenticated users upload images" on request_images
  for insert with check (public.is_active_staff());

-- Notifications policies
drop policy if exists "Users see own notifications" on notifications;
create policy "Users see own notifications" on notifications
  for select using (public.is_active_staff() and user_id = public.current_app_user_id());

drop policy if exists "Users update own notifications" on notifications;
create policy "Users update own notifications" on notifications
  for update using (public.is_active_staff() and user_id = public.current_app_user_id());

drop policy if exists "System can insert notifications" on notifications;
create policy "System can insert notifications" on notifications
  for insert with check (public.is_active_staff());

-- Work order status log policies
drop policy if exists "All users view status logs" on work_order_status_log;
create policy "All users view status logs" on work_order_status_log
  for select using (public.is_active_staff());

drop policy if exists "Users can insert status log" on work_order_status_log;
create policy "Users can insert status log" on work_order_status_log
  for insert with check (
    public.is_active_staff()
    and (changed_by is null or changed_by = public.current_app_user_id() or public.is_supervisor())
  );
