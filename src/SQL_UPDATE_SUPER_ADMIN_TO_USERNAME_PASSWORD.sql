-- ============================================
-- SUPER ADMIN USERNAME/PASSWORD UPDATE
-- ============================================
-- Changes Super Admin authentication from PIN to username/password
-- ============================================

-- Step 1: Add username and password_hash columns to super_admins table
-- ============================================
ALTER TABLE super_admins 
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Step 2: Create index on username for faster lookups
-- ============================================
CREATE INDEX IF NOT EXISTS idx_super_admins_username ON super_admins(username);

-- Step 3: Update existing super admin or create new one
-- ============================================
-- Delete any existing super admin records
DELETE FROM super_admins;

-- Insert the new Super Admin with username and password
-- Username: GameVillageSuper
-- Password: 011223 (hashed as base64)
INSERT INTO super_admins (name, email, username, password_hash, pin)
VALUES (
  'Game Village Super Admin',
  'superadmin@gamevillage.com',
  'GameVillageSuper',
  'MDExMjIz',  -- base64 encoded version of '011223'
  '000000'     -- Legacy PIN kept for backward compatibility but not used
)
ON CONFLICT (username) DO UPDATE 
SET 
  password_hash = EXCLUDED.password_hash,
  email = EXCLUDED.email,
  name = EXCLUDED.name;

-- ============================================
-- MIGRATION COMPLETE! ✅
-- ============================================
-- Super Admin can now login with:
-- Username: GameVillageSuper
-- Password: 011223
-- ============================================
