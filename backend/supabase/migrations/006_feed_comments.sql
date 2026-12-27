-- HEELING Phase 8: feed comments
create table if not exists public.feed_post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.feed_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists feed_post_comments_post_created_idx
  on public.feed_post_comments(post_id, created_at asc);

alter table public.feed_post_comments enable row level security;

drop policy if exists "Members can read comments on public posts" on public.feed_post_comments;
create policy "Members can read comments on public posts"
on public.feed_post_comments for select to authenticated
using (
  exists (
    select 1 from public.feed_posts p
    where p.id = feed_post_comments.post_id
      and p.visibility = 'public'
  )
);

drop policy if exists "Members can comment on public posts" on public.feed_post_comments;
create policy "Members can comment on public posts"
on public.feed_post_comments for insert to authenticated
with check (
  auth.uid() = author_id
  and exists (
    select 1 from public.feed_posts p
    where p.id = feed_post_comments.post_id
      and p.visibility = 'public'
  )
);

drop policy if exists "Authors can edit their own comments" on public.feed_post_comments;
create policy "Authors can edit their own comments"
on public.feed_post_comments for update to authenticated
using (auth.uid() = author_id)
with check (auth.uid() = author_id);

drop policy if exists "Authors can delete their own comments" on public.feed_post_comments;
create policy "Authors can delete their own comments"
on public.feed_post_comments for delete to authenticated
using (auth.uid() = author_id);

grant select, insert, update, delete on public.feed_post_comments to authenticated;
