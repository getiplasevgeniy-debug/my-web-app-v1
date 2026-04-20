/*
  # Add card skin and custom transaction date

  1. Changes
    - `cards` table: add `skin` column (text, default 'classic') to store the user's chosen card skin
    - `transactions` table: add `custom_date` column (timestamptz, nullable) to allow admin to set a custom date for a transaction

  2. Notes
    - Existing cards default to 'classic' skin
    - custom_date is optional; when set, the frontend should display it instead of created_at
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'skin'
  ) THEN
    ALTER TABLE cards ADD COLUMN skin text NOT NULL DEFAULT 'classic';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'custom_date'
  ) THEN
    ALTER TABLE transactions ADD COLUMN custom_date timestamptz;
  END IF;
END $$;
