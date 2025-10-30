# Staff Accounts Management Feature

## Overview

The Staff Accounts Management feature allows Admins to create, manage, and delete staff accounts with username and password authentication. Each staff account is tied to a sports center (tenant), and the maximum number of staff accounts is controlled by the subscription plan set by the Super Admin.

---

## Features

### 1. **Admin Dashboard - Staff Accounts Management**

Admins can access the Staff Accounts page from:
- **Admin Dashboard → Settings → Manage Staff Accounts**

#### Key Capabilities:
- **View Staff Limit**: See current staff count vs. maximum allowed by subscription plan
- **Create Staff Accounts**: Add new staff members with username and password
- **Edit Staff Accounts**: Update staff name, username, and password
- **Delete Staff Accounts**: Remove staff members from the system
- **Toggle Active Status**: Enable or disable staff access without deleting the account
- **Subscription Enforcement**: Prevent adding staff beyond plan limits

---

## How It Works

### For Super Admin

1. **Set Subscription Plans** (in Super Admin Settings)
   - Define max_staff for each subscription plan
   - Use `-1` for unlimited staff accounts
   - Example plans:
     - Basic: 5 staff members
     - Professional: 15 staff members
     - Enterprise: Unlimited (-1)

2. **Assign Plans to Sports Centers**
   - Each sports center gets a subscription plan
   - The plan's max_staff limit controls how many staff accounts the Admin can create

### For Admins

1. **Access Staff Accounts**
   - Login to Admin Dashboard
   - Navigate to Settings
   - Click "Manage Staff Accounts"

2. **Create a Staff Account**
   - Click "Add Staff Account"
   - Enter staff member's full name
   - Create a username (letters, numbers, underscores only)
   - Set a password (minimum 6 characters)
   - Click "Create Account"

3. **View Staff Limit**
   - The top card shows: "X of Y used"
   - If at limit, a warning appears
   - Cannot add more staff when limit is reached

4. **Edit a Staff Account**
   - Click "Edit" on any staff member
   - Update name, username, or password
   - Leave password blank to keep current password
   - Click "Update Account"

5. **Delete a Staff Account**
   - Click "Delete" on any staff member
   - Confirm deletion
   - Staff member immediately loses access

6. **Toggle Active Status**
   - Use the switch to activate/deactivate a staff member
   - Inactive staff cannot log in
   - Useful for temporary access control

### For Staff Members

1. **Login to Staff App**
   - Select "Staff" role at login
   - Choose "Password" tab (default)
   - Enter username and password
   - Click "Sign In"

2. **Alternative: PIN Login (Backward Compatibility)**
   - Select "Staff" role at login
   - Choose "PIN" tab
   - Enter 4-digit PIN (if using legacy PIN system)
   - Click "Sign In"

---

## Database Schema

### Updates to `users` table:

```sql
ALTER TABLE users 
ADD COLUMN username TEXT,
ADD COLUMN password_hash TEXT;

-- Unique constraint on username per tenant
ALTER TABLE users 
ADD CONSTRAINT unique_username_per_tenant 
UNIQUE NULLS NOT DISTINCT (tenant_id, username);
```

### Helper Functions:

1. **`verify_staff_password(p_tenant_id, p_username, p_password_hash)`**
   - Verifies staff login credentials
   - Returns user data if valid

2. **`get_staff_count(p_tenant_id)`**
   - Returns current number of staff for a tenant

3. **`can_add_staff(p_tenant_id)`**
   - Checks if tenant can add more staff
   - Returns: can_add, current_count, max_allowed, message

---

## Setup Instructions

### 1. Run SQL Migration

1. Open Supabase Dashboard
2. Go to SQL Editor → New Query
3. Copy the entire contents of `SQL_MIGRATION_STAFF_ACCOUNTS.sql`
4. Paste and click "RUN"
5. Wait for confirmation message

### 2. Reload Application

1. Hard reload your browser (Ctrl+Shift+R or Cmd+Shift+R)
2. Login as Admin
3. Navigate to Settings → Manage Staff Accounts

---

## Security Features

### 1. **Tenant Isolation**
- Staff accounts are scoped to their tenant (sports center)
- Username uniqueness is enforced per tenant
- Staff can only access data from their own sports center

### 2. **Password Security**
- Passwords are hashed using base64 (demo - use bcrypt in production)
- Passwords are never displayed in the UI
- Password is optional when editing (keeps current if not provided)

### 3. **Username Validation**
- Only alphanumeric characters and underscores allowed
- Converted to lowercase automatically
- Must be unique within the tenant

### 4. **Subscription Enforcement**
- Hard limit based on subscription plan
- Cannot create staff beyond max_staff limit
- Clear error messages when limit is reached

---

## UI/UX Features

### 1. **Clear Visual Feedback**
- Staff limit card shows current usage
- Warning badge when at limit
- Color-coded status badges (Active/Inactive)

### 2. **Informative Error Messages**
- Username already exists
- Password too short
- At staff limit (with upgrade suggestion)
- Invalid characters in username

### 3. **Smart Form Behavior**
- Auto-lowercase usernames
- Character filtering for username field
- Password visibility toggle
- Current password display (hidden by default) when editing

### 4. **Confirmation Dialogs**
- Delete confirmation with staff name
- Clear warning about data loss

---

## API Endpoints (Services)

### Staff Service (`lib/services/staff.service.ts`)

```typescript
// Get max staff limit for tenant
staffService.getMaxStaffLimit(tenantId): Promise<number>

// Get current staff count
staffService.getCurrentStaffCount(tenantId): Promise<number>

// Check if can add staff
staffService.canAddStaff(tenantId): Promise<{canAdd, current, max, message}>

// Get all staff for tenant
staffService.getAllStaff(tenantId): Promise<StaffAccount[]>

// Create staff account
staffService.createStaff(tenantId, staffData): Promise<StaffAccount | null>

// Update staff account
staffService.updateStaff(staffId, updates): Promise<StaffAccount | null>

// Delete staff account
staffService.deleteStaff(staffId): Promise<boolean>

// Toggle staff active status
staffService.toggleStaffStatus(staffId): Promise<boolean>

// Verify staff login
staffService.verifyStaffLogin(tenantId, username, password): Promise<StaffAccount | null>
```

### Auth Service Updates (`lib/services/auth.service.ts`)

```typescript
// Staff login with username/password
authService.loginStaffWithUsernamePassword(username, password): Promise<User | null>

// Staff login with PIN (legacy)
authService.loginWithPin(pin): Promise<User | null>
```

---

## Component Structure

```
/components/admin/StaffAccounts.tsx
  ├── Staff Limit Info Card
  ├── Limit Warning Alert
  ├── Staff Management Card
  │   ├── Add Staff Dialog
  │   │   ├── Name Input
  │   │   ├── Username Input
  │   │   └── Password Input
  │   └── Staff List
  │       └── Staff Card (per staff)
  │           ├── Name & Status
  │           ├── Username Display
  │           ├── Edit Button
  │           ├── Delete Button
  │           └── Active Toggle
  ├── Info Card
  └── Delete Confirmation Dialog
```

---

## Routing

### Admin Dashboard Routes:
- `/staff-accounts` - Staff Accounts Management Page

### Navigation:
- Settings → "Manage Staff Accounts" button → Staff Accounts page

---

## Testing Checklist

### As Super Admin:
- [ ] Set max_staff in subscription plans
- [ ] Verify plans are assigned to sports centers
- [ ] Test unlimited plan (-1)

### As Admin:
- [ ] Access Staff Accounts from Settings
- [ ] View current staff limit
- [ ] Create a staff account
- [ ] Edit staff account (name, username, password)
- [ ] Edit without changing password
- [ ] Delete a staff account
- [ ] Toggle active/inactive status
- [ ] Try to exceed staff limit
- [ ] Verify username uniqueness error
- [ ] Test username character validation

### As Staff:
- [ ] Login with username and password
- [ ] Switch to PIN login tab
- [ ] Login with PIN (if available)
- [ ] Verify inactive staff cannot login
- [ ] Verify deleted staff cannot login

---

## Troubleshooting

### "Cannot add more staff accounts"
- **Cause**: At subscription plan limit
- **Solution**: Contact Super Admin to upgrade subscription plan

### "Username already exists"
- **Cause**: Username is taken within the tenant
- **Solution**: Choose a different username

### "Password too short"
- **Cause**: Password less than 6 characters
- **Solution**: Use a password with at least 6 characters

### Staff cannot login with password
- **Cause**: Password not set or migration not run
- **Solution**: Run `SQL_MIGRATION_STAFF_ACCOUNTS.sql` and reset password in Admin panel

### RLS Policy Error
- **Cause**: Database permissions not set
- **Solution**: Run `SQL_MIGRATION_STAFF_ACCOUNTS.sql`

---

## Future Enhancements

1. **Password Strength Indicator**
   - Visual feedback on password strength
   - Requirements display (uppercase, numbers, symbols)

2. **Bulk Operations**
   - Import multiple staff from CSV
   - Export staff list
   - Bulk activate/deactivate

3. **Role-Based Permissions**
   - Different staff permission levels
   - Custom access controls per staff

4. **Activity Tracking**
   - Last login timestamp
   - Login history
   - Activity logs

5. **Email Notifications**
   - Send credentials to staff email
   - Password reset emails
   - Account activation emails

---

## Support

For issues or questions:
1. Check this guide
2. Review console logs for errors
3. Verify database migration was run
4. Check RLS policies are in place
5. Contact your Super Admin for subscription issues

---

**Last Updated**: October 18, 2025  
**Version**: 1.0.0
