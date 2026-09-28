/*
  # Fix all RLS policies: replace is_admin() function calls with inline subquery

  ## Problem
  Many RLS policies call is_admin() directly. After revoking PUBLIC/authenticated
  EXECUTE on is_admin() for security reasons, these policies fail when evaluated
  for authenticated users, causing queries to error out and the app to hang on load.

  ## Solution
  Drop and recreate every policy that calls is_admin() replacing it with:
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true)

  ## Tables affected
  - app_settings
  - contact_leads
  - credit_applications
  - physical_card_orders
  - premium_card_orders
  - transactions
  - user_card_pricing
  - verification_documents
*/

-- ============================================================
-- app_settings
-- ============================================================
DROP POLICY IF EXISTS "Admins can insert settings" ON public.app_settings;
CREATE POLICY "Admins can insert settings"
  ON public.app_settings FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can update settings" ON public.app_settings;
CREATE POLICY "Admins can update settings"
  ON public.app_settings FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- contact_leads
-- ============================================================
DROP POLICY IF EXISTS "Admins can read contact leads" ON public.contact_leads;
CREATE POLICY "Admins can read contact leads"
  ON public.contact_leads FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can update contact leads" ON public.contact_leads;
CREATE POLICY "Admins can update contact leads"
  ON public.contact_leads FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can delete contact leads" ON public.contact_leads;
CREATE POLICY "Admins can delete contact leads"
  ON public.contact_leads FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- credit_applications
-- ============================================================
DROP POLICY IF EXISTS "Admins can update credit applications" ON public.credit_applications;
CREATE POLICY "Admins can update credit applications"
  ON public.credit_applications FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- physical_card_orders
-- ============================================================
DROP POLICY IF EXISTS "Admins can update card orders" ON public.physical_card_orders;
CREATE POLICY "Admins can update card orders"
  ON public.physical_card_orders FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- premium_card_orders
-- ============================================================
DROP POLICY IF EXISTS "Admins can update premium card orders" ON public.premium_card_orders;
CREATE POLICY "Admins can update premium card orders"
  ON public.premium_card_orders FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- transactions
-- ============================================================
DROP POLICY IF EXISTS "Admins can update any transaction" ON public.transactions;
CREATE POLICY "Admins can update any transaction"
  ON public.transactions FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can delete any transaction" ON public.transactions;
CREATE POLICY "Admins can delete any transaction"
  ON public.transactions FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- user_card_pricing
-- ============================================================
DROP POLICY IF EXISTS "Admins can view all card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can view all card pricing overrides"
  ON public.user_card_pricing FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can insert card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can insert card pricing overrides"
  ON public.user_card_pricing FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can update card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can update card pricing overrides"
  ON public.user_card_pricing FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can delete card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can delete card pricing overrides"
  ON public.user_card_pricing FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

-- ============================================================
-- verification_documents
-- ============================================================
DROP POLICY IF EXISTS "Admins can read all verification documents" ON public.verification_documents;
CREATE POLICY "Admins can read all verification documents"
  ON public.verification_documents FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));

DROP POLICY IF EXISTS "Admins can update documents" ON public.verification_documents;
CREATE POLICY "Admins can update documents"
  ON public.verification_documents FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true));
