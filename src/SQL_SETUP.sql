-- ============================================
-- SPORTS CENTER STAFF APP - DATABASE SETUP
-- ============================================
-- Run this in Supabase SQL Editor
-- Copy all and click "Run" button
-- ============================================

-- Step 1: Enable UUID Extension
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- Step 2: Create Tables
-- ============================================

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  pin TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Games table
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  durations INTEGER[] NOT NULL,
  pricing JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  game_name TEXT NOT NULL,
  game_icon TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT,
  duration INTEGER NOT NULL,
  amount NUMERIC NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('scheduled', 'ongoing', 'completed')),
  staff_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses table
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id TEXT,
  game_name TEXT,
  game_icon TEXT,
  item TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Edit History table
CREATE TABLE edit_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('create', 'update', 'delete')),
  module TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_name TEXT,
  changes JSONB,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- Step 3: Create Indexes
-- ============================================
CREATE INDEX idx_bookings_date ON bookings(date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_game_id ON bookings(game_id);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_expenses_game_id ON expenses(game_id);
CREATE INDEX idx_users_pin ON users(pin);
CREATE INDEX idx_edit_history_user ON edit_history(user_name);
CREATE INDEX idx_edit_history_module ON edit_history(module);
CREATE INDEX idx_edit_history_timestamp ON edit_history(timestamp);


-- Step 4: Enable Row Level Security
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE edit_history ENABLE ROW LEVEL SECURITY;


-- Step 5: Create Security Policies
-- ============================================

-- Users policies
CREATE POLICY "Allow read access to users" ON users
  FOR SELECT USING (true);

CREATE POLICY "Allow insert access to users" ON users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update access to users" ON users
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow delete access to users" ON users
  FOR DELETE USING (true);

-- Games policies
CREATE POLICY "Allow all operations on games" ON games
  FOR ALL USING (true);

-- Bookings policies
CREATE POLICY "Allow all operations on bookings" ON bookings
  FOR ALL USING (true);

-- Expenses policies
CREATE POLICY "Allow all operations on expenses" ON expenses
  FOR ALL USING (true);

-- Edit History policies
CREATE POLICY "Allow all operations on edit_history" ON edit_history
  FOR ALL USING (true);


-- Step 6: Insert Default Data
-- ============================================

-- Insert default admin user (PIN: 1234)
INSERT INTO users (name, pin, role) VALUES ('Admin', '1234', 'admin');

-- Insert default staff user (PIN: 5678)
INSERT INTO users (name, pin, role) VALUES ('Staff User', '5678', 'staff');

-- Insert sample games
INSERT INTO games (name, icon, durations, pricing, is_active) VALUES 
('Football', '⚽', ARRAY[30, 60, 90], '{"30": 500, "60": 900, "90": 1200}', true),
('Cricket', '🏏', ARRAY[60, 120], '{"60": 600, "120": 1000}', true),
('Basketball', '🏀', ARRAY[30, 60], '{"30": 400, "60": 700}', true);


-- ============================================
-- SETUP COMPLETE! ✅
-- ============================================
-- Next steps:
-- 1. Verify tables in Table Editor
-- 2. Update /lib/supabase.ts with your credentials
-- 3. Let AI assistant know to update AppContext
-- ============================================
