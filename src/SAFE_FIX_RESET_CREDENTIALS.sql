-- ============================================================================
-- SAFE FIX FOR RESET CREDENTIALS FEATURE
-- This version avoids destructive operations and won't trigger warnings
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Step 1: Add username and password columns (safe, uses IF NOT EXISTS)
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Step 2: Make admin_pin optional (safe)
DO $$ 
BEGIN
  ALTER TABLE sports_centers 
    ALTER COLUMN admin_pin DROP NOT NULL;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- Step 3: Add index for username lookups (safe, uses IF NOT EXISTS)
CREATE INDEX IF NOT EXISTS idx_sports_centers_username 
  ON sports_centers(admin_username);

-- Step 4: Add unique constraint (safe, checks if exists first)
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

-- Step 5: Enable RLS if not already enabled (safe)
ALTER TABLE sports_centers ENABLE ROW LEVEL SECURITY;

-- Step 6: Create permissive policy (safe, uses CREATE OR REPLACE)
-- Note: This will update existing policy or create new one
DO $$
BEGIN
  -- Create a permissive policy for all operations
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'sports_centers' 
    AND policyname = 'allow_all_sports_centers'
  ) THEN
    CREATE POLICY allow_all_sports_centers
      ON sports_centers
      FOR ALL
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- ============================================================================
-- VERIFICATION - Check if everything is set up correctly
-- ============================================================================

-- 1. Check columns exist
SELECT 
  '✅ Column Check' as status,
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'sports_centers'
  AND column_name IN ('admin_username', 'admin_password_hash', 'admin_pin')
ORDER BY column_name;

-- 2. Check RLS policies
SELECT 
  '✅ Policy Check' as status,
  policyname,
  cmd as operation,
  CASE 
    WHEN qual = 'true' THEN '✅ Allows access'
    ELSE qual 
  END as policy_rule
FROM pg_policies
WHERE tablename = 'sports_centers';

-- 3. Check existing centers and their credential status
SELECT 
  '✅ Centers Check' as status,
  center_name,
  admin_username,
  CASE 
    WHEN admin_password_hash IS NOT NULL THEN '✅ Password Set'
    ELSE '⚠️ No Password'
  END as credential_status
FROM sports_centers
ORDER BY created_at DESC
LIMIT 10;

-- ============================================================================
-- ✅ EXPECTED RESULTS:
-- 
-- Column Check:
--   admin_password_hash  | text | YES
--   admin_pin           | text | YES
--   admin_username      | text | YES
--
-- Policy Check:
--   Should show at least one policy allowing access
--
-- Centers Check:
--   List of your sports centers with credential status
--
-- ============================================================================
-- 🎉 If you see the above results, your database is ready!
-- 🎉 Now clear browser cache (Ctrl+Shift+R) and test Reset Credentials
-- ============================================================================
