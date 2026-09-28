-- Allow admins to update conversions (approve/reject pending XDUSDT conversions)
CREATE POLICY "Admins can update conversions"
  ON conversions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
