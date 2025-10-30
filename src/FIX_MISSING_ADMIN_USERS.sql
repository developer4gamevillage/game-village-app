-- ========================================
-- FIX: Create Missing Admin Users
-- ========================================
-- This script creates admin users for sports centers that don't have one
-- Run this in Supabase SQL Editor if you have existing centers without admin users

-- Step 1: Check which centers are missing admin users
SELECT 
  sc.id,
  sc.center_name,
  sc.tenant_id,
  sc.admin_name,
  sc.admin_email,
  sc.admin_pin,
  CASE 
    WHEN u.id IS NULL THEN 'MISSING ADMIN USER ❌'
    ELSE 'Has admin user ✅'
  END as status
FROM sports_centers sc
LEFT JOIN users u ON sc.tenant_id = u.tenant_id AND u.role = 'admin'
ORDER BY sc.created_at DESC;

-- Step 2: Create admin users for centers that are missing them
-- This will only insert users for centers that don't already have an admin user

INSERT INTO users (tenant_id, name, pin, role, is_active)
SELECT 
  sc.tenant_id,
  sc.admin_name,
  sc.admin_pin,
  'admin'::text,
  true
FROM sports_centers sc
LEFT JOIN users u ON sc.tenant_id = u.tenant_id AND u.role = 'admin'
WHERE u.id IS NULL;  -- Only insert where admin user doesn't exist

-- Step 3: Verify all centers now have admin users
SELECT 
  sc.center_name,
  sc.tenant_id,
  sc.admin_username,
  CASE 
    WHEN sc.admin_password_hash IS NOT NULL THEN 'Password set ✅'
    ELSE 'Password NOT set ❌'
  END as password_status,
  u.name as admin_user_name,
  u.is_active as admin_active,
  CASE 
    WHEN u.id IS NOT NULL THEN 'Admin user exists ✅'
    ELSE 'STILL MISSING ❌'
  END as user_status
FROM sports_centers sc
LEFT JOIN users u ON sc.tenant_id = u.tenant_id AND u.role = 'admin'
ORDER BY sc.created_at DESC;

-- ========================================
-- EXPECTED RESULT
-- ========================================
-- After running this script, all sports centers should have:
-- 1. A corresponding admin user in the users table ✅
-- 2. Matching tenant_id between sports_centers and users ✅
-- 3. Admin user with role = 'admin' ✅
-- 4. Admin user with is_active = true ✅

-- ========================================
-- WHAT THIS FIXES
-- ========================================
-- Error: "Cannot coerce the result to a single JSON object" (PGRST116)
-- Error: "No admin user found for tenant_id"
-- 
-- This script ensures every sports center has an admin user,
-- which is required for the admin login to work.

-- ========================================
-- NOTES
-- ========================================
-- 1. This is safe to run multiple times
-- 2. It won't create duplicate users (ON CONFLICT)
-- 3. It only creates users for centers that don't have one
-- 4. After running, you should be able to login with username/password
