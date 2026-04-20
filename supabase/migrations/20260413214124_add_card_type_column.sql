/*
  # Add card_type column to cards table

  ## Summary
  Adds a `card_type` column to store which payment network the card belongs to.
  Supported values: 'visa', 'mastercard', 'maestro'.

  ## Changes
  - `cards.card_type` text column, default 'visa'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'card_type'
  ) THEN
    ALTER TABLE public.cards ADD COLUMN card_type text NOT NULL DEFAULT 'visa';
  END IF;
END $$;
