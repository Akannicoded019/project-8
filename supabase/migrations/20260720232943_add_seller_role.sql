-- Add seller ownership to products and a seller role helper.
-- Sellers manage only their own products; staff/admin still manage everything.

-- 1) Track which seller owns each product. Existing rows are left NULL (catalog/owned by store).
alter table public.products
  add column if not exists seller_id uuid references public.profiles(id) on delete set null;

-- Index for seller-scoped queries.
create index if not exists products_seller_id_idx on public.products(seller_id);

-- 2) is_seller(): mirrors is_staff()/is_admin() — SECURITY INVOKER, locked search_path.
create or replace function public.is_seller()
returns boolean
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select coalesce((auth.jwt() -> 'raw_app_meta_data' ->> 'role') = 'seller', false);
$$;

revoke execute on function public.is_seller() from anon;
