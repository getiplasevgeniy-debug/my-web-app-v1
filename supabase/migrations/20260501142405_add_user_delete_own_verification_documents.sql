/*
  # Add missing user DELETE policy on verification_documents

  ## Problem
  Users cannot delete their own verification documents.
  The upload flow in VerificationPage deletes an existing doc before re-uploading,
  which silently fails because there is no user DELETE policy — only an admin one.
  This causes the re-upload to create a duplicate or fail entirely.

  ## Fix
  Add a DELETE policy allowing users to delete their own verification_documents rows.
*/

DROP POLICY IF EXISTS "Users can delete own documents" ON public.verification_documents;
CREATE POLICY "Users can delete own documents"
  ON public.verification_documents
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
