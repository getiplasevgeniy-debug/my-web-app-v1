/*
  # Fix infinite recursion in profiles SELECT policy

  ## Problem
  The "Users and admins can read profiles" policy queries the profiles table
  inside a policy on the profiles table, causing infinite recursion.

  ## Fix
  Replace the recursive policy with one that uses the is_admin() security
  definer function to check admin status without querying profiles directly.
*/

DROP POLICY IF EXISTS "Users and admins can read profiles" ON public.profiles;

CREATE POLICY "Users and admins can read profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR is_admin()
  );
