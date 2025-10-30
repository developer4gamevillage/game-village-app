# ✅ Sports Center Management - View Button Complete

## 🎯 What Was Added

The View button in the Sports Center Management screen now displays comprehensive information about each sports center in a beautiful, detailed modal.

## ✨ Features

### 1. **Administrator Information**
- Admin name
- Email address
- Phone number (if available)
- Admin PIN (displayed securely)

### 2. **Subscription Details**
- Plan type with badge
- Subscription start date
- Subscription end date
- Days remaining indicator with color coding:
  - 🟢 Green: More than 30 days remaining
  - 🟡 Yellow: 30 days or less remaining
  - 🔴 Red: Subscription expired

### 3. **Operations Overview**
- Active Games / Total Games count
- Total Bookings count
- Total Users (Admins + Staff breakdown)
- Bookings This Month count

### 4. **Financial Overview**
- 💚 Total Revenue (all-time earnings)
- 🔴 Total Expenses (all-time spending)
- 🔵 Net Profit (revenue - expenses)
- 🟡 This Month's Revenue

### 5. **Metadata**
- Center creation date
- Last updated date (if modified)

## 📁 Files Created

### 1. `/components/super-admin/ViewCenterModal.tsx`
A comprehensive modal component that displays:
- Beautiful card-based layout
- Icon-driven design matching app style
- Responsive grid layouts
- Color-coded financial metrics
- Real-time statistics loading

### 2. Updated Service Method
Added to `/lib/services/sports-centers.service.ts`:

```typescript
async getCenterStatistics(tenantId: string): Promise<{
  total_games: number;
  active_games: number;
  total_bookings: number;
  total_revenue: number;
  total_expenses: number;
  total_staff: number;
  total_admins: number;
  bookings_this_month: number;
  revenue_this_month: number;
}>
```

This method queries:
- `games` table → Total and active games count
- `bookings` table → Total bookings and revenue (all-time + this month)
- `expenses` table → Total expenses
- `users` table → Admin and staff counts

## 🎨 Design Features

### Color Coding
- **Primary Blue** (#21A6C3): Headers, icons, accents
- **Success Green** (#22C55E): Revenue, positive metrics
- **Error Red** (#DC2626): Expenses, negative metrics, expired subscriptions
- **Warning Yellow** (#F9B233): Expiring subscriptions, monthly metrics
- **Purple** (#8B5CF6): Special metrics (this month bookings)

### Layout
- Maximum width: 4xl (56rem)
- Responsive: Stacks on mobile, side-by-side on desktop
- Card-based sections with shadows
- Background: Light gray (#F8FAFC) for distinction

### Icons
- Building2: Center identifier
- User, Mail, Phone: Contact info
- Activity: Admin PIN
- CreditCard: Subscription
- Calendar: Dates
- TrendingUp: Revenue/Bookings
- ShoppingCart: Expenses
- DollarSign: Financial metrics
- BarChart3: Operations overview

## 📊 Statistics Display

### Operations Metrics
```
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ Active Games│ Total Bookings│ Total Users │ This Month │
│   3 / 5     │     142      │  8 (2A/6S)  │     23     │
└─────────────┴─────────────┴─────────────┴─────────────┘
```

### Financial Metrics
```
┌─────────────────┬─────────────────┬─────────────────┐
│ Total Revenue   │ Total Expenses  │ Net Profit      │
│ 🟢 $14,250.00   │ 🔴 $3,420.00    │ 🔵 $10,830.00   │
└─────────────────┴─────────────────┴─────────────────┘

This Month's Revenue: 🟡 $2,450.00
```

## 🔧 Technical Implementation

### Data Loading
```typescript
useEffect(() => {
  loadStatistics();
}, [center.tenant_id]);

const loadStatistics = async () => {
  const data = await sportsCentersService.getCenterStatistics(
    center.tenant_id
  );
  setStats(data);
};
```

### Subscription Status Logic
```typescript
const getDaysRemaining = (endDate: string) => {
  const end = new Date(endDate);
  const now = new Date();
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};
```

### Currency Formatting
```typescript
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
```

## 📱 User Experience

### Opening the Modal
1. Click "View" button on any sports center card
2. Modal opens with center name and status in header
3. Tenant ID displayed below name
4. Loading indicator while fetching statistics

### Information Sections
1. **Admin Info** - Light blue background, contact details
2. **Subscription** - Shows plan, dates, and days remaining alert
3. **Operations** - 4-column grid of key metrics
4. **Financial** - 3-column grid + monthly revenue highlight
5. **Metadata** - Timestamps at bottom

### Closing the Modal
- Click "Close" button (primary blue)
- Click outside modal
- Press Escape key

## ✅ What It Shows

### For Active Center
```
🏢 Downtown Sports Arena (Active)
tenant_1697654321_abc123def

👤 Admin: John Smith | john@arena.com | (555) 123-4567
PIN: 1234

💳 Premium Plan
📅 Jan 15, 2024 → Jan 15, 2025
✅ 89 days remaining

📊 Operations:
- Games: 5/7 active
- Bookings: 328 total
- Users: 12 (3 admins, 9 staff)
- This month: 45 bookings

💰 Finances:
- Revenue: $28,450.00
- Expenses: $6,780.00
- Profit: $21,670.00
- This month: $3,250.00
```

### For Expiring Center
```
🏢 City Sports Hub (Active) ⚠️
tenant_1697654322_xyz789ghi

👤 Admin: Sarah Johnson | sarah@cityhub.com
PIN: 5678

💳 Basic Plan
📅 Oct 1, 2024 → Nov 1, 2024
⚠️ 15 days remaining (Warning: Yellow alert)

📊 Operations & Finances...
```

### For Expired Center
```
🏢 Old Arena (Suspended) ❌
tenant_1697654323_old456old

👤 Admin: Mike Wilson | mike@oldarena.com
PIN: 9012

💳 Trial Plan
📅 Sep 1, 2024 → Oct 1, 2024
❌ Subscription expired (Red alert)

📊 Operations & Finances...
```

## 🎯 Benefits

### For Super Admin
✅ Quick overview of center performance
✅ Contact information readily available
✅ Financial health at a glance
✅ Subscription status monitoring
✅ Operations metrics for support

### For Support
✅ All info in one place
✅ Easy to copy tenant ID
✅ See admin PIN for troubleshooting
✅ View activity levels

### For Sales
✅ Identify successful centers
✅ See usage patterns
✅ Track subscription renewals
✅ Financial performance insights

## 🚀 Usage

```typescript
// In SportsCenterManagement.tsx
<Button onClick={() => setViewCenter(center)}>
  <Eye className="h-4 w-4" />
  View
</Button>

{viewCenter && (
  <ViewCenterModal
    center={viewCenter}
    onClose={() => setViewCenter(null)}
  />
)}
```

## 📈 Data Flow

```
User clicks "View"
    ↓
Modal opens with center data
    ↓
ViewCenterModal component mounts
    ↓
useEffect triggers loadStatistics()
    ↓
getCenterStatistics(tenant_id) called
    ↓
Queries:
  - games (count + active)
  - bookings (count + revenue)
  - expenses (total)
  - users (count by role)
    ↓
Statistics displayed in modal
    ↓
User views comprehensive info
    ↓
User closes modal
```

## ✅ Verification

**Test the View Modal:**
1. Login as Super Admin
2. Navigate to Sports Center Management
3. Click "View" on any center
4. ✅ Modal opens with all information
5. ✅ Statistics load correctly
6. ✅ Financial data displays properly
7. ✅ Subscription status shows with correct color
8. ✅ All sections are visible and formatted
9. Click "Close" or outside modal
10. ✅ Modal closes cleanly

## 🎉 Result

The View button now provides a **comprehensive, beautiful overview** of each sports center including:
- 👤 Complete admin details
- 💳 Subscription information with status alerts
- 📊 Real-time operations statistics
- 💰 Financial performance metrics
- 📅 Important dates and metadata

**Super Admins can now view all center information at a glance!** 🚀
