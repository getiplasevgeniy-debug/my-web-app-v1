/*
  # Fix delete_user_by_admin safety

  Prevent admins from deleting:
  1. Themselves (the calling user)
  2. Other admin accounts

  Also adds protection so only admins can call this function.
*/

CREATE OR REPLACE FUNCTION delete_user_by_admin(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.uid() = target_user_id THEN
    RAISE EXCEPTION 'Admins cannot delete their own account';
  END IF;

  IF EXISTS (SELECT 1 FROM profiles WHERE id = target_user_id AND is_admin = true) THEN
    RAISE EXCEPTION 'Cannot delete another admin account';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true) THEN
    RAISE EXCEPTION 'Only admins can delete users';
  END IF;

  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;
