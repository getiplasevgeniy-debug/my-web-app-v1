/*
  # Fix profiles RLS policies: replace is_admin() with inline subquery

  ## Problem
  The profiles RLS policies call is_admin() directly. After revoking EXECUTE
  on is_admin() from the authenticated role for security, any SELECT/UPDATE on
  profiles by authenticated users fails because Postgres cannot execute is_admin()
  within the RLS policy check.

  ## Solution
  Replace all calls to is_admin() in profiles RLS policies with an inline
  subquery that reads the is_admin column directly from profiles. This avoids
  any dependency on the is_admin() function's EXECUTE grant.

  ## Changes
  - Drop and recreate "Users and admins can read profiles" SELECT policy
  - Drop and recreate "Users or admins can update profile" UPDATE policy
*/

-- Fix SELECT policy
DROP POLICY IF EXISTS "Users and admins can read profiles" ON public.profiles;
CREATE POLICY "Users and admins can read profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

-- Fix UPDATE policy
DROP POLICY IF EXISTS "Users or admins can update profile" ON public.profiles;
CREATE POLICY "Users or admins can update profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) = id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );
