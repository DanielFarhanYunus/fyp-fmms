-- Ensure request-images storage bucket allows authenticated staff uploads and public inspection reads
insert into storage.buckets (id, name, public)
values ('request-images', 'request-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read access for request-images" on storage.objects;
create policy "Public read access for request-images"
  on storage.objects for select
  using (bucket_id = 'request-images');

drop policy if exists "Authenticated users can upload request-images" on storage.objects;
create policy "Authenticated users can upload request-images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'request-images');

drop policy if exists "Authenticated users can update request-images" on storage.objects;
create policy "Authenticated users can update request-images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'request-images');

-- Allow assigned engineers to update their assigned preventive schedules and linked request status on completion
drop policy if exists "Assigned engineers update preventive schedules" on preventive_schedules;
create policy "Assigned engineers update preventive schedules"
  on preventive_schedules for update
  using (
    public.is_supervisor()
    or (public.is_active_staff() and assigned_to = public.current_app_user_id())
  );

drop policy if exists "Supervisor or reporter can update requests" on maintenance_requests;
create policy "Supervisor or reporter can update requests"
  on maintenance_requests for update
  using (
    public.is_supervisor()
    or (
      public.is_active_staff()
      and (
        reporter_id = public.current_app_user_id()
        or exists (
          select 1 from work_orders wo
          where wo.request_id = maintenance_requests.id
            and wo.assigned_to = public.current_app_user_id()
        )
      )
    )
  );
