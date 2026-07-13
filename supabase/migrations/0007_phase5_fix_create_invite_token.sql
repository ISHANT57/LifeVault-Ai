-- Fix: create_invite() called gen_random_bytes(), which requires the
-- pgcrypto extension. Supabase installs extensions into the `extensions`
-- schema, but this function's search_path is restricted to `public` (by
-- design, for SECURITY DEFINER safety), so the call failed with
-- "function gen_random_bytes(integer) does not exist". Switching to two
-- concatenated gen_random_uuid() calls avoids the extension dependency
-- entirely — gen_random_uuid() is a core Postgres 13+ builtin.

create or replace function create_invite(
  p_store_id uuid,
  p_email text,
  p_role member_role default 'staff'
)
returns invites
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite invites;
begin
  if not is_store_owner(p_store_id) then
    raise exception 'only store owners can invite staff';
  end if;

  insert into invites (store_id, email, role, token, invited_by, expires_at)
  values (
    p_store_id,
    lower(p_email),
    p_role,
    replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
    auth.uid(),
    now() + interval '7 days'
  )
  returning * into v_invite;

  return v_invite;
end;
$$;
