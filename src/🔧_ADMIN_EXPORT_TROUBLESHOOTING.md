# 🔧 ADMIN EXPORT - TROUBLESHOOTING GUIDE

## 🚨 Common Issues & Quick Fixes

---

## Issue 1: Admin Export Card Not Visible

### Symptom
```
I'm logged in as Admin but I don't see the gold "ADMIN" export card
```

### Diagnosis
1. Open browser console (F12)
2. Check: `console.log(currentUser?.role)`
3. Should show: `"super_admin"`

### Possible Causes & Fixes

#### Cause A: User role is not 'super_admin'
**Check Database:**
```sql
SELECT id, name, username, role 
FROM users 
WHERE username = 'your_admin_username';
```

**Expected**: `role = 'admin'` (converted to `'super_admin'` in app)

**Fix if role is wrong:**
```sql
UPDATE users 
SET role = 'admin' 
WHERE username = 'your_admin_username';
```

#### Cause B: currentUser not loaded
**Check Console**: Look for AppContext errors

**Fix**: Refresh page and log in again

#### Cause C: Component not re-rendering
**Fix**: Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)

---

## Issue 2: "No data available to export"

### Symptom
```
Clicked export button, got error:
"No data available to export. Please ensure data is loaded properly."
```

### Diagnosis
Open console and check:
```
Total bookings available: 0
Total expenses available: 0
```

### Possible Causes & Fixes

#### Cause A: Missing tenant_id
**Check Console**: Look for:
```
⚠️ CRITICAL: No tenant_id set for current user!
```

**Fix**: Add tenant_id to user
```sql
-- First, find your sports center tenant_id
SELECT id, name, tenant_id FROM sports_centers;

-- Then update your admin user
UPDATE users 
SET tenant_id = 'your-tenant-id-here' 
WHERE username = 'your_admin_username';
```

#### Cause B: No data in database
**Check Database:**
```sql
-- Check bookings
SELECT COUNT(*) FROM bookings WHERE tenant_id = 'your-tenant-id';

-- Check expenses  
SELECT COUNT(*) FROM expenses WHERE tenant_id = 'your-tenant-id';
```

**Fix**: Add some test data or ensure data exists

#### Cause C: RLS policies blocking access
**Check**: Look for 403 or PGRST errors in console

**Fix**: Ensure RLS policies allow admin access
```sql
-- Verify policies
SELECT * FROM pg_policies 
WHERE tablename IN ('bookings', 'expenses');
```

---

## Issue 3: Export Only Shows One Employee's Data

### Symptom
```
Clicked "Excel (All Data)" but exported file only has one staff member's records
```

### Diagnosis
Check exported Excel file:
- Open "Income (All Users)" sheet
- Look at "Created By" column
- Should show MULTIPLE names (John, Sarah, Mike, etc.)

### Possible Causes & Fixes

#### Cause: Used wrong export button
**Check**: Did you click the RIGHT button?

**Two Different Buttons:**
1. ✅ **Admin Card** → `Excel (All Data)` → Exports ALL
2. ❌ **Filter Section** → `Excel (Filtered)` → Exports filtered data

**Fix**: Click the export button in the gold ADMIN card at the TOP

#### Cause: All data created by one user
**Check Database:**
```sql
SELECT created_by, COUNT(*) 
FROM bookings 
WHERE tenant_id = 'your-tenant-id'
GROUP BY created_by;
```

**Result should show multiple staff:**
```
created_by | count
-----------+------
John       | 45
Sarah      | 38
Mike       | 29
```

**Fix**: If only one staff, that's correct — export is working

---

## Issue 4: Export Button is Disabled

### Symptom
```
The "Excel (All Data)" button is greyed out and I can't click it
```

### Diagnosis
Button is disabled when: `bookings.length === 0 && expenses.length === 0`

### Fix
See Issue 2 (No data available) above

---

## Issue 5: Staff Can See Admin Export

### Symptom
```
A staff member can see and click the Admin export card
```

### This is a SECURITY ISSUE!

### Check
1. What role is the staff user?
```sql
SELECT username, role FROM users WHERE username = 'staff_username';
```

2. Should be `role = 'staff'` NOT `'admin'`

### Fix
```sql
UPDATE users 
SET role = 'staff' 
WHERE username = 'staff_username' 
AND role = 'admin';
```

Then force logout and re-login

---

## Issue 6: Export Shows Wrong Total Count

### Symptom
```
Button shows: Excel (All Data) (247)
But exported file only has 150 records
```

### Diagnosis
Count mismatch between UI and export

### Possible Causes & Fixes

#### Cause A: Counting includes active bookings
**Check**: Button counts all bookings
**Export**: Only exports completed bookings

**Fix**: This is EXPECTED behavior
- Button count: `bookings.length` (includes active + completed)
- Export count: `bookings.filter(b => b.status === 'completed').length`

#### Cause B: Real-time subscription lag
**Fix**: Refresh page to reload data

---

## Issue 7: PDF Export Shows Blank Page

### Symptom
```
Clicked "PDF (All Data)", downloaded HTML file, but it's blank when opened
```

### Diagnosis
Browser compatibility issue

### Fix
1. Try different browser (Chrome recommended)
2. Check if HTML file downloaded (not PDF)
3. Open HTML file in browser
4. Press Ctrl+P (Cmd+P on Mac)
5. Select "Print to PDF"
6. Save as PDF

---

## Issue 8: Export Includes Test/Deleted Data

### Symptom
```
Export includes old test data or deleted records
```

### Diagnosis
Data not actually deleted from database

### Check Database
```sql
-- Check for unexpected data
SELECT * FROM bookings 
WHERE tenant_id = 'your-tenant-id'
AND (
  gameName LIKE '%test%' 
  OR created_by LIKE '%test%'
);
```

### Fix
```sql
-- Delete test data (BE CAREFUL!)
DELETE FROM bookings 
WHERE tenant_id = 'your-tenant-id'
AND gameName LIKE '%test%';

-- Or use soft delete approach
-- Add is_deleted column and filter exports
```

---

## Issue 9: Excel File Won't Open

### Symptom
```
Downloaded .xlsx file but Excel says "file is corrupted"
```

### Possible Causes & Fixes

#### Cause A: Download interrupted
**Fix**: Delete file and download again

#### Cause B: Browser extension blocking
**Fix**: Disable ad blockers, try different browser

#### Cause C: Antivirus blocking
**Fix**: Whitelist the download, disable antivirus temporarily

#### Cause D: Excel version incompatibility
**Fix**: Try opening in Google Sheets or LibreOffice

---

## Issue 10: Wrong Timezone in Exported Dates

### Symptom
```
Exported dates are off by 5-6 hours
```

### Diagnosis
Timezone conversion issue

### Fix
This is currently displaying in UTC/server timezone.

**Future Fix Needed**: Convert to local timezone in export:
```javascript
format(new Date(booking.date), 'MMM dd, yyyy', { timeZone: 'Asia/Kolkata' })
```

---

## 🔍 Diagnostic Console Commands

### Check Current User
```javascript
console.log(currentUser);
// Should show: { role: 'super_admin', name: '...', ... }
```

### Check Data Loaded
```javascript
console.log('Bookings:', bookings.length);
console.log('Expenses:', expenses.length);
// Should show non-zero numbers
```

### Check Tenant ID
```javascript
console.log('Tenant ID:', tenantId);
// Should show: 'abc-123-def-456' (not null, not 'super_admin')
```

### Force Re-export
```javascript
// In browser console, trigger export manually
exportAllDataToExcel();
```

---

## 🆘 Still Having Issues?

### Debug Mode: Enable Detailed Logging

The export functions already log to console:
```
👑 ADMIN EXPORT - Exporting ALL data (unrestricted)
Total bookings available: 187
Total expenses available: 60
Current user role: super_admin
✅ Admin export completed: admin_complete_export_2025-10-30.xlsx
```

### Check Console Logs

1. Open browser console (F12)
2. Click export button
3. Look for:
   - ✅ Green checkmarks = success
   - ⚠️ Yellow warnings = check this
   - ❌ Red errors = problem here

### Common Console Errors

#### Error: "currentUser is null"
```
Fix: Log out and log back in
```

#### Error: "Cannot read property 'role' of undefined"
```
Fix: User data not loaded, refresh page
```

#### Error: "PGRST" errors
```
Fix: Database/RLS policy issue, check Supabase
```

---

## 📞 Get Help

If none of these fixes work:

1. **Check Console**: Copy all error messages
2. **Check Database**: Run diagnostic SQL queries
3. **Check Browser**: Try different browser (Chrome/Firefox)
4. **Check Login**: Log out and log back in
5. **Check Role**: Verify user role is 'admin' in database

---

## ✅ Quick Diagnostic Checklist

Run through this checklist:

- [ ] User role is 'admin' in database
- [ ] User has valid tenant_id in database  
- [ ] Gold "ADMIN" card is visible on Reports screen
- [ ] Export buttons are enabled (not greyed out)
- [ ] Console shows "Total bookings available: X" where X > 0
- [ ] Console shows "Current user role: super_admin"
- [ ] Clicking export shows console message "👑 ADMIN EXPORT..."
- [ ] File downloads successfully
- [ ] File opens in Excel/Sheets
- [ ] "Created By" column shows multiple staff names
- [ ] Total counts match database counts

If ALL checkboxes are checked, your Admin Export is working correctly! ✅
