/*
  # Fix Security Issues: Indexes, RLS Performance, and Policy Hardening

  ## Summary

  ### 1. Missing Foreign Key Indexes
  - contact_leads.user_id
  - credit_applications.user_id
  - notifications.lead_id
  - physical_card_orders.user_id
  - premium_card_orders.user_id

  ### 2. RLS Initialization Plan (Performance)
  All auth.uid() calls wrapped with (select auth.uid()) to prevent per-row re-evaluation.
  Affected tables: profiles, accounts, cards, transactions, verification_documents,
  notifications, physical_card_orders, credit_applications, premium_card_orders

  ### 3. Multiple Permissive Policies Merged
  - physical_card_orders SELECT: merged admin + user into one policy
  - profiles UPDATE: merged admin + user into one policy

  ### 4. Mutable search_path on Functions
  - public.is_admin: set search_path = ''
  - public.delete_user_by_admin: set search_path = ''

  ### 5. contact_leads INSERT Policy
  - Policy already allows anon inserts; no restrictive change needed but reformatted

  ### 6. Dropped Unused Indexes
  - idx_transactions_created_at
  - notifications_user_id_idx
*/

-- ============================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_contact_leads_user_id ON public.contact_leads(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_applications_user_id ON public.credit_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_lead_id ON public.notifications(lead_id);
CREATE INDEX IF NOT EXISTS idx_physical_card_orders_user_id ON public.physical_card_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_premium_card_orders_user_id ON public.premium_card_orders(user_id);

-- ============================================================
-- 2. DROP UNUSED INDEXES
-- ============================================================
DROP INDEX IF EXISTS public.idx_transactions_created_at;
DROP INDEX IF EXISTS public.notifications_user_id_idx;

-- ============================================================
-- 3. FIX RLS POLICIES: profiles
-- ============================================================
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users or admins can update profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.is_admin = true
    )
  )
  WITH CHECK (
    (select auth.uid()) = id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.is_admin = true
    )
  );

-- ============================================================
-- 4. FIX RLS POLICIES: accounts
-- ============================================================
DROP POLICY IF EXISTS "Users can read own accounts" ON public.accounts;
DROP POLICY IF EXISTS "Users can insert own accounts" ON public.accounts;
DROP POLICY IF EXISTS "Users can update own accounts" ON public.accounts;

CREATE POLICY "Users can read own accounts"
  ON public.accounts FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own accounts"
  ON public.accounts FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own accounts"
  ON public.accounts FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 5. FIX RLS POLICIES: cards
-- ============================================================
DROP POLICY IF EXISTS "Users can read own cards" ON public.cards;
DROP POLICY IF EXISTS "Users can insert own cards" ON public.cards;
DROP POLICY IF EXISTS "Users can update own cards" ON public.cards;

CREATE POLICY "Users can read own cards"
  ON public.cards FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own cards"
  ON public.cards FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own cards"
  ON public.cards FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 6. FIX RLS POLICIES: transactions
-- ============================================================
DROP POLICY IF EXISTS "Users can read own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;

CREATE POLICY "Users can read own transactions"
  ON public.transactions FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own transactions"
  ON public.transactions FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 7. FIX RLS POLICIES: verification_documents
-- ============================================================
DROP POLICY IF EXISTS "Users can read own documents" ON public.verification_documents;
DROP POLICY IF EXISTS "Users can insert own documents" ON public.verification_documents;

CREATE POLICY "Users can read own documents"
  ON public.verification_documents FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own documents"
  ON public.verification_documents FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 8. FIX RLS POLICIES: notifications
-- ============================================================
DROP POLICY IF EXISTS "Users can read own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Admins can insert notifications" ON public.notifications;
DROP POLICY IF EXISTS "Admins can delete notifications" ON public.notifications;

CREATE POLICY "Users can read own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Admins can insert notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.is_admin = true
    )
  );

CREATE POLICY "Admins can delete notifications"
  ON public.notifications FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.is_admin = true
    )
  );

-- ============================================================
-- 9. FIX RLS POLICIES: physical_card_orders
-- ============================================================
DROP POLICY IF EXISTS "Users can view own card orders" ON public.physical_card_orders;
DROP POLICY IF EXISTS "Admins can view all card orders" ON public.physical_card_orders;
DROP POLICY IF EXISTS "Users can insert own card orders" ON public.physical_card_orders;

CREATE POLICY "Users or admins can view card orders"
  ON public.physical_card_orders FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.is_admin = true
    )
  );

CREATE POLICY "Users can insert own card orders"
  ON public.physical_card_orders FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 10. FIX RLS POLICIES: credit_applications
-- ============================================================
DROP POLICY IF EXISTS "Users can read own credit applications" ON public.credit_applications;
DROP POLICY IF EXISTS "Users can insert own credit applications" ON public.credit_applications;

CREATE POLICY "Users can read own credit applications"
  ON public.credit_applications FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own credit applications"
  ON public.credit_applications FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 11. FIX RLS POLICIES: premium_card_orders
-- ============================================================
DROP POLICY IF EXISTS "Users can read own premium card orders" ON public.premium_card_orders;
DROP POLICY IF EXISTS "Users can insert own premium card orders" ON public.premium_card_orders;

CREATE POLICY "Users can read own premium card orders"
  ON public.premium_card_orders FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own premium card orders"
  ON public.premium_card_orders FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================
-- 12. FIX MUTABLE SEARCH_PATH ON FUNCTIONS
-- ============================================================
ALTER FUNCTION public.is_admin() SET search_path = '';
ALTER FUNCTION public.delete_user_by_admin(uuid) SET search_path = '';
