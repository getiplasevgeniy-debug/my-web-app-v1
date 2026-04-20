/*
  # Add admin_comment to transactions and admin UPDATE policy

  ## Changes
  1. New column `admin_comment` (text, nullable) on transactions table
     - Stores rejection reason or admin note visible to the user
  2. Admin UPDATE policy - allows admins to update status and admin_comment on any transaction
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'admin_comment'
  ) THEN
    ALTER TABLE transactions ADD COLUMN admin_comment text;
  END IF;
END $$;

CREATE POLICY "Admins can update any transaction"
  ON transactions
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
