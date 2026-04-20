/*
  # Fix infinite recursion in admin update profiles policy

  ## Problem
  The "Users or admins can update profile" policy also queries profiles
  inside itself, causing potential recursion.

  ## Fix
  Recreate the UPDATE policy using the is_admin() security definer function.
*/

DROP POLICY IF EXISTS "Users or admins can update profile" ON profiles;

CREATE POLICY "Users or admins can update profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id OR is_admin())
  WITH CHECK ((SELECT auth.uid()) = id OR is_admin());
