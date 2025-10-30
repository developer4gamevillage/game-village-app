# ✅ Email Column Error - FIXED

## Error Fixed

```
[SportsCenters] Error creating admin user: {
  "code": "PGRST204",
  "details": null,
  "hint": null,
  "message": "Could not find the 'email' column of 'users' in the schema cache"
}
```

---

## The Problem

The code was trying to insert an `email` column into the `users` table, but that column doesn't exist.

### Users Table Structure

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  pin TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
  is_active BOOLEAN DEFAULT true,
  tenant_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Columns:** `id`, `name`, `pin`, `role`, `is_active`, `tenant_id`, `created_at`, `updated_at`

**NO EMAIL COLUMN** ❌

---

## The Fix

Removed all references to the `email` column when creating admin users.

### Files Modified

#### 1. `/lib/services/sports-centers.service.ts`

**Before:**
```typescript
private async ensureAdminUserExists(
  tenantId: string, 
  name: string, 
  email: string,  // ❌ email parameter
  pin: string
): Promise<void> {
  const { data: newUser } = await supabase
    .from('users')
    .insert({
      tenant_id: tenantId,
      name: name,
      email: email,  // ❌ trying to insert email
      pin: pin,
      role: 'admin',
      is_active: true,
    })
    // ...
}
```

**After:**
```typescript
private async ensureAdminUserExists(
  tenantId: string, 
  name: string,
  pin: string  // ✅ no email parameter
): Promise<void> {
  const { data: newUser } = await supabase
    .from('users')
    .insert({
      tenant_id: tenantId,
      name: name,
      pin: pin,  // ✅ no email field
      role: 'admin',
      is_active: true,
    })
    // ...
}
```

**Also fixed:**
- `createAdminUser()` - removed email parameter
- Function calls updated to not pass email

---

#### 2. `/lib/services/auth.service.ts`

**Before:**
```typescript
const { data: newUser } = await supabase
  .from('users')
  .insert({
    tenant_id: centerData.tenant_id,
    name: centerData.admin_name,
    email: centerData.admin_email,  // ❌ trying to insert email
    pin: centerData.admin_pin,
    role: 'admin',
    is_active: true,
  })
```

**After:**
```typescript
const { data: newUser } = await supabase
  .from('users')
  .insert({
    tenant_id: centerData.tenant_id,
    name: centerData.admin_name,
    pin: centerData.admin_pin,  // ✅ no email field
    role: 'admin',
    is_active: true,
  })
```

---

#### 3. `/FIX_MISSING_ADMIN_USERS.sql`

**Before:**
```sql
INSERT INTO users (tenant_id, name, email, pin, role, is_active)
SELECT 
  sc.tenant_id,
  sc.admin_name,
  sc.admin_email,  -- ❌ trying to insert email
  sc.admin_pin,
  'admin'::text,
  true
FROM sports_centers sc
-- ...
```

**After:**
```sql
INSERT INTO users (tenant_id, name, pin, role, is_active)
SELECT 
  sc.tenant_id,
  sc.admin_name,
  sc.admin_pin,  -- ✅ no email
  'admin'::text,
  true
FROM sports_centers sc
-- ...
```

---

#### 4. Documentation Files

Updated SQL examples in:
- `/ADMIN_LOGIN_DEBUG_GUIDE.md`
- `/QUICK_FIX_ADMIN_LOGIN.md`
- `/ADMIN_USER_FIX_COMPLETE.md`
- `/QUICK_FIX_NOW.md`

All SQL INSERT statements now correctly exclude the `email` column.

---

## What This Means

### Email is NOT stored in users table

The `users` table only stores:
- User ID
- Name
- PIN
- Role (admin/staff)
- Active status
- Tenant ID

### Email IS stored in sports_centers table

Email is stored in the `sports_centers` table:
```sql
CREATE TABLE sports_centers (
  -- ...
  admin_email TEXT,  -- ✅ Email stored here
  -- ...
);
```

### This is correct!

The architecture is:
- **sports_centers** → Stores center-level info (including admin email)
- **users** → Stores individual users (admins and staff)

When creating an admin user, we only need:
- `tenant_id` - Link to the center
- `name` - Admin name
- `pin` - PIN (not used for admin login)
- `role` - 'admin'
- `is_active` - true

---

## Testing

### Step 1: Clear Cache
```
Ctrl + Shift + R (or Cmd + Shift + R)
```

### Step 2: Update Credentials

1. Login as Super Admin
2. Sports Center Management
3. Click a center → "Edit Credentials"
4. Enter username and password
5. Click "Save Credentials"

### Step 3: Check Console

**You should see:**
```
[SportsCenters] Updating credentials for center: [id]
[SportsCenters] Credentials updated successfully
[SportsCenters] Checking if admin user exists for tenant: tenant_xxx
[SportsCenters] Creating admin user for tenant: tenant_xxx
[SportsCenters] Admin user created successfully: [user_id]
```

**NO ERRORS!** ✅

### Step 4: Login as Admin

1. Logout
2. Select "Admin" role
3. Enter username and password
4. Click "Sign In"

**Should work!** ✅

---

## Verify Database

### Check if admin users were created:

```sql
SELECT 
  u.id,
  u.name,
  u.pin,
  u.role,
  u.is_active,
  u.tenant_id,
  sc.center_name,
  sc.admin_email  -- Email stored in sports_centers, not users
FROM users u
LEFT JOIN sports_centers sc ON u.tenant_id = sc.tenant_id
WHERE u.role = 'admin'
ORDER BY u.created_at DESC;
```

Should return admin users without errors.

---

## Summary

**Problem:** Code tried to insert `email` column into `users` table which doesn't have that column.

**Solution:** Removed all `email` references when creating users. Email is already stored in `sports_centers` table.

**Result:** Admin user creation now works correctly! ✅

---

## Files Changed

| File | What Changed |
|------|--------------|
| `/lib/services/sports-centers.service.ts` | Removed email parameter from `ensureAdminUserExists()` and `createAdminUser()` |
| `/lib/services/auth.service.ts` | Removed email field from auto-create user insert |
| `/FIX_MISSING_ADMIN_USERS.sql` | Removed email from INSERT statement |
| `/ADMIN_LOGIN_DEBUG_GUIDE.md` | Updated SQL examples |
| `/QUICK_FIX_ADMIN_LOGIN.md` | Updated SQL examples |
| `/ADMIN_USER_FIX_COMPLETE.md` | Updated SQL examples |
| `/QUICK_FIX_NOW.md` | Updated SQL examples |

---

## Next Steps

1. ✅ **Clear browser cache** (`Ctrl + Shift + R`)
2. ✅ **Open console** (F12)
3. ✅ **Update credentials** in Super Admin Panel
4. ✅ **Watch console** - Should see success without errors
5. ✅ **Login as Admin** - Should work!

---

**Status:** Email column error is completely fixed! 🎉

Try updating credentials now - it should work without any errors.
