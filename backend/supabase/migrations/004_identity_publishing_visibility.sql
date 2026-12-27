-- HEELING Phase 5: identity publishing and controlled public visibility
alter table public.managed_identities
  add column if not exists is_public boolean not null default false,
  add column if not exists published_at timestamptz;

-- Public directory view intentionally exposes only approved profile fields.
-- Contact email, contact phone, owner_user_id and private image storage paths are excluded.
create or replace view public.public_identity_profiles
with (security_barrier = true)
as
select
  id,
  identity_type,
  display_name,
  description,
  website,
  country,
  location,
  published_at
from public.managed_identities
where is_public = true;

revoke all on public.public_identity_profiles from public;
grant select on public.public_identity_profiles to anon, authenticated;
