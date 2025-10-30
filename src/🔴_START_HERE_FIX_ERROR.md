# 🔴 ERROR 42501 - DO THIS NOW

## Your Error

```
42501: new row violates row-level security policy for table "users"
```

---

## The Fix (1 Minute)

### ✅ Step 1: Go to Supabase

Open: **https://supabase.com**

Login → Select your project → Click **"SQL Editor"**

---

### ✅ Step 2: Run This SQL

Click **"+ New query"** → Copy and paste this:

```sql
CREATE POLICY "Allow insert access to users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to users" ON users FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to users" ON users FOR DELETE USING (true);
```

Click **"Run"**

---

### ✅ Step 3: Clear Cache

Press: **`Ctrl + Shift + R`**

---

### ✅ Step 4: Try Again

Update credentials → Should work! ✅

---

## That's It!

**The code is already fixed.**

**You just need to add the database policies.**

**Run the SQL above in Supabase!**

---

## Need More Help?

See: `/CRITICAL_FIX_RLS_POLICIES.md` for detailed guide

Or: Open `/QUICK_FIX_RLS.sql` and copy everything

---

## Why This Error Happens

Your database is blocking user creation because security policies are missing.

The SQL above adds the missing policies.

**After running it, the error will be gone!** ✅

---

**GO TO SUPABASE NOW AND RUN THE SQL! 🚀**
