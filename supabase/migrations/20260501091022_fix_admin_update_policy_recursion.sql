/*
  # Fix admin UPDATE policy on profiles

  Add a separate admin UPDATE policy using check_is_admin() (SECURITY DEFINER,
  no recursion). Also update all other tables that used inline profiles subquery
  to use check_is_admin() instead, for consistency and to avoid any potential
  recursion in those tables' policies too.
*/

-- Admin UPDATE on profiles
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- Fix other tables that have inline profiles subquery (potential recursion risk)
-- accounts
DROP POLICY IF EXISTS "Users and admins can read accounts" ON public.accounts;
CREATE POLICY "Users and admins can read accounts"
  ON public.accounts FOR SELECT TO authenticated
  USING ((user_id = auth.uid()) OR public.check_is_admin());

DROP POLICY IF EXISTS "Users and admins can update accounts" ON public.accounts;
CREATE POLICY "Users and admins can update accounts"
  ON public.accounts FOR UPDATE TO authenticated
  USING ((user_id = auth.uid()) OR public.check_is_admin())
  WITH CHECK ((user_id = auth.uid()) OR public.check_is_admin());

-- transactions
DROP POLICY IF EXISTS "Users and admins can read transactions" ON public.transactions;
CREATE POLICY "Users and admins can read transactions"
  ON public.transactions FOR SELECT TO authenticated
  USING ((user_id = auth.uid()) OR public.check_is_admin());

DROP POLICY IF EXISTS "Users and admins can insert transactions" ON public.transactions;
CREATE POLICY "Users and admins can insert transactions"
  ON public.transactions FOR INSERT TO authenticated
  WITH CHECK ((user_id = auth.uid()) OR public.check_is_admin());

DROP POLICY IF EXISTS "Admins can update any transaction" ON public.transactions;
CREATE POLICY "Admins can update any transaction"
  ON public.transactions FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can delete any transaction" ON public.transactions;
CREATE POLICY "Admins can delete any transaction"
  ON public.transactions FOR DELETE TO authenticated
  USING (public.check_is_admin());

-- app_settings
DROP POLICY IF EXISTS "Admins can insert settings" ON public.app_settings;
CREATE POLICY "Admins can insert settings"
  ON public.app_settings FOR INSERT TO authenticated
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can update settings" ON public.app_settings;
CREATE POLICY "Admins can update settings"
  ON public.app_settings FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- contact_leads
DROP POLICY IF EXISTS "Admins can read contact leads" ON public.contact_leads;
CREATE POLICY "Admins can read contact leads"
  ON public.contact_leads FOR SELECT TO authenticated
  USING (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can update contact leads" ON public.contact_leads;
CREATE POLICY "Admins can update contact leads"
  ON public.contact_leads FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can delete contact leads" ON public.contact_leads;
CREATE POLICY "Admins can delete contact leads"
  ON public.contact_leads FOR DELETE TO authenticated
  USING (public.check_is_admin());

-- credit_applications
DROP POLICY IF EXISTS "Admins can update credit applications" ON public.credit_applications;
CREATE POLICY "Admins can update credit applications"
  ON public.credit_applications FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- physical_card_orders
DROP POLICY IF EXISTS "Admins can update card orders" ON public.physical_card_orders;
CREATE POLICY "Admins can update card orders"
  ON public.physical_card_orders FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- premium_card_orders
DROP POLICY IF EXISTS "Admins can update premium card orders" ON public.premium_card_orders;
CREATE POLICY "Admins can update premium card orders"
  ON public.premium_card_orders FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- user_card_pricing
DROP POLICY IF EXISTS "Admins can view all card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can view all card pricing overrides"
  ON public.user_card_pricing FOR SELECT TO authenticated
  USING (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can insert card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can insert card pricing overrides"
  ON public.user_card_pricing FOR INSERT TO authenticated
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can update card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can update card pricing overrides"
  ON public.user_card_pricing FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can delete card pricing overrides" ON public.user_card_pricing;
CREATE POLICY "Admins can delete card pricing overrides"
  ON public.user_card_pricing FOR DELETE TO authenticated
  USING (public.check_is_admin());

-- cards
DROP POLICY IF EXISTS "Admins can read all cards" ON public.cards;
CREATE POLICY "Admins can read all cards"
  ON public.cards FOR SELECT TO authenticated
  USING (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can update any card" ON public.cards;
CREATE POLICY "Admins can update any card"
  ON public.cards FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- verification_documents
DROP POLICY IF EXISTS "Admins can read all verification documents" ON public.verification_documents;
CREATE POLICY "Admins can read all verification documents"
  ON public.verification_documents FOR SELECT TO authenticated
  USING (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can update documents" ON public.verification_documents;
CREATE POLICY "Admins can update documents"
  ON public.verification_documents FOR UPDATE TO authenticated
  USING (public.check_is_admin())
  WITH CHECK (public.check_is_admin());

-- notifications
DROP POLICY IF EXISTS "Admins can insert notifications" ON public.notifications;
CREATE POLICY "Admins can insert notifications"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (public.check_is_admin());

DROP POLICY IF EXISTS "Admins can delete notifications" ON public.notifications;
CREATE POLICY "Admins can delete notifications"
  ON public.notifications FOR DELETE TO authenticated
  USING (public.check_is_admin());

-- conversions
DROP POLICY IF EXISTS "Admins can read all conversions" ON public.conversions;
CREATE POLICY "Admins can read all conversions"
  ON public.conversions FOR SELECT TO authenticated
  USING (public.check_is_admin());

-- physical_card_orders view for admins
DROP POLICY IF EXISTS "Users or admins can view card orders" ON public.physical_card_orders;
CREATE POLICY "Users or admins can view card orders"
  ON public.physical_card_orders FOR SELECT TO authenticated
  USING (((SELECT auth.uid()) = user_id) OR public.check_is_admin());
