-- HEELING managed identities
-- Run once in Supabase SQL Editor after the personal profiles migration.

create table if not exists public.managed_identities (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  identity_type text not null check (identity_type in ('personal', 'professional', 'business', 'organisation', 'seller')),
  display_name text not null check (char_length(trim(display_name)) between 1 and 100),
  status text not null default 'draft' check (status in ('active', 'draft', 'pending_verification')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.managed_identities enable row level security;

drop policy if exists "Users can view their own managed identities" on public.managed_identities;
create policy "Users can view their own managed identities"
on public.managed_identities for select to authenticated
using (auth.uid() = owner_user_id);

drop policy if exists "Users can create their own managed identities" on public.managed_identities;
create policy "Users can create their own managed identities"
on public.managed_identities for insert to authenticated
with check (auth.uid() = owner_user_id);

drop policy if exists "Users can update their own managed identities" on public.managed_identities;
create policy "Users can update their own managed identities"
on public.managed_identities for update to authenticated
using (auth.uid() = owner_user_id)
with check (auth.uid() = owner_user_id);

grant usage on schema public to authenticated;
grant select, insert, update on table public.managed_identities to authenticated;

-- Create a personal identity for existing profile records.
insert into public.managed_identities (owner_user_id, identity_type, display_name, status)
select p.id, 'personal',
       coalesce(nullif(trim(p.full_name), ''), 'Personal profile'),
       'active'
from public.profiles p
where not exists (
  select 1 from public.managed_identities mi
  where mi.owner_user_id = p.id and mi.identity_type = 'personal'
);


-- Automatically create a personal identity whenever a profile row is created.
create or replace function public.create_personal_managed_identity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.managed_identities (owner_user_id, identity_type, display_name, status)
  values (
    new.id,
    'personal',
    coalesce(nullif(trim(new.full_name), ''), 'Personal profile'),
    'active'
  )
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_profile_created_managed_identity on public.profiles;
create trigger on_profile_created_managed_identity
after insert on public.profiles
for each row execute function public.create_personal_managed_identity();
