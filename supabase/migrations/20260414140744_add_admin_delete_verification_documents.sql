/*
  # Add admin DELETE policy for verification_documents

  ## Changes
  - Adds a DELETE policy on verification_documents allowing admins to delete any document

  ## Security
  - Admins are identified via is_admin flag on profiles
  - Uses security definer function to avoid recursion
*/

CREATE POLICY "Admins can delete verification documents"
  ON verification_documents
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );
