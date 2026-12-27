-- HEELING migration 009: safe public member profiles
-- Expose only basic profile fields. Never expose phone number or private contact data.
create or replace view public.public_member_profiles
with (security_barrier = true)
as
select id, full_name, username, bio
from public.profiles;

grant select on public.public_member_profiles to anon, authenticated;
