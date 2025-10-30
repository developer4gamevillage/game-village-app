-- ========================================
-- FIX: Row-Level Security Policy for Users Table
-- ========================================
-- This script adds INSERT, UPDATE, DELETE policies for the users table
-- Run this in Supabase SQL Editor

-- Step 1: Check current policies on users table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'users';

-- Step 2: Drop existing users policies (if needed to recreate)
-- Uncomment if you need to recreate all policies
-- DROP POLICY IF EXISTS "Allow read access to users" ON users;

-- Step 3: Create INSERT policy for users table
-- This allows anyone to create users (needed for registration/admin creation)
DROP POLICY IF EXISTS "Allow insert access to users" ON users;
CREATE POLICY "Allow insert access to users" ON users
  FOR INSERT 
  WITH CHECK (true);

-- Step 4: Create UPDATE policy for users table
DROP POLICY IF EXISTS "Allow update access to users" ON users;
CREATE POLICY "Allow update access to users" ON users
  FOR UPDATE 
  USING (true)
  WITH CHECK (true);

-- Step 5: Create DELETE policy for users table (if needed)
DROP POLICY IF EXISTS "Allow delete access to users" ON users;
CREATE POLICY "Allow delete access to users" ON users
  FOR DELETE 
  USING (true);

-- Step 6: Verify all policies are in place
SELECT 
  policyname,
  cmd,
  CASE 
    WHEN cmd = 'SELECT' THEN '✅ Read'
    WHEN cmd = 'INSERT' THEN '✅ Insert'
    WHEN cmd = 'UPDATE' THEN '✅ Update'
    WHEN cmd = 'DELETE' THEN '✅ Delete'
    WHEN cmd = 'ALL' THEN '✅ All Operations'
    ELSE cmd
  END as operation
FROM pg_policies 
WHERE tablename = 'users'
ORDER BY cmd;

-- ========================================
-- EXPECTED RESULT AFTER RUNNING
-- ========================================
-- You should see these policies:
-- 1. "Allow read access to users" - SELECT ✅
-- 2. "Allow insert access to users" - INSERT ✅
-- 3. "Allow update access to users" - UPDATE ✅
-- 4. "Allow delete access to users" - DELETE ✅

-- ========================================
-- WHAT THIS FIXES
-- ========================================
-- Error: "new row violates row-level security policy for table users" (42501)
-- 
-- Before: Only SELECT policy existed
-- After: INSERT, UPDATE, DELETE policies added
-- 
-- This allows the application to:
-- ✅ Create admin users when updating credentials
-- ✅ Create admin users during login (auto-create)
-- ✅ Update user information
-- ✅ Delete users if needed

-- ========================================
-- SECURITY NOTES
-- ========================================
-- This uses a simple policy (true) which allows all operations.
-- 
-- For production, you may want to add more restrictive policies like:
-- - Only allow users to update their own records
-- - Only allow admins to create/delete users
-- - Enforce tenant_id matching
--
-- Example restrictive policy (for future):
-- CREATE POLICY "Users can only update themselves" ON users
--   FOR UPDATE
--   USING (id = auth.uid())
--   WITH CHECK (id = auth.uid());

-- ========================================
-- ALTERNATIVE: Allow ALL operations at once
-- ========================================
-- If you prefer a single policy for everything, you can use:
-- 
-- DROP POLICY IF EXISTS "Allow read access to users" ON users;
-- DROP POLICY IF EXISTS "Allow insert access to users" ON users;
-- DROP POLICY IF EXISTS "Allow update access to users" ON users;
-- DROP POLICY IF EXISTS "Allow delete access to users" ON users;
-- 
-- CREATE POLICY "Allow all operations on users" ON users
--   FOR ALL
--   USING (true)
--   WITH CHECK (true);

-- ========================================
-- TEST AFTER RUNNING
-- ========================================
-- 1. Clear browser cache (Ctrl + Shift + R)
-- 2. Login as Super Admin
-- 3. Try to update credentials
-- 4. Should work without RLS errors! ✅
