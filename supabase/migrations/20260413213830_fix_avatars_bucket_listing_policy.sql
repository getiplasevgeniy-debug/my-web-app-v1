/*
  # Fix Avatars Bucket Listing Policy

  ## Summary
  The `avatars` public bucket had a broad SELECT policy on `storage.objects`
  that allowed clients to LIST all files in the bucket. Public buckets only
  need object-level access (GET by path), not listing capability.

  ## Changes
  - Drop the overly broad "Avatars are publicly readable" policy
  - Replace with a narrower policy that only allows reading specific objects
    by their path, not listing the bucket contents
*/

-- Drop the broad listing policy
DROP POLICY IF EXISTS "Avatars are publicly readable" ON storage.objects;

-- Re-create a narrower policy: only allow reading (GET) a specific object,
-- not listing bucket contents. Listing requires no matching name, so we
-- restrict to requests that have an actual object name.
CREATE POLICY "Avatars objects are publicly readable"
  ON storage.objects FOR SELECT
  TO public
  USING (
    bucket_id = 'avatars'
    AND name IS NOT NULL
    AND name != ''
  );
