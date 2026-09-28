/*
  # Grant EXECUTE on check_is_admin to authenticated for RLS use

  The check_is_admin() function is SECURITY DEFINER so it runs as postgres
  and bypasses RLS when querying profiles. This breaks the recursion.
  We must grant EXECUTE to authenticated so RLS policies can call it.
  Unlike is_admin(), this function is not a security risk because:
  - It only returns a boolean
  - It cannot be called via REST API (we revoke from anon)
  - It does not expose any data
*/

GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated;
