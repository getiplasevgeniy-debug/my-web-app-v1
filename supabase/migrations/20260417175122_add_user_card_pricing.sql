/*
  # Add per-user premium card pricing overrides

  ## Summary
  Admins need the ability to set custom prices, plan names, and feature descriptions
  for each card tier on a per-user basis. This migration creates a `user_card_pricing`
  table that stores admin-defined overrides for each user + tier combination.

  When a user opens the premium cards page, the app checks this table first.
  If a custom entry exists for that user + tier, those values are shown instead
  of the platform defaults.

  ## New Table: user_card_pricing

  ### Columns
  - `id` (uuid, PK) — row identifier
  - `user_id` (uuid, FK → profiles) — the target user
  - `tier` (text) — one of: silver, gold, platinum, black
  - `price` (numeric) — custom one-time fee in USD
  - `plan_name` (text) — custom tier label shown to the user (e.g. "Gold Pro")
  - `features` (text[]) — array of feature strings shown in the card listing
  - `is_popular` (boolean) — whether to show the "Popular" badge on this tier for this user
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  UNIQUE constraint on (user_id, tier) so only one override per user + tier.

  ## Security
  - RLS enabled
  - Users can SELECT their own rows (to display personalised pricing)
  - Admins can SELECT, INSERT, UPDATE, DELETE all rows
*/

CREATE TABLE IF NOT EXISTS user_card_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tier text NOT NULL CHECK (tier IN ('silver', 'gold', 'platinum', 'black')),
  price numeric NOT NULL DEFAULT 0,
  plan_name text NOT NULL DEFAULT '',
  features text[] NOT NULL DEFAULT '{}',
  is_popular boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, tier)
);

ALTER TABLE user_card_pricing ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own card pricing overrides"
  ON user_card_pricing FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all card pricing overrides"
  ON user_card_pricing FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can insert card pricing overrides"
  ON user_card_pricing FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update card pricing overrides"
  ON user_card_pricing FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete card pricing overrides"
  ON user_card_pricing FOR DELETE
  TO authenticated
  USING (is_admin());

CREATE INDEX IF NOT EXISTS idx_user_card_pricing_user_id ON user_card_pricing(user_id);
