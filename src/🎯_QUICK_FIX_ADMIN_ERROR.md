# 🎯 Quick Fix: Admin User Creation Error

## Error You're Seeing

```
[Auth] No admin user found for tenant_id: tenant_1760732673484_2d4evk9sw
[Auth] Creating admin user automatically...
```

**Translation:** Your login credentials are correct, but the app can't create the user record due to database permissions.

---

## Fix in 3 Steps (60 Seconds)

### 1️⃣ Open Supabase SQL Editor

Go to: **https://supabase.com/dashboard**
- Select your project
- Click **"SQL Editor"** (left sidebar)
- Click **"New query"**

### 2️⃣ Copy & Run SQL

Open the file **`CORRECTED_RLS_FIX.sql`** in your project folder.

Copy **ALL of it** and paste into the Supabase SQL Editor.

Click **"Run"** or press `Ctrl+Enter` (Windows/Linux) or `Cmd+Enter` (Mac).

### 3️⃣ Reload & Login

- Hard reload your browser: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
- Try logging in again
- **Done!** ✅

---

## What the SQL Does

Creates 4 permission policies:
- ✅ Allows reading users (for login)
- ✅ Allows creating users (for auto-creation) ← **This fixes your error**
- ✅ Allows updating users (for credential updates)
- ✅ Allows deleting users (for user management)

Creates 2 helper functions:
- ✅ `create_or_update_admin_user` - Auto-creates admin users
- ✅ `create_staff_user` - Creates staff users

---

## Verification

After running the SQL, you should see this output in Supabase:

```
┌─────────────────────────────────────┬───────────┐
│ policyname                          │ operation │
├─────────────────────────────────────┼───────────┤
│ Allow delete access to users        │ DELETE    │
│ Allow insert access to users        │ INSERT    │ ← This one fixes it!
│ Allow read access to users          │ SELECT    │
│ Allow update access to users        │ UPDATE    │
└─────────────────────────────────────┴───────────┘

┌──────────────────────────────┬─────────────────┐
│ function_name                │ security_level  │
├──────────────────────────────┼─────────────────┤
│ create_or_update_admin_user  │ ✅ Bypasses RLS │
│ create_staff_user            │ ✅ Bypasses RLS │
└──────────────────────────────┴─────────────────┘
```

---

## Why This Happens

When you create a sports center and set admin credentials in the Super Admin panel, it only creates a record in the `sports_centers` table. The first time that admin tries to log in, the app needs to create a corresponding record in the `users` table.

**Without the SQL fix:** The database blocks this creation (RLS policy missing)
**With the SQL fix:** The database allows it and auto-creates the user ✅

---

## One-Time Fix

You only need to do this **once**. After running the SQL:
- All future admin logins will work automatically
- All credential updates will work
- All user management will work
- No more database permission errors

---

## Still Having Issues?

### Check if SQL ran successfully:
```sql
SELECT COUNT(*) FROM pg_policies WHERE tablename = 'users';
```
**Expected result:** 4

### Check your sports center credentials:
```sql
SELECT 
  center_name, 
  admin_username, 
  CASE WHEN admin_password_hash IS NOT NULL THEN '✅ Set' ELSE '❌ Not set' END as password_status
FROM sports_centers;
```

### Check admin users:
```sql
SELECT tenant_id, name, role FROM users WHERE role = 'admin';
```

---

## Need More Help?

Read the detailed guide: **`🔧_ADMIN_USER_ERROR_FIX.md`**

Or check the SQL syntax fix explanation: **`SYNTAX_ERROR_FIXED.md`**

---

**TL;DR:** Run `CORRECTED_RLS_FIX.sql` in Supabase → Reload browser → Login works! ✅
