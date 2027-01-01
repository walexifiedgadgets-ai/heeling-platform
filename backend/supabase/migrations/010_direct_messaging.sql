-- HEELING migration 010: private direct messaging with message requests
create table if not exists public.direct_conversations (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  constraint direct_conversations_distinct_users check (requester_id <> recipient_id)
);
create index if not exists direct_conversations_requester_idx on public.direct_conversations(requester_id, created_at desc);
create index if not exists direct_conversations_recipient_idx on public.direct_conversations(recipient_id, created_at desc);
create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.direct_conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists direct_messages_conversation_created_idx on public.direct_messages(conversation_id, created_at);
alter table public.direct_conversations enable row level security;
alter table public.direct_messages enable row level security;
drop policy if exists "Conversation participants can view conversations" on public.direct_conversations;
create policy "Conversation participants can view conversations" on public.direct_conversations for select to authenticated using (auth.uid() = requester_id or auth.uid() = recipient_id);
drop policy if exists "Participants can view allowed messages" on public.direct_messages;
create policy "Participants can view allowed messages" on public.direct_messages for select to authenticated using (
  exists (select 1 from public.direct_conversations c where c.id = conversation_id and (auth.uid() = c.requester_id or auth.uid() = c.recipient_id) and (c.status = 'accepted' or auth.uid() = c.requester_id))
);
drop policy if exists "Allowed participants can send messages" on public.direct_messages;
create policy "Allowed participants can send messages" on public.direct_messages for insert to authenticated with check (
  sender_id = auth.uid() and exists (
    select 1 from public.direct_conversations c where c.id = conversation_id and (
      (c.status = 'accepted' and (auth.uid() = c.requester_id or auth.uid() = c.recipient_id))
      or (c.status = 'pending' and auth.uid() = c.requester_id)
    )
  )
);
grant select on public.direct_conversations to authenticated;
grant select, insert on public.direct_messages to authenticated;
create or replace function public.start_direct_conversation(p_recipient_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_user_id uuid := auth.uid(); v_conversation_id uuid;
begin
  if v_user_id is null then raise exception 'You must be signed in.'; end if;
  if p_recipient_id is null or p_recipient_id = v_user_id then raise exception 'Choose another HEELING member.'; end if;
  if not exists (select 1 from public.profiles where id = p_recipient_id) then raise exception 'This member profile is not available.'; end if;
  select id into v_conversation_id from public.direct_conversations
  where (requester_id = v_user_id and recipient_id = p_recipient_id) or (requester_id = p_recipient_id and recipient_id = v_user_id)
  order by created_at desc limit 1;
  if v_conversation_id is null then
    insert into public.direct_conversations(requester_id, recipient_id) values (v_user_id, p_recipient_id) returning id into v_conversation_id;
  end if;
  return v_conversation_id;
end; $$;
create or replace function public.accept_direct_conversation(p_conversation_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.direct_conversations set status = 'accepted'
  where id = p_conversation_id and recipient_id = auth.uid() and status = 'pending';
  if not found then raise exception 'This message request is unavailable.'; end if;
end; $$;
revoke all on function public.start_direct_conversation(uuid) from public;
revoke all on function public.accept_direct_conversation(uuid) from public;
grant execute on function public.start_direct_conversation(uuid) to authenticated;
grant execute on function public.accept_direct_conversation(uuid) to authenticated;
