# 📋 Export Troubleshooting - Quick Reference Card

## 🚨 Export Button Not Working?

### Quick Diagnosis (30 seconds)

1. **Open Console**: Press `F12` or `Ctrl+Shift+I`
2. **Click Export**: Click the export button
3. **Read the output**: Look for these patterns:

```
📊 Export Excel - Debug Info:
Total bookings in context: 0    ← If this is 0, you have a problem
Total expenses in context: 0     ← If this is 0, you have a problem
```

---

## 🔍 What the Numbers Mean

### ✅ WORKING (Data Loaded)
```
Total bookings in context: 23
Total expenses in context: 12
Filtered bookings: 23
Filtered expenses: 12
```
**Status**: Export should work  
**Action**: If it still doesn't work, check filters

---

### ❌ BROKEN (No Data Loaded)
```
Total bookings in context: 0
Total expenses in context: 0
Filtered bookings: 0
Filtered expenses: 0
```
**Status**: tenant_id missing in database  
**Action**: Run Fix SQL below

---

### ⚠️ FILTERED OUT (Data Exists But Excluded)
```
Total bookings in context: 23
Total expenses in context: 12
Filtered bookings: 0     ← Filters excluding all data
Filtered expenses: 0      ← Filters excluding all data
```
**Status**: Your filters are too restrictive  
**Action**: Clear filters or adjust date range

---

## 🛠️ Quick Fix (Copy & Paste)

### Step 1: Check Which Users Are Broken
```sql
SELECT 
  name,
  username,
  CASE WHEN tenant_id IS NULL THEN '❌' ELSE '✅' END as status
FROM users
WHERE is_active = true;
```

### Step 2: Fix All Broken Users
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

### Step 3: Users Re-Login
**⚠️ CRITICAL**: Users must **log out and log back in**. Refresh won't work!

---

## 📊 Common Error Messages

### Error: "No data loaded. This may indicate a tenant_id issue"
**Cause**: User's tenant_id is NULL in database  
**Fix**: Run Step 2 SQL above  
**After Fix**: User must re-login  

### Error: "No data matches the current filters"
**Cause**: Filters are excluding all data  
**Fix**: Click "Reset Filters" button  
**Or**: Adjust date range / game selection  

### Error: "No data for the selected date(s)"
**Cause**: No bookings/expenses exist for that date  
**Fix**: Try a different date or date range  

### Error: "No data to export for user [Name]"
**Cause**: Other staff have data, but not this user  
**Fix**: This is normal - staff only exports their own data  

---

## 🎯 Verification Checklist

After running the fix, verify:

- [ ] SQL shows all users have ✅ status
- [ ] User logged out completely  
- [ ] User logged back in  
- [ ] Console shows: `✅ Bookings loaded: X`  
- [ ] Console shows: `✅ Expenses loaded: X`  
- [ ] Export button works!  

---

## 🆘 Still Not Working?

### Check This SQL
```sql
-- Replace 'username_here' with actual username
SELECT 
  name,
  username,
  role,
  tenant_id,
  CASE 
    WHEN tenant_id IS NULL THEN 'PROBLEM: No tenant_id'
    ELSE 'OK'
  END as diagnosis
FROM users
WHERE username = 'username_here';
```

If tenant_id is NULL, run:
```sql
-- Get a valid tenant_id first
SELECT tenant_id FROM sports_centers WHERE status = 'Active' LIMIT 1;

-- Then update (replace both values)
UPDATE users
SET tenant_id = 'paste_tenant_id_from_above'
WHERE username = 'username_here';
```

---

## 📚 Full Documentation

For detailed guides:
- 🎯 `🎯_EXPORT_FIX_QUICK_START.md` - Quick 3-step process
- 🔧 `🔧_EXPORT_NOT_WORKING_FIX.md` - Complete troubleshooting
- 📊 `SQL_CHECK_EXPORT_ISSUES.sql` - Full diagnostic script

---

## ⚡ Emergency 1-Minute Fix

**If you just need it working NOW:**

```sql
-- Run this in Supabase SQL Editor
UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.role = 'admin'
  AND u.tenant_id IS NULL
  AND sc.admin_username = u.username
  AND sc.status = 'Active';

UPDATE users
SET tenant_id = (SELECT tenant_id FROM sports_centers WHERE status = 'Active' LIMIT 1)
WHERE role = 'staff' AND tenant_id IS NULL;
```

**Then**: Users log out + log in = FIXED! ✅

---

**Last Updated**: October 30, 2025  
**Works for**: Admin Reports & Staff Daily Report exports  
**Supports**: Excel & PDF exports
