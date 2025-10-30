# ⚡ QUICK FIX - Admin Login Issue

## Error You're Seeing

```
[Auth] Error fetching user: PGRST116
Cannot coerce the result to a single JSON object
```

---

## The Problem

**No admin user in the database** for your sports center.

---

## The Fix (3 Options - Pick ONE)

### Option 1: Update Credentials Again (Easiest) ⭐

1. **Clear cache:** `Ctrl + Shift + R`
2. **Login as Super Admin** (PIN: 000000)
3. **Go to:** Sports Center Management
4. **Click** your sports center
5. **Click** "Edit Credentials"
6. **Re-enter** username and password (same or different)
7. **Click** "Save Credentials"
8. **Done!** Admin user is auto-created

**Then try logging in as Admin.**

---

### Option 2: Run SQL Script (For Multiple Centers)

**In Supabase SQL Editor, run:**

```sql
INSERT INTO users (tenant_id, name, pin, role, is_active)
SELECT 
  sc.tenant_id,
  sc.admin_name,
  sc.admin_pin,
  'admin'::text,
  true
FROM sports_centers sc
LEFT JOIN users u ON sc.tenant_id = u.tenant_id AND u.role = 'admin'
WHERE u.id IS NULL;
```

**Then try logging in as Admin.**

---

### Option 3: Just Try Login (Let It Auto-Create)

1. **Clear cache:** `Ctrl + Shift + R`
2. **Go to Admin login**
3. **Enter** username and password
4. **Click** "Sign In"

**Auto-creates admin user and logs you in!**

---

## What I Fixed

✅ Auto-create admin user when updating credentials  
✅ Auto-create admin user during login if missing  
✅ Better error handling (no more PGRST116)  

---

## Test Now

1. Clear cache: `Ctrl + Shift + R`
2. Open console: `F12`
3. Try **Option 1** above
4. Login as Admin
5. Should work! ✅

---

## Expected Console Output

**When saving credentials:**
```
[SportsCenters] Credentials updated successfully
[SportsCenters] Creating admin user for tenant: tenant_xxx
[SportsCenters] Admin user created successfully
```

**When logging in:**
```
[Auth] Password verified successfully
[Auth] Login successful for user: [Your Name]
```

---

**Status:** Fixed! Just clear cache and try again.

See `/ADMIN_USER_FIX_COMPLETE.md` for full details.
