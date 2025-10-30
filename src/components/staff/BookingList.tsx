import React, { useState } from 'react';
import { Calendar as CalendarIcon, Filter, Clock, IndianRupee, Edit2, Plus, ArrowLeft, CalendarRange, Play, StopCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useApp } from '../../context/AppContext';
import { EditBooking } from './EditBooking';
import { NewBooking } from './NewBooking';
import { QuickStart } from './QuickStart';
import { StopBooking } from './StopBooking';
import { CompletedBookingCard } from '../shared/CompletedBookingCard';
import { GameIcon } from '../shared/GameIcon';
import { format } from 'date-fns';
import type { Booking } from '../../context/AppContext';
import type { DateRange } from 'react-day-picker@8.10.1';

interface BookingListProps {
  onBack?: () => void;
  onNavigate?: (screen: string) => void;
}

export function BookingList({ onBack, onNavigate }: BookingListProps) {
  const { bookings, games } = useApp();
  const [filterGame, setFilterGame] = useState('all');
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [stoppingBooking, setStoppingBooking] = useState<Booking | null>(null);
  const [dateMode, setDateMode] = useState<'single' | 'range'>('single');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [singleDateOpen, setSingleDateOpen] = useState(false);
  const [rangeDateOpen, setRangeDateOpen] = useState(false);
  const [showBookingOptions, setShowBookingOptions] = useState(false);

  // If stopping a booking, show the stop screen
  if (stoppingBooking) {
    return <StopBooking booking={stoppingBooking} onBack={() => setStoppingBooking(null)} onStopped={() => setStoppingBooking(null)} />;
  }

  // If editing a booking, show the edit screen
  if (editingBooking) {
    return <EditBooking booking={editingBooking} onBack={() => setEditingBooking(null)} />;
  }

  // If adding a new booking, show the new booking screen
  if (showNewBooking) {
    return <NewBooking onBack={() => setShowNewBooking(false)} />;
  }

  // If starting a quick booking, show the quick start screen
  if (showQuickStart) {
    return <QuickStart onBack={() => setShowQuickStart(false)} onStarted={() => setShowQuickStart(false)} />;
  }

  // Filter bookings by date/date range
  const getFilteredBookingsByDate = () => {
    if (dateMode === 'single') {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      return bookings.filter(b => b.date === dateStr);
    } else if (dateMode === 'range' && dateRange?.from) {
      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      if (!dateRange.to) {
        return bookings.filter(b => b.date === fromStr);
      }
      const toStr = format(dateRange.to, 'yyyy-MM-dd');
      return bookings.filter(b => b.date >= fromStr && b.date <= toStr);
    }
    return [];
  };

  const dateFilteredBookings = getFilteredBookingsByDate();

  const filteredBookings = filterGame === 'all'
    ? dateFilteredBookings
    : dateFilteredBookings.filter(b => b.gameId === filterGame);

  // Separate active and completed bookings, sorted by most recent first
  const activeBookings = filteredBookings
    .filter(b => b.status === 'active')
    .sort((a, b) => {
      // Sort by date (descending), then by start time (descending)
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.startTime.localeCompare(a.startTime);
    });
    
  const completedBookings = filteredBookings
    .filter(b => b.status === 'completed')
    .sort((a, b) => {
      // Sort by date (descending), then by start time (descending)
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.startTime.localeCompare(a.startTime);
    });

  const totalAmount = completedBookings.reduce((sum, b) => sum + b.amount, 0);

  // Calculate elapsed time for active bookings
  const getElapsedTime = (booking: Booking) => {
    if (!booking.actualStartTime) return '0m';
    
    try {
      const start = new Date(booking.actualStartTime);
      const now = new Date();
      
      // Validate the dates
      if (isNaN(start.getTime())) {
        return '0m';
      }
      
      const diffMs = now.getTime() - start.getTime();
      
      // Prevent negative time
      if (diffMs < 0) {
        return '0m';
      }
      
      const diffMins = Math.floor(diffMs / 60000);
      
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      
      if (hours > 0) {
        return `${hours}h ${mins}m`;
      }
      return `${mins}m`;
    } catch (error) {
      return '0m';
    }
  };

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
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#21A6C3' }}>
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
              <h1 className="text-lg sm:text-xl text-white truncate">Bookings</h1>
            </div>
            <Popover open={showBookingOptions} onOpenChange={setShowBookingOptions}>
              <PopoverTrigger asChild>
                <Button
                  size="icon"
                  className="bg-white text-[#21A6C3] hover:bg-white/90 shadow-md h-8 w-8 flex-shrink-0"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2" align="end">
                <div className="space-y-1">
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={() => {
                      setShowQuickStart(true);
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
                      setShowNewBooking(true);
                      setShowBookingOptions(false);
                    }}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" style={{ color: '#21A6C3' }} />
                    Post-Game Entry
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <p className="text-xs sm:text-sm text-white/90">{getDateDisplayText()} • {filteredBookings.length} slot(s) booked</p>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Active Bookings Summary */}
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
                  onClick={() => onNavigate?.('active-games')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  View
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Date Selection */}
        <Card className="shadow-md border-0">
          <CardContent className="pt-4 space-y-3">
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
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Summary Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#21A6C3' }}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between text-white">
              <div>
                <p className="text-sm text-white/80">Total Revenue</p>
                <p className="text-3xl">₹{totalAmount}</p>
              </div>
              <IndianRupee className="h-10 w-10 text-white/80" />
            </div>
          </CardContent>
        </Card>

        {/* Completed Bookings */}
        <div className="space-y-3">
          {activeBookings.length > 0 && (
            <h2 className="text-lg" style={{ color: '#1E293B' }}>Completed Bookings</h2>
          )}
          {completedBookings.length === 0 && activeBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <CalendarIcon className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No bookings found</p>
              </CardContent>
            </Card>
          ) : completedBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <p style={{ color: '#94A3B8' }}>No completed bookings</p>
              </CardContent>
            </Card>
          ) : (
            completedBookings.map((booking) => {
              const game = games.find(g => g.id === booking.gameId);
              return (
                <CompletedBookingCard
                  key={booking.id}
                  booking={booking}
                  gameIcon={game?.icon}
                  onClick={() => setEditingBooking(booking)}
                  onEdit={() => setEditingBooking(booking)}
                  showEditButton={true}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
