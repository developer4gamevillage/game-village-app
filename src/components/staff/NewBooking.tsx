import React, { useState, useRef } from 'react';
import { ArrowLeft, CalendarIcon, Clock, IndianRupee, Save, Timer, User, Phone } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Input } from '../ui/input';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import { format } from 'date-fns';
import { GameIcon } from '../shared/GameIcon';
import { parseWholeAmount } from '../../lib/utils';

interface NewBookingProps {
  onBack: () => void;
}

export function NewBooking({ onBack }: NewBookingProps) {
  const { games, addBooking } = useApp();
  const activeGames = games.filter(g => g.isActive);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedGameId, setSelectedGameId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [amount, setAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const startTimeRef = useRef<HTMLInputElement>(null);
  const endTimeRef = useRef<HTMLInputElement>(null);

  const selectedGame = activeGames.find(g => g.id === selectedGameId);

  // Calculate duration in minutes
  const calculateDuration = (start: string, end: string): number => {
    if (!start || !end) return 0;
    
    const [startHours, startMinutes] = start.split(':').map(Number);
    const [endHours, endMinutes] = end.split(':').map(Number);
    
    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;
    
    let duration = endTotalMinutes - startTotalMinutes;
    
    // Handle overnight bookings (if end time is before start time)
    if (duration < 0) {
      duration += 24 * 60;
    }
    
    return duration;
  };

  const duration = calculateDuration(startTime, endTime);

  // Calculate suggested price based on game and duration
  const calculateSuggestedPrice = (): number => {
    if (!selectedGame || duration <= 0) return 0;
    
    const availableDurations = selectedGame.durations.sort((a, b) => a - b);
    
    // Check if duration exactly matches one of the available durations
    if (selectedGame.pricePerSlot[duration]) {
      return selectedGame.pricePerSlot[duration];
    }
    
    // Calculate proportional price based on closest duration
    const closestDuration = availableDurations.reduce((prev, curr) => {
      return Math.abs(curr - duration) < Math.abs(prev - duration) ? curr : prev;
    });
    
    const pricePerMinute = selectedGame.pricePerSlot[closestDuration] / closestDuration;
    return Math.round(pricePerMinute * duration);
  };

  const suggestedPrice = calculateSuggestedPrice();

  const handleGameChange = (gameId: string) => {
    setSelectedGameId(gameId);
  };

  const handleSave = () => {
    // Prevent double-click
    if (isSaving) {
      return;
    }

    // Validate all required fields
    if (!selectedGameId) {
      toast.error('Please select a game');
      return;
    }

    if (!startTime) {
      toast.error('Please select start time');
      return;
    }

    if (!endTime) {
      toast.error('Please select end time');
      return;
    }

    if (duration <= 0) {
      toast.error('End time must be after start time');
      return;
    }

    const wholeAmount = parseWholeAmount(amount);
    if (wholeAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const game = activeGames.find(g => g.id === selectedGameId);
    if (!game) return;

    setIsSaving(true);
    try {
      addBooking({
        gameId: selectedGameId,
        gameName: game.name,
        startTime,
        endTime,
        duration,
        amount: wholeAmount,
        date: format(selectedDate, 'yyyy-MM-dd'),
        status: 'completed',
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
      });

      toast.success('Booking created successfully!');
      setSelectedDate(new Date());
      setSelectedGameId('');
      setStartTime('');
      setEndTime('');
      setAmount('');
      setCustomerName('');
      setCustomerPhone('');
      onBack();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4 bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl truncate" style={{ color: '#1E293B' }}>New Booking</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 sm:space-y-6">
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Booking Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Picker */}
            <div className="space-y-2">
              <Label>Booking Date</Label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'dd MMM yyyy') : 'Select date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (date) {
                        setSelectedDate(date);
                        setDatePickerOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Select Game */}
            <div className="space-y-2">
              <Label htmlFor="game">Select Game</Label>
              <Select value={selectedGameId} onValueChange={handleGameChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a game" />
                </SelectTrigger>
                <SelectContent>
                  {activeGames.map((game) => (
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

            {/* Start Time */}
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  ref={startTimeRef}
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setTimeout(() => startTimeRef.current?.blur(), 100);
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            {/* End Time */}
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  ref={endTimeRef}
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    setTimeout(() => endTimeRef.current?.blur(), 100);
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Auto-calculated Section: Duration & Suggested Price */}
            {duration > 0 && selectedGame && (
              <div className="space-y-2">
                <Label>Auto-Calculated Details</Label>
                <div className="p-4 rounded-lg space-y-3" style={{ backgroundColor: '#E0F2F7', border: '1px solid #21A6C3' }}>
                  {/* Duration */}
                  <div className="flex items-center gap-3">
                    <Timer className="h-5 w-5" style={{ color: '#21A6C3' }} />
                    <div className="flex-1">
                      <p className="text-sm" style={{ color: '#64748B' }}>Duration</p>
                      <p style={{ color: '#21A6C3' }}>
                        {Math.floor(duration / 60) > 0 && `${Math.floor(duration / 60)} hour${Math.floor(duration / 60) > 1 ? 's' : ''} `}
                        {duration % 60 > 0 && `${duration % 60} minute${duration % 60 > 1 ? 's' : ''}`}
                        {` (${duration} min)`}
                      </p>
                    </div>
                  </div>
                  
                  {/* Suggested Price */}
                  <div className="flex items-center gap-3 pt-3 border-t" style={{ borderTopColor: '#21A6C3' }}>
                    <IndianRupee className="h-5 w-5" style={{ color: '#21A6C3' }} />
                    <div className="flex-1">
                      <p className="text-sm" style={{ color: '#64748B' }}>Suggested Price</p>
                      <p style={{ color: '#21A6C3' }}>₹{suggestedPrice}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Amount - Manual Entry Required */}
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹) *</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  id="amount"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10"
                  placeholder="Enter final amount manually"
                />
              </div>
              {duration > 0 && suggestedPrice > 0 && (
                <p className="text-sm" style={{ color: '#64748B' }}>
                  Suggested: ₹{suggestedPrice} (You can enter a different amount)
                </p>
              )}
            </div>

            {/* Customer Name - Optional */}
            <div className="space-y-2">
              <Label htmlFor="customerName">Customer Name (Optional)</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  id="customerName"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="pl-10"
                  placeholder="Enter customer name"
                />
              </div>
            </div>

            {/* Customer Phone - Optional */}
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Customer Phone (Optional)</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  id="customerPhone"
                  type="tel"
                  inputMode="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="pl-10"
                  placeholder="Enter customer phone"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          className="w-full shadow-md"
          style={{ backgroundColor: '#21A6C3' }}
          disabled={isSaving || !selectedGameId || !startTime || !endTime || !amount || duration <= 0}
        >
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Booking'}
        </Button>
      </div>
    </div>
  );
}
