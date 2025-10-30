import React, { useState, useEffect } from 'react';
import { Database, ExternalLink, Copy, CheckCircle2, AlertCircle, Zap, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

export function DatabaseSetupScreen() {
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Log that this screen is rendering
  useEffect(() => {
    console.log('✅ DatabaseSetupScreen is now visible');
    console.log('📋 If copy button fails, you can manually copy from SQL_SETUP.sql file');
  }, []);

  const sqlScript = `-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

-- Create indexes
CREATE INDEX idx_bookings_date ON bookings(date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_game_id ON bookings(game_id);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_expenses_game_id ON expenses(game_id);
CREATE INDEX idx_users_pin ON users(pin);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Security Policies
CREATE POLICY "Allow read access to users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow all operations on games" ON games FOR ALL USING (true);
CREATE POLICY "Allow all operations on bookings" ON bookings FOR ALL USING (true);
CREATE POLICY "Allow all operations on expenses" ON expenses FOR ALL USING (true);

-- Insert default data
INSERT INTO users (name, pin, role) VALUES ('Admin', '1234', 'admin');
INSERT INTO users (name, pin, role) VALUES ('Staff User', '5678', 'staff');

INSERT INTO games (name, icon, durations, pricing, is_active) VALUES 
('Football', '⚽', ARRAY[30, 60, 90], '{"30": 500, "60": 900, "90": 1200}', true),
('Cricket', '🏏', ARRAY[60, 120], '{"60": 600, "120": 1000}', true),
('Basketball', '🏀', ARRAY[30, 60], '{"30": 400, "60": 700}', true);`;

  const handleQuickSetup = async () => {
    // Step 1: Copy to clipboard
    setStep(1);
    try {
      await navigator.clipboard.writeText(sqlScript);
      setCopied(true);
      
      // Step 2: Show success and prepare to open
      setTimeout(() => {
        setStep(2);
        
        // Step 3: Open Supabase
        setTimeout(() => {
          window.open('https://supabase.com/dashboard/project/egqxzteykcrjitklgict/sql/new', '_blank');
          setStep(3);
        }, 1000);
      }, 500);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback method
      const textarea = document.createElement('textarea');
      textarea.value = sqlScript;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => {
          setStep(2);
          setTimeout(() => {
            window.open('https://supabase.com/dashboard/project/egqxzteykcrjitklgict/sql/new', '_blank');
            setStep(3);
          }, 1000);
        }, 500);
      } catch (e) {
        console.error('Fallback copy failed:', e);
        alert('Please manually copy the SQL from the textarea below');
      }
      document.body.removeChild(textarea);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F1F5F9' }}>
      <div className="w-full max-w-2xl">
        {/* BIG HERO SECTION */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-4" style={{ 
            backgroundColor: '#21A6C3',
            boxShadow: '0 8px 32px rgba(33, 166, 195, 0.3)'
          }}>
            <Database className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl mb-3" style={{ color: '#1E293B' }}>
            🚀 One-Click Database Setup
          </h1>
          <p className="text-lg" style={{ color: '#64748B' }}>
            Your app is connected! Just need to create the database tables.
          </p>
        </div>

        {/* MAIN QUICK SETUP CARD */}
        <Card className="border-0 shadow-2xl mb-6" style={{ 
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          color: 'white'
        }}>
          <CardContent className="pt-8 pb-8">
            <div className="text-center">
              <Zap className="w-12 h-12 mx-auto mb-4" />
              <h2 className="text-2xl mb-3">Automated Guided Setup</h2>
              <p className="text-sm mb-6 opacity-90 max-w-md mx-auto">
                Click the button below. We'll copy the SQL script and open Supabase for you.
                Then just paste (Ctrl+V or Cmd+V) and click "Run"!
              </p>
              
              {step === 1 && !copied && (
                <Button
                  onClick={handleQuickSetup}
                  className="w-full max-w-sm"
                  style={{ 
                    backgroundColor: 'white', 
                    color: '#10B981',
                    fontSize: '18px',
                    height: '56px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
                  }}
                >
                  <Zap className="mr-2 h-6 w-6" />
                  Start Quick Setup
                </Button>
              )}

              {step >= 1 && copied && (
                <div className="space-y-4">
                  {/* Step 1: Copied */}
                  <div className="flex items-center justify-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                    <CheckCircle2 className="w-6 h-6" />
                    <span className="text-lg">✅ Step 1: SQL Copied to Clipboard!</span>
                  </div>

                  {step >= 2 && (
                    <div className="flex items-center justify-center gap-3 p-4 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-lg">📂 Step 2: Opening Supabase SQL Editor...</span>
                    </div>
                  )}

                  {step >= 3 && (
                    <div className="p-6 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.95)', color: '#1E293B' }}>
                      <h3 className="text-xl mb-4">📋 Step 3: In the Supabase tab that just opened:</h3>
                      <div className="space-y-3 text-left max-w-md mx-auto">
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 text-sm" style={{ backgroundColor: '#10B981', color: 'white' }}>
                            1
                          </div>
                          <p className="text-sm">Paste the SQL script (Ctrl+V or Cmd+V or right-click → Paste)</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 text-sm" style={{ backgroundColor: '#10B981', color: 'white' }}>
                            2
                          </div>
                          <p className="text-sm">Click the <strong>"Run"</strong> button (bottom-right corner)</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 text-sm" style={{ backgroundColor: '#10B981', color: 'white' }}>
                            3
                          </div>
                          <p className="text-sm">Wait for "Success" message</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 text-sm" style={{ backgroundColor: '#10B981', color: 'white' }}>
                            4
                          </div>
                          <p className="text-sm">Return here and click refresh below</p>
                        </div>
                      </div>
                      
                      <div className="mt-6 pt-6 border-t" style={{ borderColor: '#E5E7EB' }}>
                        <Button
                          onClick={handleRefresh}
                          disabled={refreshing}
                          className="w-full"
                          style={{ 
                            backgroundColor: '#10B981',
                            color: 'white',
                            fontSize: '16px',
                            height: '48px'
                          }}
                        >
                          {refreshing ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Refreshing...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="mr-2 h-5 w-5" />
                              I've Run the SQL - Refresh App
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step >= 3 && (
                <p className="text-xs mt-4 opacity-75">
                  💡 Didn't open? <a 
                    href="https://supabase.com/dashboard/project/egqxzteykcrjitklgict/sql/new" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    Click here to open Supabase manually
                  </a>
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ALTERNATIVE MANUAL METHOD */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-center" style={{ color: '#64748B', fontSize: '16px' }}>
              Prefer Manual Setup?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <details className="cursor-pointer">
              <summary className="text-sm mb-4" style={{ color: '#64748B' }}>
                Click to view manual setup instructions
              </summary>
              
              <div className="space-y-4 mt-4">
                {/* Manual Step 1 */}
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: '#21A6C3', color: 'white' }}>
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-2">Copy SQL Script</h3>
                    <Button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(sqlScript);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        } catch (err) {
                          const textarea = document.createElement('textarea');
                          textarea.value = sqlScript;
                          document.body.appendChild(textarea);
                          textarea.select();
                          document.execCommand('copy');
                          document.body.removeChild(textarea);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy SQL Script
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Manual Step 2 */}
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: '#21A6C3', color: 'white' }}>
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-2">Open Supabase SQL Editor</h3>
                    <Button
                      onClick={() => window.open('https://supabase.com/dashboard/project/egqxzteykcrjitklgict/sql/new', '_blank')}
                      variant="outline"
                      className="w-full"
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Open SQL Editor
                    </Button>
                  </div>
                </div>

                {/* Manual Step 3 */}
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: '#21A6C3', color: 'white' }}>
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-2">Paste & Run</h3>
                    <p className="text-sm" style={{ color: '#64748B' }}>
                      Paste the SQL and click "Run", then refresh this page
                    </p>
                  </div>
                </div>
              </div>
            </details>
          </CardContent>
        </Card>

        {/* INFO FOOTER */}
        <div className="mt-6 text-center text-sm" style={{ color: '#94A3B8' }}>
          <p>
            This creates 4 tables with demo users (Admin PIN: 1234, Staff PIN: 5678)
          </p>
          <p className="mt-2">
            Need help? Check <strong>SQL_SETUP.sql</strong> in your project files
          </p>
        </div>
      </div>
    </div>
  );
}
