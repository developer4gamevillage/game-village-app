# 🔧 Fix Customer Fields Database Error

## Problem
You're getting this error when trying to add a booking:
```
Error: Could not find the 'customer_name' column of 'bookings' in the schema cache
```

## Root Cause
The frontend code was updated to include `customer_name` and `customer_phone` fields, but the database schema wasn't migrated to add these columns to the `bookings` table.

## Solution

### Step 1: Run the SQL Migration

1. Open your Supabase Dashboard
2. Go to **SQL Editor**
3. Open the file `/SQL_ADD_CUSTOMER_FIELDS.sql` from this project
4. Copy all the SQL code
5. Paste it into the Supabase SQL Editor
6. Click **Run** or press `Cmd/Ctrl + Enter`

The SQL will:
- Add `customer_name` column to the bookings table (optional text field)
- Add `customer_phone` column to the bookings table (optional text field)
- Create indexes for better query performance

### Step 2: Verify the Changes

After running the SQL, verify the columns were added by running this query in the SQL Editor:

```sql
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'bookings' 
AND column_name IN ('customer_name', 'customer_phone');
```

You should see both columns listed.

### Step 3: Test the Application

1. Go back to your Sports Center Staff App
2. Try creating a new booking
3. Optionally fill in the customer name and phone number fields
4. The booking should now save successfully!

## What Was Updated

### Frontend Components (Already Done)
- ✅ `NewBooking.tsx` - Added customer name and phone input fields
- ✅ `EditBooking.tsx` - Added customer name and phone input fields
- ✅ `bookings.service.ts` - Updated to include customer fields in all operations

### Database Schema (This Fix)
- ✅ Added `customer_name` column to `bookings` table
- ✅ Added `customer_phone` column to `bookings` table
- ✅ Added indexes for performance

## Notes

- Both fields are **optional** - you can leave them empty when creating bookings
- The fields support any text format for flexibility
- Edit history will track changes to these fields
- The fields are already integrated into the booking detail views

---

**Status**: Run the SQL migration to complete this feature! 🚀
