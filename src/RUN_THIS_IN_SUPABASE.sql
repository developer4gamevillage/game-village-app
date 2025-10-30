-- ============================================================================
-- RUN THIS IN SUPABASE SQL EDITOR
-- ============================================================================
-- This adds username/password authentication to your existing database
-- Safe to run multiple times (uses IF NOT EXISTS)
-- ============================================================================

-- 1. Add username and password columns to sports_centers
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- 2. Make admin_pin optional (it's now auto-generated internally)
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin DROP NOT NULL;

-- 3. Add index for fast username lookups
CREATE INDEX IF NOT EXISTS idx_sports_centers_username 
  ON sports_centers(admin_username);

-- 4. Add unique constraint to prevent duplicate usernames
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
-- VERIFICATION - Check if columns were added successfully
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
-- EXPECTED OUTPUT:
-- 
-- column_name          | data_type | is_nullable
-- ---------------------|-----------|------------
-- admin_password_hash  | text      | YES
-- admin_pin            | text      | YES
-- admin_username       | text      | YES
--
-- ✅ If you see these 3 columns, you're done!
-- ============================================================================
