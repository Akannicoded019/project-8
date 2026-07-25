-- Consolidate product/variant policies: one policy per command that allows
-- staff OR seller-scoped access. Multiple policies on the same command are
-- ANDed, so separate staff/seller INSERT policies would block each other.

-- ============ PRODUCTS ============
drop policy if exists "staff manage products" on public.products;
drop policy if exists "seller insert own products" on public.products;
drop policy if exists "seller update own products" on public.products;
drop policy if exists "seller delete own products" on public.products;
-- keep "seller read products" and "public read products" as-is (SELECT only).

create policy "staff or seller insert products"
  on public.products for insert
  to authenticated
  with check (is_staff() or (is_seller() and seller_id = auth.uid()));

create policy "staff or seller update products"
  on public.products for update
  to authenticated
  using (is_staff() or (is_seller() and seller_id = auth.uid()))
  with check (is_staff() or (is_seller() and seller_id = auth.uid()));

create policy "staff or seller delete products"
  on public.products for delete
  to authenticated
  using (is_staff() or (is_seller() and seller_id = auth.uid()));

-- ============ PRODUCT_VARIANTS ============
drop policy if exists "staff manage variants" on public.product_variants;
drop policy if exists "seller insert own variants" on public.product_variants;
drop policy if exists "seller update own variants" on public.product_variants;
drop policy if exists "seller delete own variants" on public.product_variants;
-- keep "seller read variants" as-is.

create policy "staff or seller insert variants"
  on public.product_variants for insert
  to authenticated
  with check (
    is_staff() or (is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    ))
  );

create policy "staff or seller update variants"
  on public.product_variants for update
  to authenticated
  using (
    is_staff() or (is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    ))
  )
  with check (
    is_staff() or (is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    ))
  );

create policy "staff or seller delete variants"
  on public.product_variants for delete
  to authenticated
  using (
    is_staff() or (is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    ))
  );
