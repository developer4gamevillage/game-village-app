-- Add actual_start_time column to bookings table
-- This stores the exact timestamp when a booking actually starts (for active/ongoing bookings)

-- Add the column
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS actual_start_time TIMESTAMPTZ;

-- Add comment for documentation
COMMENT ON COLUMN bookings.actual_start_time IS 'Actual start timestamp for ongoing/active bookings (ISO 8601 format)';

-- Create index for better query performance on active bookings
CREATE INDEX IF NOT EXISTS idx_bookings_actual_start_time 
ON bookings(actual_start_time) 
WHERE actual_start_time IS NOT NULL;

-- Migration complete
SELECT 'actual_start_time column added successfully!' as status;
