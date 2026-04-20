/*
  # Add admin policy for verification_documents

  ## Problem
  Admins cannot read verification documents submitted by users because
  the RLS policy on verification_documents only allows users to read
  their own documents.

  ## Fix
  Add a SELECT policy that allows admins to read all verification documents,
  using the is_admin() security definer function to avoid recursion.
*/

CREATE POLICY "Admins can read all verification documents"
  ON public.verification_documents FOR SELECT
  TO authenticated
  USING (is_admin());
