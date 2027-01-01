create table if not exists public.member_statuses (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 500),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

alter table public.member_statuses enable row level security;

create policy "Members can read active statuses"
on public.member_statuses for select to authenticated
using (expires_at > now());

create policy "Members can create own statuses"
on public.member_statuses for insert to authenticated
with check (author_id = (select auth.uid()) and expires_at > now());

grant select, insert on public.member_statuses to authenticated;

create index if not exists member_statuses_active_created_idx
on public.member_statuses (expires_at, created_at desc);