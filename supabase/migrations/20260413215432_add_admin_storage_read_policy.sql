/*
  # Add admin storage read policy for verification-docs

  ## Problem
  Admins cannot generate signed URLs or read verification documents from storage
  because the storage RLS policy only allows users to read their own files.

  ## Fix
  Add a SELECT policy on storage.objects that allows admins to read all files
  in the verification-docs bucket.
*/

CREATE POLICY "Admins can read all verification docs"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'verification-docs'
  AND is_admin()
);
