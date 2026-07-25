-- Revoke default PUBLIC execute on the SECURITY DEFINER trigger function so it
-- cannot be invoked via /rest/v1/rpc by anon or authenticated clients.
-- Trigger invocation does not require EXECUTE privilege, so signup still works.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;

-- Tighten the newsletter INSERT policy: require a syntactically valid email so
-- the WITH CHECK clause is no longer trivially true (prevents garbage/spam inserts
-- while still allowing public subscription).
DROP POLICY IF EXISTS "anon subscribe newsletter" ON public.newsletter;

CREATE POLICY "anon subscribe newsletter"
  ON public.newsletter FOR INSERT
  TO anon, authenticated
  WITH CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
