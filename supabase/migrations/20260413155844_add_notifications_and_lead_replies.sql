/*
  # Add Notifications System and Lead Replies

  1. New Tables
    - `notifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to profiles) - recipient user
      - `title` (text) - notification title
      - `message` (text) - notification body
      - `is_read` (boolean, default false)
      - `type` (text) - 'reply', 'system', etc.
      - `lead_id` (uuid, nullable FK to contact_leads)
      - `created_at` (timestamptz)

  2. Modified Tables
    - `contact_leads` - add `admin_reply` column (text, nullable)
    - `contact_leads` - add `admin_reply_at` column (timestamptz, nullable)
    - `contact_leads` - add `user_id` column (uuid, nullable FK to profiles, for registered users)

  3. Security
    - Enable RLS on notifications
    - Users can read/update their own notifications
    - Only service role / admin can insert notifications
*/

ALTER TABLE contact_leads
  ADD COLUMN IF NOT EXISTS admin_reply text,
  ADD COLUMN IF NOT EXISTS admin_reply_at timestamptz,
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES profiles(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  is_read boolean NOT NULL DEFAULT false,
  type text NOT NULL DEFAULT 'system',
  lead_id uuid REFERENCES contact_leads(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Admins can delete notifications"
  ON notifications FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON notifications(user_id);
CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications(user_id, is_read);
