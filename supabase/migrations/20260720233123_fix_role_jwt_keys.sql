-- Fix role helper functions: the JWT uses "app_metadata", not "raw_app_meta_data".
-- All three functions were reading the wrong key and always returning false.

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('staff','admin'), false);
$$;

create or replace function public.is_seller()
returns boolean
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'seller', false);
$$;

revoke execute on function public.is_seller() from anon;
