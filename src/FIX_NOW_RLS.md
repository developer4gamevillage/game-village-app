# ⚡ FIX NOW - RLS Policy Error

## Error You're Seeing

```
42501: new row violates row-level security policy for table "users"
```

---

## The Fix (Copy & Paste This)

### Step 1: Go to Supabase

1. Open **Supabase Dashboard**
2. Click **SQL Editor**
3. Click **New Query**

---

### Step 2: Run This SQL

**Copy and paste this exactly:**

```sql
CREATE POLICY "Allow insert access to users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to users" ON users FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to users" ON users FOR DELETE USING (true);
```

**Click "Run"** or press `Ctrl + Enter`

---

### Step 3: Clear Cache

**Press:** `Ctrl + Shift + R` (or `Cmd + Shift + R` on Mac)

---

### Step 4: Try Again

1. Login as Super Admin
2. Update credentials
3. Should work! ✅

---

## What This Does

Adds missing policies to allow:
- ✅ Creating users (INSERT)
- ✅ Updating users (UPDATE)
- ✅ Deleting users (DELETE)

---

## Verify It Worked

**Run this query:**
```sql
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'users';
```

**Should see:**
- Allow read access to users - SELECT
- Allow insert access to users - INSERT
- Allow update access to users - UPDATE
- Allow delete access to users - DELETE

**All 4 = Fixed!** ✅

---

## Expected Console Output (After Fix)

**When saving credentials:**
```
[SportsCenters] Credentials updated successfully
[SportsCenters] Creating admin user for tenant: tenant_xxx
[SportsCenters] Admin user created successfully: [user_id]
```

**NO 42501 errors!** ✅

---

**Status:** Just run the SQL and you're done! 🚀

See `/RLS_POLICY_ERROR_FIXED.md` for detailed explanation.
