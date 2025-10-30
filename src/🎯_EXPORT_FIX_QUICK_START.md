# 🎯 Export Not Working? Quick Start Fix

## The Problem

Export buttons (Excel/PDF) work for one account but not others.

## The Cause

**Users are missing `tenant_id` in the database.**

Without `tenant_id`, the app cannot load any data, so there's nothing to export.

## Quick Fix (3 Steps)

### Step 1: Run Diagnostic

Go to Supabase → SQL Editor → Paste and Run:

```sql
SELECT 
  name,
  username,
  role,
  CASE 
    WHEN tenant_id IS NULL THEN '❌ BROKEN'
    ELSE '✅ WORKING'
  END as export_status,
  tenant_id
FROM users
WHERE is_active = true;
```

**Look for users with "❌ BROKEN"** - these are the problem accounts.

### Step 2: Run the Fix

In Supabase SQL Editor, run:

```sql
-- Fix admin users
UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.role = 'admin'
  AND u.tenant_id IS NULL
  AND sc.admin_username = u.username
  AND sc.status = 'Active';

-- Fix staff users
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

### Step 3: Users Must Re-Login

**CRITICAL**: After running the fix:

1. All affected users must **log out**
2. Then **log in again**
3. Don't just refresh - must fully log out/in

## Verify It Works

After re-login:

1. Open browser console (F12)
2. Look for:
   ```
   ✅ Bookings loaded: 23
   ✅ Expenses loaded: 12
   ```

3. Try export - should work now!

## Still Not Working?

### Check Console When Clicking Export

You'll see helpful debug info:
```
📊 Export Excel - Debug Info:
Total bookings in context: 23  ← Should be > 0
Total expenses in context: 12   ← Should be > 0
```

If both are still 0, run this SQL to check:

```sql
-- Verify the user has tenant_id
SELECT name, username, tenant_id 
FROM users 
WHERE username = 'YOUR_USERNAME';
```

tenant_id should NOT be NULL.

## Common Issues

### Issue: "No data to export" even after fix

**Solution**: User didn't log out and log back in. The tenant_id is loaded during login, so refresh won't work.

### Issue: Fix didn't update any rows

**Solution**: Get tenant_id manually:

```sql
-- Get your tenant_id
SELECT tenant_id FROM sports_centers WHERE status = 'Active';

-- Apply to user (replace values)
UPDATE users
SET tenant_id = 'paste_tenant_id_here'
WHERE username = 'username_here';
```

### Issue: Multiple sports centers, which tenant_id to use?

**Solution**: Each user should be assigned to their specific center:

```sql
-- For Center A users
UPDATE users
SET tenant_id = 'center_a_tenant_id'
WHERE username IN ('staff1', 'staff2', 'admin1');

-- For Center B users
UPDATE users
SET tenant_id = 'center_b_tenant_id'
WHERE username IN ('staff3', 'staff4', 'admin2');
```

## Prevention

When creating new users, always set tenant_id:

```sql
INSERT INTO users (name, username, password_hash, role, pin, tenant_id, is_active)
VALUES (
  'New Staff',
  'staff5',
  'hash_here',
  'staff',
  '1234',
  'YOUR_TENANT_ID',  -- Must include!
  true
);
```

## Full Documentation

For detailed information, see:
- 📖 `🔧_EXPORT_NOT_WORKING_FIX.md` - Complete diagnostic guide
- 📊 `SQL_CHECK_EXPORT_ISSUES.sql` - Full diagnostic SQL script

---

**Quick Summary:**
1. Run diagnostic SQL
2. Run fix SQL
3. Users log out and log in again
4. Exports work! ✅
