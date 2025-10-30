-- ============================================
-- USERNAME/PASSWORD AUTHENTICATION MIGRATION
-- ============================================
-- Adds username and password authentication for Admins
-- Run this if you already have a multi-tenant database
-- ============================================

-- Step 1: Add new columns to sports_centers table
-- ============================================
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Step 2: Make admin_pin nullable (it's now auto-generated)
-- ============================================
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin DROP NOT NULL;

-- Step 3: Add unique constraint to admin_username
-- ============================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'sports_centers_admin_username_key'
  ) THEN
    ALTER TABLE sports_centers 
      ADD CONSTRAINT sports_centers_admin_username_key UNIQUE (admin_username);
  END IF;
END $$;

-- Step 4: Create index for faster username lookups
-- ============================================
CREATE INDEX IF NOT EXISTS idx_sports_centers_username ON sports_centers(admin_username);

-- ============================================
-- MIGRATION COMPLETE! ✅
-- ============================================
-- Next steps:
-- 1. Existing sports centers will need credentials set by Super Admin
-- 2. Use "Reset Credentials" from View Center Modal to set username/password
-- 3. Admins will now login with username/password instead of PIN
-- ============================================

-- NOTES:
-- - admin_pin is now auto-generated internally (not user-facing)
-- - admin_username must be unique across all sports centers
-- - admin_password_hash stores the hashed password (bcrypt in production)
-- - Super Admin manages all admin credentials
-- ============================================
