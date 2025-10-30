-- =====================================================
-- ADD MISSING COLUMNS FOR EXCEL/PDF EXPORT
-- =====================================================
-- This script adds any missing columns needed for
-- the Excel and PDF export functionality
-- Run this ONLY if SQL_VERIFY_EXPORT_COLUMNS.sql
-- reported missing columns
-- =====================================================

-- Add customer_name to bookings if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'customer_name'
    ) THEN
        ALTER TABLE bookings ADD COLUMN customer_name TEXT;
        RAISE NOTICE '✅ Added customer_name to bookings table';
    ELSE
        RAISE NOTICE 'ℹ️ customer_name already exists in bookings table';
    END IF;
END $$;

-- Add customer_phone to bookings if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'customer_phone'
    ) THEN
        ALTER TABLE bookings ADD COLUMN customer_phone TEXT;
        RAISE NOTICE '✅ Added customer_phone to bookings table';
    ELSE
        RAISE NOTICE 'ℹ️ customer_phone already exists in bookings table';
    END IF;
END $$;

-- Add cash_amount to bookings if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'cash_amount'
    ) THEN
        ALTER TABLE bookings ADD COLUMN cash_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '✅ Added cash_amount to bookings table';
    ELSE
        RAISE NOTICE 'ℹ️ cash_amount already exists in bookings table';
    END IF;
END $$;

-- Add upi_amount to bookings if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'upi_amount'
    ) THEN
        ALTER TABLE bookings ADD COLUMN upi_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '✅ Added upi_amount to bookings table';
    ELSE
        RAISE NOTICE 'ℹ️ upi_amount already exists in bookings table';
    END IF;
END $$;

-- Add cash_amount to expenses if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'cash_amount'
    ) THEN
        ALTER TABLE expenses ADD COLUMN cash_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '✅ Added cash_amount to expenses table';
    ELSE
        RAISE NOTICE 'ℹ️ cash_amount already exists in expenses table';
    END IF;
END $$;

-- Add upi_amount to expenses if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'upi_amount'
    ) THEN
        ALTER TABLE expenses ADD COLUMN upi_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '✅ Added upi_amount to expenses table';
    ELSE
        RAISE NOTICE 'ℹ️ upi_amount already exists in expenses table';
    END IF;
END $$;

-- Add sport to expenses if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'sport'
    ) THEN
        ALTER TABLE expenses ADD COLUMN sport TEXT;
        RAISE NOTICE '✅ Added sport to expenses table';
    ELSE
        RAISE NOTICE 'ℹ️ sport already exists in expenses table';
    END IF;
END $$;

-- =====================================================
-- IMPORTANT: Update existing records
-- =====================================================
-- For existing records without payment breakdown,
-- assume the entire amount was cash if payment info is missing
-- This ensures exports show complete information
-- =====================================================

-- Update bookings: Set cash_amount = amount where payment breakdown is missing
UPDATE bookings
SET cash_amount = amount,
    upi_amount = 0
WHERE cash_amount IS NULL 
  AND upi_amount IS NULL 
  AND amount > 0;

-- Get count of updated bookings
DO $$
DECLARE
    updated_count INTEGER;
BEGIN
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RAISE NOTICE '✅ Updated % booking records with default cash payment', updated_count;
END $$;

-- Update expenses: Set cash_amount = amount where payment breakdown is missing  
UPDATE expenses
SET cash_amount = amount,
    upi_amount = 0
WHERE cash_amount IS NULL 
  AND upi_amount IS NULL 
  AND amount > 0;

-- Get count of updated expenses
DO $$
DECLARE
    updated_count INTEGER;
BEGIN
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RAISE NOTICE '✅ Updated % expense records with default cash payment', updated_count;
END $$;

-- =====================================================
-- VERIFICATION
-- =====================================================
-- Check that all columns now exist
-- =====================================================

SELECT 
    'Column Verification' as status,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'customer_name') as bookings_customer_name,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'customer_phone') as bookings_customer_phone,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'cash_amount') as bookings_cash_amount,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'upi_amount') as bookings_upi_amount,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'expenses' AND column_name = 'cash_amount') as expenses_cash_amount,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'expenses' AND column_name = 'upi_amount') as expenses_upi_amount,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'expenses' AND column_name = 'sport') as expenses_sport;

-- =====================================================
-- ✅ SETUP COMPLETE!
-- =====================================================
-- Your Excel and PDF exports are now ready to use
-- with full customer and payment information!
-- =====================================================
