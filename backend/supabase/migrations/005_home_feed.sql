-- HEELING Home Feed: public community posts and likes
create table if not exists public.feed_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null constraint feed_posts_author_id_fkey references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 2000),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists feed_posts_public_created_idx
  on public.feed_posts (created_at desc) where visibility = 'public';

create table if not exists public.feed_post_likes (
  post_id uuid not null references public.feed_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists feed_post_likes_user_idx
  on public.feed_post_likes (user_id);

alter table public.feed_posts enable row level security;
alter table public.feed_post_likes enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.feed_posts to authenticated;
grant select, insert, delete on public.feed_post_likes to authenticated;

drop policy if exists "Public feed posts are readable" on public.feed_posts;
create policy "Public feed posts are readable"
  on public.feed_posts for select to authenticated
  using (visibility = 'public' or author_id = auth.uid());

drop policy if exists "Members can publish their own posts" on public.feed_posts;
create policy "Members can publish their own posts"
  on public.feed_posts for insert to authenticated
  with check (author_id = auth.uid());

drop policy if exists "Authors can update their own posts" on public.feed_posts;
create policy "Authors can update their own posts"
  on public.feed_posts for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

drop policy if exists "Authors can delete their own posts" on public.feed_posts;
create policy "Authors can delete their own posts"
  on public.feed_posts for delete to authenticated
  using (author_id = auth.uid());

drop policy if exists "Members can read feed likes" on public.feed_post_likes;
create policy "Members can read feed likes"
  on public.feed_post_likes for select to authenticated
  using (exists (
    select 1 from public.feed_posts p
    where p.id = post_id and (p.visibility = 'public' or p.author_id = auth.uid())
  ));

drop policy if exists "Members can like posts as themselves" on public.feed_post_likes;
create policy "Members can like posts as themselves"
  on public.feed_post_likes for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.feed_posts p where p.id = post_id and p.visibility = 'public')
  );

drop policy if exists "Members can remove their own likes" on public.feed_post_likes;
create policy "Members can remove their own likes"
  on public.feed_post_likes for delete to authenticated
  using (user_id = auth.uid());
