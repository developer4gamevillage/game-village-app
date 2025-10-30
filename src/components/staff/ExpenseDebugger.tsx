import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { RefreshCw } from 'lucide-react';

export function ExpenseDebugger() {
  const { expenses, refreshData, tenantId } = useApp();
  const today = new Date().toISOString().split('T')[0];
  const todayExpenses = expenses.filter(e => e.date === today);
  const totalExpense = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  useEffect(() => {
    console.log('🐛 ExpenseDebugger - Mounted');
    console.log('🐛 Tenant ID:', tenantId);
    console.log('🐛 Today\'s date:', today);
    console.log('🐛 All expenses:', expenses);
    console.log('🐛 Today\'s expenses:', todayExpenses);
    console.log('🐛 Total expense:', totalExpense);
  }, [expenses, tenantId, today]);

  const handleRefresh = async () => {
    console.log('🔄 Manual refresh triggered');
    await refreshData();
    console.log('✅ Refresh completed');
  };

  return (
    <Card className="m-4 border-2 border-red-500">
      <CardHeader>
        <CardTitle className="text-red-600">Expense Debugger</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p><strong>Tenant ID:</strong> {tenantId}</p>
          <p><strong>Today's Date:</strong> {today}</p>
          <p><strong>Total Expenses in System:</strong> {expenses.length}</p>
          <p><strong>Today's Expenses Count:</strong> {todayExpenses.length}</p>
          <p><strong>Total Expense Amount:</strong> ₹{totalExpense}</p>
        </div>

        <div>
          <p className="font-bold mb-2">Today's Expenses:</p>
          {todayExpenses.length === 0 ? (
            <p className="text-gray-500 italic">No expenses for today</p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {todayExpenses.map((expense, idx) => (
                <li key={expense.id} className="text-sm border-l-2 border-blue-500 pl-2">
                  <div><strong>#{idx + 1}</strong> {expense.item}</div>
                  <div>Amount: ₹{expense.amount}</div>
                  <div>Date: {expense.date}</div>
                  <div>Cash: ₹{expense.cash_amount || 0} | UPI: ₹{expense.upi_amount || 0}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="font-bold mb-2">All Expenses by Date:</p>
          <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
            {expenses.map(expense => (
              <li key={expense.id}>
                {expense.date}: {expense.item} - ₹{expense.amount}
              </li>
            ))}
          </ul>
        </div>

        <Button onClick={handleRefresh} className="w-full">
          <RefreshCw className="mr-2 h-4 w-4" />
          Force Refresh Data
        </Button>

        <div className="text-xs text-gray-600">
          <p>Check browser console for detailed logs</p>
        </div>
      </CardContent>
    </Card>
  );
}
