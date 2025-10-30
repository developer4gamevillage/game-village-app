# 🏢 Multi-Tenant SaaS Platform - Complete Setup Guide

## 🎯 Overview

Your Sports Center Staff App has been transformed into a **complete Multi-Tenant SaaS Platform** that allows you to manage multiple sports centers from a single Super Admin dashboard while keeping all existing Admin and Staff functionality identical.

---

## ✨ What's New

### Super Admin Dashboard
- **Dashboard**: Overview of all sports centers, subscriptions, and revenue
- **Sports Center Management**: Create, view, suspend, and delete sports centers
- **Subscriptions & Billing**: Manage all subscription records
- **Global Reports & Analytics**: Combined analytics across all centers
- **Settings**: Manage subscription plans and super admins

### Multi-Tenant Architecture
- **Single Database with Tenant IDs**: All data stored in one database, isolated by `tenant_id`
- **Identical Logic for Each Center**: Every sports center operates with the same exact workflow
- **Three User Roles**: Super Admin, Admin (per center), Staff (per center)
- **Role-Based Login**: Select your role before entering PIN

---

## 🚀 Setup Instructions

### Step 1: Run the Multi-Tenant SQL Migration

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Select your project

2. **Open SQL Editor**
   - Click **SQL Editor** in the left sidebar
   - Click **New query**

3. **Run the Migration**
   - Open the file `SQL_MIGRATION_MULTI_TENANT.sql` in your project
   - Copy ALL contents
   - Paste into Supabase SQL Editor
   - Click **Run**
   - Wait for "Success" message

### Step 2: Verify the Setup

The migration will create:
- ✅ `sports_centers` table
- ✅ `super_admins` table
- ✅ `subscription_plans` table
- ✅ `subscriptions` table
- ✅ Add `tenant_id` column to existing tables (users, bookings, expenses, games)
- ✅ Create 3 default subscription plans (Basic, Pro, Enterprise)
- ✅ Create default Super Admin (PIN: 000000)

---

## 👥 User Roles & Login

### Super Admin
- **Purpose**: Manage all sports centers, subscriptions, and global analytics
- **Login**: Select "Super Admin" → Enter 6-digit PIN (default: 000000)
- **Access**: Full platform management, no access to individual center operations
- **View**: Desktop-optimized full-width interface

### Admin (Sports Center Admin)
- **Purpose**: Manage a specific sports center (same as before)
- **Login**: Select "Admin" → Enter 4-digit PIN
- **Access**: Full control over their sports center
- **View**: Mobile-optimized interface (390px width)
- **Note**: Each center has its own admin created when the center is added

### Staff
- **Purpose**: Daily operations (same as before)
- **Login**: Select "Staff" → Enter 4-digit PIN
- **Access**: Bookings, expenses, quick start
- **View**: Mobile-optimized interface (390px width)

---

## 🏢 Sports Center Management

### Creating a New Sports Center

1. **Login as Super Admin**
   - Select "Super Admin" role
   - Enter PIN: 000000

2. **Navigate to Centers Tab**
   - Click "Centers" in the bottom navigation

3. **Add New Center**
   - Click "Add New Center" button
   - Fill in details:
     - **Center Information**: Name, Logo URL (optional)
     - **Admin Information**: Name, Email, Phone, PIN (6 digits)
     - **Subscription**: Plan type, Start date, End date

4. **Save**
   - System automatically generates unique `tenant_id`
   - Creates admin user for the center
   - Creates initial subscription record

### Managing Centers

**View Centers**: See all registered sports centers with their details
**Suspend/Activate**: Temporarily disable or reactivate a center
**Delete**: Permanently remove a center (deletes all associated data)

---

## 💳 Subscription Plans

### Default Plans

**Basic Plan**
- Price: ₹999/month, ₹9,990/year
- Max Staff: 5
- Max Games: 5
- Features: Basic Analytics, Email Support

**Pro Plan**
- Price: ₹1,999/month, ₹19,990/year
- Max Staff: 15
- Max Games: 15
- Features: Advanced Analytics, Priority Support, Custom Reports

**Enterprise Plan**
- Price: ₹3,999/month, ₹39,990/year
- Max Staff: Unlimited (-1)
- Max Games: Unlimited (-1)
- Features: Full Analytics, 24/7 Support, Custom Branding, API Access

### Managing Plans

- **Create New Plans**: Add custom subscription tiers
- **Edit Plans**: Update pricing, limits, and features
- **Delete Plans**: Remove unused plans

---

## 📊 Database Structure

### New Tables

```sql
sports_centers
├── id (UUID)
├── tenant_id (TEXT, unique)
├── center_name
├── admin_name
├── admin_email
├── admin_pin (6 digits)
├── logo_url
├── plan_type
├── subscription_start
├── subscription_end
├── status (Active/Inactive/Suspended/Trial)

super_admins
├── id (UUID)
├── name
├── email
├── pin (6 digits)

subscription_plans
├── id (UUID)
├── plan_name
├── description
├── price_monthly
├── price_yearly
├── max_staff
├── max_games
├── features (JSONB)

subscriptions
├── id (UUID)
├── sports_center_id
├── tenant_id
├── plan_id
├── plan_name
├── start_date
├── end_date
├── amount
├── status
```

### Modified Tables

**All existing tables now have `tenant_id`:**
- `users.tenant_id`
- `bookings.tenant_id`
- `expenses.tenant_id`
- `games.tenant_id`

---

## 🔐 Data Isolation

### How Tenant Filtering Works

**For Admin/Staff Operations:**
- All data queries automatically filter by `tenant_id`
- Users can only see/modify data for their sports center
- No cross-tenant data access possible

**For Super Admin:**
- Can view aggregate data across all tenants
- Can filter reports by specific tenant
- Cannot directly edit bookings/expenses/games

---

## 📱 Screen Flow

### Super Admin Flow
```
Login → Select "Super Admin" → Enter PIN
  ↓
Super Admin Dashboard (full-width desktop)
  ├── Dashboard Tab → Overview & Notifications
  ├── Centers Tab → Manage Sports Centers
  ├── Billing Tab → Subscriptions
  ├── Reports Tab → Global Analytics
  └── Settings Tab → Plans & Super Admins
```

### Admin Flow (Unchanged)
```
Login → Select "Admin" → Enter PIN
  ↓
Admin Dashboard (mobile-optimized)
  ├── Dashboard → Overview & Quick Stats
  ├── Games → Manage Games
  ├── Reports → Center Analytics
  └── Settings → Users & Edit History
```

### Staff Flow (Unchanged)
```
Login → Select "Staff" → Enter PIN
  ↓
Staff Dashboard (mobile-optimized)
  ├── Home → Quick Start & Games
  ├── Bookings → View/Edit Bookings
  ├── Expenses → Add/View Expenses
  └── Profile → User Info
```

---

## 🎨 Design Specifications

### Super Admin Dashboard
- **Layout**: Full-width desktop (1440px max-width, responsive)
- **Colors**: Same palette (primary #21A6C3, accents #F9B233 and #1E293B)
- **Components**: Larger cards, data tables, filters
- **Navigation**: Bottom tab bar (5 tabs)

### Admin & Staff Dashboards
- **Layout**: Mobile-first (390px centered)
- **Colors**: Unchanged
- **Components**: Unchanged
- **Navigation**: Unchanged (4 tabs)

---

## 🔧 Technical Implementation

### Services Created

**`sports-centers.service.ts`**
- `getAllCenters()` - Fetch all sports centers
- `getCenterById()` - Get specific center
- `createCenter()` - Add new center
- `updateCenter()` - Update center details
- `updateStatus()` - Change center status
- `deleteCenter()` - Remove center
- `getStatistics()` - Get overview stats

**`subscriptions.service.ts`**
- `getAllPlans()` - Fetch subscription plans
- `createPlan()` - Add new plan
- `updatePlan()` - Update plan details
- `deletePlan()` - Remove plan
- `getAllSubscriptions()` - Get all subscriptions
- `createSubscription()` - Create subscription record

### Components Created

**Super Admin Components:**
- `SuperAdminDashboard.tsx` - Main overview
- `SportsCenterManagement.tsx` - Center management
- `AddCenterModal.tsx` - Add center dialog
- `Subscriptions.tsx` - Billing management
- `GlobalReports.tsx` - Cross-tenant analytics
- `SuperAdminSettings.tsx` - Plans & settings
- `SuperAdminBottomNav.tsx` - Navigation bar

**Updated Components:**
- `LoginScreen.tsx` - Added role selection
- `App.tsx` - Super Admin routing
- `AppContext.tsx` - Added `tenantId` state

---

## ✅ Migration Checklist

- [x] SQL migration created
- [x] Sports centers service implemented
- [x] Subscriptions service implemented
- [x] Super Admin dashboard created
- [x] Sports center management UI created
- [x] Subscriptions management UI created
- [x] Global reports & analytics created
- [x] Super Admin settings created
- [x] Login screen updated with role selection
- [x] App routing updated for Super Admin
- [x] Context updated with tenant_id
- [x] Default plans and super admin created

---

## 🎯 First Steps After Setup

1. **Run SQL Migration**
   ```sql
   -- Run SQL_MIGRATION_MULTI_TENANT.sql in Supabase
   ```

2. **Login as Super Admin**
   - Role: Super Admin
   - PIN: 000000
   - Change PIN in Settings after first login

3. **Create Your First Sports Center**
   - Go to Centers tab
   - Click "Add New Center"
   - Fill in details
   - Save

4. **Test Admin Login**
   - Logout
   - Select "Admin" role
   - Enter the PIN you created for the center admin
   - Verify center-specific data access

5. **Create Staff Users**
   - Login as Admin for the center
   - Go to Settings → Manage Users
   - Add staff members

---

## 🚨 Important Notes

### Existing Data Migration

**If you have existing data:**

All existing records need a `tenant_id` assigned. You have two options:

**Option A: Create a default center for existing data**
```sql
-- Create a center for existing data
INSERT INTO sports_centers (
  tenant_id, 
  center_name, 
  admin_name, 
  admin_email, 
  admin_pin,
  plan_type,
  subscription_start,
  subscription_end,
  status
) VALUES (
  'tenant_default',
  'Main Sports Center',
  'Admin',
  'admin@example.com',
  '1234',
  'Pro',
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '1 year',
  'Active'
);

-- Assign existing records to this tenant
UPDATE users SET tenant_id = 'tenant_default' WHERE tenant_id IS NULL;
UPDATE bookings SET tenant_id = 'tenant_default' WHERE tenant_id IS NULL;
UPDATE expenses SET tenant_id = 'tenant_default' WHERE tenant_id IS NULL;
UPDATE games SET tenant_id = 'tenant_default' WHERE tenant_id IS NULL;
```

**Option B: Start fresh**
- Existing data remains in database but won't show (NULL tenant_id)
- Create new centers through Super Admin
- Each center starts fresh

### Security Considerations

1. **Change Default PIN**: Immediately change Super Admin PIN from 000000
2. **Unique Tenant IDs**: System auto-generates, don't modify manually
3. **Data Isolation**: Verified through tenant_id filtering in all services
4. **No PII Storage**: Platform not designed for storing sensitive personal data

### Performance

- **Indexes Created**: All tenant_id columns are indexed for fast queries
- **Scalability**: Single database supports 100s of tenants efficiently
- **Real-time**: Existing real-time subscriptions work per-tenant

---

## 📚 File Reference

### SQL Files
- `SQL_MIGRATION_MULTI_TENANT.sql` - Main migration (RUN THIS FIRST)
- `SQL_SETUP.sql` - Original setup (already run)
- `SQL_MIGRATION_INLINE_EDIT_HISTORY.sql` - Edit history (optional)

### Documentation
- `MULTI_TENANT_SETUP_GUIDE.md` - This file
- `INLINE_EDIT_HISTORY_SETUP.md` - Edit history documentation
- `COMPLETE_SETUP_GUIDE.md` - Original setup guide

---

## 🎉 You're Ready!

Your Sports Center SaaS Platform is now multi-tenant ready! 

1. Run the SQL migration
2. Login as Super Admin (PIN: 000000)
3. Create your first sports center
4. Start managing multiple centers from one platform!

**Questions or issues?** Check the services in `/lib/services/` for implementation details.

**Next recommended steps:**
- Change Super Admin PIN
- Create 2-3 test sports centers
- Test admin login for each center
- Verify data isolation between centers
- Customize subscription plans for your business model
