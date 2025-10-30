# 🚀 FIX ELAPSED TIME DISPLAY - RUN THIS NOW

## ⚠️ CRITICAL: The elapsed time is showing wrong values because a database column is missing!

### 📋 What You Need To Do:

## Step 1: Open Supabase Dashboard
1. Go to your Supabase project
2. Click on **SQL Editor** in the left sidebar

## Step 2: Run This SQL

Copy and paste this SQL code and click **RUN**:

```sql
-- Add actual_start_time column to bookings table
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS actual_start_time TIMESTAMPTZ;

-- Add comment for documentation
COMMENT ON COLUMN bookings.actual_start_time IS 'Actual start timestamp for ongoing/active bookings (ISO 8601 format)';

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_bookings_actual_start_time 
ON bookings(actual_start_time) 
WHERE actual_start_time IS NOT NULL;

-- Done!
SELECT 'actual_start_time column added successfully!' as status;
```

## Step 3: Verify

After running the SQL:

1. ✅ Refresh your app
2. ✅ Start a new game using "Quick Start"
3. ✅ The elapsed time should now show correctly (starting from 0:00:00)
4. ✅ Stop the booking - duration and amount should calculate correctly

---

## 🐛 What Was Wrong?

**Before:**
- Elapsed time showed "24:23:56" (incorrect - 24 hours!)
- System was using scheduled slot time instead of actual start time
- Duration was showing 1446 minutes (24+ hours)

**After:**
- Elapsed time shows "0:24:56" (correct!)
- System uses the exact moment the game started
- Duration calculated accurately

---

## ✨ Files Already Updated

The following code files have been fixed and are ready to use once you run the SQL:

1. ✅ `/lib/services/bookings.service.ts` - Handles actual_start_time field
2. ✅ `/context/AppContext.tsx` - Passes actualStartTime when creating bookings
3. ✅ `/components/staff/StopBooking.tsx` - Calculates elapsed time correctly with debug logging
4. ✅ `/components/staff/QuickStart.tsx` - Sets actualStartTime when starting games

---

## 📊 Technical Details

The new column:
- **Name:** `actual_start_time`
- **Type:** `TIMESTAMPTZ` (timestamp with timezone)
- **Purpose:** Store the exact moment a booking starts (not the scheduled time)
- **Used for:** Accurate elapsed time and duration calculations

---

## 🎯 Next Steps After Running SQL

1. **Test Quick Start:**
   - Click "Quick Start" on any game
   - Timer should start at 0:00:00
   - Timer should count up correctly

2. **Test Complete Booking:**
   - Let a game run for a few minutes
   - Click "Complete Booking"
   - Duration and amount should be accurate

3. **Check Active Bookings:**
   - Active bookings should show correct elapsed time
   - No more 24+ hour displays!

---

## ❓ Need Help?

If you see any errors after running the SQL:
1. Check the error message in Supabase
2. Make sure you ran the entire SQL block
3. Refresh the app completely (hard refresh: Ctrl+Shift+R or Cmd+Shift+R)

---

**Run the SQL now to fix the elapsed time display!** 🚀
