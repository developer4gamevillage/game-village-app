import React, { useState } from 'react';
import { Receipt, Tag, IndianRupee, FileText, Edit2, Plus, ArrowLeft, Calendar as CalendarIcon, CalendarRange, Filter } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useApp } from '../../context/AppContext';
import { EditExpense } from './EditExpense';
import { AddExpense } from './AddExpense';
import { GameIcon } from '../shared/GameIcon';
import { format } from 'date-fns';
import type { Expense } from '../../context/AppContext';
import type { DateRange } from 'react-day-picker@8.10.1';

interface ExpenseListProps {
  onBack?: () => void;
}

export function ExpenseList({ onBack }: ExpenseListProps) {
  const { expenses, games } = useApp();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [dateMode, setDateMode] = useState<'single' | 'range'>('single');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [singleDateOpen, setSingleDateOpen] = useState(false);
  const [rangeDateOpen, setRangeDateOpen] = useState(false);
  const [filterGame, setFilterGame] = useState('all');

  // If editing an expense, show the edit screen
  if (editingExpense) {
    return <EditExpense expense={editingExpense} onBack={() => setEditingExpense(null)} />;
  }

  // If adding a new expense, show the add expense screen
  if (showAddExpense) {
    return <AddExpense onBack={() => setShowAddExpense(false)} />;
  }

  // Filter expenses by date/date range
  const getFilteredExpensesByDate = () => {
    if (dateMode === 'single') {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      return expenses.filter(e => e.date === dateStr);
    } else if (dateMode === 'range' && dateRange?.from) {
      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      if (!dateRange.to) {
        return expenses.filter(e => e.date === fromStr);
      }
      const toStr = format(dateRange.to, 'yyyy-MM-dd');
      return expenses.filter(e => e.date >= fromStr && e.date <= toStr);
    }
    return [];
  };

  const dateFilteredExpenses = getFilteredExpensesByDate();

  // Filter by game and sort by most recent first
  const filteredExpenses = (filterGame === 'all'
    ? dateFilteredExpenses
    : filterGame === 'general'
    ? dateFilteredExpenses.filter(e => !e.gameId)
    : dateFilteredExpenses.filter(e => e.gameId === filterGame))
    .sort((a, b) => {
      // Sort by date (descending) - most recent first
      return b.date.localeCompare(a.date);
    });

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Get date display text
  const getDateDisplayText = () => {
    if (dateMode === 'single') {
      const today = new Date();
      if (format(selectedDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
        return 'Today';
      }
      return format(selectedDate, 'MMM dd, yyyy');
    } else if (dateRange?.from) {
      if (!dateRange.to) {
        return format(dateRange.from, 'MMM dd, yyyy');
      }
      return `${format(dateRange.from, 'MMM dd')} - ${format(dateRange.to, 'MMM dd, yyyy')}`;
    }
    return 'Select dates';
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#F9B233' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {onBack && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onBack}
                  className="text-white hover:bg-white/10 h-8 w-8 flex-shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )}
              <h1 className="text-lg sm:text-xl text-white truncate">Expenses</h1>
            </div>
            <Button
              size="icon"
              onClick={() => setShowAddExpense(true)}
              className="bg-white text-[#F9B233] hover:bg-white/90 shadow-md h-8 w-8 flex-shrink-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs sm:text-sm text-white/90">{getDateDisplayText()} • {filteredExpenses.length} expense(s) recorded</p>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Date Selection */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-4 space-y-3">
            <div className="flex gap-2">
              <Button
                variant={dateMode === 'single' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDateMode('single')}
                className="flex-1"
                style={dateMode === 'single' ? { backgroundColor: '#F9B233' } : {}}
              >
                <CalendarIcon className="h-4 w-4 mr-2" />
                Single Date
              </Button>
              <Button
                variant={dateMode === 'range' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDateMode('range')}
                className="flex-1"
                style={dateMode === 'range' ? { backgroundColor: '#F9B233' } : {}}
              >
                <CalendarRange className="h-4 w-4 mr-2" />
                Date Range
              </Button>
            </div>
            
            {dateMode === 'single' ? (
              <Popover open={singleDateOpen} onOpenChange={setSingleDateOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {format(selectedDate, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="center" side="bottom">
                  <div className="bg-white rounded-md border">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (date) {
                          setSelectedDate(date);
                          setSingleDateOpen(false);
                        }
                      }}
                      initialFocus
                    />
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <Popover open={rangeDateOpen} onOpenChange={setRangeDateOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarRange className="h-4 w-4 mr-2" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        `${format(dateRange.from, 'PP')} - ${format(dateRange.to, 'PP')}`
                      ) : (
                        format(dateRange.from, 'PP')
                      )
                    ) : (
                      'Select date range'
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="center" side="bottom">
                  <div className="bg-white rounded-md border">
                    <Calendar
                      mode="range"
                      selected={dateRange}
                      onSelect={(range) => {
                        setDateRange(range);
                        // Auto-close when both dates are selected
                        if (range?.from && range?.to) {
                          setRangeDateOpen(false);
                        }
                      }}
                      initialFocus
                      numberOfMonths={1}
                    />
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </CardContent>
        </Card>

        {/* Game Filter */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5" style={{ color: '#64748B' }} />
              <Select value={filterGame} onValueChange={setFilterGame}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Games</SelectItem>
                  {games.map((game) => (
                    <SelectItem key={game.id} value={game.id}>
                      <span className="flex items-center gap-2">
                        <GameIcon icon={game.icon} size="sm" />
                        <span>{game.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                  <SelectItem value="general">📋 General Expenses</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Summary Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#F9B233' }}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between text-white">
              <div>
                <p className="text-sm text-white/80">Total Expenses</p>
                <p className="text-3xl">₹{totalAmount}</p>
              </div>
              <IndianRupee className="h-10 w-10 text-white/80" />
            </div>
          </CardContent>
        </Card>

        {/* Expenses List */}
        <div className="space-y-3">
          {filteredExpenses.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <Receipt className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No expenses recorded for this period</p>
              </CardContent>
            </Card>
          ) : (
            filteredExpenses.map((expense) => (
              <Card key={expense.id} className="shadow-md border-0">
                <CardContent className="py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FEF3C7' }}>
                        {expense.gameId ? (
                          <span className="text-xl">
                            {games.find(g => g.id === expense.gameId)?.icon || '📋'}
                          </span>
                        ) : (
                          <Receipt className="h-5 w-5" style={{ color: '#F9B233' }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate" style={{ color: '#1E293B' }}>{expense.item}</p>
                        {expense.gameName && (
                          <p className="text-xs truncate" style={{ color: '#64748B' }}>
                            {expense.gameName}
                          </p>
                        )}
                        {expense.notes && (
                          <p className="text-xs truncate mt-0.5" style={{ color: '#94A3B8' }}>
                            {expense.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <div className="text-right">
                        <p style={{ color: '#DC2626' }}>₹{expense.amount}</p>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>
                          {format(new Date(expense.date), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>{expense.createdBy}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingExpense(expense)}
                        className="h-8 w-8 flex-shrink-0"
                      >
                        <Edit2 className="h-4 w-4" style={{ color: '#F9B233' }} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
