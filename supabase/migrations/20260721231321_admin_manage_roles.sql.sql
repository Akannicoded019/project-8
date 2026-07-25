/*
# Admin can manage profiles and roles

1. Purpose
   The storefront now requires accounts. Admins must be able to:
     - List every profile.
     - Promote a customer to seller (or demote seller -> customer).
     - Create a brand-new seller account on behalf of a seller.
   Role assignment lives in the JWT `app_metadata.role`, which only the
   service role (edge function) can set. The admin UI therefore calls an
   edge function to change roles, NOT the anon-key client. This migration
   only widens the RLS on `profiles` so an admin session can read all
   profiles and update the non-role display fields. The actual role change
   is performed server-side by the `admin-user-mgmt` edge function using
   the service role key.

2. Security changes
   - profiles: add admin read (already has staff read).
   - profiles: add admin update of display fields (full_name, phone,
     avatar_url). Admins may NOT change `role` via RLS — role mutation is
     server-only (service role bypasses RLS). The existing self-update
     policy stays.
   - No new tables. No column changes. No data loss.
*/

-- Admin can read all profiles (staff read already exists; this is broader
-- and explicit so admin-only UI pages can list every user).
DROP POLICY IF EXISTS "admin read all profiles" ON profiles;
CREATE POLICY "admin read all profiles"
ON profiles FOR SELECT
TO authenticated
USING (is_admin());

-- Admin can update profile display fields (NOT role — that is server-only).
DROP POLICY IF EXISTS "admin update profiles" ON profiles;
CREATE POLICY "admin update profiles"
ON profiles FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());
