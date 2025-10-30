-- ═══════════════════════════════════════════════════════════════════════════════
-- SQL DIAGNOSTIC SCRIPT: Check Export Issues
-- ═══════════════════════════════════════════════════════════════════════════════
-- Run this script to diagnose why exports are not working for some users
-- ═══════════════════════════════════════════════════════════════════════════════

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- STEP 1: Check All Users and Their tenant_id Status
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SELECT 
  '👤 USER STATUS' as info,
  name,
  username,
  role,
  CASE 
    WHEN tenant_id IS NULL THEN '❌ MISSING - EXPORT WILL FAIL'
    ELSE '✅ OK - Export should work'
  END as tenant_status,
  CASE 
    WHEN is_active = true THEN '✅ Active'
    ELSE '❌ Inactive'
  END as active_status,
  tenant_id
FROM users
ORDER BY 
  CASE WHEN tenant_id IS NULL THEN 0 ELSE 1 END,  -- Show problems first
  role DESC,
  name;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- STEP 2: Count Users With Missing tenant_id
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SELECT 
  '📊 SUMMARY' as info,
  COUNT(*) as total_users,
  COUNT(CASE WHEN tenant_id IS NULL THEN 1 END) as users_missing_tenant_id,
  COUNT(CASE WHEN tenant_id IS NOT NULL THEN 1 END) as users_with_tenant_id,
  COUNT(CASE WHEN is_active = true AND tenant_id IS NULL THEN 1 END) as active_users_broken
FROM users;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- STEP 3: Get Available Tenant IDs from Sports Centers
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SELECT 
  '🏢 SPORTS CENTERS' as info,
  center_name,
  tenant_id,
  admin_username,
  status,
  CASE 
    WHEN status = 'Active' THEN '✅ Use this tenant_id'
    ELSE '⚠️ Inactive'
  END as recommendation
FROM sports_centers
ORDER BY status DESC, center_name;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- STEP 4: Show Problematic Users (Active but No tenant_id)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SELECT 
  '🚨 USERS THAT NEED FIXING' as problem,
  name,
  username,
  role,
  'Run FIX below for this user →' as action
FROM users
WHERE is_active = true
  AND tenant_id IS NULL;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- DIAGNOSTIC COMPLETE
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/*
═══════════════════════════════════════════════════════════════════════════════
INTERPRETATION OF RESULTS:
═══════════════════════════════════════════════════════════════════════════════

✅ GOOD: All users have "✅ OK - Export should work" in tenant_status column
   → Exports will work for everyone

❌ PROBLEM: Some users show "❌ MISSING - EXPORT WILL FAIL"
   → These users cannot export data
   → These users cannot see any bookings/expenses
   → Run the FIX script below

═══════════════════════════════════════════════════════════════════════════════
FIX SCRIPT - Run this if any users are missing tenant_id:
═══════════════════════════════════════════════════════════════════════════════
*/

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- OPTION 1: Fix Admin Users Automatically
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- This links admin users to their sports center based on username match

UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.role = 'admin'
  AND u.tenant_id IS NULL
  AND sc.admin_username = u.username
  AND sc.status = 'Active';

-- After running, check result:
SELECT 
  'After Fix - Admin Users' as status,
  name, 
  username,
  tenant_id
FROM users
WHERE role = 'admin';

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- OPTION 2: Fix Staff Users Automatically
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- This assigns staff users to the first active sports center
-- (Assumes you only have one active center, or all staff belong to same center)

UPDATE users
SET tenant_id = (
  SELECT tenant_id 
  FROM sports_centers 
  WHERE status = 'Active' 
  LIMIT 1
)
WHERE role = 'staff'
  AND tenant_id IS NULL;

-- After running, check result:
SELECT 
  'After Fix - Staff Users' as status,
  name, 
  username,
  tenant_id
FROM users
WHERE role = 'staff';

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- OPTION 3: Fix Specific User Manually
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Use this if you want to assign a specific user to a specific tenant

-- First, get the tenant_id from sports_centers (from STEP 3 above)
-- Then run this, replacing the values:

/*
UPDATE users
SET tenant_id = 'YOUR_TENANT_ID_HERE'  -- Replace with actual tenant_id
WHERE username = 'staff_username_here';  -- Replace with actual username
*/

-- Example:
/*
UPDATE users
SET tenant_id = 'abc123-def456-ghi789-jkl012'
WHERE username = 'staff1';
*/

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- OPTION 4: Fix ALL Users at Once (Comprehensive)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Use this to fix everything in one go

-- Fix admin users first
UPDATE users u
SET tenant_id = sc.tenant_id
FROM sports_centers sc
WHERE u.role = 'admin'
  AND u.tenant_id IS NULL
  AND sc.admin_username = u.username
  AND sc.status = 'Active';

-- Then fix staff users
UPDATE users
SET tenant_id = (
  SELECT tenant_id 
  FROM sports_centers 
  WHERE status = 'Active' 
  LIMIT 1
)
WHERE role = 'staff'
  AND tenant_id IS NULL;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- FINAL VERIFICATION - Run this after fixing
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SELECT 
  '✅ FINAL CHECK - Should see NO rows' as result,
  name,
  username,
  role
FROM users
WHERE is_active = true
  AND tenant_id IS NULL;

-- Expected: 0 rows returned
-- If you see any rows, those users still need fixing

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- AFTER RUNNING THE FIX:
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/*
1. ✅ All users must LOG OUT completely
2. ✅ All users must LOG IN again
3. ✅ The tenant_id will now be loaded correctly
4. ✅ Exports will work!

Note: Simply refreshing the page is NOT enough. 
      Users MUST log out and log back in.
*/

-- ═══════════════════════════════════════════════════════════════════════════════
-- END OF DIAGNOSTIC SCRIPT
-- ═══════════════════════════════════════════════════════════════════════════════
