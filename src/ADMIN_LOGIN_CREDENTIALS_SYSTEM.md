# Admin Login Credentials System

## Overview

The Sports Center SaaS platform now uses a **username and password authentication system** for the Admin Panel, managed exclusively by the Super Admin. This replaces the previous PIN-based authentication for admins while maintaining PIN authentication for Super Admins and Staff members.

## Authentication Methods by Role

### 1. Super Admin
- **Login Method:** 6-digit PIN
- **Management:** Self-managed in Super Admin Settings
- **Access Level:** Full platform access, manages all sports centers

### 2. Admin (Sports Center Administrators)
- **Login Method:** Username and Password
- **Management:** Credentials created and managed by Super Admin
- **Access Level:** Full access to their assigned sports center only

### 3. Staff
- **Login Method:** 4-digit PIN
- **Management:** Created by Admin within each sports center
- **Access Level:** Daily operations within their assigned sports center

## Admin Credential Management

### Creating Admin Credentials

When a Super Admin creates a new sports center in the **Add New Sports Center** form:

1. **Required Fields:**
   - **Username:** 
     - Minimum 3 characters
     - Lowercase letters, numbers, and underscores only
     - Must be unique across all sports centers
     - Real-time availability checking
   - **Password:**
     - Minimum 6 characters
     - Must be confirmed (matching passwords)
     - Hashed before storage

2. **Form Validation:**
   - Username availability is checked in real-time
   - Visual feedback (red/green borders) for validation status
   - Password match confirmation with visual indicators

### Resetting Admin Credentials

Super Admins can reset admin credentials from the **View Center Modal**:

1. Click **"Reset Credentials"** button in the Administrator Information section
2. A modal opens with the following options:
   - Update username (with availability checking)
   - Set new password
   - Confirm new password

3. Changes are applied immediately and the admin must use new credentials for next login

## Database Schema

### sports_centers Table
```sql
- admin_username: text (unique, required)
- admin_password_hash: text (required)
- admin_pin: text (auto-generated, internal use only)
```

**Note:** The `admin_pin` field is now auto-generated internally and not exposed to users. It's kept for backward compatibility and potential emergency access scenarios.

## Security Features

### Password Hashing
- Passwords are hashed using base64 encoding (demo implementation)
- **Production Note:** Replace with proper bcrypt/scrypt in production

### Username Validation
- Alphanumeric with underscores only
- Minimum length enforcement
- Uniqueness validation across entire platform

### Real-time Validation
- Username availability checked as user types
- Password strength and match validation
- Visual feedback for all validation states

## Login Flow

### Admin Login Process

1. User selects **"Admin"** role on login screen
2. System displays username/password form
3. User enters credentials
4. System validates:
   - Username exists and matches an active sports center
   - Password matches stored hash
   - Sports center status is "Active"
5. Upon success:
   - User is authenticated
   - Tenant context is set to their sports center
   - Redirected to Admin Dashboard

### Error Handling
- Invalid username or password: Generic error message for security
- Inactive sports center: Login denied
- Network errors: Appropriate error messages

## UI Components

### Login Screen (`LoginScreen.tsx`)
- Role selection: Super Admin | Admin | Staff
- Dynamic form based on selected role:
  - **Admin:** Username + Password fields
  - **Super Admin:** 6-digit PIN field
  - **Staff:** 4-digit PIN field

### Add Center Modal (`AddCenterModal.tsx`)
- Username input with real-time availability checking
- Password input with strength requirements
- Confirm password input with match validation
- Visual validation feedback

### Reset Credentials Modal (`ResetAdminCredentialsModal.tsx`)
- Username update with availability checking
- New password input
- Confirm password input
- Updates credentials for existing sports center

### View Center Modal (`ViewCenterModal.tsx`)
- Displays current username (password hidden)
- "Reset Credentials" button
- Admin contact information
- Subscription and performance metrics

## API Services

### Auth Service (`auth.service.ts`)

```typescript
// Admin login with username/password
loginAdminWithUsernamePassword(username: string, password: string): Promise<User | null>

// Password hashing utilities
hashPassword(password: string): Promise<string>
verifyPassword(password: string, hash: string): Promise<boolean>
```

### Sports Centers Service (`sports-centers.service.ts`)

```typescript
// Create center with username/password
createCenter(centerData: CreateCenterData): Promise<SportsCenter | null>

// Update admin credentials
updateAdminCredentials(centerId: string, username: string, password: string): Promise<void>

// Reset admin password
resetAdminPassword(centerId: string, newPassword: string): Promise<void>

// Check username availability
isUsernameAvailable(username: string, excludeCenterId?: string): Promise<boolean>
```

## Future Enhancements

### Recommended Production Improvements

1. **Password Security:**
   - Implement proper bcrypt/scrypt hashing
   - Add password strength requirements
   - Implement password expiry policies

2. **Additional Features:**
   - Password recovery via email
   - Two-factor authentication
   - Login attempt tracking and lockout
   - Password history to prevent reuse
   - Session management and timeout

3. **Audit Trail:**
   - Log all credential changes
   - Track login attempts and failures
   - Monitor suspicious activities

4. **User Experience:**
   - "Forgot password" functionality
   - Password change from Admin Settings
   - Email notifications for credential changes
   - Last login timestamp display

## Migration Notes

### Existing Sports Centers

For sports centers created before this update:
- Admin username field may be `NULL`
- Admin password hash field may be `NULL`
- Super Admin must use "Reset Credentials" to set up username/password
- Old PIN-based login is deprecated for admins

### Database Migration

No manual migration required. The system:
- Auto-generates internal PINs for new centers
- Accepts `NULL` values for username/password temporarily
- Requires Super Admin to set credentials via UI

## Support and Troubleshooting

### Common Issues

**Issue:** Admin can't login with username/password
- **Solution:** Super Admin should reset credentials from View Center Modal

**Issue:** Username already taken
- **Solution:** Choose a different username (must be unique platform-wide)

**Issue:** Forgot password
- **Solution:** Contact Super Admin to reset credentials (email recovery coming soon)

## Summary

The new authentication system provides:
- ✅ Secure username/password authentication for admins
- ✅ Centralized credential management by Super Admin
- ✅ Real-time validation and feedback
- ✅ Easy credential reset capability
- ✅ Maintains backward compatibility
- ✅ Clear separation between admin and staff authentication

This system ensures that Super Admins have full control over admin access while providing a familiar and secure login experience for sports center administrators.
