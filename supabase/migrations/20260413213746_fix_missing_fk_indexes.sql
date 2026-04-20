/*
  # Fix Missing Foreign Key Indexes

  ## Summary
  Adds covering indexes for foreign key columns that lack them,
  improving query performance on JOINs and lookups.

  ## New Indexes
  - `idx_contact_leads_user_id` on `contact_leads(user_id)`
  - `idx_credit_applications_user_id` on `credit_applications(user_id)`
  - `idx_notifications_lead_id` on `notifications(lead_id)`
  - `idx_premium_card_orders_user_id` on `premium_card_orders(user_id)`
*/

CREATE INDEX IF NOT EXISTS idx_contact_leads_user_id
  ON public.contact_leads (user_id);

CREATE INDEX IF NOT EXISTS idx_credit_applications_user_id
  ON public.credit_applications (user_id);

CREATE INDEX IF NOT EXISTS idx_notifications_lead_id
  ON public.notifications (lead_id);

CREATE INDEX IF NOT EXISTS idx_premium_card_orders_user_id
  ON public.premium_card_orders (user_id);
