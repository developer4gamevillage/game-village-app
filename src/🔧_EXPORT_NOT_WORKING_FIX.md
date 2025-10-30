# 🔧 Export Not Working - Diagnostic & Fix Guide

## Problem Description

**Symptom**: Export (Excel/PDF) buttons work for one account but fail silently for others
**Effect**: When clicking export buttons, either nothing happens or an alert shows "No data to export"

## Root Cause

The export functionality **only works when the user account has a valid `tenant_id` in the database**. If `tenant_id` is missing or NULL, the app cannot load any data, which causes exports to fail.

## How to Diagnose

### Step 1: Check Browser Console

1. Open browser DevTools (F12 or Ctrl+Shift+I)
2. Go to **Console** tab
3. Look for these error messages:

**If you see this:**
```
⚠️ CRITICAL: No tenant_id set for current user!
```

**Or this when clicking export:**
```
⚠️ EXPORT ERROR: No data in context. Possible causes:
1. User tenant_id is not set in database
2. Data not loaded properly
3. Database connection issue
```

**Then the issue is confirmed: Missing tenant_id**

### Step 2: Check What Data is Loaded

When you click Export, the console will now show:
```
📊 Export Excel - Debug Info:
Total bookings in context: 0
Total expenses in context: 0
Filtered bookings: 0
Filtered expenses: 0
Current user: { name: "Staff Name", role: "staff" }
```

**If all counts are 0**, the user has no tenant_id set.

### Step 3: Verify in Database

Run this SQL query in Supabase SQL Editor:

```sql
-- Check all users and their tenant_id
SELECT 
  id,
  name,
  username,
  role,
  tenant_id,
  is_active
FROM users
ORDER BY role, name;
```

**Look for:**
- ❌ Users with `tenant_id = NULL`
- ❌ Users with missing/empty tenant_id
- ✅ Users with valid tenant_id (should be a UUID)

## How to Fix

### Fix 1: Update Missing tenant_id for Specific Users

**If you know which users are affected:**

```sql
-- Find the tenant_id for the sports center
SELECT tenant_id, center_name, admin_username 
FROM sports_centers 
WHERE status = 'Active';

-- Update users with missing tenant_id
-- Replace 'YOUR_TENANT_ID' with the actual tenant_id from above
-- Replace 'username_here' with the affected user's username

UPDATE users
SET tenant_id = 'YOUR_TENANT_ID'
WHERE username = 'username_here' 
  AND tenant_id IS NULL;
```

**Example:**
```sql
-- If your sports center tenant_id is 'abc123...'
UPDATE users
SET tenant_id = 'abc123-def456-ghi789'
WHERE username = 'staff1' 
  AND tenant_id IS NULL;
```

### Fix 2: Update ALL Staff Users for a Center

**If all staff members are missing tenant_id:**

```sql
-- Step 1: Get your tenant_id
SELECT tenant_id, center_name FROM sports_centers WHERE status = 'Active';

-- Step 2: Update all staff users
-- Replace 'YOUR_TENANT_ID' with your actual tenant_id
UPDATE users
SET tenant_id = 'YOUR_TENANT_ID'
WHERE role = 'staff'
  AND tenant_id IS NULL;
```

### Fix 3: Update Admin User

**If admin user is missing tenant_id:**

```sql
-- This will sync admin user tenant_id with sports center
UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.role = 'admin'
  AND u.tenant_id IS NULL
  AND sc.admin_username = u.username
  AND sc.status = 'Active';
```

### Fix 4: Comprehensive Fix for All Users

**Run this to fix all users at once:**

```sql
-- Fix admin users
UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.role = 'admin'
  AND u.tenant_id IS NULL
  AND sc.admin_username = u.username
  AND sc.status = 'Active';

-- Fix staff users (match to same center as their admin)
-- This assumes staff should be in the same center
UPDATE users 
SET tenant_id = (
  SELECT tenant_id 
  FROM sports_centers 
  WHERE status = 'Active' 
  LIMIT 1
)
WHERE role = 'staff'
  AND tenant_id IS NULL;
```

### Fix 5: Verify the Fix

After running the SQL, verify:

```sql
-- Should show NO rows with NULL tenant_id
SELECT 
  name,
  username,
  role,
  tenant_id
FROM users
WHERE tenant_id IS NULL
  AND is_active = true;
```

**Expected result**: 0 rows (empty result)

If you still see rows, they still have missing tenant_id.

## After Fixing Database

### Step 1: User Must Log Out and Log In Again

**IMPORTANT**: The tenant_id is loaded during login. After fixing the database:

1. User must **log out completely**
2. User must **log in again**
3. The correct tenant_id will now be loaded

### Step 2: Verify Data Loads

After logging in, check console for:
```
✅ Games loaded: 5
✅ Bookings loaded: 23
✅ Expenses loaded: 12
```

**If you see 0 for all**, the tenant_id fix didn't work properly.

### Step 3: Try Export Again

1. Go to Reports or Daily Report
2. Click Export Excel or Export PDF
3. Check console for debug info:
   ```
   📊 Export Excel - Debug Info:
   Total bookings in context: 23
   Total expenses in context: 12
   ```

**If counts are > 0**, exports should work!

## Common Scenarios

### Scenario 1: New Staff Account Created Without tenant_id

**Cause**: When admin creates a new staff account, the tenant_id might not be set automatically.

**Fix**:
```sql
-- Get admin's tenant_id
SELECT tenant_id FROM users WHERE role = 'admin' AND is_active = true LIMIT 1;

-- Apply to new staff (replace 'staff_username' and 'TENANT_ID')
UPDATE users
SET tenant_id = 'TENANT_ID_FROM_ABOVE'
WHERE username = 'staff_username';
```

### Scenario 2: Admin Account Created But No tenant_id

**Cause**: Admin user exists but wasn't linked to sports center.

**Fix**:
```sql
-- Link admin to their sports center
UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.username = sc.admin_username
  AND u.role = 'admin'
  AND sc.status = 'Active';
```

### Scenario 3: Data Shows for One User But Not Others

**Cause**: One user has tenant_id set, others don't.

**Check which users are OK:**
```sql
SELECT 
  name,
  username,
  CASE 
    WHEN tenant_id IS NULL THEN '❌ MISSING'
    ELSE '✅ OK'
  END as status,
  tenant_id
FROM users
WHERE is_active = true
ORDER BY role, name;
```

**Fix the missing ones** using Fix 1 or Fix 2 above.

## Prevention

### When Creating New Users via Admin Panel

Make sure the StaffAccounts component passes tenant_id:

Check `/components/admin/StaffAccounts.tsx` - the `addUser` function should include:
```typescript
await authService.addUser(
  {
    name: newUser.name,
    role: newUser.role,
    pin: newUser.pin,
  },
  tenantId  // <-- This must be passed!
);
```

### When Creating Users via SQL

Always include tenant_id:
```sql
INSERT INTO users (name, username, password_hash, role, pin, tenant_id, is_active)
VALUES (
  'Staff Name',
  'staff1',
  'password_hash_here',
  'staff',
  '1234',
  'YOUR_TENANT_ID',  -- Must include this!
  true
);
```

## Troubleshooting

### Export Still Doesn't Work After Fix

**1. Check console logs:**
   - Are bookings/expenses loaded?
   - Is tenant_id shown in logs?

**2. Hard refresh browser:**
   ```
   Windows: Ctrl + Shift + R
   Mac: Cmd + Shift + R
   ```

**3. Clear browser cache and cookies**

**4. Log out and log in again**

**5. Check database again:**
   ```sql
   SELECT * FROM users WHERE username = 'your_username';
   ```
   Verify tenant_id is not NULL

### Error: "No data to export" Even With Data

**Check filters:**
- In Admin Reports, you might have filters that exclude all data
- Click "Reset Filters" button
- Try export again

**Check date range:**
- In Staff Daily Report, you might be on a date with no data
- Try selecting a different date
- Or use "Date Range" mode

### Error Messages in Console

**"Cannot add booking without valid tenant_id"**
- User's tenant_id is not set
- Follow fixes above

**"RLS policy violation"**
- Database permissions issue
- Run `CORRECTED_RLS_FIX.sql`

**"PGRST116: No rows found"**
- The query returned no results
- This is normal if there's truly no data for that date/filter

## Quick Reference

### Must-Run SQL After Creating New Users

```sql
-- Ensure all active users have tenant_id
UPDATE users
SET tenant_id = (
  SELECT sc.tenant_id 
  FROM sports_centers sc
  WHERE sc.admin_username = (
    SELECT username FROM users WHERE role = 'admin' LIMIT 1
  )
  AND sc.status = 'Active'
  LIMIT 1
)
WHERE tenant_id IS NULL
  AND is_active = true;
```

### Check User Status

```sql
SELECT 
  name,
  username,
  role,
  CASE WHEN tenant_id IS NULL THEN '❌' ELSE '✅' END as has_tenant,
  tenant_id
FROM users
WHERE is_active = true;
```

### Get Your Tenant ID

```sql
SELECT tenant_id, center_name 
FROM sports_centers 
WHERE status = 'Active';
```

## Summary

✅ **Root cause**: Missing `tenant_id` in users table  
✅ **Detection**: Console logs show 0 bookings/expenses  
✅ **Fix**: Update users table with correct tenant_id via SQL  
✅ **Verification**: User must log out and log in again  
✅ **Prevention**: Always set tenant_id when creating users  

---

**After fixing, exports will work for ALL users!** 🎉
