-- Phase 5: owners can update roles and remove members. Select policy from
-- migration 0001 already covers reads; this adds the missing write paths.
-- Last-owner protection is enforced in application code (lib/actions/team.ts),
-- not here, since it needs a pre-write count check.

create policy "store owners can update member roles"
  on store_members for update
  using (is_store_owner(store_id))
  with check (is_store_owner(store_id));

create policy "store owners can remove members"
  on store_members for delete
  using (is_store_owner(store_id));
