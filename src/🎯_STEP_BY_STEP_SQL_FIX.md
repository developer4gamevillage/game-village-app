# 🎯 STEP-BY-STEP: Fix the Error in 3 Minutes

## Current Error:
```
Could not find the 'actual_start_time' column of 'bookings' in the schema cache
```

---

## ✅ STEP 1: Open Supabase
Go to: https://supabase.com/dashboard
- Log in to your account
- Select your project

---

## ✅ STEP 2: Open SQL Editor
- Look at the **left sidebar**
- Click on **"SQL Editor"** (it has a database icon)
- Click **"New query"** button

---

## ✅ STEP 3: Copy This SQL

```sql
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS actual_start_time TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_bookings_actual_start_time 
ON bookings(actual_start_time) 
WHERE actual_start_time IS NOT NULL;

SELECT 'Column added successfully!' as status;
```

---

## ✅ STEP 4: Paste and Run
- **Paste** the SQL into the editor
- Click the green **"RUN"** button (or press Ctrl+Enter)
- Wait for **"Success. No rows returned"** message

---

## ✅ STEP 5: Verify
The query should show:
```
status: "Column added successfully!"
```

---

## ✅ STEP 6: Refresh Your App
- Go back to your Sports Center app
- Press **Ctrl+Shift+R** (Windows/Linux) or **Cmd+Shift+R** (Mac)
- Or just click the refresh button

---

## 🎉 Done!

Now:
- ✅ No more errors
- ✅ Quick Start works
- ✅ Elapsed time displays correctly
- ✅ Duration calculated accurately

---

## Still seeing the error?

1. **Check the SQL ran successfully** - Look for green success message
2. **Refresh the database schema** - In Supabase, go to Table Editor > bookings > refresh
3. **Hard refresh your app** - Ctrl+Shift+R or Cmd+Shift+R
4. **Check browser console** - Press F12, look for any warning messages

---

## Why is this needed?

The app now tracks the **exact moment** a game starts (not just the scheduled time). This fixes the elapsed time calculation bug where it was showing 24+ hours instead of minutes.

The `actual_start_time` column stores this precise timestamp.

---

**This is a one-time setup. Run the SQL once and you're done forever!** 🚀
