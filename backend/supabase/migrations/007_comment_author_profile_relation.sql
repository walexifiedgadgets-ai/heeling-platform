-- HEELING Phase 8.1: align comment authors with public profile records
alter table public.feed_post_comments
  drop constraint if exists feed_post_comments_author_id_fkey;

alter table public.feed_post_comments
  add constraint feed_post_comments_author_id_fkey
  foreign key (author_id) references public.profiles(id) on delete cascade;
