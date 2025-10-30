# 🚀 Quick SQL Update - Run This Now!

## ⚠️ BACKUP FIRST!
Go to Supabase Dashboard → Settings → Database → Backups → Create backup

---

## For Existing Database (Already has sports centers)

Copy and paste this into your Supabase SQL Editor, then click **Run**:

```sql
-- ============================================
-- USERNAME/PASSWORD AUTHENTICATION MIGRATION
-- ============================================

-- Add new columns
ALTER TABLE sports_centers 
  ADD COLUMN IF NOT EXISTS admin_username TEXT,
  ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Make admin_pin nullable
ALTER TABLE sports_centers 
  ALTER COLUMN admin_pin DROP NOT NULL;

-- Add unique constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'sports_centers_admin_username_key'
  ) THEN
    ALTER TABLE sports_centers 
      ADD CONSTRAINT sports_centers_admin_username_key UNIQUE (admin_username);
  END IF;
END $$;

-- Create index
CREATE INDEX IF NOT EXISTS idx_sports_centers_username ON sports_centers(admin_username);

-- ✅ DONE!
```

## After Running SQL

1. **Login as Super Admin** (PIN: 000000)
2. Go to **Sports Centers** tab
3. For each sports center:
   - Click to view details
   - Click **"Reset Credentials"**
   - Set username and password
   - Save

## For New Database Setup

If starting fresh, run in order:
1. `SQL_SETUP.sql`
2. `SQL_MIGRATION_MULTI_TENANT.sql` (already updated!)

---

✅ That's it! Your database is now ready for username/password authentication.

For detailed information, see `SQL_UPDATE_GUIDE.md`
