-- Grant EXECUTE on delete_user_by_admin to authenticated role
-- The function has SECURITY DEFINER and internal admin check, so it's safe to grant.
GRANT EXECUTE ON FUNCTION public.delete_user_by_admin(uuid) TO authenticated;
