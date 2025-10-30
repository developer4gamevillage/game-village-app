-- ============================================
-- INLINE EDIT HISTORY MIGRATION
-- ============================================
-- This migration adds edit_history TEXT columns to each table
-- to store text-based change descriptions directly in records
-- ============================================

-- Step 1: Add edit_history column to bookings table
-- ============================================
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS edit_history TEXT DEFAULT '';

-- Step 2: Add edit_history column to expenses table
-- ============================================
ALTER TABLE expenses 
ADD COLUMN IF NOT EXISTS edit_history TEXT DEFAULT '';

-- Step 3: Add edit_history column to games table
-- ============================================
ALTER TABLE games 
ADD COLUMN IF NOT EXISTS edit_history TEXT DEFAULT '';

-- ============================================
-- MIGRATION COMPLETE! ✅
-- ============================================
-- Each table now has an edit_history field where
-- text-based change descriptions will be stored.
-- ============================================
