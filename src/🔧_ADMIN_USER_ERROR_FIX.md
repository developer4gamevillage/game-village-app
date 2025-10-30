# 🔧 Fix: Admin User Creation Error

## What's Happening

You're seeing this error in the console:
```
[Auth] No admin user found for tenant_id: tenant_1760732673484_2d4evk9sw
[Auth] Creating admin user automatically...
```

This means your sports center credentials (username/password) exist in the `sports_centers` table, but the corresponding admin user record doesn't exist in the `users` table. The app is trying to auto-create it but **failing silently** due to missing database permissions.

## Root Cause

The `users` table has **Row Level Security (RLS)** enabled, but the necessary **RLS policies** don't exist yet. This prevents the app from creating new user records.

## The Fix (Takes 60 Seconds)

### Step 1: Open Supabase SQL Editor

1. Go to: https://supabase.com/dashboard
2. Select your project
3. Click **"SQL Editor"** in the left sidebar
4. Click **"New query"**

### Step 2: Run the Corrected SQL

Copy and paste the **entire contents** of the file `CORRECTED_RLS_FIX.sql` into the SQL Editor, then click **"Run"** (or press Ctrl+Enter).

This SQL script will:
- ✅ Create RLS policies to allow user creation
- ✅ Create helper functions that bypass RLS (backup solution)
- ✅ Show you a verification table confirming it worked

### Step 3: Verify Success

After running the SQL, scroll down to see the verification output. You should see:

**4 Policies Created:**
```
┌─────────────────────────────────────┬───────────┐
│ Allow delete access to users        │ DELETE    │
│ Allow insert access to users        │ INSERT    │
│ Allow read access to users          │ SELECT    │
│ Allow update access to users        │ UPDATE    │
└─────────────────────────────────────┴───────────┘
```

**2 Functions Created:**
```
┌──────────────────────────────┬─────────────────┐
│ create_or_update_admin_user  │ ✅ Bypasses RLS │
│ create_staff_user            │ ✅ Bypasses RLS │
└──────────────────────────────┴─────────────────┘
```

### Step 4: Clear Cache and Test

1. In your browser, press **Ctrl+Shift+R** (Windows/Linux) or **Cmd+Shift+R** (Mac) to hard reload
2. Try logging in again as Admin
3. The user will be created automatically! ✅

## Why This Works

### Before (Current State)
```
[Login] → Check credentials ✅
       → Find sports center ✅
       → Look for admin user ❌ Not found
       → Try to create admin user ❌ BLOCKED by RLS
       → Login fails silently
```

### After (With SQL Fix)
```
[Login] → Check credentials ✅
       → Find sports center ✅
       → Look for admin user ❌ Not found
       → Try RPC function ✅ Bypasses RLS → Creates user
       → OR try direct insert ✅ Allowed by policy → Creates user
       → Login succeeds! ✅
```

## Technical Details

The SQL script creates 4 RLS policies:

1. **SELECT policy** - Allows reading users (needed for login)
2. **INSERT policy** - Allows creating users (needed for auto-creation)
3. **UPDATE policy** - Allows updating users (needed for credentials update)
4. **DELETE policy** - Allows deleting users (needed for user management)

It also creates 2 PostgreSQL functions with **SECURITY DEFINER** privilege:

1. **create_or_update_admin_user** - Creates or updates admin users (bypasses RLS)
2. **create_staff_user** - Creates staff users (bypasses RLS)

These functions run with elevated privileges and act as a safety net if the policies have any issues.

## Still Getting Errors?

If you still see errors after running the SQL:

### Check 1: Verify the SQL ran successfully
```sql
-- Run this in Supabase SQL Editor
SELECT policyname FROM pg_policies WHERE tablename = 'users';
```

**Expected output:** 4 policy names

### Check 2: Check your sports center data
```sql
-- Run this in Supabase SQL Editor
SELECT 
  center_name,
  tenant_id,
  admin_username,
  admin_password_hash,
  admin_name,
  admin_pin
FROM sports_centers 
WHERE admin_username IS NOT NULL;
```

This should show your center with all fields populated.

### Check 3: Check existing users
```sql
-- Run this in Supabase SQL Editor
SELECT 
  id,
  tenant_id,
  name,
  role,
  is_active
FROM users
WHERE role = 'admin';
```

This shows all admin users. After the fix, your admin user should appear here automatically.

## One-Time Fix

This is a **one-time database configuration fix**. Once you run the SQL:
- ✅ All future admin user creations will work automatically
- ✅ All credential updates will work
- ✅ All user management features will work
- ✅ You'll never see this error again

## Next Steps

After fixing this:
1. You can update center credentials in Super Admin → Sports Center Management
2. Admin users will be auto-created when they log in for the first time
3. No more manual database fixes needed!

---

**Action Required:** Run `CORRECTED_RLS_FIX.sql` in Supabase SQL Editor now!
