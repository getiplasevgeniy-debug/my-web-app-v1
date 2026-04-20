/*
  # Fix Unused Indexes and contact_leads INSERT Policy

  ## Summary

  ### 1. Drop Unused Indexes
  These indexes were never used by the query planner and waste storage/write overhead:
  - idx_contact_leads_user_id
  - idx_credit_applications_user_id
  - idx_notifications_lead_id
  - idx_premium_card_orders_user_id

  ### 2. Fix contact_leads INSERT Policy
  The previous always-true WITH CHECK is replaced with a policy that:
  - Allows anonymous users to insert (no user_id or user_id is null)
  - Allows authenticated users to insert, but if they supply a user_id it must match their own auth.uid()
  This prevents authenticated users from spoofing another user's identity in contact submissions.
*/

-- ============================================================
-- 1. DROP UNUSED INDEXES
-- ============================================================
DROP INDEX IF EXISTS public.idx_contact_leads_user_id;
DROP INDEX IF EXISTS public.idx_credit_applications_user_id;
DROP INDEX IF EXISTS public.idx_notifications_lead_id;
DROP INDEX IF EXISTS public.idx_premium_card_orders_user_id;

-- ============================================================
-- 2. FIX contact_leads INSERT POLICY
-- ============================================================
DROP POLICY IF EXISTS "Anyone can insert contact leads" ON public.contact_leads;

CREATE POLICY "Anyone can insert contact leads"
  ON public.contact_leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    user_id IS NULL OR user_id = (select auth.uid())
  );
