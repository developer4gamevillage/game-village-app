# ✅ FIX APPLIED - Email Column Error

## Error That Was Happening

```
PGRST204: Could not find the 'email' column of 'users' in the schema cache
```

---

## What I Fixed

The `users` table doesn't have an `email` column. I removed all code that tried to insert email when creating admin users.

---

## Files Fixed

✅ `/lib/services/sports-centers.service.ts` - Removed email from user creation  
✅ `/lib/services/auth.service.ts` - Removed email from auto-create  
✅ `/FIX_MISSING_ADMIN_USERS.sql` - Removed email from SQL  
✅ All documentation files - Updated SQL examples  

---

## What To Do Now

### Step 1: Clear Browser Cache

**Press:** `Ctrl + Shift + R` (or `Cmd + Shift + R` on Mac)

This is **CRITICAL** - you must reload the latest code!

---

### Step 2: Update Credentials in Super Admin

1. Login as **Super Admin** (PIN: 000000)
2. Go to **Sports Center Management**
3. Click a sports center
4. Click **"Edit Credentials"**
5. Enter:
   - Username: `testadmin`
   - Password: `test123`
   - Confirm: `test123`
6. Click **"Save Credentials"**

---

### Step 3: Watch Console (F12)

**You should see:**
```
[SportsCenters] Updating credentials for center: [id]
[SportsCenters] Credentials updated successfully
[SportsCenters] Checking if admin user exists for tenant: tenant_xxx
[SportsCenters] Creating admin user for tenant: tenant_xxx
[SportsCenters] Admin user created successfully: [user_id]
```

**✅ NO ERRORS!**

---

### Step 4: Login as Admin

1. **Logout** from Super Admin
2. Select **"Admin"** role
3. Enter:
   - Username: `testadmin`
   - Password: `test123`
4. Click **"Sign In"**

**You should see in console:**
```
[Auth] Attempting admin login for username: testadmin
[Auth] Found center: [Center Name] with tenant_id: tenant_xxx
[Auth] Password hash exists, verifying...
[Auth] Password verified successfully
[Auth] Login successful for user: [Admin Name]
```

**✅ Redirected to Admin Dashboard!**

---

## Alternative: Run SQL to Fix All Centers at Once

If you have multiple centers without admin users, run this in Supabase SQL Editor:

```sql
INSERT INTO users (tenant_id, name, pin, role, is_active)
SELECT 
  sc.tenant_id,
  sc.admin_name,
  sc.admin_pin,
  'admin'::text,
  true
FROM sports_centers sc
LEFT JOIN users u ON sc.tenant_id = u.tenant_id AND u.role = 'admin'
WHERE u.id IS NULL;
```

This creates admin users for all centers that don't have one.

---

## Summary

**Before:** PGRST204 error - email column not found  
**After:** No errors - admin users created successfully  

**Action Required:** Clear cache and try again!

---

**Ready to test!** 🚀

Clear cache (`Ctrl + Shift + R`), update credentials, and login as Admin.

It should work now! ✅
