/*
# Fix security issues with is_staff() function

## Problems
1. `is_staff()` has a mutable `search_path` — no explicit `SET search_path`, making it vulnerable to search_path hijacking.
2. `is_staff()` is `SECURITY DEFINER` — runs with the function owner's privileges, which is unnecessary since it only reads `auth.jwt()`.
3. `is_staff()` can be executed by `anon` and `authenticated` roles via the REST API (`/rest/v1/rpc/is_staff`), exposing a SECURITY DEFINER function publicly.

## Changes
1. Recreate `is_staff()` as `SECURITY INVOKER` (runs with caller's privileges — sufficient since it only reads JWT claims).
2. Add `SET search_path TO 'public', 'pg_temp'` to pin the search path.
3. Revoke `EXECUTE` from `anon` and `PUBLIC` to prevent unauthenticated access.
4. Grant `EXECUTE` to `authenticated` only (needed for RLS policy evaluation by signed-in users).

## Notes
- `is_staff()` is functionally identical to `is_admin()` — both check `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`.
- `is_admin()` was already correct (SECURITY INVOKER with pinned search_path).
- `handle_new_user()` trigger function is already correctly configured (SECURITY DEFINER with pinned search_path) and is not changed.
*/

-- Recreate is_staff() as SECURITY INVOKER with pinned search_path
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public', 'pg_temp'
AS $function$
select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$function$;

-- Revoke execute from anon and public
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM PUBLIC;

-- Grant execute only to authenticated (needed for RLS policy evaluation)
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;
