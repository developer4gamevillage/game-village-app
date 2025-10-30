-- =====================================================
-- ADD CUSTOMER NAME AND PHONE TO BOOKINGS TABLE
-- =====================================================
-- This migration adds optional customer_name and customer_phone
-- fields to the bookings table to track customer information
-- =====================================================

-- Add customer_name column (optional text field)
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS customer_name TEXT;

-- Add customer_phone column (optional text field)
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS customer_phone TEXT;

-- Add indexes for better query performance (optional but recommended)
CREATE INDEX IF NOT EXISTS idx_bookings_customer_name ON bookings(customer_name);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON bookings(customer_phone);

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================
-- Run this to verify the columns were added successfully:
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'bookings' 
-- AND column_name IN ('customer_name', 'customer_phone');
