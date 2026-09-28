/*
  # Revoke Public Execute on SECURITY DEFINER Functions

  ## Summary
  Revokes EXECUTE permission from `anon` and `authenticated` roles on two
  SECURITY DEFINER functions that should only be callable internally or by
  the service role, not exposed via the REST API.

  ## Functions Affected
  1. `public.delete_user_by_admin(target_user_id uuid)` - Admin-only user deletion
  2. `public.is_admin()` - Internal admin role check helper

  ## Security Changes
  - Revoke EXECUTE from `anon` on both functions
  - Revoke EXECUTE from `authenticated` on both functions
  - These functions remain callable by `postgres` / service role internally
*/

REVOKE EXECUTE ON FUNCTION public.delete_user_by_admin(uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon, authenticated;
