-- ============================================================================
-- SAFE MIGRATION: Add Username/Password Authentication to Existing Database
-- ============================================================================
-- Run this if you get "relation already exists" errors
-- This only adds the missing columns without recreating tables
-- ============================================================================

-- Add username and password columns to sports_centers table
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Make admin_pin nullable (it's now auto-generated)
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin DROP NOT NULL;

-- Add index for faster username lookups
CREATE INDEX IF NOT EXISTS idx_sports_centers_username 
  ON sports_centers(admin_username);

-- Add unique constraint to username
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
-- VERIFICATION QUERY - Run this to confirm columns were added
-- ============================================================================

SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'sports_centers'
  AND column_name IN ('admin_username', 'admin_password_hash', 'admin_pin')
ORDER BY column_name;

-- ============================================================================
-- Expected output:
-- column_name          | data_type | is_nullable
-- ---------------------|-----------|------------
-- admin_password_hash  | text      | YES
-- admin_pin            | text      | YES
-- admin_username       | text      | YES
-- ============================================================================

-- ✅ Done! Your database now supports username/password authentication.
