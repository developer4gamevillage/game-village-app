import React from 'react';
import { ArrowLeft, Receipt, Banknote, CreditCard, Tag, Calendar as CalendarIcon, User, FileText } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { GameIcon } from '../shared/GameIcon';
import { useApp } from '../../context/AppContext';
import { format } from 'date-fns';

interface StaffExpenseDetailProps {
  onBack: () => void;
}

export function StaffExpenseDetail({ 
  onBack
}: StaffExpenseDetailProps) {
  const { expenses, games } = useApp();
  
  // Filter for today's expenses
  const today = new Date().toISOString().split('T')[0];
  console.log('🔍 StaffExpenseDetail - Today\'s date:', today);
  console.log('🔍 StaffExpenseDetail - All expenses:', expenses.length, expenses);
  
  const todayExpenses = expenses.filter(e => e.date === today);
  console.log('🔍 StaffExpenseDetail - Today\'s expenses:', todayExpenses.length, todayExpenses);
  
  const totalExpense = todayExpenses.reduce((sum, e) => {
    console.log(`  Adding expense: ${e.item} - ₹${e.amount}`);
    return sum + e.amount;
  }, 0);
  console.log('🔍 StaffExpenseDetail - Total expense:', totalExpense);
  
  // Calculate payment method totals
  const totalCash = todayExpenses.reduce((sum, e) => sum + (e.cash_amount || 0), 0);
  const totalUPI = todayExpenses.reduce((sum, e) => sum + (e.upi_amount || 0), 0);
  console.log('🔍 StaffExpenseDetail - Total Cash:', totalCash, '| Total UPI:', totalUPI);

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#F9B233' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-white hover:bg-white/10 h-8 w-8 flex-shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl text-white">Today's Expenses</h1>
              <p className="text-xs sm:text-sm text-white/90">All Expense Entries</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Summary Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#FEF3C7' }}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm" style={{ color: '#64748B' }}>Total Expense</p>
                <p className="text-3xl" style={{ color: '#1E293B' }}>₹{totalExpense}</p>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>
                  {todayExpenses.length} expense{todayExpenses.length !== 1 ? 's' : ''}
                </p>
              </div>
              <Receipt className="h-12 w-12" style={{ color: '#F9B233' }} />
            </div>
            
            {/* Payment Method Breakdown */}
            {(totalCash > 0 || totalUPI > 0) && (
              <div className="flex gap-3 pt-3 border-t" style={{ borderColor: '#FDE68A' }}>
                <div className="flex items-center gap-2 flex-1">
                  <Banknote className="h-4 w-4" style={{ color: '#F59E0B' }} />
                  <div>
                    <p className="text-xs" style={{ color: '#64748B' }}>Cash</p>
                    <p className="text-sm" style={{ color: '#1E293B' }}>₹{totalCash}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <CreditCard className="h-4 w-4" style={{ color: '#21A6C3' }} />
                  <div>
                    <p className="text-xs" style={{ color: '#64748B' }}>UPI</p>
                    <p className="text-sm" style={{ color: '#1E293B' }}>₹{totalUPI}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense List */}
        <div className="space-y-3">
          <h2 className="text-lg" style={{ color: '#1E293B' }}>Expense Entries</h2>
          {todayExpenses.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <Receipt className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No expenses recorded yet today</p>
              </CardContent>
            </Card>
          ) : (
            todayExpenses.map((expense) => {
              const game = games.find(g => g.id === expense.gameId);
              const hasPaymentInfo = expense.cash_amount !== undefined && 
                                    expense.upi_amount !== undefined && 
                                    (expense.cash_amount > 0 || expense.upi_amount > 0);
              
              return (
                <Card 
                  key={expense.id} 
                  className="shadow-sm border-0 bg-white rounded-xl overflow-hidden"
                >
                  <CardContent className="p-4">
                    {/* Main Content Row */}
                    <div className="flex items-start gap-3 mb-3">
                      {/* Icon Container */}
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" 
                        style={{ backgroundColor: '#FEF9E7' }}
                      >
                        {expense.gameId && game?.icon?.startsWith('data:image/') ? (
                          <img 
                            src={game.icon} 
                            alt={expense.gameName || 'Game'} 
                            className="w-6 h-6 object-contain"
                          />
                        ) : expense.gameId && game?.icon ? (
                          <span className="text-xl">{game.icon}</span>
                        ) : (
                          <Receipt className="h-5 w-5" style={{ color: '#F59E0B' }} />
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="flex-1 min-w-0">
                        {/* Item Name */}
                        <p className="truncate mb-1" style={{ color: '#1E293B' }}>
                          {expense.item}
                        </p>
                        
                        {/* Category */}
                        <p className="text-xs" style={{ color: '#94A3B8' }}>
                          {expense.gameName || 'General'}
                        </p>
                      </div>

                      {/* Amount */}
                      <div className="text-right flex-shrink-0">
                        <p className="text-xl" style={{ color: '#F59E0B' }}>
                          ₹{expense.amount}
                        </p>
                      </div>
                    </div>

                    {/* Footer Row: Date + Creator */}
                    <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: '#F1F5F9' }}>
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: '#94A3B8' }}>
                        <CalendarIcon className="h-3.5 w-3.5" />
                        <span>{format(new Date(expense.date), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: '#94A3B8' }}>
                        <User className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[100px]">{expense.createdBy}</span>
                      </div>
                    </div>

                    {/* Payment Info - Only if exists */}
                    {hasPaymentInfo && (
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t" style={{ borderColor: '#F1F5F9' }}>
                        {expense.cash_amount! > 0 && (
                          <div className="flex items-center gap-1.5 text-xs" style={{ color: '#64748B' }}>
                            <Banknote className="h-3.5 w-3.5" style={{ color: '#22C55E' }} />
                            <span>Cash: ₹{expense.cash_amount}</span>
                          </div>
                        )}
                        {expense.upi_amount! > 0 && (
                          <div className="flex items-center gap-1.5 text-xs" style={{ color: '#64748B' }}>
                            <CreditCard className="h-3.5 w-3.5" style={{ color: '#21A6C3' }} />
                            <span>UPI: ₹{expense.upi_amount}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Notes - Only if exists */}
                    {expense.notes && (
                      <div className="mt-3 pt-3 border-t" style={{ borderColor: '#F1F5F9' }}>
                        <p className="text-xs leading-relaxed" style={{ color: '#64748B' }}>
                          {expense.notes}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
