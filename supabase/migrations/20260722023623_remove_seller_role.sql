/*
# Remove seller role from the system

## Summary
This migration removes all seller-related RLS policies and the is_seller() helper function.
The app now supports only two roles: customer and admin.
The is_staff() function is updated to check only for admin.

## Changes
1. Drop seller-specific RLS policies on orders, order_items, products, product_variants
2. Update product/variant management policies to be admin-only
3. Update catalog management policies to use is_admin() instead of is_staff()
4. Drop is_seller() function
5. Recreate is_staff() to check only for admin role
6. Drop policies referencing is_staff() first, then recreate with is_admin()

## Security
- Products, categories, brands, coupons can now only be managed by admins
- Orders can only be updated by admins
- Order items can only be read by the order owner or admin
*/

-- First drop all policies that reference is_staff() or is_seller()
DROP POLICY IF EXISTS "seller read orders" ON orders;
DROP POLICY IF EXISTS "seller read order_items" ON order_items;
DROP POLICY IF EXISTS "staff or seller delete products" ON products;
DROP POLICY IF EXISTS "staff or seller insert products" ON products;
DROP POLICY IF EXISTS "staff or seller update products" ON products;
DROP POLICY IF EXISTS "seller read products" ON products;
DROP POLICY IF EXISTS "staff or seller delete variants" ON product_variants;
DROP POLICY IF EXISTS "staff or seller insert variants" ON product_variants;
DROP POLICY IF EXISTS "staff or seller update variants" ON product_variants;
DROP POLICY IF EXISTS "seller read variants" ON product_variants;
DROP POLICY IF EXISTS "staff manage categories" ON categories;
DROP POLICY IF EXISTS "staff manage brands" ON brands;
DROP POLICY IF EXISTS "staff manage coupons" ON coupons;
DROP POLICY IF EXISTS "staff read newsletter" ON newsletter;
DROP POLICY IF EXISTS "staff read profiles" ON profiles;
DROP POLICY IF EXISTS "staff update orders" ON orders;
DROP POLICY IF EXISTS "select own order_items" ON order_items;
DROP POLICY IF EXISTS "select own orders" ON orders;

-- Now drop is_seller and is_staff safely
DROP FUNCTION IF EXISTS public.is_seller();
DROP FUNCTION IF EXISTS public.is_staff();

-- Recreate is_staff to check only admin
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Recreate policies with is_admin() instead of is_staff()
CREATE POLICY "admin delete products" ON products FOR DELETE
  TO authenticated USING (is_admin());
CREATE POLICY "admin insert products" ON products FOR INSERT
  TO authenticated WITH CHECK (is_admin());
CREATE POLICY "admin update products" ON products FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin delete variants" ON product_variants FOR DELETE
  TO authenticated USING (is_admin());
CREATE POLICY "admin insert variants" ON product_variants FOR INSERT
  TO authenticated WITH CHECK (is_admin());
CREATE POLICY "admin update variants" ON product_variants FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "admin manage categories" ON categories
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "admin manage brands" ON brands
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "admin manage coupons" ON coupons
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "admin read newsletter" ON newsletter FOR SELECT
  TO authenticated USING (is_admin());

CREATE POLICY "admin update orders" ON orders FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- Recreate orders select with is_admin() instead of is_staff()
CREATE POLICY "select own orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR is_admin());

-- Recreate order_items select with is_admin() instead of is_staff()
CREATE POLICY "select own order_items" ON order_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = order_items.order_id AND (o.user_id = auth.uid() OR is_admin()))
  );
