-- Apply AFTER 001_devpulse.sql and 002_devpulse_profiles.sql.
-- Allows stack owners to read their newly inserted row during INSERT ... RETURNING
-- before the AFTER INSERT trigger (on_stack_created) inserts into public.stack_members.
drop policy if exists stack_read on public.stacks;

create policy stack_read on public.stacks
for select to authenticated
using (
  owner_id = (select auth.uid())
  or private.my_stack_role(id) is not null
);
