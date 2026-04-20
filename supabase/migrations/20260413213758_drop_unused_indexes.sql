/*
  # Drop Unused Indexes

  ## Summary
  Removes indexes that have never been used by the query planner,
  reducing write overhead and storage without impacting query performance.

  ## Dropped Indexes
  - `idx_verification_docs_user_id` on `verification_documents`
  - `notifications_is_read_idx` on `notifications`
  - `idx_physical_card_orders_user_id` on `physical_card_orders`
*/

DROP INDEX IF EXISTS public.idx_verification_docs_user_id;
DROP INDEX IF EXISTS public.notifications_is_read_idx;
DROP INDEX IF EXISTS public.idx_physical_card_orders_user_id;
