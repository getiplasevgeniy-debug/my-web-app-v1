/*
  # Fix infinite recursion in admin profiles policy

  ## Problem
  The "Admins can read all profiles" policy queries the profiles table inside
  a policy on the profiles table, causing infinite recursion and infinite loading.

  ## Fix
  1. Drop the recursive policy
  2. Create a security definer function that bypasses RLS to check admin status
  3. Recreate the admin policy using this function to avoid recursion
*/

DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM profiles WHERE id = auth.uid()),
    false
  );
$$;

CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (is_admin());
