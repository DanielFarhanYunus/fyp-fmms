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
