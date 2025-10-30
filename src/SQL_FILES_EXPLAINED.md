# 📚 SQL Files - Which One Do I Need?

Quick guide to all SQL files in this project and when to use them.

---

## 🆕 For New Installations

### Step 1: Base Setup
**File:** `SQL_SETUP.sql`

**What it does:**
- Creates core tables: users, games, bookings, expenses, edit_history
- Sets up indexes and security policies
- Inserts default admin and staff users
- Adds sample games

**When to run:** First time database setup only

---

### Step 2: Multi-Tenant Setup
**File:** `SQL_MIGRATION_MULTI_TENANT.sql` ✨ **UPDATED**

**What it does:**
- Creates multi-tenant tables: sports_centers, super_admins, subscriptions
- Adds tenant_id to all existing tables
- Creates default subscription plans
- Creates default Super Admin (PIN: 000000)
- **NEW:** Includes admin_username and admin_password_hash columns

**When to run:** After SQL_SETUP.sql

**Status:** ✅ Already includes username/password authentication!

---

## 🔄 For Existing Installations

### Username/Password Authentication Update
**File:** `SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql` ⭐ **NEW**

**What it does:**
- Adds `admin_username` column to sports_centers
- Adds `admin_password_hash` column to sports_centers
- Makes `admin_pin` nullable (now auto-generated)
- Creates unique constraint on admin_username
- Creates index for faster lookups

**When to run:** If you already have a multi-tenant database and need to add username/password auth

**Impact:** 
- ✅ Non-destructive (adds columns, doesn't delete)
- ✅ Backward compatible
- ⚠️ Existing admins need credentials set by Super Admin

---

## 📖 Documentation & Guides

### Quick Reference
**File:** `RUN_THIS_SQL_FOR_AUTH_UPDATE.md`

**What it is:** Copy-paste SQL script for quick updates

**When to use:** When you want to quickly update without reading full docs

---

### Complete Guide
**File:** `SQL_UPDATE_GUIDE.md`

**What it is:** Detailed step-by-step migration guide

**When to use:** 
- First time running migration
- Need troubleshooting help
- Want to understand the changes
- Planning production deployment

---

### Visual Summary
**File:** `AUTHENTICATION_CHANGE_SUMMARY.md`

**What it is:** Before/after comparison with diagrams

**When to use:**
- Quick overview of what changed
- Team presentations
- Training materials
- Understanding impact

---

### System Documentation
**File:** `ADMIN_LOGIN_CREDENTIALS_SYSTEM.md`

**What it is:** Complete authentication system documentation

**When to use:**
- Understanding the full system
- Developer onboarding
- Future development planning
- Security audits

---

### Action Checklist
**File:** `AUTHENTICATION_UPDATE_CHECKLIST.md`

**What it is:** Complete checklist for update process

**When to use:**
- Planning the migration
- During update execution
- Post-update verification
- Project management

---

## 🗺️ Migration Paths

### Path 1: Fresh Install (Never used before)
```
1. SQL_SETUP.sql
   ↓
2. SQL_MIGRATION_MULTI_TENANT.sql (updated)
   ↓
3. ✅ Done! Username/password ready to use
```

### Path 2: Existing Multi-Tenant Database
```
1. Backup database
   ↓
2. SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql
   ↓
3. Set credentials for existing centers
   ↓
4. ✅ Done! Updated to username/password
```

### Path 3: Old Single-Tenant Database
```
1. Backup database
   ↓
2. SQL_MIGRATION_MULTI_TENANT.sql (updated)
   ↓
3. Set tenant_id for existing data
   ↓
4. Set credentials for admin
   ↓
5. ✅ Done! Fully upgraded
```

---

## 📋 Quick Decision Matrix

| Your Situation | Files to Run | Order |
|---------------|--------------|-------|
| Brand new setup | SQL_SETUP.sql → SQL_MIGRATION_MULTI_TENANT.sql | 1, 2 |
| Have multi-tenant already | SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql | 1 |
| Have single-tenant only | SQL_MIGRATION_MULTI_TENANT.sql | 1 |
| Need to understand changes | AUTHENTICATION_CHANGE_SUMMARY.md | Read first |
| Need detailed steps | SQL_UPDATE_GUIDE.md | Read first |
| Just want SQL code | RUN_THIS_SQL_FOR_AUTH_UPDATE.md | Copy-paste |

---

## 🔍 File Contents Quick Reference

### SQL_SETUP.sql (Base Tables)
```sql
✓ users table
✓ games table  
✓ bookings table
✓ expenses table
✓ edit_history table
✓ Indexes and policies
✓ Default data
```

### SQL_MIGRATION_MULTI_TENANT.sql (Multi-Tenant + Auth)
```sql
✓ sports_centers table (with username/password) ⭐
✓ super_admins table
✓ subscription_plans table
✓ subscriptions table
✓ tenant_id added to all tables
✓ Multi-tenant indexes
✓ Default subscription plans
✓ Default Super Admin
```

### SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql (Auth Update)
```sql
✓ Add admin_username column
✓ Add admin_password_hash column
✓ Make admin_pin nullable
✓ Add unique constraint
✓ Create index
```

---

## ❓ Common Questions

### Q: I already ran SQL_MIGRATION_MULTI_TENANT.sql. Do I need the auth update?

**A:** Check when you ran it:
- **Recently (after Oct 17, 2025):** ✅ No, you already have it
- **Before that:** Run `SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql`

**Check if you have it:**
```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'sports_centers' 
AND column_name = 'admin_username';
```
If it returns a row, you already have it! ✅

---

### Q: Can I run the migration scripts multiple times?

**A:** Yes! All scripts use `IF NOT EXISTS` checks and are idempotent (safe to run multiple times).

---

### Q: What if I get an error?

**A:** 
1. Check the error message
2. Verify you have the right Supabase credentials
3. See troubleshooting in `SQL_UPDATE_GUIDE.md`
4. Restore from backup if needed

---

### Q: Do I need to stop the app while running migrations?

**A:** 
- **Development:** No, but recommended
- **Production:** Yes, plan a maintenance window

---

### Q: Will I lose data?

**A:** No! All migrations are additive (add columns, don't delete). But always backup first!

---

## 🎯 Recommended Reading Order

For developers new to this update:

1. **`AUTHENTICATION_CHANGE_SUMMARY.md`** - Understand what changed
2. **`SQL_UPDATE_GUIDE.md`** - Learn how to update
3. **`RUN_THIS_SQL_FOR_AUTH_UPDATE.md`** - Execute the update
4. **`AUTHENTICATION_UPDATE_CHECKLIST.md`** - Verify everything
5. **`ADMIN_LOGIN_CREDENTIALS_SYSTEM.md`** - Deep dive (optional)

---

## 🚀 Ready to Update?

Choose your path:
- 🆕 **New Install:** Run `SQL_SETUP.sql` then `SQL_MIGRATION_MULTI_TENANT.sql`
- 🔄 **Existing DB:** Run `SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql`
- 📖 **Need Help:** Read `SQL_UPDATE_GUIDE.md` first

---

**Last Updated:** October 17, 2025  
**Current Version:** Username/Password Authentication v2.0  
**Total SQL Files:** 3 (main) + 5 (docs)
