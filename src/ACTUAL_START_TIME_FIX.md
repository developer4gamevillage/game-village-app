# 🔧 Actual Start Time Column Fix

## Problem
The elapsed time calculation was showing incorrect values (e.g., 24:23:56 instead of 0:24:56) because the system was using the scheduled slot time instead of the actual start time.

## Root Cause
The `bookings` table was missing the `actual_start_time` column, which stores the exact timestamp when a game actually starts (not the scheduled time).

## Solution

### Step 1: Run SQL Migration

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `SQL_ADD_ACTUAL_START_TIME.sql`
4. Click **Run**

The SQL will:
- Add the `actual_start_time` column to the `bookings` table
- Create an index for better performance
- Add documentation comments

### Step 2: Verify the Fix

After running the SQL:

1. **Test Quick Start:**
   - Go to Staff Dashboard
   - Click "Quick Start" on any game
   - The elapsed timer should start from 0:00:00 and count up correctly

2. **Check Active Bookings:**
   - Active bookings should show correct elapsed time
   - Example: If started 5 minutes ago, should show "0:05:XX" not "24:05:XX"

3. **Complete a Booking:**
   - Stop an active booking
   - The duration should be calculated correctly based on actual start time
   - Payment amount should reflect actual duration played

## What Changed

### Before Fix:
- System used scheduled slot time (e.g., "01:25")
- If booking started at 01:30 but slot was 01:25, it would calculate from wrong time
- Resulted in incorrect elapsed time display (showing 24+ hours for recent bookings)

### After Fix:
- System stores exact timestamp when game actually starts
- Elapsed time calculated from actual start moment
- Correct duration and payment calculations

## Technical Details

The `actual_start_time` column:
- Type: `TIMESTAMPTZ` (timestamp with timezone)
- Nullable: `YES` (only set for active/ongoing bookings)
- Format: ISO 8601 (e.g., "2024-01-15T14:30:00.000Z")
- Indexed: For fast queries on active bookings

## Files Modified

1. `/lib/services/bookings.service.ts` - Added actual_start_time handling
2. `/context/AppContext.tsx` - Updated to use actual_start_time
3. `/components/staff/StopBooking.tsx` - Fixed elapsed time calculation with debug logging
4. `/components/staff/QuickStart.tsx` - Already sets actualStartTime correctly

## Next Steps

After running the SQL migration, all new bookings will have the correct actual start time. The elapsed time display will be accurate.
