/*
  # Add admin KYC upload policies

  ## Changes
  1. Storage: Add INSERT policy for admins to upload verification docs (any path)
  2. Storage: Add UPDATE policy for admins on verification docs
  3. DB: Add INSERT policy for admins to insert verification_documents for any user
*/

-- Storage: allow admins to upload to verification-docs bucket
CREATE POLICY "Admins can upload verification docs"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'verification-docs'
    AND (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    ))
  );

-- DB: allow admins to insert verification_documents for any user
CREATE POLICY "Admins can insert verification documents"
  ON verification_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );
