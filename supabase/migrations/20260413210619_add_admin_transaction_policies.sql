/*
  # Add admin policies for transactions table

  ## Problem
  Admins cannot insert, read, or delete transactions for other users.
  This means "Add Transaction" fails silently and "Delete" also fails.

  ## Changes
  1. Admin SELECT policy - read all transactions
  2. Admin INSERT policy - create transactions for any user
  3. Admin DELETE policy - delete any transaction
*/

CREATE POLICY "Admins can read all transactions"
  ON transactions
  FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can insert transactions for any user"
  ON transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete any transaction"
  ON transactions
  FOR DELETE
  TO authenticated
  USING (is_admin());
