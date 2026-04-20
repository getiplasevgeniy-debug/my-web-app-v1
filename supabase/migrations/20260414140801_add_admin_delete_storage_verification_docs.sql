/*
  # Add admin DELETE policy for verification-docs storage bucket

  ## Changes
  - Adds a DELETE storage policy allowing admins to delete any file from the verification-docs bucket

  ## Security
  - Admins identified by is_admin flag on profiles
*/

CREATE POLICY "Admins can delete verification docs"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );
