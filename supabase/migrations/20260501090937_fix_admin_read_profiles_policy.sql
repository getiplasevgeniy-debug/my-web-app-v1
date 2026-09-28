/*
  # Fix admin profiles read policy without recursion

  ## Problem
  Admins need to read all profiles, but a subquery into profiles within a profiles
  SELECT policy causes infinite recursion.

  ## Solution
  Create a SECURITY DEFINER function that bypasses RLS to check if the current
  user is an admin. This function runs as postgres (superuser) so it can query
  profiles without triggering RLS policies, breaking the recursion cycle.

  Then use this function in a separate admin SELECT policy.
*/

-- Create a SECURITY DEFINER helper that checks admin status without RLS
CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

-- Revoke public execute on this function
REVOKE EXECUTE ON FUNCTION public.check_is_admin() FROM PUBLIC, anon, authenticated;

-- Add admin SELECT policy using the security definer function
-- (the function itself bypasses RLS, so no recursion)
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
CREATE POLICY "Admins can read all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.check_is_admin());
