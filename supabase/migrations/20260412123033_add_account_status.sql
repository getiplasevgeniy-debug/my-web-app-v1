
/*
  # Add account_status to profiles

  ## Changes
  - Adds `account_status` column to profiles table
    - 'pending' = newly registered, awaiting admin activation
    - 'active'  = admin has activated the account
    - 'suspended' = account suspended by admin

  ## Flow
  1. User registers → account_status = 'pending'
  2. Admin activates → account_status = 'active'
  3. User can then proceed with KYC (verification_status flow unchanged)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'account_status'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN account_status text DEFAULT 'pending'
      CHECK (account_status IN ('pending', 'active', 'suspended'));
  END IF;
END $$;
