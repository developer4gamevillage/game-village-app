# 🔴 URGENT - RUN THIS SQL NOW

## Your app is broken because a database column is missing!

### ⚡ DO THIS RIGHT NOW:

1. **Open Supabase Dashboard**: https://supabase.com/dashboard
2. **Click "SQL Editor"** (left sidebar)
3. **Copy this ENTIRE block** and paste it:

```sql
-- Add the missing column
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS actual_start_time TIMESTAMPTZ;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_bookings_actual_start_time 
ON bookings(actual_start_time) 
WHERE actual_start_time IS NOT NULL;

-- Verify it worked
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'bookings' 
AND column_name = 'actual_start_time';
```

4. **Click the green "RUN" button**
5. **Wait for "Success" message**
6. **Refresh your app**

---

## ✅ You'll know it worked when:
- The query shows: `actual_start_time | timestamp with time zone`
- No more error messages
- Quick Start works perfectly
- Elapsed time shows correctly (0:XX:XX)

---

## ❌ Current Status:
```
Error: Could not find the 'actual_start_time' column
Status: COLUMN MISSING ❌
Action Required: RUN THE SQL ABOVE
```

---

**Don't skip this! Your app won't work until you run this SQL.** 🚨
