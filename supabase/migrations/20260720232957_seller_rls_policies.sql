-- Replace blanket "staff manage" policies on products & product_variants with
-- granular policies: staff/admin manage everything, sellers manage only their own.

-- ============ PRODUCTS ============
drop policy if exists "staff manage products" on public.products;

-- Public can still read active products (existing behavior).
-- (public read products policy is untouched.)

-- Staff/admin: full CRUD on all products.
create policy "staff manage products"
  on public.products for all
  to authenticated
  using (is_staff())
  with check (is_staff());

-- Sellers: read all products (catalog browsing), but only mutate their own.
create policy "seller read products"
  on public.products for select
  to authenticated
  using (true);

create policy "seller insert own products"
  on public.products for insert
  to authenticated
  with check (is_seller() and seller_id = auth.uid());

create policy "seller update own products"
  on public.products for update
  to authenticated
  using (is_seller() and seller_id = auth.uid())
  with check (is_seller() and seller_id = auth.uid());

create policy "seller delete own products"
  on public.products for delete
  to authenticated
  using (is_seller() and seller_id = auth.uid());

-- ============ PRODUCT_VARIANTS ============
drop policy if exists "staff manage variants" on public.product_variants;

-- Staff/admin: full CRUD on all variants.
create policy "staff manage variants"
  on public.product_variants for all
  to authenticated
  using (is_staff())
  with check (is_staff());

-- Sellers: read all variants, mutate only variants of their own products.
create policy "seller read variants"
  on public.product_variants for select
  to authenticated
  using (true);

create policy "seller insert own variants"
  on public.product_variants for insert
  to authenticated
  with check (
    is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    )
  );

create policy "seller update own variants"
  on public.product_variants for update
  to authenticated
  using (
    is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    )
  )
  with check (
    is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    )
  );

create policy "seller delete own variants"
  on public.product_variants for delete
  to authenticated
  using (
    is_seller() and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.seller_id = auth.uid()
    )
  );

-- ============ ORDERS / ORDER_ITEMS — seller read access ============
-- Sellers can read orders that contain at least one of their products.
create policy "seller read orders"
  on public.orders for select
  to authenticated
  using (
    is_seller() and exists (
      select 1 from public.order_items oi
      join public.products p on p.id = oi.product_id
      where oi.order_id = orders.id and p.seller_id = auth.uid()
    )
  );

-- Sellers can read order_items whose product they own.
create policy "seller read order_items"
  on public.order_items for select
  to authenticated
  using (
    is_seller() and exists (
      select 1 from public.products p
      where p.id = order_items.product_id and p.seller_id = auth.uid()
    )
  );
