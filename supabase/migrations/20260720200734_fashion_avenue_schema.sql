/*
# Fashion Avenue Style — Core E-Commerce Schema

## Overview
Creates the full data model for a luxury fashion e-commerce platform: product catalog
(categories, brands, products with variants), customer profiles, orders, wishlist,
addresses, reviews, and a coupon system. Designed for Supabase Auth with role-based
access (customer / staff / admin) stored on `profiles.role`.

## New Tables
- `categories` — product categories (Men, Women, Shoes, Accessories, etc.)
- `brands` — featured brands
- `products` — catalog items with price, discount, stock, images, variants
- `product_variants` — size/color/stock per SKU (optional, falls back to product stock)
- `profiles` — extends `auth.users` with role, full name, phone, avatar
- `addresses` — customer shipping/billing addresses
- `wishlist` — saved products per user
- `reviews` — product reviews with rating + comment
- `orders` — customer orders with status, totals, shipping, payment info
- `order_items` — line items per order
- `coupons` — discount codes
- `newsletter` — email subscriptions

## Security
- RLS enabled on every table.
- Catalog tables (categories, brands, products, product_variants, reviews, coupons)
  are readable by anon + authenticated (public storefront). Writes restricted to staff/admin.
- Customer-owned tables (profiles own row, addresses, wishlist, orders, order_items,
  reviews, newsletter) scoped by `auth.uid()` ownership.
- Staff/admin write access on catalog + order-status updates is enforced via a helper
  check `is_staff()` and `is_admin()` using `raw_app_meta_data->>'role'`.

## Notes
1. `profiles.role` defaults to 'customer'. Promoted to 'staff' or 'admin' via the
   `raw_app_meta_data.role` claim set in the dashboard or an admin action.
2. Owner columns default to `auth.uid()` so client inserts omitting `user_id` succeed.
3. All timestamps default to `now()`.
*/

-- Helper functions for role checks (used in policies)
create or replace function public.is_staff()
returns boolean
language sql
security definer
stable
as $$
  select coalesce((auth.jwt() -> 'raw_app_meta_data' ->> 'role') in ('staff','admin'), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select coalesce((auth.jwt() -> 'raw_app_meta_data' ->> 'role') = 'admin', false);
$$;

-- CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  created_at timestamptz default now()
);

alter table public.categories enable row level security;
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select to anon, authenticated using (true);
drop policy if exists "staff manage categories" on public.categories;
create policy "staff manage categories" on public.categories for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- BRANDS
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  country text,
  created_at timestamptz default now()
);

alter table public.brands enable row level security;
drop policy if exists "public read brands" on public.brands;
create policy "public read brands" on public.brands for select to anon, authenticated using (true);
drop policy if exists "staff manage brands" on public.brands;
create policy "staff manage brands" on public.brands for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  price numeric(12,2) not null,
  compare_at_price numeric(12,2),
  cost numeric(12,2),
  currency text default 'NGN',
  sku text unique,
  barcode text,
  stock integer not null default 0,
  low_stock_threshold integer default 5,
  sizes text[] default '{}',
  colors text[] default '{}',
  images text[] default '{}',
  featured boolean default false,
  best_seller boolean default false,
  new_arrival boolean default false,
  on_sale boolean default false,
  rating numeric(2,1) default 0,
  rating_count integer default 0,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_brand on public.products(brand_id);
create index if not exists idx_products_featured on public.products(featured) where featured;
create index if not exists idx_products_new on public.products(new_arrival) where new_arrival;

alter table public.products enable row level security;
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select to anon, authenticated using (true);
drop policy if exists "staff manage products" on public.products;
create policy "staff manage products" on public.products for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- PRODUCT VARIANTS
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text,
  color text,
  sku text,
  stock integer default 0,
  created_at timestamptz default now()
);

alter table public.product_variants enable row level security;
drop policy if exists "public read variants" on public.product_variants;
create policy "public read variants" on public.product_variants for select to anon, authenticated using (true);
drop policy if exists "staff manage variants" on public.product_variants;
create policy "staff manage variants" on public.product_variants for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  avatar_url text,
  role text default 'customer',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "staff read profiles" on public.profiles;
create policy "staff read profiles" on public.profiles for select to authenticated using (public.is_staff());

-- ADDRESSES
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text,
  country text default 'Nigeria',
  is_default boolean default false,
  created_at timestamptz default now()
);

alter table public.addresses enable row level security;
drop policy if exists "select own addresses" on public.addresses;
create policy "select own addresses" on public.addresses for select to authenticated using (auth.uid() = user_id);
drop policy if exists "insert own addresses" on public.addresses;
create policy "insert own addresses" on public.addresses for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "update own addresses" on public.addresses;
create policy "update own addresses" on public.addresses for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete own addresses" on public.addresses;
create policy "delete own addresses" on public.addresses for delete to authenticated using (auth.uid() = user_id);

-- WISHLIST
create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, product_id)
);

alter table public.wishlist enable row level security;
drop policy if exists "select own wishlist" on public.wishlist;
create policy "select own wishlist" on public.wishlist for select to authenticated using (auth.uid() = user_id);
drop policy if exists "insert own wishlist" on public.wishlist;
create policy "insert own wishlist" on public.wishlist for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "delete own wishlist" on public.wishlist;
create policy "delete own wishlist" on public.wishlist for delete to authenticated using (auth.uid() = user_id);

-- REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  comment text,
  created_at timestamptz default now()
);

alter table public.reviews enable row level security;
drop policy if exists "public read reviews" on public.reviews;
create policy "public read reviews" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "insert own review" on public.reviews;
create policy "insert own review" on public.reviews for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "delete own review" on public.reviews;
create policy "delete own review" on public.reviews for delete to authenticated using (auth.uid() = user_id);

-- ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  order_number text unique not null,
  status text not null default 'pending',
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text default 'NGN',
  coupon_code text,
  payment_method text,
  payment_status text default 'unpaid',
  payment_reference text,
  shipping_address jsonb,
  billing_address jsonb,
  customer_note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);

alter table public.orders enable row level security;
drop policy if exists "select own orders" on public.orders;
create policy "select own orders" on public.orders for select to authenticated
  using (auth.uid() = user_id or public.is_staff());
drop policy if exists "insert own orders" on public.orders;
create policy "insert own orders" on public.orders for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "staff update orders" on public.orders;
create policy "staff update orders" on public.orders for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  image_url text,
  size text,
  color text,
  price numeric(12,2) not null,
  quantity integer not null,
  subtotal numeric(12,2) not null
);

alter table public.order_items enable row level security;
drop policy if exists "select own order_items" on public.order_items;
create policy "select own order_items" on public.order_items for select to authenticated
  using (
    exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff()))
  );
drop policy if exists "insert own order_items" on public.order_items;
create policy "insert own order_items" on public.order_items for insert to authenticated
  with check (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- COUPONS
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null default 'percent',
  value numeric(12,2) not null,
  min_order numeric(12,2) default 0,
  active boolean default true,
  expires_at timestamptz,
  created_at timestamptz default now()
);

alter table public.coupons enable row level security;
drop policy if exists "public read active coupons" on public.coupons;
create policy "public read active coupons" on public.coupons for select to anon, authenticated using (active);
drop policy if exists "staff manage coupons" on public.coupons;
create policy "staff manage coupons" on public.coupons for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- NEWSLETTER
create table if not exists public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz default now()
);

alter table public.newsletter enable row level security;
drop policy if exists "public subscribe newsletter" on public.newsletter;
create policy "public subscribe newsletter" on public.newsletter for insert to anon, authenticated with check (true);
drop policy if exists "staff read newsletter" on public.newsletter;
create policy "staff read newsletter" on public.newsletter for select to authenticated using (public.is_staff());

-- Trigger: create profile on auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
