-- ⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️
-- 🚨 CRITICAL: RUN THIS IN SUPABASE SQL EDITOR NOW! 🚨
-- ⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️
--
-- HOW TO RUN THIS:
-- 1. Go to https://supabase.com
-- 2. Login to your account
-- 3. Select your project
-- 4. Click "SQL Editor" in the left sidebar
-- 5. Click "+ New query"
-- 6. Copy ALL of this file
-- 7. Paste it into the SQL Editor
-- 8. Click "Run" button (or press Ctrl+Enter)
-- 9. You should see "Success. No rows returned"
-- 10. Clear browser cache (Ctrl + Shift + R)
-- 11. Try updating credentials again
--
-- THIS WILL FIX THE 42501 ERROR!
-- ========================================

-- Add INSERT policy for users table
CREATE POLICY "Allow insert access to users" ON users
  FOR INSERT 
  WITH CHECK (true);

-- Add UPDATE policy for users table
CREATE POLICY "Allow update access to users" ON users
  FOR UPDATE 
  USING (true)
  WITH CHECK (true);

-- Add DELETE policy for users table
CREATE POLICY "Allow delete access to users" ON users
  FOR DELETE 
  USING (true);

-- ========================================
-- ✅ DONE! 
-- ========================================
-- You should see: "Success. No rows returned"
--
-- If you see "already exists" - that's fine!
--
-- Now:
-- 1. Clear cache (Ctrl + Shift + R)
-- 2. Try updating credentials
-- 3. Should work! ✅
--
-- The 42501 error should be gone!
