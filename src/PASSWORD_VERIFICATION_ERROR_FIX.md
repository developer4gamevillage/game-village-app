# Password Verification Error - Troubleshooting Guide

## Error Message
```
[Auth] Password verification failed
```

## What This Error Means

This error occurs when an **Admin** tries to log in with their username and password, but the password they entered doesn't match the stored password hash in the database.

## Important: This is NOT Related to Settings Changes

The recent changes to the Settings component (allowing existing PIN display before reset) **only affect Staff user PIN management** in the Admin Panel. They do **NOT** affect Admin login with username/password.

This error is specifically about **Admin login authentication**, not Staff user management.

---

## Common Causes & Solutions

### 1. Incorrect Password Being Entered
**Cause:** The admin is entering the wrong password.

**Solution:**
- Double-check you're entering the correct password
- Check for caps lock
- Ensure there are no extra spaces before or after the password

### 2. Password Was Never Set
**Cause:** The sports center was created, but no password was set for the admin.

**Solution:**
The Super Admin needs to set/reset the password in the **Sports Center Management** screen:

1. Log in as Super Admin
2. Go to "Sports Center Management"
3. Find the sports center
4. Click "Edit" or "View Details"
5. Set a new password in the "Reset Credentials" section
6. Save changes
7. The admin can now log in with the new password

### 3. Password Hash Is Missing in Database
**Cause:** The `admin_password_hash` column in the `sports_centers` table is null or empty.

**Solution:**
Run this SQL in Supabase Dashboard → SQL Editor to check:

```sql
-- Check if password hash exists
SELECT 
  center_name,
  admin_username,
  admin_password_hash,
  CASE 
    WHEN admin_password_hash IS NULL THEN 'PASSWORD NOT SET'
    WHEN admin_password_hash = '' THEN 'PASSWORD EMPTY'
    ELSE 'PASSWORD EXISTS'
  END as password_status
FROM sports_centers
WHERE status = 'Active';
```

If password is not set, use the Super Admin panel to reset it.

---

## How Admin Authentication Works

1. Admin enters username and password on login screen
2. System looks up the sports center by `admin_username`
3. System retrieves the stored `admin_password_hash` from the database
4. System hashes the entered password and compares it to the stored hash
5. If they match → login succeeds
6. If they don't match → "Password verification failed" error

---

## Quick Fix Steps

### For Admins Who Forgot Password:

1. Contact your Super Admin
2. Ask them to reset your password in Sports Center Management
3. They will provide you with a new password
4. Log in with your username and the new password

### For Super Admins:

1. Log in to Super Admin panel
2. Navigate to "Sports Center Management"
3. Find the center that's having login issues
4. Click to edit/view the center details
5. In the "Reset Credentials" section:
   - Enter a new password
   - Click "Reset Credentials"
6. Inform the admin of their new password

---

## How to Verify the Fix

After resetting the password:

1. Go to the login screen
2. Select "Admin" role
3. Enter the username
4. Enter the NEW password
5. Click "Sign In"

You should now be able to log in successfully.

---

## Technical Details

### Password Hashing
- The app uses simple base64 encoding for demo purposes
- In production, you should use proper bcrypt/scrypt hashing
- Password hashes are stored in `sports_centers.admin_password_hash`

### Related Files
- `/lib/services/auth.service.ts` - Authentication logic
- `/components/auth/LoginScreen.tsx` - Login UI
- `/components/super-admin/SportsCenterManagement.tsx` - Password reset UI

---

## Still Having Issues?

Check the browser console for detailed error messages:

1. Open browser Developer Tools (F12)
2. Go to "Console" tab
3. Try logging in
4. Look for messages starting with `[Auth]`

The console will show:
- Which username is being attempted
- Whether the center was found
- Whether password hash exists
- Why verification failed

---

## Summary

✅ **This error is about Admin login, not Staff management**  
✅ **The Settings changes did NOT cause this error**  
✅ **Solution: Have Super Admin reset the password in Sports Center Management**  
✅ **Admin can then log in with the new password**
