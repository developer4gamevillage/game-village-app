# 🔍 Admin Login Debug Guide

## Issue

You created username and password in Super Admin Panel, but cannot login to Admin Panel with those credentials.

---

## Debugging Steps

### Step 1: Clear Browser Cache

**IMPORTANT:** Clear your browser cache first!

- **Windows/Linux:** `Ctrl + Shift + R`
- **Mac:** `Cmd + Shift + R`

This ensures you're running the latest code with debug logs.

---

### Step 2: Open Browser Console

1. Press **F12** to open Developer Tools
2. Go to **Console** tab
3. Keep it open during the entire process

---

### Step 3: Update Credentials in Super Admin

1. **Login** as Super Admin (PIN: 000000)
2. Go to **Sports Center Management**
3. Click on the sports center you want to test
4. Click **"Edit Credentials"** button
5. Enter:
   - **Username:** `testadmin` (or any username)
   - **New Password:** `password123` (or any password min 6 chars)
   - **Confirm Password:** `password123` (same as above)
6. Click **"Save Credentials"**

**Watch the Console** - You should see logs like:

```
[SportsCenters] Updating credentials for center: [uuid]
[SportsCenters] New username: testadmin
[SportsCenters] Password length: 11
[SportsCenters] Password hash created: cGFzc3dvcmQ...
[SportsCenters] Credentials updated successfully
```

✅ **If you see these logs:** Credentials were saved successfully  
❌ **If you see errors:** Check the error message and fix the issue

---

### Step 4: Verify Database Update

**Option A: Using Supabase Dashboard**

1. Go to **Supabase Dashboard**
2. Click **Table Editor**
3. Open `sports_centers` table
4. Find your sports center row
5. Check columns:
   - `admin_username` - Should show your username (e.g., `testadmin`)
   - `admin_password_hash` - Should show a hash (e.g., `cGFzc3dvcmQxMjM=`)

✅ **If both fields have values:** Database is updated correctly  
❌ **If fields are NULL:** Update didn't work - check console errors

---

### Step 5: Attempt Login to Admin Panel

1. **Logout** from Super Admin
2. On login screen, select **"Admin"** role
3. Enter:
   - **Username:** `testadmin` (what you set)
   - **Password:** `password123` (what you set)
4. Click **"Sign In"**

**Watch the Console** - You should see detailed logs:

**Successful Login:**
```
[Auth] Attempting admin login for username: testadmin
[Auth] Found center: My Sports Center with tenant_id: tenant_xxx
[Auth] Password hash exists, verifying...
[Auth] Password verified successfully
[Auth] Login successful for user: John Doe
```

**Failed Login - Wrong Password:**
```
[Auth] Attempting admin login for username: testadmin
[Auth] Found center: My Sports Center with tenant_id: tenant_xxx
[Auth] Password hash exists, verifying...
[Auth] Password verification failed
```

**Failed Login - No Username Found:**
```
[Auth] Attempting admin login for username: testadmin
[Auth] No center found for username: testadmin
```

**Failed Login - No Password Set:**
```
[Auth] Attempting admin login for username: testadmin
[Auth] Found center: My Sports Center with tenant_id: tenant_xxx
[Auth] No password hash found for center. Password not set yet.
```

---

## Common Issues & Solutions

### ❌ Issue 1: "No center found for username"

**Cause:** Username doesn't exist or center is not Active

**Solutions:**

1. **Check username spelling** - Must match exactly (case-sensitive)
2. **Check center status** - Must be "Active" in database
3. **Re-save credentials** in Super Admin Panel

**Verify in Database:**
```sql
SELECT center_name, admin_username, status 
FROM sports_centers 
WHERE admin_username = 'testadmin';
```

---

### ❌ Issue 2: "No password hash found"

**Cause:** Credentials were never saved or update failed

**Solutions:**

1. **Check browser console** when saving credentials
2. **Verify database columns exist:**
   ```sql
   SELECT column_name 
   FROM information_schema.columns 
   WHERE table_name = 'sports_centers' 
   AND column_name IN ('admin_username', 'admin_password_hash');
   ```
3. **If columns don't exist**, run `/MINIMAL_FIX.sql`
4. **Re-save credentials** in Super Admin Panel

---

### ❌ Issue 3: "Password verification failed"

**Cause:** Password entered doesn't match saved password

**Solutions:**

1. **Double-check password** - Are you typing it correctly?
2. **Reset password** - Go back to Super Admin, edit credentials again
3. **Test with simple password** - Try `test123` to rule out special characters

**Debug:**
You can manually check if password matches in browser console:
```javascript
// Get the saved hash from database (check in Supabase)
const savedHash = "cGFzc3dvcmQxMjM="; // Example from database

// Hash the password you're trying to login with
const testHash = btoa("password123");

// Compare
console.log("Match:", testHash === savedHash);
```

---

### ❌ Issue 4: "No admin user found for tenant_id"

**Cause:** No admin user exists in `users` table for this tenant

**Solutions:**

**Check users table:**
```sql
SELECT id, name, role, tenant_id, is_active
FROM users
WHERE tenant_id = 'tenant_xxx'
AND role = 'admin';
```

**If no admin user exists, create one:**
```sql
INSERT INTO users (tenant_id, name, pin, role, is_active)
VALUES (
  'tenant_xxx',  -- Replace with your tenant_id
  'Admin Name',  -- Replace with admin name from sports_centers
  '999999',  -- Random PIN (not used for admin login)
  'admin',
  true
);
```

---

### ❌ Issue 5: Login works but redirects to wrong dashboard

**Cause:** Role mapping issue in LoginScreen.tsx

**Check:** Line 79 in LoginScreen.tsx
```ts
role: 'super_admin' as const, // Admin users get super_admin role in app context
```

This is correct - admin users get `super_admin` role in app context to access AdminDashboard.

---

## Manual Testing Checklist

### Part 1: Save Credentials

- [ ] Login as Super Admin
- [ ] Open Sports Center Management
- [ ] Click a center to view details
- [ ] Click "Edit Credentials"
- [ ] Enter username (min 3 chars)
- [ ] See green checkmark (username available)
- [ ] Enter password (min 6 chars)
- [ ] Enter confirm password (must match)
- [ ] Click "Save Credentials"
- [ ] See success toast
- [ ] See console logs showing update
- [ ] Check database - username and hash saved

### Part 2: Login with Credentials

- [ ] Logout from Super Admin
- [ ] Select "Admin" role on login screen
- [ ] Enter saved username
- [ ] Enter saved password
- [ ] Click "Sign In"
- [ ] See console logs showing login attempt
- [ ] See success logs
- [ ] Redirect to Admin Dashboard
- [ ] See correct tenant data

---

## Database Verification Queries

### Check if credentials are saved:
```sql
SELECT 
  id,
  center_name,
  admin_username,
  admin_password_hash,
  status,
  tenant_id
FROM sports_centers
ORDER BY created_at DESC;
```

### Check if admin user exists:
```sql
SELECT 
  u.id,
  u.name,
  u.email,
  u.role,
  u.tenant_id,
  u.is_active,
  sc.center_name
FROM users u
LEFT JOIN sports_centers sc ON u.tenant_id = sc.tenant_id
WHERE u.role = 'admin'
ORDER BY u.created_at DESC;
```

### Check complete login flow:
```sql
SELECT 
  sc.center_name,
  sc.admin_username,
  sc.admin_password_hash,
  sc.status,
  sc.tenant_id,
  u.name as user_name,
  u.role,
  u.is_active
FROM sports_centers sc
LEFT JOIN users u ON sc.tenant_id = u.tenant_id AND u.role = 'admin'
WHERE sc.admin_username IS NOT NULL;
```

---

## Testing Flow

### Test 1: Create and Login (Happy Path)

1. **Create credentials:**
   - Username: `johnadmin`
   - Password: `securepass123`

2. **Expected console output:**
   ```
   [SportsCenters] Updating credentials for center: [uuid]
   [SportsCenters] New username: johnadmin
   [SportsCenters] Password length: 13
   [SportsCenters] Password hash created: c2VjdXJlcGFzcw...
   [SportsCenters] Credentials updated successfully
   ```

3. **Login:**
   - Username: `johnadmin`
   - Password: `securepass123`

4. **Expected console output:**
   ```
   [Auth] Attempting admin login for username: johnadmin
   [Auth] Found center: [Center Name] with tenant_id: tenant_xxx
   [Auth] Password hash exists, verifying...
   [Auth] Password verified successfully
   [Auth] Login successful for user: [Admin Name]
   ```

5. **Expected result:**
   - ✅ Redirected to Admin Dashboard
   - ✅ See correct center data
   - ✅ Can navigate app

---

### Test 2: Wrong Password

1. **Login with:**
   - Username: `johnadmin` (correct)
   - Password: `wrongpassword` (incorrect)

2. **Expected console output:**
   ```
   [Auth] Attempting admin login for username: johnadmin
   [Auth] Found center: [Center Name] with tenant_id: tenant_xxx
   [Auth] Password hash exists, verifying...
   [Auth] Password verification failed
   ```

3. **Expected result:**
   - ❌ Login fails
   - ❌ Error message: "Invalid username or password"

---

### Test 3: Wrong Username

1. **Login with:**
   - Username: `wronguser` (incorrect)
   - Password: `securepass123` (correct)

2. **Expected console output:**
   ```
   [Auth] Attempting admin login for username: wronguser
   [Auth] No center found for username: wronguser
   ```

3. **Expected result:**
   - ❌ Login fails
   - ❌ Error message: "Invalid username or password"

---

## Password Hash Testing

You can manually verify password hashing in browser console:

```javascript
// Test password hashing
const password = "password123";
const hash = btoa(password);
console.log("Password:", password);
console.log("Hash:", hash);

// Test password verification
const testPassword = "password123";
const savedHash = "cGFzc3dvcmQxMjM="; // Example
const isValid = btoa(testPassword) === savedHash;
console.log("Valid:", isValid);
```

**Example:**
- Password: `password123`
- Hash: `cGFzc3dvcmQxMjM=`

If you save "password123" and the hash is "cGFzc3dvcmQxMjM=", then logging in with "password123" should work.

---

## Emergency Fix

If nothing works, you can manually set credentials in database:

```sql
-- Set credentials manually
UPDATE sports_centers
SET 
  admin_username = 'testadmin',
  admin_password_hash = 'cGFzc3dvcmQxMjM=',  -- This is btoa("password123")
  updated_at = NOW()
WHERE id = 'your-center-id-here';
```

Then try logging in with:
- Username: `testadmin`
- Password: `password123`

---

## Next Steps

1. **Clear cache** (`Ctrl + Shift + R`)
2. **Open console** (F12)
3. **Save credentials** in Super Admin
4. **Watch console logs**
5. **Check database**
6. **Attempt login**
7. **Watch console logs**
8. **Report findings**

---

## What to Report

If it still doesn't work, provide:

1. **Console logs** when saving credentials
2. **Console logs** when logging in
3. **Database values** for the center row:
   - `admin_username`
   - `admin_password_hash` (first 10 chars)
   - `status`
   - `tenant_id`
4. **Database query result** for admin user:
   ```sql
   SELECT * FROM users WHERE tenant_id = 'your-tenant-id' AND role = 'admin';
   ```
5. **Screenshot** of any errors

---

## Success Indicators

✅ Console shows: `[Auth] Login successful for user: [Name]`  
✅ Redirected to Admin Dashboard  
✅ See tenant-specific data  
✅ Navigation works  

---

**Status:** Debug mode enabled with detailed logging!

Clear cache and try again - watch the console for detailed information.
