-- ============================================
-- MULTI-TENANT SAAS MIGRATION
-- ============================================
-- Transforms single-tenant app to multi-tenant SaaS
-- Adds tenant_id to all tables and creates new tables
-- ============================================

-- Step 1: Create Sports Centers table
-- ============================================
CREATE TABLE IF NOT EXISTS sports_centers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id TEXT UNIQUE NOT NULL,
  center_name TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  admin_phone TEXT,
  admin_pin TEXT,
  admin_username TEXT UNIQUE,
  admin_password_hash TEXT,
  logo_url TEXT,
  plan_type TEXT NOT NULL DEFAULT 'Basic',
  subscription_start DATE NOT NULL,
  subscription_end DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Suspended', 'Trial')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 2: Create Super Admins table
-- ============================================
CREATE TABLE IF NOT EXISTS super_admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  pin TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 3: Create Subscription Plans table
-- ============================================
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_name TEXT UNIQUE NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10, 2),
  price_yearly DECIMAL(10, 2),
  max_staff INTEGER,
  max_games INTEGER,
  features JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 4: Create Subscriptions table
-- ============================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sports_center_id UUID REFERENCES sports_centers(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL,
  plan_id UUID REFERENCES subscription_plans(id),
  plan_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  amount DECIMAL(10, 2),
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Trial', 'Expired', 'Cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 5: Add tenant_id to existing tables
-- ============================================

-- Add tenant_id to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS tenant_id TEXT;

-- Add tenant_id to bookings table
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS tenant_id TEXT;

-- Add tenant_id to expenses table
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS tenant_id TEXT;

-- Add tenant_id to games table
ALTER TABLE games ADD COLUMN IF NOT EXISTS tenant_id TEXT;

-- Step 6: Create indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_bookings_tenant ON bookings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_expenses_tenant ON expenses(tenant_id);
CREATE INDEX IF NOT EXISTS idx_games_tenant ON games(tenant_id);
CREATE INDEX IF NOT EXISTS idx_sports_centers_tenant ON sports_centers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant ON subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_super_admins_username ON super_admins(username);

-- Step 7: Enable Row Level Security
-- ============================================
ALTER TABLE sports_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE super_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Step 8: Create Security Policies
-- ============================================
DO $$
BEGIN
  -- Sports Centers Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'sports_centers' 
    AND policyname = 'Allow all operations on sports_centers'
  ) THEN
    CREATE POLICY "Allow all operations on sports_centers" ON sports_centers
      FOR ALL USING (true);
  END IF;

  -- Super Admins Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'super_admins' 
    AND policyname = 'Allow all operations on super_admins'
  ) THEN
    CREATE POLICY "Allow all operations on super_admins" ON super_admins
      FOR ALL USING (true);
  END IF;

  -- Subscription Plans Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'subscription_plans' 
    AND policyname = 'Allow all operations on subscription_plans'
  ) THEN
    CREATE POLICY "Allow all operations on subscription_plans" ON subscription_plans
      FOR ALL USING (true);
  END IF;

  -- Subscriptions Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'subscriptions' 
    AND policyname = 'Allow all operations on subscriptions'
  ) THEN
    CREATE POLICY "Allow all operations on subscriptions" ON subscriptions
      FOR ALL USING (true);
  END IF;
END $$;

-- Step 9: Insert default subscription plans
-- ============================================
INSERT INTO subscription_plans (plan_name, description, price_monthly, price_yearly, max_staff, max_games, features)
VALUES 
  ('Basic', 'Perfect for small sports centers', 999.00, 9990.00, 5, 5, '["Basic Analytics", "Email Support", "5 Staff Members", "5 Games"]'),
  ('Pro', 'Ideal for growing centers', 1999.00, 19990.00, 15, 15, '["Advanced Analytics", "Priority Support", "15 Staff Members", "15 Games", "Custom Reports"]'),
  ('Enterprise', 'For large sports complexes', 3999.00, 39990.00, -1, -1, '["Full Analytics", "24/7 Support", "Unlimited Staff", "Unlimited Games", "Custom Branding", "API Access"]')
ON CONFLICT (plan_name) DO NOTHING;

-- Step 10: Insert default super admin
-- ============================================
-- Username: GameVillageSuper
-- Password: 011223 (hashed as base64: MDExMjIz)
INSERT INTO super_admins (name, email, username, password_hash, pin)
VALUES (
  'Game Village Super Admin',
  'superadmin@gamevillage.com',
  'GameVillageSuper',
  'MDExMjIz',
  '000000'
)
ON CONFLICT (username) DO NOTHING;

-- ============================================
-- MIGRATION COMPLETE! ✅
-- ============================================
-- Your app is now multi-tenant ready!
-- All existing data will need a tenant_id assigned.
-- New sports centers can be created from Super Admin dashboard.
-- ============================================
