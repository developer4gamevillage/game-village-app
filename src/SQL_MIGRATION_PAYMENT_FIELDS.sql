-- ============================================
-- Payment Fields Migration for Bookings
-- ============================================
-- This script adds payment tracking fields to the bookings table
-- Run this in your Supabase SQL Editor

-- Step 1: Add payment columns to bookings table
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'not_paid' CHECK (payment_status IN ('paid', 'not_paid')),
ADD COLUMN IF NOT EXISTS cash_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS upi_amount NUMERIC DEFAULT 0;

-- Step 2: Update existing completed bookings to have not_paid status
UPDATE bookings
SET payment_status = 'not_paid'
WHERE payment_status IS NULL;

-- Step 3: Create index for faster payment queries
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);

-- Done! The bookings table now has payment tracking capabilities
