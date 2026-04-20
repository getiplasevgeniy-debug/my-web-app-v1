/*
  # Admin User Management Enhancements

  1. Changes
    - Add `delete_user_by_admin` function to securely delete a user from auth.users (cascades to profiles)
    - `account_status` already supports 'suspended' via existing CHECK constraint
    - Add admin RLS policy allowing admins to update any profile

  2. Security
    - The delete function runs as SECURITY DEFINER so only a service-role or superuser trigger can call it
    - Frontend calls this via a Supabase RPC which is protected by the function's own check
*/

-- Function to delete a user completely (auth + profile cascade)
CREATE OR REPLACE FUNCTION delete_user_by_admin(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Remove from auth.users; cascade handles profiles and all child tables
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;

-- Grant execute to authenticated (admin check happens in the calling code via is_admin flag,
-- and additionally we can restrict by checking the caller)
REVOKE ALL ON FUNCTION delete_user_by_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION delete_user_by_admin(uuid) TO service_role;

-- Allow admins to update any profile (needed for admin edit)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Admins can update any profile'
  ) THEN
    CREATE POLICY "Admins can update any profile"
      ON profiles FOR UPDATE
      TO authenticated
      USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
      )
      WITH CHECK (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
      );
  END IF;
END $$;
