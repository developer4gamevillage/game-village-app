import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';

export function ExpenseDiagnostic() {
  const { tenantId, currentUser, expenses } = useApp();
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const runDiagnostics = async () => {
    setTesting(true);
    const diagnosticResults: any = {
      timestamp: new Date().toISOString(),
      checks: [],
    };

    try {
      // Check 1: Tenant ID
      diagnosticResults.checks.push({
        name: 'Tenant ID',
        status: tenantId && tenantId !== 'super_admin' ? 'pass' : 'fail',
        value: tenantId || 'NOT SET',
        message: tenantId && tenantId !== 'super_admin' ? 'Valid tenant ID' : 'Invalid or missing tenant ID',
      });

      // Check 2: Current User
      diagnosticResults.checks.push({
        name: 'Current User',
        status: currentUser ? 'pass' : 'fail',
        value: currentUser ? `${currentUser.name} (${currentUser.role})` : 'NOT SET',
        message: currentUser ? 'User authenticated' : 'No user found',
      });

      // Check 3: Expenses in state
      diagnosticResults.checks.push({
        name: 'Expenses in State',
        status: 'info',
        value: expenses.length,
        message: `${expenses.length} expense(s) in React state`,
      });

      // Check 4: Test database connection
      try {
        const { data, error } = await supabase
          .from('expenses')
          .select('count')
          .limit(1);

        diagnosticResults.checks.push({
          name: 'Database Connection',
          status: !error ? 'pass' : 'fail',
          value: !error ? 'Connected' : 'Error',
          message: !error ? 'Successfully connected to expenses table' : error.message,
          error: error,
        });
      } catch (err: any) {
        diagnosticResults.checks.push({
          name: 'Database Connection',
          status: 'fail',
          value: 'Error',
          message: err.message,
          error: err,
        });
      }

      // Check 5: Fetch expenses from database
      if (tenantId && tenantId !== 'super_admin') {
        try {
          const { data, error } = await supabase
            .from('expenses')
            .select('*')
            .eq('tenant_id', tenantId);

          diagnosticResults.checks.push({
            name: 'Fetch Expenses',
            status: !error ? 'pass' : 'fail',
            value: data ? data.length : 0,
            message: !error ? `Found ${data?.length || 0} expense(s) in database` : error.message,
            data: data,
            error: error,
          });
        } catch (err: any) {
          diagnosticResults.checks.push({
            name: 'Fetch Expenses',
            status: 'fail',
            value: 'Error',
            message: err.message,
            error: err,
          });
        }
      }

      // Check 6: Test insert permission
      if (tenantId && tenantId !== 'super_admin') {
        try {
          const testExpense = {
            tenant_id: tenantId,
            item: 'DIAGNOSTIC_TEST_EXPENSE',
            amount: 1,
            date: new Date().toISOString().split('T')[0],
            staff_name: currentUser?.name || 'Test',
            cash_amount: 1,
            upi_amount: 0,
          };

          const { data, error } = await supabase
            .from('expenses')
            .insert(testExpense)
            .select()
            .single();

          if (!error && data) {
            // Delete the test expense
            await supabase.from('expenses').delete().eq('id', data.id);

            diagnosticResults.checks.push({
              name: 'Insert Permission',
              status: 'pass',
              value: 'Allowed',
              message: 'Successfully inserted and deleted test expense',
            });
          } else {
            diagnosticResults.checks.push({
              name: 'Insert Permission',
              status: 'fail',
              value: 'Denied',
              message: error?.message || 'Insert failed',
              error: error,
            });
          }
        } catch (err: any) {
          diagnosticResults.checks.push({
            name: 'Insert Permission',
            status: 'fail',
            value: 'Error',
            message: err.message,
            error: err,
          });
        }
      }

      setResults(diagnosticResults);
    } catch (err: any) {
      console.error('Diagnostic error:', err);
      diagnosticResults.error = err.message;
      setResults(diagnosticResults);
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div className="min-h-screen pb-20 p-4" style={{ backgroundColor: '#F1F5F9' }}>
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Expense System Diagnostics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={runDiagnostics}
            disabled={testing}
            className="w-full"
            style={{ backgroundColor: '#21A6C3' }}
          >
            {testing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Run Diagnostics
              </>
            )}
          </Button>

          {results && (
            <div className="space-y-3 mt-4">
              <div className="text-sm text-gray-500">
                Test run at: {new Date(results.timestamp).toLocaleString()}
              </div>

              {results.checks.map((check: any, index: number) => (
                <Card key={index} className="border-l-4" style={{ borderLeftColor: check.status === 'pass' ? '#22C55E' : check.status === 'fail' ? '#EF4444' : '#3B82F6' }}>
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      {getStatusIcon(check.status)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{check.name}</h3>
                          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                            {check.value}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{check.message}</p>
                        {check.error && (
                          <details className="mt-2">
                            <summary className="text-xs text-red-600 cursor-pointer">
                              Error Details
                            </summary>
                            <pre className="text-xs bg-red-50 p-2 rounded mt-1 overflow-auto">
                              {JSON.stringify(check.error, null, 2)}
                            </pre>
                          </details>
                        )}
                        {check.data && (
                          <details className="mt-2">
                            <summary className="text-xs text-blue-600 cursor-pointer">
                              Data Preview
                            </summary>
                            <pre className="text-xs bg-blue-50 p-2 rounded mt-1 overflow-auto max-h-40">
                              {JSON.stringify(check.data, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {results.error && (
                <Card className="border-red-500 border-2">
                  <CardContent className="pt-4">
                    <div className="text-red-600">
                      <strong>Critical Error:</strong> {results.error}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Instructions:</h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Click "Run Diagnostics" to test the expense system</li>
              <li>All checks should show a green checkmark (✓)</li>
              <li>If any check fails (red X), expand the error details</li>
              <li>Share the error details with support for assistance</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
