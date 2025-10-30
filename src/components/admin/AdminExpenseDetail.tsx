import React from 'react';
import { ArrowLeft, Calendar as CalendarIcon, Receipt } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useApp } from '../../context/AppContext';
import { format } from 'date-fns';
import { GameIcon } from '../shared/GameIcon';

interface AdminExpenseDetailProps {
  onBack: () => void;
}

export function AdminExpenseDetail({ onBack }: AdminExpenseDetailProps) {
  const { expenses, games } = useApp();
  
  const today = new Date().toISOString().split('T')[0];
  
  const todayExpenses = expenses.filter(e => e.date === today);
  
  const totalExpense = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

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
              <h1 className="text-lg sm:text-xl text-white">Expense Details</h1>
              <p className="text-xs sm:text-sm text-white/90">Today's Expense Breakdown</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Summary Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#FEF3C7' }}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#64748B' }}>Total Expense</p>
                <p className="text-3xl" style={{ color: '#1E293B' }}>₹{totalExpense}</p>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>{todayExpenses.length} expense{todayExpenses.length !== 1 ? 's' : ''}</p>
              </div>
              <Receipt className="h-12 w-12" style={{ color: '#F9B233' }} />
            </div>
          </CardContent>
        </Card>

        {/* Expense List */}
        <div className="space-y-3">
          <h2 className="text-lg" style={{ color: '#1E293B' }}>Expense Entries</h2>
          {todayExpenses.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <Receipt className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No expense entries today</p>
              </CardContent>
            </Card>
          ) : (
            todayExpenses.map((expense) => {
              const game = expense.gameId ? games.find(g => g.id === expense.gameId) : null;
              return (
                <Card key={expense.id} className="shadow-md border-0">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <p style={{ color: '#1E293B' }}>{expense.item}</p>
                          <p className="text-lg" style={{ color: '#F9B233' }}>₹{expense.amount}</p>
                        </div>
                        {expense.gameName && (
                          <div className="flex items-center gap-2 mb-2">
                            {game && (
                              <div className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#E0F2F7' }}>
                                <GameIcon icon={game.icon} size="sm" />
                              </div>
                            )}
                            <p className="text-sm" style={{ color: '#64748B' }}>{expense.gameName}</p>
                          </div>
                        )}
                        {expense.notes && (
                          <p className="text-sm" style={{ color: '#64748B' }}>{expense.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t" style={{ borderTopColor: '#E2E8F0' }}>
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#64748B' }}>
                        <CalendarIcon className="h-4 w-4" />
                        <span>{format(new Date(expense.date), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="text-sm" style={{ color: '#64748B' }}>
                        by {expense.createdBy}
                      </div>
                    </div>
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
