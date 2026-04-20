/*
  # Add app_settings table for admin-configurable values

  1. New Tables
    - `app_settings`
      - `key` (text, primary key) - setting name
      - `value` (text) - setting value
      - `updated_at` (timestamptz)

  2. Default rows
    - usdt_payment_address: USDT TRC-20 address for physical card fee payments

  3. Security
    - Public SELECT (any authenticated user can read settings)
    - Admin-only UPDATE/INSERT
*/

CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read settings"
  ON app_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can update settings"
  ON app_settings FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can insert settings"
  ON app_settings FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

INSERT INTO app_settings (key, value) VALUES
  ('usdt_payment_address', 'TRX_ADDRESS_NOT_SET')
ON CONFLICT (key) DO NOTHING;
