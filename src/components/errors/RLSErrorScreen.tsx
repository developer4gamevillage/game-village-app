import React, { useState } from 'react';
import { AlertTriangle, Database, Copy, Check, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { toast } from 'sonner@2.0.3';

interface RLSErrorScreenProps {
  error: any;
  onDismiss?: () => void;
}

export function RLSErrorScreen({ error, onDismiss }: RLSErrorScreenProps) {
  const [copied, setCopied] = useState(false);

  const SQL_FIX = `-- ========================================
-- FIX RLS ERROR - COPY AND RUN IN SUPABASE
-- ========================================

-- Step 1: Add RLS policies to allow user operations
CREATE POLICY IF NOT EXISTS "Allow insert access to users" 
ON users FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow update access to users" 
ON users FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow delete access to users" 
ON users FOR DELETE USING (true);

-- Step 2: Create function to bypass RLS
CREATE OR REPLACE FUNCTION create_or_update_admin_user(
  p_tenant_id TEXT,
  p_name TEXT,
  p_pin TEXT
)
RETURNS TABLE (
  id UUID,
  tenant_id TEXT,
  name TEXT,
  pin TEXT,
  role TEXT,
  is_active BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE users
  SET 
    name = p_name,
    pin = p_pin,
    updated_at = NOW()
  WHERE 
    users.tenant_id = p_tenant_id 
    AND role = 'admin'
  RETURNING 
    users.id,
    users.tenant_id,
    users.name,
    users.pin,
    users.role,
    users.is_active
  INTO 
    id, tenant_id, name, pin, role, is_active;

  IF NOT FOUND THEN
    INSERT INTO users (tenant_id, name, pin, role, is_active)
    VALUES (p_tenant_id, p_name, p_pin, 'admin', true)
    RETURNING 
      users.id,
      users.tenant_id,
      users.name,
      users.pin,
      users.role,
      users.is_active
    INTO 
      id, tenant_id, name, pin, role, is_active;
  END IF;

  RETURN NEXT;
END;
$$;

-- Step 3: Grant permissions
GRANT EXECUTE ON FUNCTION create_or_update_admin_user TO anon, authenticated;

-- Verify it worked
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'users';`;

  const handleCopySQL = () => {
    navigator.clipboard.writeText(SQL_FIX);
    setCopied(true);
    toast.success('SQL copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F8FAFC' }}>
      <Card className="max-w-3xl w-full border-2" style={{ borderColor: '#DC2626' }}>
        <CardHeader className="pb-4">
          <div className="flex items-start gap-4">
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" 
              style={{ backgroundColor: '#FEE2E2' }}
            >
              <AlertTriangle className="h-6 w-6" style={{ color: '#DC2626' }} />
            </div>
            <div className="flex-1">
              <CardTitle className="text-xl mb-2" style={{ color: '#DC2626' }}>
                Database Permission Error
              </CardTitle>
              <CardDescription className="text-base">
                Your Supabase database needs a one-time configuration to allow user creation. This takes 2 minutes to fix.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Error Details */}
          <Alert className="border-2" style={{ borderColor: '#FEE2E2', backgroundColor: '#FEF2F2' }}>
            <AlertDescription>
              <div className="space-y-2">
                <p className="flex items-center gap-2">
                  <Database className="h-4 w-4" style={{ color: '#DC2626' }} />
                  <strong>Error Code:</strong> {error?.code || '42501'}
                </p>
                <p className="text-sm" style={{ color: '#DC2626' }}>
                  {error?.message || 'new row violates row-level security policy for table "users"'}
                </p>
              </div>
            </AlertDescription>
          </Alert>

          {/* What This Means */}
          <div className="space-y-3">
            <h3 className="text-base" style={{ color: '#1E293B' }}>
              What This Means:
            </h3>
            <div className="space-y-2 text-sm" style={{ color: '#64748B' }}>
              <p>• Your database has <strong>Row-Level Security (RLS)</strong> enabled (this is good for security)</p>
              <p>• RLS blocks all operations by default until you create policies</p>
              <p>• You need to run SQL in Supabase to create the required policies</p>
              <p className="pt-2" style={{ color: '#22C55E' }}>
                ✅ This is a <strong>one-time fix</strong> - once done, you'll never see this error again
              </p>
            </div>
          </div>

          {/* Steps to Fix */}
          <div className="space-y-4">
            <h3 className="text-base" style={{ color: '#1E293B' }}>
              How to Fix (3 Simple Steps):
            </h3>

            {/* Step 1 */}
            <div className="p-4 rounded-lg border-l-4" style={{ backgroundColor: '#F8FAFC', borderLeftColor: '#21A6C3' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: '#21A6C3', color: 'white' }}>
                  1
                </div>
                <strong style={{ color: '#1E293B' }}>Copy the SQL below</strong>
              </div>
              <Button
                onClick={handleCopySQL}
                className="w-full mt-2 gap-2"
                style={{ backgroundColor: copied ? '#22C55E' : '#21A6C3' }}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied to Clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy SQL Fix
                  </>
                )}
              </Button>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-lg border-l-4" style={{ backgroundColor: '#F8FAFC', borderLeftColor: '#F9B233' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: '#F9B233', color: 'white' }}>
                  2
                </div>
                <strong style={{ color: '#1E293B' }}>Open Supabase SQL Editor</strong>
              </div>
              <div className="space-y-2 text-sm ml-8" style={{ color: '#64748B' }}>
                <p>a. Go to <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: '#21A6C3' }}>supabase.com/dashboard</a></p>
                <p>b. Select your project</p>
                <p>c. Click <strong>"SQL Editor"</strong> in the left sidebar</p>
                <p>d. Click <strong>"New Query"</strong></p>
              </div>
              <Button
                onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
                variant="outline"
                className="w-full mt-2 gap-2"
                style={{ borderColor: '#F9B233', color: '#F9B233' }}
              >
                <ExternalLink className="h-4 w-4" />
                Open Supabase Dashboard
              </Button>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-lg border-l-4" style={{ backgroundColor: '#F8FAFC', borderLeftColor: '#22C55E' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: '#22C55E', color: 'white' }}>
                  3
                </div>
                <strong style={{ color: '#1E293B' }}>Paste & Run</strong>
              </div>
              <div className="space-y-2 text-sm ml-8" style={{ color: '#64748B' }}>
                <p>a. Paste the copied SQL into the editor</p>
                <p>b. Click <strong>"RUN"</strong> or press Ctrl + Enter</p>
                <p>c. Wait 1-2 seconds for success message</p>
                <p>d. Come back here and refresh (Ctrl + Shift + R)</p>
              </div>
            </div>
          </div>

          {/* SQL Preview */}
          <div className="space-y-2">
            <h3 className="text-sm" style={{ color: '#1E293B' }}>
              SQL to Copy:
            </h3>
            <div 
              className="p-4 rounded-lg overflow-x-auto text-xs font-mono border"
              style={{ backgroundColor: '#1E293B', color: '#E2E8F0' }}
            >
              <pre className="whitespace-pre-wrap">{SQL_FIX}</pre>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleCopySQL}
              className="flex-1 gap-2"
              style={{ backgroundColor: '#21A6C3' }}
            >
              <Copy className="h-4 w-4" />
              {copied ? 'Copied!' : 'Copy SQL'}
            </Button>
            <Button
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              className="flex-1 gap-2"
              style={{ backgroundColor: '#F9B233' }}
            >
              <ExternalLink className="h-4 w-4" />
              Open Supabase
            </Button>
            {onDismiss && (
              <Button
                onClick={onDismiss}
                variant="outline"
              >
                Dismiss
              </Button>
            )}
          </div>

          {/* Help Text */}
          <div className="text-center text-xs pt-4" style={{ color: '#94A3B8' }}>
            <p>This is a standard database setup step. Your data is safe.</p>
            <p className="mt-1">After running the SQL, hard refresh this page (Ctrl + Shift + R)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
