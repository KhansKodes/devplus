-- Execute once in Supabase SQL Editor (or apply as a migration).
-- Private functions are NOT exposed via the Supabase Data API. Public RPCs are invoker wrappers.
create extension if not exists pgcrypto;
create schema if not exists private;

create type public.stack_role as enum ('owner', 'editor', 'viewer');
create type public.saved_item_type as enum ('repo', 'article');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  topic_preferences text[] not null default array['react','ai','cloud','cybersecurity']::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_topic_count check (cardinality(topic_preferences) between 1 and 12)
);

create table public.stacks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  description text not null default '' check (length(description) <= 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stack_members (
  stack_id uuid not null references public.stacks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.stack_role not null,
  created_at timestamptz not null default now(),
  primary key (stack_id, user_id)
);

create table public.saved_items (
  id uuid primary key default gen_random_uuid(),
  stack_id uuid not null references public.stacks(id) on delete cascade,
  item_type public.saved_item_type not null,
  item_key text not null check (length(item_key) between 1 and 500),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  added_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (stack_id, item_type, item_key)
);

create index stacks_owner_id_idx on public.stacks(owner_id);
create index stack_members_user_id_idx on public.stack_members(user_id);
create index saved_items_stack_id_idx on public.saved_items(stack_id);

create function private.my_stack_role(p_stack_id uuid)
returns public.stack_role language sql stable security definer set search_path = ''
as $$ select m.role from public.stack_members m
       where m.stack_id = p_stack_id and m.user_id = (select auth.uid()) limit 1 $$;

create function private.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles
for each row execute function private.touch_updated_at();
create trigger stacks_touch before update on public.stacks
for each row execute function private.touch_updated_at();

create function private.initialize_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  insert into public.profiles(id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.initialize_profile();

create function private.initialize_stack_owner()
returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  insert into public.stack_members(stack_id, user_id, role) values (new.id, new.owner_id, 'owner');
  return new;
end $$;
create trigger on_stack_created after insert on public.stacks
for each row execute function private.initialize_stack_owner();

-- Use a PRIVATE definer function for querying auth.users; the public endpoint is an invoker wrapper.
create function private.share_stack_internal(p_stack_id uuid, p_email text, p_role public.stack_role)
returns void language plpgsql security definer set search_path = '' as $$
declare target_id uuid;
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.stacks where id = p_stack_id and owner_id = (select auth.uid())
  ) then raise exception 'Only the stack owner can share this stack' using errcode = '42501'; end if;
  if p_role not in ('editor', 'viewer') then
    raise exception 'Share role must be editor or viewer' using errcode = '22023'; end if;
  select id into target_id from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if target_id is null then raise exception 'User must sign up before a stack can be shared'; end if;
  if target_id = (select auth.uid()) then raise exception 'The owner is already a member'; end if;
  insert into public.stack_members(stack_id, user_id, role)
  values (p_stack_id, target_id, p_role)
  on conflict (stack_id, user_id) do update set role = excluded.role;
end $$;

create function private.remove_stack_member_internal(p_stack_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.stacks where id = p_stack_id and owner_id = (select auth.uid())
  ) then raise exception 'Only the stack owner can remove members' using errcode = '42501'; end if;
  if p_user_id = (select auth.uid()) then raise exception 'The stack owner cannot be removed'; end if;
  delete from public.stack_members where stack_id = p_stack_id and user_id = p_user_id and role <> 'owner';
end $$;

create function private.stack_members_internal(p_stack_id uuid)
returns table(user_id uuid, email text, role public.stack_role)
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.stacks where id = p_stack_id and owner_id = (select auth.uid())
  ) then raise exception 'Only the stack owner can list member emails' using errcode = '42501'; end if;
  return query select m.user_id, u.email::text, m.role from public.stack_members m
    join auth.users u on u.id = m.user_id where m.stack_id = p_stack_id order by m.created_at;
end $$;

create function public.share_stack(p_stack_id uuid, p_email text, p_role public.stack_role)
returns void language sql security invoker set search_path = ''
as $$ select private.share_stack_internal(p_stack_id, p_email, p_role); $$;
create function public.remove_stack_member(p_stack_id uuid, p_user_id uuid)
returns void language sql security invoker set search_path = ''
as $$ select private.remove_stack_member_internal(p_stack_id, p_user_id); $$;
create function public.list_stack_members(p_stack_id uuid)
returns table(user_id uuid, email text, role public.stack_role)
language sql security invoker set search_path = ''
as $$ select * from private.stack_members_internal(p_stack_id); $$;

-- Explicit grants: never grant service_role credentials to browsers.
revoke all on public.profiles, public.stacks, public.stack_members, public.saved_items from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (topic_preferences) on public.profiles to authenticated;
grant select, insert, delete on public.stacks to authenticated;
grant update (name, description) on public.stacks to authenticated;
grant select on public.stack_members to authenticated;
grant select, insert, delete on public.saved_items to authenticated;

revoke all on schema private from public;
grant usage on schema private to authenticated;
revoke all on function private.my_stack_role(uuid) from public, anon;
revoke all on function private.share_stack_internal(uuid,text,public.stack_role) from public, anon;
revoke all on function private.remove_stack_member_internal(uuid,uuid) from public, anon;
revoke all on function private.stack_members_internal(uuid) from public, anon;
grant execute on function private.my_stack_role(uuid) to authenticated;
grant execute on function private.share_stack_internal(uuid,text,public.stack_role) to authenticated;
grant execute on function private.remove_stack_member_internal(uuid,uuid) to authenticated;
grant execute on function private.stack_members_internal(uuid) to authenticated;
revoke all on function public.share_stack(uuid,text,public.stack_role),
 public.remove_stack_member(uuid,uuid), public.list_stack_members(uuid) from public, anon;
grant execute on function public.share_stack(uuid,text,public.stack_role),
 public.remove_stack_member(uuid,uuid), public.list_stack_members(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.stacks enable row level security;
alter table public.stack_members enable row level security;
alter table public.saved_items enable row level security;

create policy profile_read on public.profiles for select to authenticated
using (id = (select auth.uid()));
create policy profile_topics_update on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy stack_read on public.stacks for select to authenticated
using (private.my_stack_role(id) is not null);
create policy stack_create on public.stacks for insert to authenticated
with check (owner_id = (select auth.uid()));
create policy stack_update on public.stacks for update to authenticated
using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy stack_delete on public.stacks for delete to authenticated
using (owner_id = (select auth.uid()));

create policy members_read on public.stack_members for select to authenticated
using (private.my_stack_role(stack_id) is not null);

create policy saved_items_read on public.saved_items for select to authenticated
using (private.my_stack_role(stack_id) is not null);
create policy saved_items_insert on public.saved_items for insert to authenticated
with check (added_by = (select auth.uid()) and private.my_stack_role(stack_id) in ('owner','editor'));
create policy saved_items_delete on public.saved_items for delete to authenticated
using (private.my_stack_role(stack_id) in ('owner','editor'));

-- Existing users in projects where auth.users predates this migration.
insert into public.profiles(id) select id from auth.users on conflict (id) do nothing;
