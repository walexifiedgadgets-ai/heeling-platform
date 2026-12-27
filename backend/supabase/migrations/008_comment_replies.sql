-- HEELING migration 008: threaded replies to feed comments
alter table public.feed_post_comments
  add column if not exists parent_comment_id uuid;

-- A reply must belong to the same post as its parent comment.
alter table public.feed_post_comments
  add constraint feed_post_comments_id_post_id_key unique (id, post_id);

alter table public.feed_post_comments
  add constraint feed_post_comments_parent_same_post_fkey
  foreign key (parent_comment_id, post_id)
  references public.feed_post_comments (id, post_id)
  on delete cascade;

create index if not exists feed_post_comments_parent_comment_id_idx
  on public.feed_post_comments (parent_comment_id);
