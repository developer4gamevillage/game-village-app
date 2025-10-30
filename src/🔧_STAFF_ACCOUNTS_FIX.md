# 🔧 Staff Accounts Migration Fix

## ⚠️ Error Fixed

**Original Error:**
```
ERROR: 23505: could not create unique index "unique_username_per_tenant"
DETAIL: Key (tenant_id, username)=(null, null) is duplicated.
```

**Root Cause:**
The original migration tried to create a unique constraint with `UNIQUE NULLS NOT DISTINCT`, which treats NULL values as equal. Your `users` table has multiple rows where both `tenant_id` and `username` are NULL, causing the duplicate key error.

**Solution:**
Use a **partial unique index** instead, which only enforces uniqueness for non-NULL values.

---

## ✅ What Was Fixed

### 1. **Handles Existing NULL Values**
Before creating the unique constraint, the fixed migration:
- Finds all users with NULL username
- Assigns temporary unique usernames (e.g., `user_123e4567...`)
- Prevents duplicate NULL errors

### 2. **Uses Partial Unique Index**
Instead of:
```sql
-- OLD (causes error):
ALTER TABLE users 
ADD CONSTRAINT unique_username_per_tenant 
UNIQUE NULLS NOT DISTINCT (tenant_id, username);
```

We use:
```sql
-- NEW (works correctly):
CREATE UNIQUE INDEX idx_unique_username_per_tenant 
ON users (tenant_id, username) 
WHERE username IS NOT NULL;
```

This allows:
- ✅ Multiple users with NULL username (legacy/admin users)
- ✅ Unique enforcement for staff with usernames
- ✅ No conflicts with existing data

---

## 🚀 How to Run the Fixed Migration

### Step 1: Open Supabase SQL Editor
1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**

### Step 2: Run the Fixed Migration
1. Open the file: **`SQL_MIGRATION_STAFF_ACCOUNTS_FIXED.sql`**
2. Copy the **ENTIRE** contents
3. Paste into the SQL Editor
4. Click **RUN** or press `Cmd/Ctrl + Enter`

### Step 3: Verify Success
You should see messages like:
```
NOTICE: Updated 5 users with NULL usernames
NOTICE: ✅ Staff Accounts Migration Complete!
NOTICE: 
NOTICE: What was added:
NOTICE: - username and password_hash columns to users table
NOTICE: - Partial unique index on username per tenant
NOTICE: - Helper functions for staff management
NOTICE: - Updated RLS policies
NOTICE: 
NOTICE: Database status:
NOTICE: - Total users: 15
NOTICE: - Users with NULL username: 0
```

---

## 📊 What Happens During Migration

### Before Migration:
```
users table:
┌─────┬───────────┬──────────┬──────┬──────────┐
│ id  │ tenant_id │ username │ role │ name     │
├─────┼───────────┼──────────┼──────┼──────────┤
│ 123 │ NULL      │ NULL     │ admin│ Admin1   │ ← Problem
│ 456 │ NULL      │ NULL     │ admin│ Admin2   │ ← Problem (duplicate NULL)
│ 789 │ tenant1   │ NULL     │ staff│ Staff1   │
└─────┴───────────┴──────────┴──────┴──────────┘
```

### During Migration:
1. **Step 1:** Add columns `username` and `password_hash`
2. **Step 2:** Create indexes
3. **Step 3:** Fix NULL values:
   ```
   ┌─────┬───────────┬──────────────┬──────┬──────────┐
   │ id  │ tenant_id │ username     │ role │ name     │
   ├─────┼───────────┼──────────────┼──────┼──────────┤
   │ 123 │ NULL      │ user_123     │ admin│ Admin1   │ ✅ Fixed
   │ 456 │ NULL      │ user_456     │ admin│ Admin2   │ ✅ Fixed
   │ 789 │ tenant1   │ user_789     │ staff│ Staff1   │ ✅ Fixed
   └─────┴───────────┴──────────────┴──────┴──────────┘
   ```
4. **Step 4:** Create partial unique index
5. **Step 5-7:** Create helper functions
6. **Step 8:** Update RLS policies

### After Migration:
- ✅ All users have unique usernames
- ✅ Unique constraint works correctly
- ✅ Can create new staff with username/password
- ✅ No duplicate key errors

---

## 🎯 Understanding the Fix

### Partial Unique Index Explained

**What it does:**
```sql
CREATE UNIQUE INDEX idx_unique_username_per_tenant 
ON users (tenant_id, username) 
WHERE username IS NOT NULL;
```

**Behavior:**
- ✅ Enforces uniqueness **only** when `username IS NOT NULL`
- ✅ Ignores rows where username is NULL
- ✅ Allows multiple NULL usernames (for admin users, legacy users)
- ✅ Prevents duplicate usernames within the same tenant

**Examples:**
```
✅ ALLOWED:
- tenant_id: NULL, username: NULL (admin user 1)
- tenant_id: NULL, username: NULL (admin user 2)
- tenant_id: tenant1, username: "john_staff"
- tenant_id: tenant2, username: "john_staff" (different tenant)

❌ NOT ALLOWED:
- tenant_id: tenant1, username: "john_staff"
- tenant_id: tenant1, username: "john_staff" (duplicate!)
```

---

## 🔍 Troubleshooting

### Error: "Updated 0 users with NULL usernames"
**This is normal!** It means:
- Your users table already has usernames for all users, OR
- You have no users yet

**Action:** Continue with migration - no issues.

### Error: "function does not exist"
**Cause:** Previous migration attempt partially succeeded.

**Solution:** Run the fixed migration again - it's idempotent (safe to run multiple times).

### Error: "relation does not exist"
**Cause:** The `users` table doesn't exist yet.

**Solution:** 
1. Run the main database setup first
2. Then run this migration

### Still Getting Unique Constraint Error?
**Cause:** The old constraint might still exist.

**Solution:** Run this first:
```sql
-- Drop old constraint if it exists
ALTER TABLE users DROP CONSTRAINT IF EXISTS unique_username_per_tenant;

-- Then run the fixed migration
```

---

## 📋 Verification Checklist

After running the migration, verify:

### 1. **Columns Exist**
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
  AND column_name IN ('username', 'password_hash');
```

Should return:
```
username     | text
password_hash| text
```

### 2. **Index Exists**
```sql
SELECT indexname 
FROM pg_indexes 
WHERE tablename = 'users' 
  AND indexname = 'idx_unique_username_per_tenant';
```

Should return:
```
idx_unique_username_per_tenant
```

### 3. **Functions Exist**
```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name IN (
  'verify_staff_password',
  'get_staff_count',
  'can_add_staff'
);
```

Should return:
```
verify_staff_password
get_staff_count
can_add_staff
```

### 4. **No NULL Usernames** (Optional)
```sql
SELECT COUNT(*) as null_username_count
FROM users
WHERE username IS NULL;
```

Should return:
```
null_username_count: 0
```
(Or a small number if you have admin users)

---

## 🎯 Next Steps After Migration

### 1. **Reload Your Application**
- Hard refresh: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)

### 2. **Test Staff Account Creation**
1. Login as Admin
2. Go to **Settings** → **Manage Staff Accounts**
3. Click **"Add Staff Account"**
4. Fill in details:
   - Name: "Test Staff"
   - Username: "test_staff"
   - Password: "Test123"
5. Click **"Create Account"**
6. ✅ Should succeed without errors

### 3. **Test Staff Login**
1. Logout
2. Select **"Staff"** role
3. Click **"Password"** tab
4. Enter:
   - Username: `test_staff`
   - Password: `Test123`
5. Click **"Sign In"**
6. ✅ Should login successfully

### 4. **Set Up Subscription Plans** (Super Admin)
1. Login as Super Admin
2. Go to **Subscriptions**
3. Create plans with `max_staff` limits:
   - Free: 3 staff
   - Pro: 10 staff
   - Enterprise: -1 (unlimited)
4. Assign plans to sports centers

---

## 🆚 Differences from Original Migration

### Original Migration (❌ Failed):
```sql
-- Used UNIQUE NULLS NOT DISTINCT
ALTER TABLE users 
ADD CONSTRAINT unique_username_per_tenant 
UNIQUE NULLS NOT DISTINCT (tenant_id, username);
```
**Problem:** Treats NULL as a value, causing duplicates error.

### Fixed Migration (✅ Works):
```sql
-- Uses partial unique index
CREATE UNIQUE INDEX idx_unique_username_per_tenant 
ON users (tenant_id, username) 
WHERE username IS NOT NULL;

-- Plus: Handles existing NULL values first
UPDATE users 
SET username = CONCAT('user_', id::TEXT)
WHERE username IS NULL;
```
**Solution:** 
- Only enforces uniqueness for non-NULL values
- Cleans up existing NULL values first

---

## 💡 Key Takeaways

### Why This Approach Works:
1. ✅ **Backward Compatible:** Admin users can still have NULL usernames
2. ✅ **Future Proof:** New staff accounts must have unique usernames
3. ✅ **Safe Migration:** Doesn't break existing data
4. ✅ **Flexible:** Supports both old (PIN) and new (username/password) auth

### Best Practices:
- ✅ Always handle existing data before adding constraints
- ✅ Use partial indexes for conditional uniqueness
- ✅ Make migrations idempotent (safe to run multiple times)
- ✅ Include verification steps in migrations

---

## 📞 Need Help?

### Common Questions:

**Q: Will this affect existing users?**
A: No. Existing admin/staff users continue to work. They just get auto-generated usernames.

**Q: Can I change the auto-generated usernames?**
A: Yes! Edit the staff account in Admin Dashboard and set a proper username.

**Q: Do I need to run the old migration first?**
A: No. Run **only** the fixed migration (`SQL_MIGRATION_STAFF_ACCOUNTS_FIXED.sql`).

**Q: What if I already ran the old migration?**
A: No problem. Run the fixed migration - it will clean up and fix any issues.

---

## ✅ Success Indicators

You'll know the migration worked when:

1. ✅ No errors in SQL Editor
2. ✅ See "Migration Complete!" message
3. ✅ Can create staff accounts in Admin Dashboard
4. ✅ Staff can login with username/password
5. ✅ Subscription limits are enforced

---

## 🎉 Ready to Go!

Your staff account management system should now be fully functional!

### Files to Use:
- ✅ **SQL_MIGRATION_STAFF_ACCOUNTS_FIXED.sql** - Run this in Supabase
- ✅ **STAFF_ACCOUNT_MANAGEMENT_COMPLETE.md** - Complete guide
- ✅ **STAFF_ACCOUNTS_VISUAL_GUIDE.md** - Visual walkthrough

### Files to Ignore:
- ❌ **SQL_MIGRATION_STAFF_ACCOUNTS.sql** - Old version with bug

---

**Need more help? Check the detailed guides or review the console logs for specific errors.**
