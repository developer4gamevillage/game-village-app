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
