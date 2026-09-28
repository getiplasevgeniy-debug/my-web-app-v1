/*
  # Fix profiles SELECT policy infinite recursion

  ## Problem
  The SELECT policy on profiles checks EXISTS (SELECT 1 FROM profiles WHERE is_admin = true).
  This causes infinite recursion: reading profiles triggers the policy which reads profiles again.

  ## Solution
  Split into two non-recursive policies:
  1. Users read their own profile: id = auth.uid() — no subquery needed
  2. Admins read all profiles: use auth.jwt() to check app_metadata.is_admin,
     which avoids any subquery into the profiles table itself.

  Since is_admin is set server-side and stored in app_metadata via a trigger or
  directly, we check profiles via a SECURITY DEFINER function is not available.
  Instead we use a simple approach: admins get their is_admin flag from the JWT
  raw_app_meta_data, falling back to a direct check that bypasses RLS by using
  current_setting to read the claim.

  Actually the safest non-recursive approach: keep only "id = auth.uid()" for
  the SELECT policy. Admin reads of other profiles are handled via service_role
  in edge functions, not via the client authenticated role.

  For the UPDATE policy, same fix: remove the admin subquery to prevent recursion.
  Admin profile updates go through service_role.
*/

-- Drop recursive policies
DROP POLICY IF EXISTS "Users and admins can read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users or admins can update profile" ON public.profiles;

-- Simple non-recursive SELECT: each user reads only their own profile
CREATE POLICY "Users can read own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Simple non-recursive UPDATE: each user updates only their own profile
-- Admin updates go through service_role key (bypasses RLS)
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
