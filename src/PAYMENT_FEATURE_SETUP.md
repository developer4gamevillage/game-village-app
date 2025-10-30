# 💰 Payment Feature Setup Guide

## Overview
The payment tracking feature allows staff to record cash and UPI payment details for completed bookings. This ensures accurate financial tracking and reporting.

---

## 🚀 Setup Instructions

### Step 1: Run SQL Migration
Run the SQL migration to add payment fields to your bookings table:

1. Open your **Supabase Dashboard**
2. Go to **SQL Editor**
3. Open the file `/SQL_MIGRATION_PAYMENT_FIELDS.sql`
4. Copy and paste the SQL code into the editor
5. Click **Run** to execute the migration

The migration will:
- Add `payment_status` column (default: 'not_paid')
- Add `cash_amount` column (default: 0)
- Add `upi_amount` column (default: 0)
- Create an index for faster payment queries
- Update existing completed bookings to 'not_paid' status

---

## ✨ Features

### Staff Dashboard - Completed Bookings Card

1. **Payment Status Button**
   - Shows "Not Paid" by default for all completed bookings
   - Shows "Paid" with payment breakdown once payment is recorded
   - Green background when paid, outline style when not paid

2. **Payment Input Fields**
   - Click "Not Paid" button to reveal payment input fields
   - Two input fields: **Cash Amount** and **UPI/GPay Amount**
   - Real-time total calculation
   - Pre-filled with full amount in Cash by default

3. **Payment Validation**
   - Total (Cash + UPI) must equal the slot price
   - No negative amounts allowed
   - Clear error messages for validation failures

4. **Save Payment**
   - Records cash amount, UPI amount, and total
   - Updates payment status to "Paid"
   - Shows success toast with payment breakdown
   - Logs payment action in edit history
   - Auto-refreshes booking data

5. **Payment Display**
   - Once paid, button shows: "Paid (Cash: ₹X | UPI: ₹Y)"
   - Cannot be changed once marked as paid (prevents accidental modifications)
   - Green checkmark icon for visual confirmation

---

## 📊 Database Schema

### Bookings Table - New Columns

```sql
payment_status TEXT DEFAULT 'not_paid' CHECK (payment_status IN ('paid', 'not_paid'))
cash_amount NUMERIC DEFAULT 0
upi_amount NUMERIC DEFAULT 0
```

---

## 🎯 User Flow

### Recording Payment (Staff)

1. Staff views completed bookings in BookingList screen
2. Each completed booking shows a "Not Paid" button
3. Staff clicks "Not Paid" to open payment input
4. Staff enters:
   - Cash amount received
   - UPI/GPay amount received
5. System validates that Cash + UPI = Slot Price
6. If valid, staff clicks "Save Payment"
7. System records payment details and updates status to "Paid"
8. Button now shows "Paid (Cash: ₹X | UPI: ₹Y)" with green background

### Example Scenario

**Booking Details:**
- Game: Cricket Turf
- Duration: 60 minutes
- Amount: ₹500

**Payment Recording:**
- Cash: ₹300
- UPI: ₹200
- Total: ₹500 ✓ (matches slot price)

**Result:**
- Payment Status: Paid
- Cash Amount: ₹300
- UPI Amount: ₹200
- Button displays: "Paid (Cash: ₹300 | UPI: ₹200)"

---

## 🔐 Security & Validation

1. **Amount Validation**
   - Total must equal slot price
   - No negative amounts
   - Decimal values supported (e.g., ₹150.50)

2. **User Authentication**
   - Requires logged-in user
   - Records user who marked payment

3. **Edit History**
   - All payment actions logged
   - Tracks who, when, and what changed
   - Includes old and new values

4. **Single Payment Recording**
   - Once marked as "Paid", status cannot be changed via button
   - Prevents accidental double-payments or modifications
   - Can still be edited via admin panel if needed

---

## 📱 UI/UX Features

1. **Inline Payment Form**
   - Appears below payment button
   - Light background to distinguish from card
   - Clear labels with icons
   - Real-time total calculation

2. **Visual Indicators**
   - Cash: Green Banknote icon
   - UPI: Blue CreditCard icon
   - Paid status: Green CheckCircle icon

3. **Responsive Design**
   - Works on mobile and desktop
   - Touch-friendly buttons
   - Proper spacing for easy data entry

4. **Toast Notifications**
   - Success: "Payment recorded successfully"
   - Error: Clear validation messages
   - Includes payment breakdown in success toast

---

## 🧪 Testing Checklist

- [ ] Run SQL migration successfully
- [ ] View completed bookings in Staff Dashboard
- [ ] Click "Not Paid" button to open payment form
- [ ] Enter valid cash and UPI amounts (total = slot price)
- [ ] Save payment and verify success
- [ ] Verify button shows "Paid" with breakdown
- [ ] Try to enter invalid amounts (total ≠ slot price)
- [ ] Verify validation error appears
- [ ] Check edit history logs payment action
- [ ] Verify payment persists after page refresh

---

## 🎨 Color Palette

- **Primary (Paid Status)**: #22C55E (Green)
- **Primary (Action Button)**: #21A6C3 (Teal)
- **Cash Icon**: #22C55E (Green)
- **UPI Icon**: #21A6C3 (Teal)
- **Background**: #F8FAFC (Light Gray)
- **Border**: #E2E8F0 (Gray)

---

## 📝 Notes

- Payment feature is only available for **completed bookings**
- Staff must enter payment details immediately after completing a booking
- Admin panel can view payment reports and analytics
- Payment data is included in daily reports and revenue summaries
- All payment transactions are logged in edit history for auditing

---

## 🆘 Troubleshooting

### Issue: "Total amount must match slot price" error
**Solution:** Ensure Cash + UPI exactly equals the booking amount. Check for decimal places.

### Issue: Payment button not showing
**Solution:** 
1. Verify SQL migration was run successfully
2. Check that booking status is "completed"
3. Refresh the page

### Issue: Payment not saving
**Solution:**
1. Verify user is logged in
2. Check browser console for errors
3. Verify database connection
4. Ensure RLS policies allow updates

### Issue: Can't change payment after marking as paid
**Solution:** This is by design. Contact admin to modify payment details through admin panel if needed.

---

## ✅ Success Indicators

When the payment feature is working correctly:
- ✓ "Not Paid" button appears on all completed bookings
- ✓ Payment form opens when button is clicked
- ✓ Validation works correctly
- ✓ Payment saves successfully
- ✓ Status updates to "Paid" with breakdown
- ✓ Edit history logs the payment action
- ✓ Data persists across page refreshes

---

**Last Updated:** October 18, 2025
**Feature Version:** 1.0
**Compatible With:** Sports Center Staff App v2.0+
