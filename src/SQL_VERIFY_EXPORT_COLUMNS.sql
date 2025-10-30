-- =====================================================
-- EXCEL/PDF EXPORT COLUMNS VERIFICATION
-- =====================================================
-- This script verifies that all required columns exist
-- for the Excel and PDF export functionality
-- Run this in Supabase SQL Editor
-- =====================================================

-- Check if required columns exist in bookings table
DO $$ 
DECLARE
    missing_columns TEXT := '';
BEGIN
    -- Check customerName
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'customer_name'
    ) THEN
        missing_columns := missing_columns || 'bookings.customer_name, ';
    END IF;

    -- Check customerPhone
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'customer_phone'
    ) THEN
        missing_columns := missing_columns || 'bookings.customer_phone, ';
    END IF;

    -- Check cash_amount
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'cash_amount'
    ) THEN
        missing_columns := missing_columns || 'bookings.cash_amount, ';
    END IF;

    -- Check upi_amount
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'upi_amount'
    ) THEN
        missing_columns := missing_columns || 'bookings.upi_amount, ';
    END IF;

    -- Check if required columns exist in expenses table
    -- Check cash_amount
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'cash_amount'
    ) THEN
        missing_columns := missing_columns || 'expenses.cash_amount, ';
    END IF;

    -- Check upi_amount
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'upi_amount'
    ) THEN
        missing_columns := missing_columns || 'expenses.upi_amount, ';
    END IF;

    -- Check sport
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'sport'
    ) THEN
        missing_columns := missing_columns || 'expenses.sport, ';
    END IF;

    -- Report results
    IF missing_columns = '' THEN
        RAISE NOTICE '✅ SUCCESS: All required columns exist for Excel/PDF export!';
    ELSE
        RAISE NOTICE '⚠️ WARNING: Missing columns: %', RTRIM(missing_columns, ', ');
        RAISE NOTICE 'The export functions will work but may show NULL values for missing fields.';
        RAISE NOTICE 'Run the SQL_ADD_MISSING_EXPORT_COLUMNS.sql script to add them.';
    END IF;
END $$;

-- Verify data integrity - check if payment amounts equal total amount
SELECT 
    'Bookings Payment Integrity Check' as check_type,
    COUNT(*) as total_bookings,
    COUNT(*) FILTER (WHERE cash_amount IS NOT NULL OR upi_amount IS NOT NULL) as bookings_with_payment_info,
    COUNT(*) FILTER (WHERE (COALESCE(cash_amount, 0) + COALESCE(upi_amount, 0)) = amount) as payment_amounts_match
FROM bookings
WHERE status = 'completed';

SELECT 
    'Expenses Payment Integrity Check' as check_type,
    COUNT(*) as total_expenses,
    COUNT(*) FILTER (WHERE cash_amount IS NOT NULL OR upi_amount IS NOT NULL) as expenses_with_payment_info,
    COUNT(*) FILTER (WHERE (COALESCE(cash_amount, 0) + COALESCE(upi_amount, 0)) = amount) as payment_amounts_match
FROM expenses;

-- Show sample data to verify export will work correctly
SELECT 
    '=== SAMPLE BOOKING DATA FOR EXPORT ===' as info,
    date,
    game_name,
    customer_name,
    customer_phone,
    start_time,
    end_time,
    duration,
    cash_amount,
    upi_amount,
    amount,
    status,
    created_by
FROM bookings
ORDER BY created_at DESC
LIMIT 3;

SELECT 
    '=== SAMPLE EXPENSE DATA FOR EXPORT ===' as info,
    date,
    item,
    sport,
    game_name,
    cash_amount,
    upi_amount,
    amount,
    notes,
    created_by
FROM expenses
ORDER BY created_at DESC
LIMIT 3;

-- =====================================================
-- VERIFICATION COMPLETE
-- =====================================================
-- If all columns exist, no action needed!
-- If columns are missing, proceed to next script.
-- =====================================================
