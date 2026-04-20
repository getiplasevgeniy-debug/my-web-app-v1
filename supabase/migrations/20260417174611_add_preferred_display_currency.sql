/*
  # Add preferred_display_currency to profiles

  ## Summary
  Adds a `preferred_display_currency` column to the profiles table so each user
  can persist their chosen display currency (EUR, USD, GBP, or CHF) across sessions.

  ## Changes
  - `profiles.preferred_display_currency` (text, default 'EUR') — stores the user's
    preferred fiat currency for balance display throughout the dashboard and card.

  ## Security
  - No new RLS policies needed: existing profile SELECT/UPDATE policies already cover this column.
  - Only the authenticated owner of a profile can read or update their own row.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'preferred_display_currency'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN preferred_display_currency text DEFAULT 'EUR'
        CHECK (preferred_display_currency IN ('EUR', 'USD', 'GBP', 'CHF'));
  END IF;
END $$;
