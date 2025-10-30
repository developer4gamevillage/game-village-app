# 🔥 FIX RLS ERROR - DO THIS NOW

## The Problem
Your app is trying to create an admin user, but Supabase's Row-Level Security (RLS) is blocking it.

## The Solution (Takes 2 minutes)

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" in the left sidebar

### Step 2: Run The SQL
1. Click "New Query"
2. Open the file: `🔥_FIX_RLS_ERROR_NOW.sql`
3. Copy ALL the SQL code from that file
4. Paste it into the SQL Editor
5. Click "Run" (or press Ctrl+Enter)

### Step 3: Verify It Worked
After running the SQL, you should see a table showing policies:

```
policyname                        | operation
----------------------------------+-----------
Allow delete access to users      | DELETE
Allow insert access to users      | INSERT
Allow update access to users      | UPDATE
```

If you see this ✅ → The fix is applied!

### Step 4: Test Your App
1. Go back to your app
2. Try logging in as Admin again
3. It should now work! ✅

---

## What This SQL Does

1. **Creates RLS Policies**: Allows your app to INSERT, UPDATE, and DELETE users
2. **Creates Backup Function**: A special function that bypasses RLS as a safety net
3. **Grants Permissions**: Makes sure the function can be called from your app

---

## Still Getting Errors?

If you still see errors after running the SQL:

1. **Clear your browser cache**: Ctrl + Shift + R
2. **Check the console**: Press F12 to see if there are different errors
3. **Verify the SQL ran**: Run this in SQL Editor:
   ```sql
   SELECT policyname FROM pg_policies WHERE tablename = 'users';
   ```
   You should see 3 policies listed.

---

## Why This Happened

Supabase has Row-Level Security (RLS) enabled by default. This is a security feature that prevents unauthorized database access. However, it also needs explicit policies to allow your app to create users.

Your app code already has fallback logic to use the RPC function if direct insert fails, but you need to run this SQL once to enable it.

---

## This Is A One-Time Fix

Once you run this SQL, you never need to run it again. The policies and functions will stay in your database permanently.
