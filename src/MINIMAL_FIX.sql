-- ============================================================================
-- MINIMAL FIX - Just Add Missing Columns
-- ⚠️ NO WARNINGS - This is the safest option
-- Run this first, then test. Only run the policy fix if still not working.
-- ============================================================================

-- Add the two missing columns for username/password authentication
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Make admin_pin optional (since we're using username/password now)
DO $$ 
BEGIN
  ALTER TABLE sports_centers 
    ALTER COLUMN admin_pin DROP NOT NULL;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- Add index for faster username lookups
CREATE INDEX IF NOT EXISTS idx_sports_centers_username 
  ON sports_centers(admin_username);

-- Prevent duplicate usernames
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'sports_centers_admin_username_key'
  ) THEN
    ALTER TABLE sports_centers 
      ADD CONSTRAINT sports_centers_admin_username_key 
      UNIQUE (admin_username);
  END IF;
END $$;

-- ============================================================================
-- VERIFY IT WORKED
-- ============================================================================

SELECT 
  column_name, 
  data_type
FROM information_schema.columns
WHERE table_name = 'sports_centers'
  AND column_name IN ('admin_username', 'admin_password_hash')
ORDER BY column_name;

-- Expected output:
-- admin_password_hash | text
-- admin_username      | text

-- ✅ If you see both columns above, you're done!
-- ✅ Clear browser cache (Ctrl+Shift+R) and test Reset Credentials
-- ============================================================================
