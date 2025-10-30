# 🔧 Fix Database Error - Quick Guide

## Error You're Seeing
```
ERROR: 42P07: relation "users" already exists
```

## What This Means
Your database tables already exist. You don't need to create them again - you just need to **add the new username/password columns**.

---

## ✅ Solution - Run This Now

### Step 1: Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **"SQL Editor"** in the left sidebar

### Step 2: Copy and Run This SQL

Copy the entire contents of **`SQL_ADD_USERNAME_PASSWORD_ONLY.sql`** and paste it into the SQL Editor, then click **"Run"**.

Or copy this directly:

```sql
-- Add username and password columns
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Make admin_pin nullable
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin DROP NOT NULL;

-- Add index for username lookups
CREATE INDEX IF NOT EXISTS idx_sports_centers_username 
  ON sports_centers(admin_username);

-- Add unique constraint
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'sports_centers_admin_username_key'
  ) THEN
    ALTER TABLE sports_centers 
      ADD CONSTRAINT sports_centers_admin_username_key 
      UNIQUE (admin_username);
  END IF;
END $$;
```

### Step 3: Verify It Worked

Run this verification query:

```sql
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'sports_centers'
  AND column_name IN ('admin_username', 'admin_password_hash', 'admin_pin')
ORDER BY column_name;
```

You should see:
```
column_name          | data_type | is_nullable
---------------------|-----------|------------
admin_password_hash  | text      | YES
admin_pin            | text      | YES
admin_username       | text      | YES
```

✅ If you see these 3 columns, **you're done!**

---

## 🎉 What Happens Next

### For Existing Sports Centers
Your existing centers don't have usernames yet. To set them up:

1. Login as Super Admin (PIN: `000000`)
2. Go to **Sports Center Management**
3. Click on a center to view details
4. Click **"Reset Credentials"** button
5. Set the username and password
6. Admin can now login with those credentials

### For New Sports Centers
When you create a new center:
1. Enter username and password in the form
2. Admin can login immediately with those credentials

---

## ❌ What NOT to Run

**DO NOT** run these files (they try to create existing tables):
- ❌ `SQL_SETUP.sql`
- ❌ `SQL_MIGRATION_MULTI_TENANT.sql`
- ❌ `SQL_MIGRATION_EDIT_HISTORY.sql`

**ONLY** run:
- ✅ `SQL_ADD_USERNAME_PASSWORD_ONLY.sql`

---

## 🆘 Still Having Issues?

### Error: "column already exists"
This is fine! It means the columns are already there. You're good to go.

### Error: "admin_pin does not exist"
Your table might have a different structure. Run this to see all columns:
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'sports_centers'
ORDER BY column_name;
```

### Error: Something else
Share the exact error message and I'll help you fix it.

---

## ✅ Quick Test

After running the SQL:

1. **Logout** from the app
2. Click **"Admin"** role
3. Try to login with username/password
   - If you haven't set credentials yet, use "Reset Credentials" first
4. Should work! 🎉

---

**File to run:** `SQL_ADD_USERNAME_PASSWORD_ONLY.sql`  
**Time needed:** 30 seconds  
**Risk level:** ✅ Safe (only adds columns, doesn't delete anything)

Go ahead and run it! 🚀
