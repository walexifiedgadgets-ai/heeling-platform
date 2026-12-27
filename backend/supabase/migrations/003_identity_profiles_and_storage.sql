-- HEELING managed identity profile fields and private image storage
alter table public.managed_identities
  add column if not exists description text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists website text,
  add column if not exists country text,
  add column if not exists location text,
  add column if not exists image_path text;

create or replace function public.heeling_identity_image_path_is_owned(object_name text)
returns boolean language sql stable security invoker set search_path = ''
as $$
  select split_part(object_name, '/', 1) = auth.uid()::text
     and split_part(object_name, '/', 2) <> ''
     and split_part(object_name, '/', 3) <> '';
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('identity-assets', 'identity-assets', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Identity owners can upload their images" on storage.objects;
create policy "Identity owners can upload their images" on storage.objects for insert to authenticated
with check (bucket_id = 'identity-assets' and public.heeling_identity_image_path_is_owned(name));
drop policy if exists "Identity owners can read their images" on storage.objects;
create policy "Identity owners can read their images" on storage.objects for select to authenticated
using (bucket_id = 'identity-assets' and public.heeling_identity_image_path_is_owned(name));
drop policy if exists "Identity owners can update their images" on storage.objects;
create policy "Identity owners can update their images" on storage.objects for update to authenticated
using (bucket_id = 'identity-assets' and public.heeling_identity_image_path_is_owned(name))
with check (bucket_id = 'identity-assets' and public.heeling_identity_image_path_is_owned(name));
drop policy if exists "Identity owners can delete their images" on storage.objects;
create policy "Identity owners can delete their images" on storage.objects for delete to authenticated
using (bucket_id = 'identity-assets' and public.heeling_identity_image_path_is_owned(name));
grant execute on function public.heeling_identity_image_path_is_owned(text) to authenticated;
