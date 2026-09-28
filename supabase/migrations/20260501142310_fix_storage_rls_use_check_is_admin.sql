/*
  # Fix storage RLS policies

  ## Problem
  1. "Admins can read all verification docs" still calls is_admin() directly
     (no EXECUTE grant for authenticated → upload/read fails for users too
     because the policy evaluation errors out)
  2. Admin INSERT/DELETE storage policies use inline subquery to profiles
     which can cause recursion

  ## Fix
  Replace is_admin() and inline profiles subqueries with check_is_admin()
  in all storage.objects policies for the verification-docs bucket.
*/

-- Fix admin SELECT on verification-docs storage
DROP POLICY IF EXISTS "Admins can read all verification docs" ON storage.objects;
CREATE POLICY "Admins can read all verification docs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND public.check_is_admin()
  );

-- Fix admin INSERT on verification-docs storage
DROP POLICY IF EXISTS "Admins can upload verification docs" ON storage.objects;
CREATE POLICY "Admins can upload verification docs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'verification-docs'
    AND public.check_is_admin()
  );

-- Fix admin DELETE on verification-docs storage
DROP POLICY IF EXISTS "Admins can delete verification docs" ON storage.objects;
CREATE POLICY "Admins can delete verification docs"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND public.check_is_admin()
  );

-- Fix verification_documents table: admin INSERT/DELETE still use inline subquery
DROP POLICY IF EXISTS "Admins can insert verification documents" ON public.verification_documents;
CREATE POLICY "Admins can insert verification documents"
  ON public.verification_documents FOR INSERT
  TO authenticated
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can delete verification documents" ON public.verification_documents;
CREATE POLICY "Admins can delete verification documents"
  ON public.verification_documents FOR DELETE
  TO authenticated
  USING (public.check_is_admin());
