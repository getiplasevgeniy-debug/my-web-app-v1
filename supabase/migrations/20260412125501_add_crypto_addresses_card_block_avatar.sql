/*
  # Add crypto deposit addresses, card block reason, and profile avatar

  1. Changes to `profiles` table
    - `avatar_url` (text) - URL of user's profile photo (set by admin)
    - `crypto_deposit_addresses` (jsonb) - Admin-set wallet addresses per currency e.g. {"BTC": "bc1q...", "ETH": "0x..."}

  2. Changes to `cards` table
    - `is_blocked` (boolean) - Whether the card is blocked (different from is_active)
    - `block_reason` (text) - Invoice/reason shown to user when card is blocked

  3. Security
    - No new RLS policies needed; existing admin policies cover updates
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN avatar_url text DEFAULT '';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'crypto_deposit_addresses'
  ) THEN
    ALTER TABLE profiles ADD COLUMN crypto_deposit_addresses jsonb DEFAULT '{}';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'is_blocked'
  ) THEN
    ALTER TABLE cards ADD COLUMN is_blocked boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'block_reason'
  ) THEN
    ALTER TABLE cards ADD COLUMN block_reason text DEFAULT '';
  END IF;
END $$;
