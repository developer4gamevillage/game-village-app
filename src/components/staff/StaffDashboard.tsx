import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Receipt, TrendingUp, IndianRupee, LogOut, Clock, Play, ChevronRight, CalendarRange } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useApp } from '../../context/AppContext';
import { GameIcon } from '../shared/GameIcon';
import { format } from 'date-fns';
import type { DateRange } from 'react-day-picker@8.10.1';
import { formatHoursToHrMm } from '../../lib/utils';

interface StaffDashboardProps {
  onNavigate: (screen: string, data?: any) => void;
  onLogout?: () => void;
}

export function StaffDashboard({ onNavigate, onLogout }: StaffDashboardProps) {
  const { bookings, expenses, currentUser, games } = useApp();
  const [showBookingOptions, setShowBookingOptions] = useState(false);
  const [dateMode, setDateMode] = useState<'single' | 'range'>('single');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [singleDateOpen, setSingleDateOpen] = useState(false);
  const [rangeDateOpen, setRangeDateOpen] = useState(false);
  
  // Get today's date - recalculate fresh each render
  const today = new Date().toISOString().split('T')[0];
  
  // Filter data by selected date/date range - using same logic as BookingList
  const getFilteredDataByDate = () => {
    if (dateMode === 'single') {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      return {
        bookings: bookings.filter(b => b.date === dateStr),
        expenses: expenses.filter(e => e.date === dateStr)
      };
    } else if (dateMode === 'range' && dateRange?.from) {
      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      if (!dateRange.to) {
        return {
          bookings: bookings.filter(b => b.date === fromStr),
          expenses: expenses.filter(e => e.date === fromStr)
        };
      }
      const toStr = format(dateRange.to, 'yyyy-MM-dd');
      return {
        bookings: bookings.filter(b => b.date >= fromStr && b.date <= toStr),
        expenses: expenses.filter(e => e.date >= fromStr && e.date <= toStr)
      };
    }
    return { bookings: [], expenses: [] };
  };

  const filteredData = getFilteredDataByDate();
  const todayBookings = filteredData.bookings;
  const todayExpenses = filteredData.expenses;
  
  // Active bookings should always show currently running games (filtered by today's actual date)
  const activeBookings = bookings.filter(b => b.status === 'active' && b.date === today);
  
  const completedBookings = todayBookings.filter(b => b.status === 'completed');
  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.amount, 0);
  const totalExpense = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Get date display text for card title
  const getDateDisplayText = () => {
    if (dateMode === 'single') {
      const todayDate = new Date();
      if (format(selectedDate, 'yyyy-MM-dd') === format(todayDate, 'yyyy-MM-dd')) {
        return "Today's Summary";
      }
      return `Summary for ${format(selectedDate, 'MMM dd, yyyy')}`;
    } else if (dateRange?.from) {
      if (!dateRange.to) {
        return `Summary for ${format(dateRange.from, 'MMM dd, yyyy')}`;
      }
      return `Summary: ${format(dateRange.from, 'MMM dd')} - ${format(dateRange.to, 'MMM dd, yyyy')}`;
    }
    return 'Summary';
  };
  
  // Debug logging whenever the component renders
  useEffect(() => {
    const displayDate = dateMode === 'single' 
      ? format(selectedDate, 'yyyy-MM-dd')
      : dateRange?.from 
        ? `${format(dateRange.from, 'yyyy-MM-dd')} to ${dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : '...'}`
        : 'not selected';
        
    console.log('═══════════════════════════════════════');
    console.log('📊 STAFF DASHBOARD - RENDER CYCLE');
    console.log('═══════════════════════════════════════');
    console.log('📅 Selected date:', displayDate);
    console.log('📅 Date mode:', dateMode);
    console.log('💼 Total expenses in state:', expenses.length);
    console.log('📈 Total bookings in state:', bookings.length);
    console.log('');
    console.log('🔍 FILTERED DATA:');
    console.log('   Expenses count:', todayExpenses.length);
    console.log('   Bookings count:', todayBookings.length);
    console.log('   Active bookings (today only):', activeBookings.length);
    console.log('   Completed bookings:', completedBookings.length);
    console.log('');
    console.log('💰 CALCULATIONS:');
    console.log('   Total Expense: ₹' + totalExpense);
    console.log('   Total Revenue: ₹' + totalRevenue);
    console.log('');
    
    if (todayExpenses.length > 0) {
      console.log('📋 EXPENSE BREAKDOWN:');
      todayExpenses.forEach((exp, idx) => {
        console.log(`   ${idx + 1}. ${exp.item}: ₹${exp.amount} (Cash: ₹${exp.cash_amount || 0}, UPI: ₹${exp.upi_amount || 0}) [${exp.date}]`);
      });
    } else {
      console.log('⚠️ No expenses found for selected date(s)');
    }
    console.log('═══════════════════════════════════════');
  });

  // Calculate game-wise summary (only completed bookings) - recalculated fresh each render
  const gameSummary = games.map(game => {
    const gameBookings = completedBookings.filter(b => b.gameId === game.id);
    const totalMinutes = gameBookings.reduce((sum, b) => sum + b.duration, 0);
    const totalHours = totalMinutes / 60;
    const totalRevenue = gameBookings.reduce((sum, b) => sum + b.amount, 0);
    
    return {
      id: game.id,
      name: game.name,
      icon: game.icon,
      totalHours: formatHoursToHrMm(totalHours),
      totalRevenue: totalRevenue,
      bookingsCount: gameBookings.length,
    };
  });

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#21A6C3' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl text-white">Welcome back, {currentUser?.name}</h1>
            </div>
            {onLogout && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onLogout}
                className="text-white hover:bg-white/10 h-8 w-8"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto space-y-4">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Popover open={showBookingOptions} onOpenChange={setShowBookingOptions}>
            <PopoverTrigger asChild>
              <Button
                className="h-24 flex flex-col gap-2 shadow-md"
                style={{ backgroundColor: '#21A6C3' }}
              >
                <CalendarIcon className="h-6 w-6" />
                New Booking
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-2" align="start">
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    onNavigate('quick-start');
                    setShowBookingOptions(false);
                  }}
                >
                  <Play className="mr-2 h-4 w-4 text-green-500" />
                  Quick Start
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    onNavigate('post-game-entry');
                    setShowBookingOptions(false);
                  }}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" style={{ color: '#21A6C3' }} />
                  Post-Game Entry
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <Button
            onClick={() => onNavigate('add-expense')}
            className="h-24 flex flex-col gap-2 shadow-md"
            style={{ backgroundColor: '#F9B233' }}
          >
            <Receipt className="h-6 w-6" />
            Add Expense
          </Button>
        </div>

        {/* Active Bookings Alert */}
        {activeBookings.length > 0 && (
          <Card className="shadow-md border-0 bg-gradient-to-r from-green-50 to-blue-50 border-l-4" style={{ borderLeftColor: '#10B981' }}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p style={{ color: '#1E293B' }}>{activeBookings.length} Active Slot{activeBookings.length > 1 ? 's' : ''}</p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500 text-white text-xs">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                        Live
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: '#64748B' }}>
                      {activeBookings.map(b => b.gameName).join(', ')}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => onNavigate('active-games')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  View
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Today's Summary */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" style={{ color: '#21A6C3' }} />
              {getDateDisplayText()}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Selection Controls */}
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  variant={dateMode === 'single' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDateMode('single')}
                  className="flex-1"
                  style={dateMode === 'single' ? { backgroundColor: '#21A6C3' } : {}}
                >
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Single Date
                </Button>
                <Button
                  variant={dateMode === 'range' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDateMode('range')}
                  className="flex-1"
                  style={dateMode === 'range' ? { backgroundColor: '#21A6C3' } : {}}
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
            </div>
            
            {/* Divider */}
            <div className="border-t" style={{ borderColor: '#E2E8F0' }} />

            {/* Total Revenue - Clickable */}
            <div 
              className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all hover:shadow-md" 
              style={{ backgroundColor: '#E8F5E9' }}
              onClick={() => onNavigate('revenue-detail')}
            >
              <div className="flex-1">
                <p className="text-sm" style={{ color: '#64748B' }}>Total Revenue</p>
                <p className="text-2xl" style={{ color: '#1E293B' }}>₹{totalRevenue}</p>
                {completedBookings.length > 0 && (
                  <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                    {completedBookings.length} booking{completedBookings.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee className="h-8 w-8" style={{ color: '#22C55E' }} />
                <ChevronRight className="h-5 w-5" style={{ color: '#22C55E' }} />
              </div>
            </div>

            {/* Total Expense - Clickable */}
            <div 
              className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all hover:shadow-md" 
              style={{ backgroundColor: '#FEF3C7' }}
              onClick={() => onNavigate('expense-detail')}
            >
              <div className="flex-1">
                <p className="text-sm" style={{ color: '#64748B' }}>Total Expense</p>
                <p className="text-2xl" style={{ color: '#1E293B' }}>₹{totalExpense}</p>
                {todayExpenses.length > 0 && (
                  <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                    {todayExpenses.length} expense{todayExpenses.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Receipt className="h-8 w-8" style={{ color: '#F9B233' }} />
                <ChevronRight className="h-5 w-5" style={{ color: '#F9B233' }} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Game Summary */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle>
              {dateMode === 'single' && format(selectedDate, 'yyyy-MM-dd') === today 
                ? "Today's Game Summary" 
                : "Game Summary"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {gameSummary.map((game) => (
                <div
                  key={game.id}
                  className="p-3 rounded-lg cursor-pointer transition-all hover:shadow-md"
                  style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}
                  onClick={() => onNavigate('game-detail', { gameId: game.id })}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#E0F2F7' }}>
                        <GameIcon icon={game.icon} size="md" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm" style={{ color: '#1E293B' }}>{game.name}</p>
                        <p className="text-xs" style={{ color: '#64748B' }}>
                          {game.bookingsCount} booking{game.bookingsCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs" style={{ color: '#64748B' }}>Hours</p>
                        <p className="text-sm" style={{ color: '#21A6C3' }}>{game.totalHours}h</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs" style={{ color: '#64748B' }}>Revenue</p>
                        <p className="text-sm" style={{ color: '#22C55E' }}>₹{game.totalRevenue}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {todayBookings.length === 0 && (
                <p className="text-center py-4" style={{ color: '#94A3B8' }}>
                  {dateMode === 'single' && format(selectedDate, 'yyyy-MM-dd') === today 
                    ? 'No bookings yet today' 
                    : 'No bookings for selected date(s)'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
