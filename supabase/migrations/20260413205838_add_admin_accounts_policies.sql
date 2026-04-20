/*
  # Add admin policies for accounts table

  ## Problem
  Admins cannot read or update other users' accounts because no admin policies exist.
  This causes the balance section to appear empty in the admin panel.

  ## Changes
  1. Add SELECT policy for admins to read all accounts
  2. Add UPDATE policy for admins to update any account balance
*/

CREATE POLICY "Admins can read all accounts"
  ON accounts
  FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can update all accounts"
  ON accounts
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
