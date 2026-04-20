/*
  # Fix admin read access to profiles

  ## Problem
  The current SELECT policy on profiles only allows users to read their own profile.
  Admin users cannot see other users' profiles, so the admin panel shows no pending registrations.

  ## Fix
  Add a new SELECT policy that allows admin users to read all profiles.
*/

CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.is_admin = true
    )
  );
