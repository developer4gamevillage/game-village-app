-- ============================================
-- EDIT HISTORY TABLE MIGRATION (SAFE VERSION)
-- ============================================
-- Run this in Supabase SQL Editor to add edit history tracking
-- This will NOT affect your existing data
-- ============================================

-- Step 1: Create Edit History table
-- ============================================
CREATE TABLE IF NOT EXISTS edit_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('create', 'update', 'delete')),
  module TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_name TEXT,
  changes JSONB,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- Step 2: Create Indexes
-- ============================================
CREATE INDEX IF NOT EXISTS idx_edit_history_user ON edit_history(user_name);
CREATE INDEX IF NOT EXISTS idx_edit_history_module ON edit_history(module);
CREATE INDEX IF NOT EXISTS idx_edit_history_timestamp ON edit_history(timestamp);
CREATE INDEX IF NOT EXISTS idx_edit_history_entity ON edit_history(entity_id);


-- Step 3: Enable Row Level Security
-- ============================================
ALTER TABLE edit_history ENABLE ROW LEVEL SECURITY;


-- Step 4: Create Security Policy (Safe version)
-- ============================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'edit_history' 
    AND policyname = 'Allow all operations on edit_history'
  ) THEN
    CREATE POLICY "Allow all operations on edit_history" ON edit_history
      FOR ALL USING (true);
  END IF;
END $$;


-- ============================================
-- MIGRATION COMPLETE! ✅
-- ============================================
-- The edit_history table has been created successfully.
-- The app will now start tracking all edits automatically.
-- ============================================
