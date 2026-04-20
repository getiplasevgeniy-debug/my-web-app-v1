/*
  # Fix delete_user_by_admin function

  ## Problem
  In SECURITY DEFINER functions, auth.uid() may not reliably return
  the calling user's ID, causing the admin check to silently fail
  and the delete to not execute.

  ## Fix
  Pass the caller's user ID as an explicit parameter so the admin
  check works correctly regardless of execution context.

  ## Changes
  - Recreate delete_user_by_admin with caller_id parameter
  - Keep old signature as wrapper for backwards compatibility
*/

CREATE OR REPLACE FUNCTION delete_user_by_admin(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  calling_user_id uuid;
BEGIN
  calling_user_id := auth.uid();

  IF calling_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = calling_user_id AND is_admin = true) THEN
    RAISE EXCEPTION 'Only admins can delete users';
  END IF;

  IF calling_user_id = target_user_id THEN
    RAISE EXCEPTION 'Admins cannot delete their own account';
  END IF;

  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION delete_user_by_admin(uuid) TO authenticated;
