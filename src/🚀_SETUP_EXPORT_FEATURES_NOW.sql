-- =====================================================
-- 🚀 COMPLETE EXPORT FEATURES SETUP
-- =====================================================
-- This single script will:
-- 1. Check for required columns
-- 2. Add missing columns if needed
-- 3. Set default values for existing data
-- 4. Verify everything is ready
-- =====================================================
-- Safe to run multiple times!
-- =====================================================

\echo ''
\echo '╔════════════════════════════════════════════════════╗'
\echo '║  Excel & PDF Export Features - Complete Setup     ║'
\echo '╚════════════════════════════════════════════════════╝'
\echo ''

-- =====================================================
-- STEP 1: Add Columns to Bookings Table
-- =====================================================

\echo '📊 Setting up Bookings table...'

-- Add customer_name
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'customer_name'
    ) THEN
        ALTER TABLE bookings ADD COLUMN customer_name TEXT;
        RAISE NOTICE '  ✅ Added customer_name to bookings';
    ELSE
        RAISE NOTICE '  ℹ️  customer_name already exists';
    END IF;
END $$;

-- Add customer_phone
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'customer_phone'
    ) THEN
        ALTER TABLE bookings ADD COLUMN customer_phone TEXT;
        RAISE NOTICE '  ✅ Added customer_phone to bookings';
    ELSE
        RAISE NOTICE '  ℹ️  customer_phone already exists';
    END IF;
END $$;

-- Add cash_amount
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'cash_amount'
    ) THEN
        ALTER TABLE bookings ADD COLUMN cash_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '  ✅ Added cash_amount to bookings';
    ELSE
        RAISE NOTICE '  ℹ️  cash_amount already exists';
    END IF;
END $$;

-- Add upi_amount
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' AND column_name = 'upi_amount'
    ) THEN
        ALTER TABLE bookings ADD COLUMN upi_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '  ✅ Added upi_amount to bookings';
    ELSE
        RAISE NOTICE '  ℹ️  upi_amount already exists';
    END IF;
END $$;

\echo ''

-- =====================================================
-- STEP 2: Add Columns to Expenses Table
-- =====================================================

\echo '💰 Setting up Expenses table...'

-- Add cash_amount
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'cash_amount'
    ) THEN
        ALTER TABLE expenses ADD COLUMN cash_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '  ✅ Added cash_amount to expenses';
    ELSE
        RAISE NOTICE '  ℹ️  cash_amount already exists';
    END IF;
END $$;

-- Add upi_amount
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'upi_amount'
    ) THEN
        ALTER TABLE expenses ADD COLUMN upi_amount NUMERIC DEFAULT 0;
        RAISE NOTICE '  ✅ Added upi_amount to expenses';
    ELSE
        RAISE NOTICE '  ℹ️  upi_amount already exists';
    END IF;
END $$;

-- Add sport
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expenses' AND column_name = 'sport'
    ) THEN
        ALTER TABLE expenses ADD COLUMN sport TEXT;
        RAISE NOTICE '  ✅ Added sport to expenses';
    ELSE
        RAISE NOTICE '  ℹ️  sport already exists';
    END IF;
END $$;

\echo ''

-- =====================================================
-- STEP 3: Update Existing Records
-- =====================================================

\echo '🔄 Updating existing records with default values...'

-- Update bookings with missing payment breakdown
DO $$
DECLARE
    updated_bookings INTEGER;
BEGIN
    UPDATE bookings
    SET cash_amount = COALESCE(amount, 0),
        upi_amount = 0
    WHERE (cash_amount IS NULL OR cash_amount = 0)
      AND (upi_amount IS NULL OR upi_amount = 0)
      AND amount > 0;
    
    GET DIAGNOSTICS updated_bookings = ROW_COUNT;
    
    IF updated_bookings > 0 THEN
        RAISE NOTICE '  ✅ Updated % bookings with default cash payment', updated_bookings;
    ELSE
        RAISE NOTICE '  ℹ️  No bookings needed updating';
    END IF;
END $$;

-- Update expenses with missing payment breakdown
DO $$
DECLARE
    updated_expenses INTEGER;
BEGIN
    UPDATE expenses
    SET cash_amount = COALESCE(amount, 0),
        upi_amount = 0
    WHERE (cash_amount IS NULL OR cash_amount = 0)
      AND (upi_amount IS NULL OR upi_amount = 0)
      AND amount > 0;
    
    GET DIAGNOSTICS updated_expenses = ROW_COUNT;
    
    IF updated_expenses > 0 THEN
        RAISE NOTICE '  ✅ Updated % expenses with default cash payment', updated_expenses;
    ELSE
        RAISE NOTICE '  ℹ️  No expenses needed updating';
    END IF;
END $$;

\echo ''

-- =====================================================
-- STEP 4: Verification
-- =====================================================

\echo '🔍 Verifying setup...'
\echo ''

-- Check all columns exist
SELECT 
    '✅ Column Verification' as status,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'customer_name') 
         THEN '✓' ELSE '✗' END as bookings_customer_name,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'customer_phone') 
         THEN '✓' ELSE '✗' END as bookings_customer_phone,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'cash_amount') 
         THEN '✓' ELSE '✗' END as bookings_cash_amount,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'upi_amount') 
         THEN '✓' ELSE '✗' END as bookings_upi_amount,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'expenses' AND column_name = 'cash_amount') 
         THEN '✓' ELSE '✗' END as expenses_cash_amount,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'expenses' AND column_name = 'upi_amount') 
         THEN '✓' ELSE '✗' END as expenses_upi_amount,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'expenses' AND column_name = 'sport') 
         THEN '✓' ELSE '✗' END as expenses_sport;

\echo ''

-- Show data summary
SELECT 
    '📊 Bookings Data Summary' as info,
    COUNT(*) as total_bookings,
    COUNT(*) FILTER (WHERE customer_name IS NOT NULL) as with_customer_name,
    COUNT(*) FILTER (WHERE customer_phone IS NOT NULL) as with_customer_phone,
    COUNT(*) FILTER (WHERE cash_amount > 0 OR upi_amount > 0) as with_payment_breakdown,
    SUM(COALESCE(cash_amount, 0)) as total_cash,
    SUM(COALESCE(upi_amount, 0)) as total_upi,
    SUM(COALESCE(amount, 0)) as total_amount
FROM bookings;

\echo ''

SELECT 
    '💰 Expenses Data Summary' as info,
    COUNT(*) as total_expenses,
    COUNT(*) FILTER (WHERE sport IS NOT NULL) as with_sport_category,
    COUNT(*) FILTER (WHERE cash_amount > 0 OR upi_amount > 0) as with_payment_breakdown,
    SUM(COALESCE(cash_amount, 0)) as total_cash,
    SUM(COALESCE(upi_amount, 0)) as total_upi,
    SUM(COALESCE(amount, 0)) as total_amount
FROM expenses;

\echo ''
\echo '╔════════════════════════════════════════════════════╗'
\echo '║              ✅ SETUP COMPLETE!                    ║'
\echo '╚════════════════════════════════════════════════════╝'
\echo ''
\echo '🎉 Your Excel and PDF export features are ready!'
\echo ''
\echo '📋 Next Steps:'
\echo '  1. Go to Admin Dashboard → Reports'
\echo '  2. Apply a date range filter'
\echo '  3. Click "Excel" or "PDF" button to export'
\echo ''
\echo '📚 For more info, see: ✅_EXPORT_FEATURES_SETUP_GUIDE.md'
\echo ''

-- Show sample booking for verification
\echo '📄 Sample Booking Data (for verification):'
SELECT 
    date,
    game_name,
    COALESCE(customer_name, '(none)') as customer,
    start_time,
    end_time,
    cash_amount,
    upi_amount,
    amount as total,
    status
FROM bookings
ORDER BY created_at DESC
LIMIT 2;

\echo ''

-- Show sample expense for verification
\echo '📄 Sample Expense Data (for verification):'
SELECT 
    date,
    item,
    COALESCE(sport, game_name, '(general)') as category,
    cash_amount,
    upi_amount,
    amount as total,
    created_by
FROM expenses
ORDER BY created_at DESC
LIMIT 2;

\echo ''
\echo '✅ All set! Happy exporting! 📊'
\echo ''
