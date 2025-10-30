# 🔐 Unified Login System

## Overview

The Sports Center Staff App now features a **unified login portal** that automatically identifies user types and redirects them to their respective dashboards.

## Key Features

✅ **Single Login Screen** - No more role selection
✅ **Automatic User Detection** - System identifies if you're a Super Admin, Admin, or Staff
✅ **Smart Redirect** - Automatically sends you to the correct dashboard
✅ **Simplified Experience** - Just enter credentials and go!

---

## How to Login

### 🔵 Super Admin
- **What to enter:** Your 6-digit PIN only
- **Where it takes you:** Super Admin Dashboard (Platform-wide management)
- **Example:** 
  - Username/PIN: `123456`
  - Password: _(leave empty, will be hidden automatically)_

### 🟡 Admin (Sports Center Manager)
- **What to enter:** Username + Password
- **Where it takes you:** Admin Dashboard (Your sports center management)
- **Example:**
  - Username/PIN: `admin_username`
  - Password: `your_password`

### 🟢 Staff
- **What to enter:** Username + Password
- **Where it takes you:** Staff Dashboard (Daily operations)
- **Example:**
  - Username/PIN: `staff_username`
  - Password: `your_password`

---

## How It Works Behind the Scenes

The system automatically tries to authenticate you in this order:

1. **Checks if you entered a 6-digit PIN** → Super Admin login
2. **Checks sports_centers table** → Admin login
3. **Checks users table** → Staff login

If credentials match any of these, you're logged in and redirected to the appropriate dashboard!

---

## Benefits

### For Users
- ✨ Faster login - no role selection needed
- ✨ Less confusion - just enter your credentials
- ✨ Cleaner interface - single, unified experience

### For Administrators
- 🔒 Same security as before
- 🔒 Proper tenant isolation maintained
- 🔒 All authentication rules still apply

---

## Error Messages

If login fails, you'll see:
- **"Invalid username/PIN or password"** - Credentials don't match any account
- **"Please enter your username or PIN"** - You forgot to enter the username field
- **"Please enter your password"** - You forgot to enter password (for Admin/Staff)

---

## Migration Notes

### What Changed?
- **Before:** Users selected their role first, then logged in
- **After:** Users just enter credentials, system detects role automatically

### What Stayed the Same?
- ✅ All user accounts remain unchanged
- ✅ All passwords/PINs remain unchanged
- ✅ All security policies remain unchanged
- ✅ All tenant isolation remains unchanged

### Backward Compatibility
- Old `LoginScreen` component still exists but is no longer used
- New `UnifiedLoginScreen` component is now the default
- All authentication methods (`authService.unifiedLogin`) handle all user types

---

## Technical Implementation

### New Authentication Method
```typescript
authService.unifiedLogin(usernameOrPin: string, passwordOrEmpty: string)
```

**Returns:**
- `user`: User object with details
- `userType`: 'super_admin' | 'admin' | 'staff'
- `tenantId`: Tenant ID for multi-tenant isolation

### Files Modified
- ✏️ `/lib/services/auth.service.ts` - Added `unifiedLogin` method
- ✏️ `/App.tsx` - Changed to use `UnifiedLoginScreen`
- ➕ `/components/auth/UnifiedLoginScreen.tsx` - New unified login component

### Files Preserved
- 📄 `/components/auth/LoginScreen.tsx` - Original login (for reference)
- 📄 All other authentication-related files unchanged

---

## Testing Instructions

### Test Super Admin Login
1. Enter: `123456` (your super admin PIN)
2. Click Sign In
3. Should redirect to → Super Admin Dashboard

### Test Admin Login
1. Enter username: Your admin username (set in Super Admin panel)
2. Enter password: Your admin password
3. Click Sign In
4. Should redirect to → Admin Dashboard for your center

### Test Staff Login
1. Enter username: Staff username (set by Admin)
2. Enter password: Staff password
3. Click Sign In
4. Should redirect to → Staff Dashboard

---

## Troubleshooting

### "Invalid username/PIN or password"
- ✓ Check that you're entering the correct credentials
- ✓ Super Admins: Ensure PIN is exactly 6 digits
- ✓ Admins: Ensure username/password were set in Sports Center Management
- ✓ Staff: Ensure username/password were set in Staff Accounts

### "Please enter your password" (when entering 6-digit PIN)
- This shouldn't happen - password field is hidden for 6-digit PINs
- If you see this, contact support

### Forgot Password
- **Super Admin:** Contact system administrator
- **Admin:** Ask Super Admin to reset in Sports Center Management
- **Staff:** Ask your Admin to reset in Staff Accounts

---

## Support

For additional help:
1. Check console logs for detailed authentication flow
2. Review `auth.service.ts` for authentication logic
3. Contact your system administrator

---

**Last Updated:** [Current Date]
**Version:** 2.0 - Unified Login System
