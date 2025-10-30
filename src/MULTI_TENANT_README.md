# 🏢 Sports Center SaaS Platform - Multi-Tenant Edition

> **🔐 NEW: Admin Login Updated**  
> Admins now use **Username + Password** instead of PIN.  
> See `AUTHENTICATION_CHANGE_SUMMARY.md` for details.

## ⚡ Quick Start

### 1. Run SQL Migration
```sql
-- Open Supabase SQL Editor and run:
SQL_MIGRATION_MULTI_TENANT.sql
-- For existing databases, also run:
SQL_MIGRATION_USERNAME_PASSWORD_AUTH.sql
```

### 2. Login as Super Admin
- **Role**: Super Admin
- **PIN**: 000000
- **View**: Desktop full-width interface

### 3. Create Sports Centers
- Navigate to "Centers" tab
- Click "Add New Center"
- Fill in center and admin details
- System auto-generates tenant_id

---

## 🎯 Three User Roles

### 👑 Super Admin
- Manages ALL sports centers
- Subscriptions & billing
- Global analytics
- Full-width desktop UI (1440px)
- **Login:** 6-digit PIN

### 👤 Admin (per center)
- Manages ONE sports center
- Same functionality as before
- Mobile-optimized UI (390px)
- **Login:** Username + Password (managed by Super Admin)

### 👥 Staff (per center)
- Daily operations
- Same functionality as before
- Mobile-optimized UI (390px)
- **Login:** 4-digit PIN

---

## 📊 What Was Added

### New Tables
- ✅ `sports_centers` - All registered centers
- ✅ `super_admins` - Platform administrators
- ✅ `subscription_plans` - Pricing tiers
- ✅ `subscriptions` - Billing records

### New Columns
- ✅ `users.tenant_id`
- ✅ `bookings.tenant_id`
- ✅ `expenses.tenant_id`
- ✅ `games.tenant_id`

### New Components
- ✅ Super Admin Dashboard
- ✅ Sports Center Management
- ✅ Subscriptions & Billing
- ✅ Global Reports
- ✅ Super Admin Settings
- ✅ Role-based Login Screen

---

## 🔐 Data Isolation

**How it works:**
- Each sports center has a unique `tenant_id`
- All data queries filter by `tenant_id`
- Admins/Staff can only access their center's data
- Super Admin sees aggregate data across all centers

**Example:**
```typescript
// Admin/Staff: Automatically filtered by tenant_id
const bookings = await bookingsService.getAllBookings();

// Super Admin: Can filter by tenant or see all
const allBookings = await supabase.from('bookings').select('*');
```

---

## 💡 Key Features

### Super Admin Dashboard
- 📈 Total centers, active/expired subscriptions
- 💰 Total revenue tracking
- ⚠️ Expiring subscription alerts
- 🎯 Platform health overview

### Sports Center Management
- ➕ Create new centers
- 👁️ View center details
- 🚫 Suspend/activate centers
- 🗑️ Delete centers (with all data)
- 🔍 Search by name, email, tenant ID

### Subscriptions & Billing
- 📋 View all subscriptions
- 🔽 Filter by status (Active/Trial/Expired)
- 💾 Export to CSV
- 📊 Revenue summary

### Global Reports
- 📅 Date range filtering
- 🏢 Per-center or all-centers analytics
- 💵 Total bookings, revenue, expenses
- 📈 Profit margin calculations
- 💾 Export reports

### Settings
- 📦 Manage subscription plans
- ➕ Create custom pricing tiers
- ✏️ Edit plan details
- 🗑️ Delete unused plans

---

## 📱 Screen Layouts

### Super Admin (Desktop)
```
┌─────────────────────────────────────────────────┐
│  Super Admin Dashboard (Full Width 1440px)      │
│  ┌──────────┬──────────┬──────────┬──────────┐  │
│  │  Total   │  Active  │ Expired  │ Revenue  │  │
│  │ Centers  │   Subs   │   Subs   │          │  │
│  └──────────┴──────────┴──────────┴──────────┘  │
│  ┌────────────────────────────────────────────┐  │
│  │  Expiring Subscriptions (Notifications)   │  │
│  └────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────┐  │
│  │  Recent Activity & Platform Health         │  │
│  └────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────┤
│  [Dashboard] [Centers] [Billing] [Reports] [⚙️]  │
└─────────────────────────────────────────────────┘
```

### Admin/Staff (Mobile)
```
┌─────────────────┐
│   Dashboard     │ (Unchanged)
│   (390px)       │
│                 │
│  [Home] [Games] │
│  [Reports] [⚙️]  │
└─────────────────┘
```

---

## 🎨 Design System

**Colors (Unchanged):**
- Primary: `#21A6C3` (Teal)
- Accent: `#F9B233` (Gold)
- Dark: `#1E293B` (Slate)

**Typography:**
- Fonts: Inter/Poppins
- No font size/weight overrides

**Components:**
- Rounded cards with shadows
- Simple lucide-react icons
- Consistent spacing

---

## 🔧 Technical Stack

### Services
- `sports-centers.service.ts` - Center CRUD
- `subscriptions.service.ts` - Plans & billing

### Context
- `AppContext` - Added `tenantId` state

### Routing
- Super Admin: Full-width desktop layout
- Admin/Staff: Mobile-centered layout

---

## ✅ Migration Status

- [x] Database schema updated
- [x] Services created
- [x] UI components built
- [x] Login flow updated
- [x] Data isolation implemented
- [x] Default plans created
- [x] Default Super Admin created

---

## 📚 Documentation

- `MULTI_TENANT_SETUP_GUIDE.md` - Complete setup instructions
- `SQL_MIGRATION_MULTI_TENANT.sql` - Database migration
- `INLINE_EDIT_HISTORY_SETUP.md` - Edit history docs

---

## 🚀 Next Steps

1. ✅ Run `SQL_MIGRATION_MULTI_TENANT.sql`
2. 🔐 Login as Super Admin (PIN: 000000)
3. 🔑 Change default PIN in Settings
4. 🏢 Create your first sports center
5. 👤 Test admin/staff login for new center
6. ✨ Start managing multiple centers!

---

## 💪 What Stayed the Same

### Admin Dashboard
- ✅ All screens identical
- ✅ Same workflow
- ✅ Same features
- ✅ Just filtered by tenant_id

### Staff Dashboard
- ✅ All screens identical
- ✅ Same workflow
- ✅ Same features
- ✅ Just filtered by tenant_id

### Logic & Flow
- ✅ Bookings work the same
- ✅ Expenses work the same
- ✅ Games work the same
- ✅ Edit history works the same
- ✅ Real-time updates work the same

**Only difference:** Data is now tenant-isolated!

---

## 🎉 You Now Have:

✨ A complete multi-tenant SaaS platform  
✨ Centralized management of multiple sports centers  
✨ Subscription and billing management  
✨ Global analytics and reporting  
✨ Complete data isolation per tenant  
✨ Same exact experience for each center  

**Perfect for:** Sports center chains, franchises, or SaaS business models!
