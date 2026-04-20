/*
  # Add Currency Conversion Support

  ## Summary
  Adds a 'conversion' transaction type and a dedicated conversions table to track
  currency exchange operations between fiat-to-fiat, fiat-to-crypto, crypto-to-fiat,
  and crypto-to-crypto pairs.

  ## New Tables
  - `conversions`
    - `id` (uuid, primary key)
    - `user_id` (uuid, FK to profiles)
    - `from_currency` (text) — source currency code
    - `to_currency` (text) — target currency code
    - `from_amount` (numeric) — amount debited from source account
    - `to_amount` (numeric) — amount credited to target account
    - `rate` (numeric) — exchange rate applied (to_amount / from_amount before fee)
    - `fee_amount` (numeric) — 0.5% fee charged in from_currency
    - `status` (text) — 'completed' (instant) or 'pending'
    - `created_at` (timestamptz)

  ## Security
  - RLS enabled on conversions table
  - Users can only read and insert their own conversions
  - Admins can read all conversions
*/

CREATE TABLE IF NOT EXISTS conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  from_currency text NOT NULL,
  to_currency text NOT NULL,
  from_amount numeric(24, 8) NOT NULL,
  to_amount numeric(24, 8) NOT NULL,
  rate numeric(24, 8) NOT NULL,
  fee_amount numeric(24, 8) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'completed',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own conversions"
  ON conversions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own conversions"
  ON conversions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can read all conversions"
  ON conversions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE INDEX IF NOT EXISTS idx_conversions_user_id ON conversions(user_id);
CREATE INDEX IF NOT EXISTS idx_conversions_created_at ON conversions(created_at DESC);
