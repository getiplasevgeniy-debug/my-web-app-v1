/*
  # Add physical card orders table

  1. New Tables
    - `physical_card_orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `status` (text) - 'pending' | 'approved' | 'rejected' | 'shipped'
      - `fee_currency` (text) - always 'USDT'
      - `fee_amount` (numeric) - always 50
      - `recipient_name` (text)
      - `delivery_address` (text)
      - `delivery_city` (text)
      - `delivery_country` (text)
      - `delivery_postal_code` (text)
      - `delivery_phone` (text)
      - `tracking_number` (text) - set by admin when shipped
      - `admin_notes` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Users can view own orders and insert new orders
    - Admins can update orders (approve/reject/ship)
*/

CREATE TABLE IF NOT EXISTS physical_card_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'shipped')),
  fee_currency text NOT NULL DEFAULT 'USDT',
  fee_amount numeric NOT NULL DEFAULT 50,
  recipient_name text NOT NULL DEFAULT '',
  delivery_address text NOT NULL DEFAULT '',
  delivery_city text NOT NULL DEFAULT '',
  delivery_country text NOT NULL DEFAULT '',
  delivery_postal_code text NOT NULL DEFAULT '',
  delivery_phone text NOT NULL DEFAULT '',
  tracking_number text DEFAULT '',
  admin_notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE physical_card_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own card orders"
  ON physical_card_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own card orders"
  ON physical_card_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all card orders"
  ON physical_card_orders FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can update card orders"
  ON physical_card_orders FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
