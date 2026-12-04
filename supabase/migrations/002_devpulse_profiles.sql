-- Apply AFTER 001_devpulse.sql. Adds sign-up display names without giving users rights
-- to modify another user's profile. Uses auth metadata supplied at registration.
alter table public.profiles
  add column if not exists display_name text not null default '';

alter table public.profiles
  add constraint profile_display_name_length check (length(display_name) <= 100);

create or replace function private.initialize_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100))
  on conflict (id) do nothing;
  return new;
end $$;

-- Backfill full names for auth users who registered before this migration.
update public.profiles p
set display_name = left(trim(coalesce(u.raw_user_meta_data ->> 'full_name', '')), 100)
from auth.users u
where p.id = u.id and p.display_name = '';

-- Existing profile SELECT grant and profile owner RLS rules from 001 still apply.
-- Only topic_preferences remains client-writable. display_name is set by trigger.
