/*
  # Fix contact_leads RLS policies

  1. Changes
    - Add UPDATE policy for admins on contact_leads (was missing, causing admin replies not to save)
    - Add DELETE policy for admins on contact_leads
*/

CREATE POLICY "Admins can update contact leads"
  ON contact_leads FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete contact leads"
  ON contact_leads FOR DELETE
  TO authenticated
  USING (is_admin());
