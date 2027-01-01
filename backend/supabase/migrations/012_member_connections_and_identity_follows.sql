-- HEELING relationship model: Connect for personal members, Follow for managed identities.
create table if not exists public.member_connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined','blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_connections_no_self check (requester_id <> recipient_id),
  constraint member_connections_unique_pair unique (requester_id, recipient_id)
);
create index if not exists member_connections_recipient_status_idx on public.member_connections(recipient_id,status);
create index if not exists member_connections_requester_status_idx on public.member_connections(requester_id,status);
alter table public.member_connections enable row level security;
create policy "Members can view their own connection requests" on public.member_connections
for select to authenticated using ((select auth.uid()) = requester_id or (select auth.uid()) = recipient_id);
create policy "Members can send connection requests" on public.member_connections
for insert to authenticated with check ((select auth.uid()) = requester_id and requester_id <> recipient_id);
create policy "Recipients can respond to connection requests" on public.member_connections
for update to authenticated using ((select auth.uid()) = recipient_id and status = 'pending')
with check ((select auth.uid()) = recipient_id and status in ('accepted','declined'));
grant select, insert, update on public.member_connections to authenticated;

create table if not exists public.identity_follows (
  id uuid primary key default gen_random_uuid(),
  follower_user_id uuid not null references public.profiles(id) on delete cascade,
  identity_id uuid not null references public.managed_identities(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint identity_follows_unique unique (follower_user_id, identity_id)
);
create index if not exists identity_follows_identity_idx on public.identity_follows(identity_id);
alter table public.identity_follows enable row level security;
create policy "Members can view their own follows" on public.identity_follows
for select to authenticated using ((select auth.uid()) = follower_user_id);
create policy "Members can follow public identities" on public.identity_follows
for insert to authenticated with check (
  (select auth.uid()) = follower_user_id
  and exists (select 1 from public.managed_identities i where i.id = identity_id and i.is_public = true and i.owner_user_id <> (select auth.uid()))
);
create policy "Members can unfollow their identities" on public.identity_follows
for delete to authenticated using ((select auth.uid()) = follower_user_id);
grant select, insert, delete on public.identity_follows to authenticated;

drop policy if exists "Members can read active statuses" on public.member_statuses;
create policy "Members can read active statuses from connections" on public.member_statuses
for select to authenticated using (
  expires_at > now()
  and (
    author_id = (select auth.uid())
    or exists (
      select 1 from public.member_connections c
      where c.status = 'accepted'
      and ((c.requester_id = (select auth.uid()) and c.recipient_id = member_statuses.author_id)
        or (c.recipient_id = (select auth.uid()) and c.requester_id = member_statuses.author_id))
    )
  )
);
