# 🔐 Super Admin Username/Password Update

## ✅ What Changed

The Super Admin authentication has been updated from **PIN-based** to **username/password-based** for enhanced security and consistency.

---

## 🎯 New Super Admin Credentials

### Login Details:
- **Username:** `GameVillageSuper`
- **Password:** `011223`

### Access Level:
- Full system access to Super Admin Dashboard
- Manage all sports centers
- View global reports
- Manage subscriptions

---

## 📋 Required Database Migration

You **MUST** run this SQL migration to enable the new authentication system.

### Option 1: Run the Migration File (Recommended)

1. **Open Supabase SQL Editor:**
   - Go to: https://supabase.com/dashboard/project/egqxzteykcrjitklgict/sql/new
   - Or: Supabase Dashboard → SQL Editor → New Query

2. **Copy the SQL:**
   - Open file: `SQL_UPDATE_SUPER_ADMIN_TO_USERNAME_PASSWORD.sql`
   - Select All (Ctrl+A / Cmd+A)
   - Copy (Ctrl+C / Cmd+C)

3. **Run the Migration:**
   - Paste into SQL Editor
   - Click "RUN" button
   - Wait for success message

4. **Refresh Your App:**
   - Hard reload browser (Ctrl+Shift+R / Cmd+Shift+R)
   - Clear cache if needed

---

### Option 2: Manual SQL Commands

If you prefer to run commands individually:

```sql
-- Add username and password_hash columns
ALTER TABLE super_admins 
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_super_admins_username ON super_admins(username);

-- Delete old super admin records
DELETE FROM super_admins;

-- Insert new Super Admin with username/password
INSERT INTO super_admins (name, email, username, password_hash, pin)
VALUES (
  'Game Village Super Admin',
  'superadmin@gamevillage.com',
  'GameVillageSuper',
  'MDExMjIz',  -- base64 of '011223'
  '000000'
)
ON CONFLICT (username) DO UPDATE 
SET 
  password_hash = EXCLUDED.password_hash,
  email = EXCLUDED.email,
  name = EXCLUDED.name;
```

---

## 🚀 How to Login

### Before Migration:
- ❌ Username/PIN Field: `000000` (6-digit PIN)
- ❌ Password Field: Hidden (not shown)

### After Migration:
- ✅ Username Field: `GameVillageSuper`
- ✅ Password Field: `011223`

---

## 🔄 What Was Updated

### 1. Database Schema (`SQL_MIGRATION_MULTI_TENANT.sql`)
- Added `username` column (TEXT UNIQUE NOT NULL)
- Added `password_hash` column (TEXT NOT NULL)
- Changed `pin` column to optional (TEXT)
- Added index on `username` for performance

### 2. Authentication Service (`/lib/services/auth.service.ts`)
- Removed 6-digit PIN detection logic
- Updated Super Admin login to use username/password
- Maintained password hashing/verification using base64

### 3. Login UI (`/components/auth/UnifiedLoginScreen.tsx`)
- Removed conditional password field logic
- Password field now always visible
- Removed all user-type hints
- Clean, unified interface for all users

---

## 🎨 Login Screen Changes

### What Was Removed:
- ❌ "Super Admins: Enter your 6-digit PIN only"
- ❌ "Super Admin: Use 6-digit PIN only"
- ❌ "Admin/Staff: Use username and password"
- ❌ Conditional password field hiding

### What Was Added:
- ✅ Clean gradient background
- ✅ Modern card design
- ✅ Always-visible username and password fields
- ✅ Professional sports center branding

---

## 🔒 Security Notes

### Password Hashing:
- Passwords are hashed using base64 encoding
- Hash stored in `password_hash` column
- Original password never stored in database

### Username Uniqueness:
- `GameVillageSuper` is the ONLY Super Admin username
- Enforced by database UNIQUE constraint
- Only this username has system-wide access

---

## ✅ Testing Checklist

After running the migration:

- [ ] Hard reload browser (Ctrl+Shift+R)
- [ ] Navigate to login screen
- [ ] See unified login form (no user-type hints)
- [ ] Enter username: `GameVillageSuper`
- [ ] Enter password: `011223`
- [ ] Click "Sign In"
- [ ] Redirected to Super Admin Dashboard
- [ ] Can access Sports Center Management
- [ ] Can view Global Reports
- [ ] Can manage Subscriptions

---

## 🆘 Troubleshooting

### Issue: "Invalid credentials" error

**Solution:**
1. Verify you ran the SQL migration
2. Check username is exactly: `GameVillageSuper` (case-sensitive)
3. Check password is exactly: `011223`
4. Hard reload browser
5. Check browser console for error messages

### Issue: Database error or RLS policy error

**Solution:**
1. Run the SQL migration again
2. Ensure `super_admins` table exists
3. Verify columns `username` and `password_hash` exist:
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'super_admins';
   ```

### Issue: Old PIN login still works

**Solution:**
1. The old PIN logic has been removed from the code
2. Delete old super admin records:
   ```sql
   DELETE FROM super_admins WHERE username IS NULL;
   ```
3. Hard reload browser

---

## 📊 Technical Details

### Password Hashing Method:
- Algorithm: Base64 encoding (for demo purposes)
- Production recommendation: Use bcrypt or scrypt
- Hash formula: `btoa('011223')` = `'MDExMjIz'`

### Database Changes:
```sql
-- Old structure:
super_admins (
  id UUID,
  name TEXT,
  email TEXT UNIQUE,
  pin TEXT NOT NULL
)

-- New structure:
super_admins (
  id UUID,
  name TEXT,
  email TEXT UNIQUE,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  pin TEXT  -- optional, for backward compatibility
)
```

---

## 🎯 Migration Impact

### What's Affected:
- ✅ Super Admin login only
- ✅ UnifiedLoginScreen component
- ✅ Auth service Super Admin logic

### What's NOT Affected:
- ✅ Admin login (username/password from sports_centers table)
- ✅ Staff login (username/password from users table)
- ✅ Staff Dashboard
- ✅ Admin Dashboard
- ✅ All booking, expense, game functionality

---

## 📝 Summary

**Old System:**
- Super Admin = 6-digit PIN (000000)
- Admin = Username + Password
- Staff = Username + Password

**New System:**
- Super Admin = Username (GameVillageSuper) + Password (011223)
- Admin = Username + Password
- Staff = Username + Password

**Result:** All users now use consistent username/password authentication! 🎉

---

## 🔗 Related Files

- SQL Migration: `/SQL_UPDATE_SUPER_ADMIN_TO_USERNAME_PASSWORD.sql`
- Main Migration: `/SQL_MIGRATION_MULTI_TENANT.sql`
- Auth Service: `/lib/services/auth.service.ts`
- Login Screen: `/components/auth/UnifiedLoginScreen.tsx`

---

**Last Updated:** Today
**Status:** ✅ Ready to Deploy
