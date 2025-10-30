# 📸 Visual Guide: Run SQL in Supabase

## 🎯 Your Mission: Add Missing Column

```
┌─────────────────────────────────────────┐
│  ❌ Current: Column Missing             │
│  ✅ Goal: Column Added                  │
│  ⏱️  Time: 3 minutes                    │
└─────────────────────────────────────────┘
```

---

## 📍 Step 1: Find Supabase SQL Editor

```
Supabase Dashboard
│
├── 📊 Table Editor
├── 🔐 Authentication
├── 💾 Storage
├── 🔧 Database
│   │
│   ├── Tables
│   ├── Triggers
│   └── 📝 SQL Editor  ← CLICK HERE!
│
└── Settings
```

---

## 📍 Step 2: Create New Query

```
SQL Editor Page
┌────────────────────────────────────┐
│  [+ New query]  ← Click this       │
├────────────────────────────────────┤
│                                    │
│  Empty text area will appear       │
│  (this is where you paste SQL)     │
│                                    │
└────────────────────────────────────┘
```

---

## 📍 Step 3: Paste This SQL

```sql
-- Copy everything from here ↓

ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS actual_start_time TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_bookings_actual_start_time 
ON bookings(actual_start_time);

SELECT 'Done! ✅' as status;

-- To here ↑
```

---

## 📍 Step 4: Click RUN

```
┌────────────────────────────────────┐
│  Your SQL query here...            │
│                                    │
│                     [▶ RUN] ← Click│
└────────────────────────────────────┘
```

---

## 📍 Step 5: See Success Message

```
Results:
┌────────────────────┐
│  status            │
├────────────────────┤
│  Done! ✅          │
└────────────────────┘

Success. No rows returned
```

---

## 📍 Step 6: Verify Column Exists

Run this to double-check:

```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'bookings' 
AND column_name = 'actual_start_time';
```

Expected result:
```
┌─────────────────────┐
│  column_name        │
├─────────────────────┤
│  actual_start_time  │ ← Should see this!
└─────────────────────┘
```

---

## 📍 Step 7: Refresh Your App

```
Your Browser
┌────────────────────────────────────┐
│  🔄 Refresh button (or Ctrl+R)     │
│                                    │
│  Sports Center Staff App           │
│  ✅ Now with accurate elapsed time │
└────────────────────────────────────┘
```

---

## 🎉 Success Indicators

After running SQL and refreshing:

✅ No error messages in console
✅ Quick Start button works
✅ Elapsed time shows: `0:XX:XX` (starts from zero)
✅ No console warnings about "fallback"

---

## 🚨 Troubleshooting

### If SQL fails:

**Error: "relation bookings does not exist"**
→ Wrong Supabase project selected
→ Solution: Select correct project in dashboard

**Error: "permission denied"**
→ Not enough permissions
→ Solution: Must be project owner/admin

**Error: Already exists**
→ Column already added!
→ Solution: You're done! Just refresh app

---

## 💡 Pro Tips

1. **Save Query:** Click "Save" to keep SQL for future reference
2. **Name It:** Call it "Add actual_start_time column"
3. **Bookmark:** Bookmark Supabase SQL Editor for easy access

---

## 📊 What This SQL Does

```
Before:
bookings table
├── id
├── game_id
├── start_time  ← Scheduled time
├── status
└── ...

After:
bookings table
├── id
├── game_id
├── start_time        ← Scheduled time
├── actual_start_time ← NEW! Actual start timestamp
├── status
└── ...
```

---

## 🎯 The Bottom Line

```
You → Copy SQL → Paste in Supabase → Click RUN → Refresh App → Fixed! 🎉
      ↑                                                          ↑
    30 sec                                                   30 sec
```

**Total time: 3 minutes max** ⏱️

---

**Ready? Go to Supabase now!** 🚀

https://supabase.com/dashboard
