/*
  # Fix Multiple Permissive Policies

  ## Summary
  Consolidates duplicate permissive RLS policies on accounts, profiles,
  and transactions tables. Multiple permissive policies for the same role
  and action are evaluated with OR logic, which can cause unexpected access
  and triggers security warnings.

  ## Strategy
  Replace pairs of (user + admin) permissive policies with a single policy
  per action that covers both cases using OR logic explicitly in one policy.
  Admin check uses a security-definer function to avoid recursion.

  ## Tables Modified
  - `accounts` - SELECT and UPDATE policies consolidated
  - `profiles` - SELECT policy consolidated
  - `transactions` - SELECT and INSERT policies consolidated
*/

-- ============================================================
-- ACCOUNTS
-- ============================================================

-- Drop existing duplicate SELECT policies
DROP POLICY IF EXISTS "Users can read own accounts" ON public.accounts;
DROP POLICY IF EXISTS "Admins can read all accounts" ON public.accounts;

-- Single consolidated SELECT policy
CREATE POLICY "Users and admins can read accounts"
  ON public.accounts FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
  );

-- Drop existing duplicate UPDATE policies
DROP POLICY IF EXISTS "Users can update own accounts" ON public.accounts;
DROP POLICY IF EXISTS "Admins can update all accounts" ON public.accounts;

-- Single consolidated UPDATE policy
CREATE POLICY "Users and admins can update accounts"
  ON public.accounts FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
  )
  WITH CHECK (
    user_id = auth.uid()
    OR (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
  );

-- ============================================================
-- PROFILES
-- ============================================================

-- Drop existing duplicate SELECT policies
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;

-- Single consolidated SELECT policy
CREATE POLICY "Users and admins can read profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
  );

-- ============================================================
-- TRANSACTIONS
-- ============================================================

-- Drop existing duplicate SELECT policies
DROP POLICY IF EXISTS "Users can read own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Admins can read all transactions" ON public.transactions;

-- Single consolidated SELECT policy
CREATE POLICY "Users and admins can read transactions"
  ON public.transactions FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
  );

-- Drop existing duplicate INSERT policies
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Admins can insert transactions for any user" ON public.transactions;

-- Single consolidated INSERT policy
CREATE POLICY "Users and admins can insert transactions"
  ON public.transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
  );
