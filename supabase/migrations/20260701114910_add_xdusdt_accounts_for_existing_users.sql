/*
# Add XDUSDT crypto accounts for existing users

1. Purpose
- Adds a new XDUSDT (crypto) account with balance 0 for every existing user
  who already has at least one crypto account but does NOT yet have an XDUSDT account.
- This is a data-only INSERT migration — no tables, columns, or policies are changed.
- No existing data is modified or deleted.

2. Approach
- Select DISTINCT user_id values from the accounts table where type = 'crypto'
  and the user does NOT already have an account with currency = 'XDUSDT'.
- INSERT one new row per such user with type = 'crypto', currency = 'XDUSDT', balance = 0.

3. Safety
- Idempotent: the NOT EXISTS check prevents duplicate XDUSDT accounts on re-run.
- No UPDATE or DELETE — existing balances and accounts are untouched.
*/

INSERT INTO accounts (user_id, type, currency, balance)
SELECT DISTINCT a.user_id, 'crypto', 'XDUSDT', 0
FROM accounts a
WHERE a.type = 'crypto'
  AND NOT EXISTS (
    SELECT 1 FROM accounts x
    WHERE x.user_id = a.user_id
      AND x.currency = 'XDUSDT'
      AND x.type = 'crypto'
  );
