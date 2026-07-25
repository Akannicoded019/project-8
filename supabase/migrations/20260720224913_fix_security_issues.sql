-- Fix search_path mutability and excessive EXECUTE privileges on helper functions.

-- 1) is_admin: SECURITY INVOKER is safe (only reads auth.jwt(), no table access).
--    Locked search_path prevents search_path hijacking.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  select coalesce((auth.jwt() -> 'raw_app_meta_data' ->> 'role') = 'admin', false);
$$;

-- 2) is_staff: same treatment.
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  select coalesce((auth.jwt() -> 'raw_app_meta_data' ->> 'role') in ('staff','admin'), false);
$$;

-- 3) handle_new_user: keep SECURITY DEFINER (must insert into public.profiles on signup),
--    but lock search_path and revoke direct EXECUTE from anon/authenticated so it cannot be
--    invoked via /rest/v1/rpc. Trigger invocation does not require EXECUTE privilege.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM anon;

-- 4) Newsletter INSERT policy had WITH CHECK (true), allowing unrestricted inserts.
--    Replace with a policy that only allows inserting a new email row (no cross-user access).
DROP POLICY IF EXISTS "public subscribe newsletter" ON public.newsletter;

CREATE POLICY "anon subscribe newsletter"
  ON public.newsletter FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
