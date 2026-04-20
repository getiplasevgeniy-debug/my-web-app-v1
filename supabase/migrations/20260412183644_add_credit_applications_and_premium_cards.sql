/*
  # Add credit applications and premium card orders

  1. New Tables
    - `credit_applications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, fk to profiles)
      - `amount_requested` (numeric) - loan amount in EUR
      - `purpose` (text) - loan purpose
      - `employment_type` (text) - employed, self-employed, business, other
      - `monthly_income` (numeric) - monthly income in EUR
      - `employer_name` (text)
      - `employment_duration` (text)
      - `statement_1_url` (text) - bank statement month 1 PDF
      - `statement_2_url` (text) - bank statement month 2 PDF
      - `statement_3_url` (text) - bank statement month 3 PDF
      - `status` (text) - pending, approved, rejected
      - `admin_notes` (text)
      - `approved_amount` (numeric)
      - `interest_rate` (numeric)
      - `term_months` (int)
      - `created_at` (timestamptz)

    - `premium_card_orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, fk to profiles)
      - `tier` (text) - silver, gold, platinum, black
      - `payment_currency` (text) - BTC, ETH, USDT, USDC
      - `payment_amount` (numeric)
      - `status` (text) - pending, approved, active, rejected
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Users can read/insert their own records
    - Admins can update all records
*/

CREATE TABLE IF NOT EXISTS credit_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount_requested numeric NOT NULL DEFAULT 0,
  purpose text NOT NULL DEFAULT '',
  employment_type text NOT NULL DEFAULT 'employed',
  monthly_income numeric NOT NULL DEFAULT 0,
  employer_name text NOT NULL DEFAULT '',
  employment_duration text NOT NULL DEFAULT '',
  statement_1_url text NOT NULL DEFAULT '',
  statement_2_url text NOT NULL DEFAULT '',
  statement_3_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  admin_notes text NOT NULL DEFAULT '',
  approved_amount numeric,
  interest_rate numeric,
  term_months int,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE credit_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own credit applications"
  ON credit_applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own credit applications"
  ON credit_applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update credit applications"
  ON credit_applications FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE TABLE IF NOT EXISTS premium_card_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'silver',
  payment_currency text NOT NULL DEFAULT 'USDT',
  payment_amount numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE premium_card_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own premium card orders"
  ON premium_card_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own premium card orders"
  ON premium_card_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update premium card orders"
  ON premium_card_orders FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

INSERT INTO app_settings (key, value) VALUES
  ('btc_payment_address', 'BTC_ADDRESS_NOT_SET'),
  ('eth_payment_address', 'ETH_ADDRESS_NOT_SET'),
  ('usdc_payment_address', 'USDC_ADDRESS_NOT_SET')
ON CONFLICT (key) DO NOTHING;
