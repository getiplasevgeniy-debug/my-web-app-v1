/*
  # Revoke PUBLIC Grant on SECURITY DEFINER Functions

  ## Summary
  The previous migration revoked EXECUTE from `anon` and `authenticated` explicitly,
  but `is_admin()` retains a `PUBLIC` grant which implicitly covers all roles including
  `anon` and `authenticated`. This migration revokes that PUBLIC grant and also ensures
  `delete_user_by_admin` has no PUBLIC grant either.

  ## Functions Affected
  1. `public.is_admin()` - Has an active PUBLIC EXECUTE grant; revoked here
  2. `public.delete_user_by_admin(target_user_id uuid)` - Revoke PUBLIC as a safety measure

  ## Security Changes
  - Revoke EXECUTE from PUBLIC on both functions
  - Only `postgres` and `service_role` will retain EXECUTE access
*/

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_user_by_admin(uuid) FROM PUBLIC;
