-- Query to check if the expense payment columns exist
-- Run this in Supabase SQL Editor to verify your database schema

-- Check if cash_amount and upi_amount columns exist in expenses table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM 
    information_schema.columns
WHERE 
    table_name = 'expenses'
    AND column_name IN ('cash_amount', 'upi_amount', 'amount')
ORDER BY 
    column_name;

-- If this returns 3 rows, the columns exist
-- If it returns only 1 row (amount), you need to run the migration

-- Also check the structure of the expenses table
SELECT * FROM expenses LIMIT 1;
