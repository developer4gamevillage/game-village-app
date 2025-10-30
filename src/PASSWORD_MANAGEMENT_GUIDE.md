# 🔐 Complete Password Management Guide

## Overview
The Sports Center Staff App now has comprehensive password management for both Admin and Staff users.

---

## 👨‍💼 For Admin Users

### Change Your Own Password
**Location:** Admin Dashboard → Settings → "My Password" Section

**Steps:**
1. Click on **Settings** in the bottom navigation
2. Find the **"My Password"** card at the top
3. Click **"Change My Password"** button
4. Enter:
   - Current Password (required for verification)
   - New Password (minimum 6 characters)
   - Confirm New Password
5. Click **"Save Changes"**

**Features:**
- ✅ Requires old password verification
- ✅ Shows/hides password with eye icon
- ✅ Real-time password match validation
- ✅ Prevents using same password as current

### Manage Staff Passwords
**Location:** Admin Dashboard → Settings → "Staff Members" Section

**Steps:**
1. Find the staff member in the list
2. Click the **lock icon** next to their name
3. Enter:
   - Old Password (the staff member's current password)
   - New Password
   - Confirm Password
4. Click **"Save Changes"**

**Note:** This requires knowing the staff member's current password for security.

---

## 👤 For Staff Users

### Change Your Own Password
**Location:** Staff Dashboard → Profile → "Security" Section

**Steps:**
1. Click on **Profile** in the bottom navigation
2. Find the **"Security"** card
3. Click **"Change My Password"** button
4. Enter:
   - Current Password (required for verification)
   - New Password (minimum 6 characters)
   - Confirm New Password
5. Click **"Save Changes"**

**Features:**
- ✅ Requires old password verification
- ✅ Shows/hides password with eye icon
- ✅ Real-time password match validation
- ✅ Prevents using same password as current

---

## 🦸 For Super Admin

### Reset Admin Password
**Location:** Super Admin Dashboard → Sports Center Management → View Center

**Steps:**
1. Click on **Sports Center Management**
2. Find the center and click to view details
3. Click **"Edit Credentials"** button (key icon)
4. The system shows the **current password** (decoded)
5. You can:
   - View the current password
   - Set a new username
   - Set a new password
6. Click **"Save Changes"**

**Super Powers:**
- ✅ Can see the current password
- ✅ Can reset password without knowing old one
- ✅ Can change username
- ✅ Immediately effective

### Reset Staff Password
**Location:** Admin must reset it (Super Admin manages admins only)

The Admin of each center manages their own staff passwords.

---

## 🔒 Password Requirements

### All Users
- ✅ **Minimum Length:** 6 characters
- ✅ **Case Sensitive:** Uppercase and lowercase matter
- ✅ **No Special Requirements:** Any characters allowed
- ✅ **Must be Different:** New password must differ from current

### Security Features
- ✅ Passwords are hashed (base64 in demo - use bcrypt in production)
- ✅ Old password verification required (except Super Admin)
- ✅ Password confirmation matching
- ✅ Secure storage in database
- ✅ Never displayed in plain text (except Super Admin view)

---

## ❌ Troubleshooting

### "Current password is incorrect"
- ✅ Double-check you're typing the right password
- ✅ Check if Caps Lock is on
- ✅ Ensure you're using your CURRENT password, not an old one

### "Passwords do not match"
- ✅ Make sure New Password and Confirm Password are identical
- ✅ Check for extra spaces

### "Password must be at least 6 characters"
- ✅ Make your password longer
- ✅ Use a mix of letters, numbers, symbols for security

### Forgot Password - Admin
1. Contact your Super Admin
2. They can view/reset your password in Sports Center Management
3. They'll give you the new password
4. Log in and change it to something you'll remember

### Forgot Password - Staff
1. Contact your Admin (Sports Center manager)
2. They can reset your password in Settings → Staff Members
3. They'll give you the new password
4. Log in and change it in Profile → Security

---

## 🎯 Best Practices

### For Admins
1. ✅ Change password regularly (monthly recommended)
2. ✅ Use strong, unique passwords
3. ✅ Don't share your password
4. ✅ Keep a secure record of staff passwords
5. ✅ Reset staff passwords if they forget them

### For Staff
1. ✅ Change password when first created by Admin
2. ✅ Use a memorable but secure password
3. ✅ Don't share your password
4. ✅ Change password if you suspect it's compromised
5. ✅ Contact Admin if you forget it

### For Super Admins
1. ✅ Only reset passwords when requested
2. ✅ Verify identity before resetting
3. ✅ Document password resets
4. ✅ Encourage centers to use strong passwords
5. ✅ Review security regularly

---

## 📊 UI Locations Summary

| User Type | Change Own Password | Manage Others |
|-----------|-------------------|---------------|
| **Super Admin** | N/A (PIN-based login) | Sports Center Management → Edit Credentials |
| **Admin** | Settings → My Password | Settings → Staff Members → Lock Icon |
| **Staff** | Profile → Security | Cannot manage others |

---

## 🔄 Password Change Flow

### Self-Service (Admin/Staff)
```
1. User clicks "Change My Password"
2. Enters current password ✅ Verified
3. Enters new password ✅ Validated
4. Confirms new password ✅ Matched
5. Password updated in database
6. Success notification
7. Use new password next login
```

### Super Admin Reset (Admin Only)
```
1. Super Admin views center
2. Clicks "Edit Credentials"
3. Sees current password
4. Enters new password
5. Confirms new password
6. Password updated immediately
7. Admin uses new password next login
```

### Admin Reset (Staff Only)
```
1. Admin opens staff management
2. Clicks lock icon for staff
3. Enters staff's old password ✅ Verified
4. Enters new password
5. Confirms new password
6. Password updated
7. Admin informs staff of new password
8. Staff uses new password next login
```

---

## 🚨 Security Notes

### Current Implementation (Demo)
- Uses **base64** encoding for password hashing
- Suitable for **demonstration** purposes only
- **NOT PRODUCTION-READY** for handling sensitive data

### Production Recommendations
1. Replace base64 with **bcrypt** or **scrypt**
2. Add **salt** to password hashing
3. Implement **password complexity** requirements
4. Add **rate limiting** for login attempts
5. Enable **two-factor authentication**
6. Log **password change events**
7. Add **password expiration** policies
8. Implement **password history** (prevent reuse)

---

## ✅ Features Implemented

- ✅ Admin self-service password change
- ✅ Staff self-service password change
- ✅ Admin can change staff passwords
- ✅ Super Admin can reset admin passwords
- ✅ Old password verification (except Super Admin)
- ✅ Password strength validation
- ✅ Password confirmation matching
- ✅ Show/hide password toggles
- ✅ Helpful error messages
- ✅ Success notifications
- ✅ Secure password storage
- ✅ Real-time validation feedback

---

## 📝 Support

If you encounter any issues with password management:

1. **Check this guide** for your user type
2. **Read error messages** carefully - they provide specific guidance
3. **Contact the appropriate admin** level:
   - Staff → Contact your Center Admin
   - Admin → Contact Super Admin
   - Super Admin → Check database and logs

---

**Last Updated:** January 2025  
**Version:** 2.0  
**System:** Sports Center Staff App
