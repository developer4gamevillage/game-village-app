# SQL Database Update Guide - Username/Password Authentication

## Overview

The Admin authentication system has been updated from PIN-based to username/password authentication. This requires database schema changes to support the new authentication method.

## Which SQL File to Run?

### For NEW Installations

If you're setting up the database for the first time:

**Run in this order:**

1. **`SQL_SETUP.sql`** - Creates base tables (users, games, bookings, expenses, edit_history)
2. **`SQL_MIGRATION_MULTI_TENANT.sql`** - Adds multi-tenant support (sports_centers, super_admins, subscriptions)

✅ **The updated `SQL_MIGRATION_MULTI_TENANT.sql` already includes the new authentication columns!**

### For EXISTING Installations

If you already have a database with sports centers:

**Run this migration:**

📄 **`SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql`**

This migration will:
- Add `admin_username` column (TEXT, UNIQUE)
- Add `admin_password_hash` column (TEXT)
- Make `admin_pin` nullable (it's now auto-generated internally)
- Create index for username lookups
- Maintain backward compatibility

## Step-by-Step Update Instructions

### Step 1: Backup Your Database

Before running any migrations, **backup your database**:

1. Go to Supabase Dashboard
2. Navigate to Settings → Database
3. Click "Backups" and create a backup

### Step 2: Run the Migration

#### If you have an existing database:

1. Open Supabase SQL Editor
2. Copy contents of `SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql`
3. Paste and click **"Run"**
4. Wait for success confirmation

#### If this is a fresh install:

1. Run `SQL_SETUP.sql` first
2. Then run the updated `SQL_MIGRATION_MULTI_TENANT.sql`

### Step 3: Verify the Changes

Check that the following columns exist in `sports_centers` table:

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'sports_centers'
AND column_name IN ('admin_username', 'admin_password_hash', 'admin_pin');
```

**Expected results:**
- `admin_username` - TEXT, nullable (will be required for new centers)
- `admin_password_hash` - TEXT, nullable (will be required for new centers)
- `admin_pin` - TEXT, nullable (auto-generated, not user-facing)

### Step 4: Update Existing Sports Centers

For existing sports centers in your database:

1. Login as Super Admin
2. Go to "Sports Centers" tab
3. Click on each sports center to view details
4. Click **"Reset Credentials"** button
5. Set username and password for the admin
6. Save changes

⚠️ **Important:** Until credentials are set, admins won't be able to login to the Admin Panel.

## Schema Changes Summary

### sports_centers Table - Before:

```sql
CREATE TABLE sports_centers (
  id UUID PRIMARY KEY,
  tenant_id TEXT UNIQUE NOT NULL,
  center_name TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  admin_phone TEXT,
  admin_pin TEXT NOT NULL,  -- ⚠️ User-facing PIN
  ...
);
```

### sports_centers Table - After:

```sql
CREATE TABLE sports_centers (
  id UUID PRIMARY KEY,
  tenant_id TEXT UNIQUE NOT NULL,
  center_name TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  admin_phone TEXT,
  admin_pin TEXT,  -- 🔧 Auto-generated, internal only
  admin_username TEXT UNIQUE,  -- ✅ NEW
  admin_password_hash TEXT,  -- ✅ NEW
  ...
);
```

## Authentication Flow Changes

### Before (PIN-based):
1. Admin enters 6-digit PIN
2. System matches PIN to sports center
3. Admin authenticated

### After (Username/Password):
1. Admin enters username + password
2. System validates credentials
3. Password hash verified
4. Admin authenticated

## Rollback Instructions

If you need to rollback the changes:

```sql
-- Remove the new columns
ALTER TABLE sports_centers 
  DROP COLUMN IF EXISTS admin_username,
  DROP COLUMN IF EXISTS admin_password_hash;

-- Make admin_pin required again
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin SET NOT NULL;

-- Remove the index
DROP INDEX IF EXISTS idx_sports_centers_username;
```

⚠️ **Warning:** Rollback will lose all username/password data!

## Troubleshooting

### Issue: Migration fails with "column already exists"

**Solution:** The columns are already added. Skip the migration or run just the constraint creation.

### Issue: Existing admins can't login

**Solution:** Super Admin must set credentials using "Reset Credentials" feature.

### Issue: Username already taken error

**Solution:** Usernames must be unique platform-wide. Choose a different username.

## Production Considerations

### Password Security

The current implementation uses base64 encoding (demo purposes).

**For production, update to use proper hashing:**

```typescript
// Replace in auth.service.ts
import bcrypt from 'bcryptjs';

// Hash password
const hash = await bcrypt.hash(password, 10);

// Verify password
const isValid = await bcrypt.compare(password, hash);
```

### Additional Security Features

Consider implementing:
- Password strength requirements
- Password expiry policies
- Account lockout after failed attempts
- Two-factor authentication (2FA)
- Email verification
- Password reset via email
- Session timeout

## Summary Checklist

✅ Backup database before migration  
✅ Run appropriate SQL migration file  
✅ Verify new columns exist  
✅ Set credentials for existing centers  
✅ Test admin login with username/password  
✅ Update password hashing for production  
✅ Document credentials securely  

## Support

For issues or questions:
1. Check the `ADMIN_LOGIN_CREDENTIALS_SYSTEM.md` for detailed documentation
2. Review the troubleshooting section above
3. Verify database changes were applied correctly
4. Check Supabase logs for errors

---

**Last Updated:** Based on Username/Password Authentication Implementation  
**Migration File Version:** 1.0  
**Compatibility:** Multi-tenant SaaS Platform v2.0+
