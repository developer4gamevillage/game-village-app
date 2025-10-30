# 🚀 FIX: Run This SQL to Enable Expense Payment Tracking

## ⚠️ ERROR MESSAGE
```
Could not find the 'cash_amount' column of 'expenses' in the schema cache
```

## ✅ SOLUTION: Run This SQL in Supabase

### 📍 Steps:

1. **Go to Supabase Dashboard**
2. **Click on "SQL Editor"** (in the left sidebar)
3. **Click "New Query"**
4. **Copy and paste the SQL below**
5. **Click "Run"** or press `Ctrl+Enter` (Windows) / `Cmd+Enter` (Mac)

---

## 📋 SQL TO RUN:

```sql
-- Migration: Add payment tracking fields to expenses table
-- This adds cash_amount and upi_amount columns to track payment methods for expenses

-- Add cash_amount column
ALTER TABLE expenses
ADD COLUMN IF NOT EXISTS cash_amount DECIMAL(10,2) DEFAULT 0;

-- Add upi_amount column
ALTER TABLE expenses
ADD COLUMN IF NOT EXISTS upi_amount DECIMAL(10,2) DEFAULT 0;

-- Add comment to table
COMMENT ON COLUMN expenses.cash_amount IS 'Amount paid in cash for this expense';
COMMENT ON COLUMN expenses.upi_amount IS 'Amount paid via UPI/GPay for this expense';

-- Note: The total amount should equal cash_amount + upi_amount
-- This allows tracking the payment method breakdown for each expense
```

---

## ✅ After Running the SQL

**You should see:** Success message in Supabase

**What this does:**
- ✅ Adds `cash_amount` column to expenses table
- ✅ Adds `upi_amount` column to expenses table
- ✅ Sets default values to 0 for existing records
- ✅ Allows staff to track expense payments by Cash and UPI

**Then:**
- Refresh your app
- Try adding an expense again
- You'll now be able to split payments between Cash and UPI!

---

## 📌 What Changed in the App

### Before:
- Only total expense amount was tracked
- No payment method breakdown

### After:
- 💵 **Cash Amount** field
- 💳 **UPI/GPay Amount** field
- Smart auto-calculation between the two
- Validation to ensure Cash + UPI = Total Amount
- By default, all expenses go to Cash

---

## 🆘 If You Still Get Errors

If you still see errors after running the SQL:

1. **Refresh the Supabase page** (the schema cache needs to update)
2. **Wait 10-15 seconds** for Supabase to update
3. **Refresh your app**
4. **Try again**

---

## ✨ Feature Summary

The Expense section now works just like the Bookings payment system:

- Staff can record expenses with payment breakdown
- Enter amounts in both Cash and UPI fields
- Auto-calculates remaining amount when you enter one field
- Validates that total matches the expense amount
- Shows payment breakdown in success message
- Default: all expenses categorized as Cash (unless you change it)

---

**That's it!** 🎉 Run the SQL and you're done!
