-- ========================================
-- ADD ACTUAL_START_TIME COLUMN TO BOOKINGS
-- ========================================
-- This fixes the elapsed time calculation error
-- Run this ONCE in Supabase SQL Editor
-- ========================================

-- 1. Add the column
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS actual_start_time TIMESTAMPTZ;

-- 2. Add a comment for documentation
COMMENT ON COLUMN bookings.actual_start_time IS 
  'Stores the exact timestamp when a booking actually starts (for accurate elapsed time calculation)';

-- 3. Create an index for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_actual_start_time 
ON bookings(actual_start_time) 
WHERE actual_start_time IS NOT NULL;

-- 4. Verify the column was added
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  '✅ Column exists!' as status
FROM information_schema.columns 
WHERE table_name = 'bookings' 
AND column_name = 'actual_start_time';

-- 5. Show confirmation message
SELECT 
  '🎉 SUCCESS!' as result,
  'The actual_start_time column has been added to the bookings table.' as message,
  'Refresh your app to see the fix in action!' as next_step;
