/*
  # Add admin policy for cards table

  ## Summary
  Admins currently cannot update cards (e.g. block/unblock) because there is no
  admin UPDATE policy on the cards table. This migration adds that policy.

  ## Changes
  - Add SELECT policy so admins can read all cards
  - Add UPDATE policy so admins can update any card (block/unblock)
*/

CREATE POLICY "Admins can read all cards"
  ON cards
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update any card"
  ON cards
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );
