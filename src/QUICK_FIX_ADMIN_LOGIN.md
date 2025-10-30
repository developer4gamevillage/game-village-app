# ⚡ Quick Fix: Admin Login Not Working

## TL;DR

I've added debug logs. Follow these steps:

---

## 1️⃣ Clear Cache

**Press:** `Ctrl + Shift + R` (or `Cmd + Shift + R` on Mac)

---

## 2️⃣ Open Console

**Press:** `F12` → Go to **Console** tab

---

## 3️⃣ Save Credentials Again

1. Login as **Super Admin** (PIN: 000000)
2. Go to **Sports Center Management**
3. Click the center you want to test
4. Click **"Edit Credentials"**
5. Enter:
   - Username: `testadmin`
   - Password: `test123`
   - Confirm: `test123`
6. Click **"Save Credentials"**

**Watch the console** - You should see:
```
[SportsCenters] Updating credentials...
[SportsCenters] Credentials updated successfully
```

---

## 4️⃣ Try Login

1. **Logout** from Super Admin
2. Select **"Admin"** role
3. Enter:
   - Username: `testadmin`
   - Password: `test123`
4. Click **"Sign In"**

**Watch the console** - You should see:
```
[Auth] Attempting admin login...
[Auth] Login successful for user: [Name]
```

---

## ✅ If It Works

You'll be redirected to Admin Dashboard. Done!

---

## ❌ If It Doesn't Work

**Check console for these error patterns:**

### Error 1: "No password hash found"
```
[Auth] No password hash found for center
```
**Fix:** Database columns might not exist. Run `/MINIMAL_FIX.sql` in Supabase.

---

### Error 2: "No center found for username"
```
[Auth] No center found for username: testadmin
```
**Fix:** 
- Check username spelling (must match exactly)
- Check center status is "Active" in database

---

### Error 3: "Password verification failed"
```
[Auth] Password verification failed
```
**Fix:** You're entering the wrong password. Try resetting it again.

---

### Error 4: "No admin user found"
```
[Auth] No admin user found for tenant_id: xxx
```
**Fix:** Run this SQL in Supabase:

```sql
-- First, get your tenant_id
SELECT tenant_id, center_name, admin_name, admin_email
FROM sports_centers
WHERE admin_username = 'testadmin';

-- Then create admin user (replace values below)
INSERT INTO users (tenant_id, name, pin, role, is_active)
VALUES (
  'tenant_xxx',  -- Replace with your tenant_id from above query
  'Admin Name',  -- Replace with admin_name from above query
  '999999',  -- Random PIN (not used for admin login)
  'admin',
  true
);
```

---

## 🆘 Still Not Working?

**Copy and send me:**

1. **All console logs** (select all, copy, paste)
2. **Database query result:**
   ```sql
   SELECT 
     center_name,
     admin_username,
     admin_password_hash,
     status,
     tenant_id
   FROM sports_centers
   WHERE admin_username = 'testadmin';
   ```
3. **What you entered:**
   - Username: ?
   - Password: ?

---

## 🎯 Most Likely Issue

**Missing admin user in users table.**

When you create a sports center, an admin user should be created automatically. If it's missing, the login will fail.

**Quick check:**
```sql
SELECT COUNT(*) as admin_count
FROM users
WHERE role = 'admin';
```

If count is 0, you need to create admin users manually using the SQL above.

---

**Good luck!** 🚀

The debug logs will show exactly what's wrong.
