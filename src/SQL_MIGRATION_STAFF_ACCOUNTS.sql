-- ============================================
-- Staff Accounts with Username/Password Auth
-- Migration SQL for Supabase
-- ============================================
-- 
-- This migration adds username and password authentication
-- for staff accounts in the multi-tenant Sports Center app.
--
-- WHAT THIS DOES:
-- 1. Adds username and password_hash columns to users table
-- 2. Adds unique constraint on username per tenant
-- 3. Updates RLS policies to support staff authentication
-- 4. Creates helper functions for staff management
--
-- HOW TO RUN:
-- 1. Go to your Supabase Dashboard
-- 2. Click on "SQL Editor" in the left sidebar
-- 3. Click "New Query"
-- 4. Copy and paste this ENTIRE file
-- 5. Click "RUN" or press Cmd/Ctrl + Enter
--
-- ============================================

-- Step 1: Add username and password_hash columns to users table
-- ============================================
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS username TEXT,
ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Step 2: Create index on username for faster lookups
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_tenant_username ON users(tenant_id, username);

-- Step 3: Add unique constraint on username per tenant
-- ============================================
-- First, drop the constraint if it exists
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'unique_username_per_tenant'
  ) THEN
    ALTER TABLE users DROP CONSTRAINT unique_username_per_tenant;
  END IF;
END $$;

-- Create the constraint
ALTER TABLE users 
ADD CONSTRAINT unique_username_per_tenant 
UNIQUE NULLS NOT DISTINCT (tenant_id, username);

-- Step 4: Create or replace function to verify staff password
-- ============================================
CREATE OR REPLACE FUNCTION verify_staff_password(
  p_tenant_id TEXT,
  p_username TEXT,
  p_password_hash TEXT
)
RETURNS TABLE (
  id UUID,
  tenant_id TEXT,
  name TEXT,
  username TEXT,
  role TEXT,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.tenant_id,
    u.name,
    u.username,
    u.role,
    u.is_active,
    u.created_at,
    u.updated_at
  FROM users u
  WHERE 
    u.tenant_id = p_tenant_id
    AND u.username = p_username
    AND u.password_hash = p_password_hash
    AND u.role = 'staff'
    AND u.is_active = true;
END;
$$;

-- Step 5: Create or replace function to get staff count for a tenant
-- ============================================
CREATE OR REPLACE FUNCTION get_staff_count(p_tenant_id TEXT)
RETURNS INTEGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  staff_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO staff_count
  FROM users
  WHERE tenant_id = p_tenant_id
    AND role = 'staff';
  
  RETURN staff_count;
END;
$$;

-- Step 6: Create or replace function to check if can add staff
-- ============================================
CREATE OR REPLACE FUNCTION can_add_staff(p_tenant_id TEXT)
RETURNS TABLE (
  can_add BOOLEAN,
  current_count INTEGER,
  max_allowed INTEGER,
  message TEXT
)
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_current_count INTEGER;
  v_max_staff INTEGER;
  v_plan_name TEXT;
BEGIN
  -- Get current staff count
  SELECT get_staff_count(p_tenant_id) INTO v_current_count;
  
  -- Get the center's plan type
  SELECT plan_type INTO v_plan_name
  FROM sports_centers
  WHERE tenant_id = p_tenant_id;
  
  IF v_plan_name IS NULL THEN
    RETURN QUERY SELECT false, v_current_count, 0, 'Sports center not found'::TEXT;
    RETURN;
  END IF;
  
  -- Get max staff for this plan
  SELECT max_staff INTO v_max_staff
  FROM subscription_plans
  WHERE plan_name = v_plan_name;
  
  IF v_max_staff IS NULL THEN
    -- Default to 5 if plan not found
    v_max_staff := 5;
  END IF;
  
  -- Check if can add (-1 means unlimited)
  IF v_max_staff = -1 THEN
    RETURN QUERY SELECT true, v_current_count, v_max_staff, NULL::TEXT;
  ELSIF v_current_count < v_max_staff THEN
    RETURN QUERY SELECT true, v_current_count, v_max_staff, NULL::TEXT;
  ELSE
    RETURN QUERY SELECT 
      false, 
      v_current_count, 
      v_max_staff, 
      format('Maximum staff limit reached (%s)', v_max_staff)::TEXT;
  END IF;
END;
$$;

-- Step 7: Update RLS policies for users table
-- ============================================
-- Note: This ensures that staff accounts can be created and managed properly

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to read users" ON users;
DROP POLICY IF EXISTS "Allow insert access to users" ON users;
DROP POLICY IF EXISTS "Allow update access to users" ON users;
DROP POLICY IF EXISTS "Allow delete access to users" ON users;

-- Create comprehensive RLS policies
CREATE POLICY "Allow authenticated users to read users" ON users
  FOR SELECT
  USING (true);

CREATE POLICY "Allow insert access to users" ON users
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow update access to users" ON users
  FOR UPDATE
  USING (true);

CREATE POLICY "Allow delete access to users" ON users
  FOR DELETE
  USING (true);

-- ============================================
-- MIGRATION COMPLETE
-- ============================================

-- Verify the migration
DO $$
BEGIN
  RAISE NOTICE '✅ Staff Accounts Migration Complete!';
  RAISE NOTICE '';
  RAISE NOTICE 'What was added:';
  RAISE NOTICE '- username and password_hash columns to users table';
  RAISE NOTICE '- Unique constraint on username per tenant';
  RAISE NOTICE '- Helper functions for staff management';
  RAISE NOTICE '- Updated RLS policies';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Reload your application';
  RAISE NOTICE '2. Go to Admin Dashboard → Settings';
  RAISE NOTICE '3. Click "Manage Staff Accounts"';
  RAISE NOTICE '4. Create staff accounts with username/password';
  RAISE NOTICE '';
END $$;
