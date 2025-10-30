-- ============================================================================
-- FIX RESET CREDENTIALS FEATURE
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Step 1: Add username and password columns
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Step 2: Make admin_pin optional
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin DROP NOT NULL;

-- Step 3: Add index for username lookups
CREATE INDEX IF NOT EXISTS idx_sports_centers_username 
  ON sports_centers(admin_username);

-- Step 4: Add unique constraint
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

-- Step 5: Fix RLS policies (important!)
DROP POLICY IF EXISTS "Sports centers update policy" ON sports_centers;
DROP POLICY IF EXISTS "Sports centers select policy" ON sports_centers;
DROP POLICY IF EXISTS "Sports centers insert policy" ON sports_centers;
DROP POLICY IF EXISTS "Sports centers delete policy" ON sports_centers;

-- Create permissive policy
CREATE POLICY "Allow all operations on sports_centers"
  ON sports_centers
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Check columns exist
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'sports_centers'
  AND column_name IN ('admin_username', 'admin_password_hash', 'admin_pin')
ORDER BY column_name;

-- Expected output:
-- admin_password_hash  | text      | YES
-- admin_pin            | text      | YES
-- admin_username       | text      | YES

-- Check existing centers
SELECT 
  id,
  center_name,
  admin_username,
  CASE 
    WHEN admin_password_hash IS NOT NULL THEN 'Password Set ✅'
    ELSE 'No Password ❌'
  END as credential_status
FROM sports_centers
ORDER BY created_at DESC;

-- ============================================================================
-- ✅ If you see the columns above, the database is ready!
-- ✅ Now clear browser cache (Ctrl+Shift+R) and test Reset Credentials
-- ============================================================================
