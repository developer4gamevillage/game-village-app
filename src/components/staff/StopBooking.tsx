import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, IndianRupee, StopCircle, User, Phone } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { GameIcon } from '../shared/GameIcon';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import type { Booking } from '../../context/AppContext';
import { parseWholeAmount } from '../../lib/utils';

interface StopBookingProps {
  booking: Booking;
  onBack: () => void;
  onStopped: () => void;
}

export function StopBooking({ booking, onBack, onStopped }: StopBookingProps) {
  const { updateBooking, games } = useApp();
  const [elapsedTime, setElapsedTime] = useState('00:00:00');
  const [isTimerStopped, setIsTimerStopped] = useState(false);
  const [stopTime, setStopTime] = useState<Date | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [duration, setDuration] = useState('');
  const [confirmAmount, setConfirmAmount] = useState('');
  const [suggestedAmount, setSuggestedAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const game = games.find(g => g.id === booking.gameId);

  // Calculate elapsed time
  useEffect(() => {
    if (!booking.actualStartTime) return;
    if (isTimerStopped) return; // Stop timer when stopped

    const calculateTime = () => {
      const start = new Date(booking.actualStartTime!);
      const now = new Date();
      const diffMs = now.getTime() - start.getTime();
      
      // Debug logging
      console.log('[StopBooking] Elapsed Time Debug:', {
        actualStartTime: booking.actualStartTime,
        startDate: start.toISOString(),
        now: now.toISOString(),
        diffMs,
        diffMinutes: Math.floor(diffMs / 60000)
      });
      
      // Prevent negative time display
      if (diffMs < 0) {
        setElapsedTime('0:00:00');
        return;
      }
      
      const hours = Math.floor(diffMs / 3600000);
      const minutes = Math.floor((diffMs % 3600000) / 60000);
      const seconds = Math.floor((diffMs % 60000) / 1000);

      // Format without leading zeros for hours
      const formattedHours = hours.toString();
      setElapsedTime(
        `${formattedHours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    // Calculate immediately
    calculateTime();
    
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, [booking.actualStartTime, isTimerStopped]);

  const handleStopClick = () => {
    // Stop the timer immediately
    const now = new Date();
    setIsTimerStopped(true);
    setStopTime(now);

    // Calculate final duration and suggested amount (for display only)
    if (booking.actualStartTime && game) {
      const start = new Date(booking.actualStartTime);
      const diffMs = now.getTime() - start.getTime();
      const totalMinutes = Math.ceil(diffMs / 60000); // Round up to nearest minute
      
      setDuration(totalMinutes.toString());

      // Calculate amount based on game pricing
      const availableDurations = game.durations.sort((a, b) => a - b);
      let selectedDuration = availableDurations[0];

      for (const d of availableDurations) {
        if (totalMinutes >= d) {
          selectedDuration = d;
        }
      }

      const fullSlots = Math.floor(totalMinutes / selectedDuration);
      const remainingMinutes = totalMinutes % selectedDuration;
      
      let calculatedAmount = fullSlots * (game.pricePerSlot[selectedDuration] || 0);
      
      if (remainingMinutes > 0) {
        const pricePerMinute = (game.pricePerSlot[selectedDuration] || 0) / selectedDuration;
        calculatedAmount += Math.ceil(remainingMinutes * pricePerMinute);
      }

      const amountStr = calculatedAmount.toString();
      setSuggestedAmount(amountStr);
      // Leave confirmAmount empty - user must enter it
      setConfirmAmount('');
    }

    // Clear customer fields - no autofill
    setCustomerName('');
    setCustomerPhone('');

    // Show confirmation dialog
    setShowConfirmDialog(true);
  };

  const handleConfirmComplete = () => {
    if (!duration || !confirmAmount || !stopTime) {
      toast.error('Unable to complete booking. Please try again.');
      return;
    }

    const durationNum = parseInt(duration);
    const amountNum = parseWholeAmount(confirmAmount);

    if (isNaN(durationNum) || durationNum <= 0) {
      toast.error('Invalid duration calculated');
      return;
    }

    if (amountNum < 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const endTime = stopTime.toTimeString().slice(0, 5);

    updateBooking(booking.id, {
      endTime,
      duration: durationNum,
      amount: amountNum,
      status: 'completed',
      customer_name: customerName.trim() || undefined,
      customer_phone: customerPhone.trim() || undefined,
    });

    toast.success('Booking completed successfully!');
    setShowConfirmDialog(false);
    onStopped();
  };

  const handleCancelStop = () => {
    // Resume the timer
    setIsTimerStopped(false);
    setStopTime(null);
    setShowConfirmDialog(false);
    
    // Clear all fields
    setConfirmAmount('');
    setCustomerName('');
    setCustomerPhone('');
    setDuration('');
    setSuggestedAmount('');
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
              <h1 className="text-lg sm:text-xl truncate" style={{ color: '#1E293B' }}>Complete Booking</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Game Info Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#21A6C3' }}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center overflow-hidden">
                {game?.icon && <GameIcon icon={game.icon} size="lg" />}
              </div>
              <div className="flex-1">
                <h2 className="text-xl text-white mb-1">{booking.gameName}</h2>
                <p className="text-sm text-white/90">Started at {booking.startTime}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timer Card */}
        <Card className="shadow-md border-0 bg-gradient-to-br from-green-50 to-blue-50">
          <CardContent className="pt-6 pb-6">
            <div className="text-center">
              <Clock className="h-12 w-12 mx-auto mb-3" style={{ color: '#21A6C3' }} />
              <p className="text-sm mb-2" style={{ color: '#64748B' }}>Elapsed Time</p>
              <p className="text-4xl mb-3" style={{ color: '#1E293B' }}>{elapsedTime}</p>
              
              <div className="flex flex-col items-center gap-3">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-white text-sm ${isTimerStopped ? 'bg-orange-500' : 'bg-green-500'}`}>
                  <div className={`w-2 h-2 bg-white rounded-full ${!isTimerStopped && 'animate-pulse'}`} />
                  {isTimerStopped ? 'Stopped' : 'Active'}
                </div>

                {!isTimerStopped && (
                  <Button
                    onClick={handleStopClick}
                    className="shadow-md"
                    style={{ backgroundColor: '#EF4444' }}
                    size="lg"
                  >
                    <StopCircle className="mr-2 h-4 w-4" />
                    Stop & Complete Booking
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" style={{ color: '#21A6C3' }} />
              Review & Confirm Amount
            </AlertDialogTitle>
            <AlertDialogDescription>
              Review and adjust the booking details before completing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: '#64748B' }}>Game:</span>
                <span style={{ color: '#1E293B' }}>{booking.gameName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: '#64748B' }}>Duration:</span>
                <span style={{ color: '#1E293B' }}>{duration} minutes</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm" style={{ color: '#64748B' }}>Time:</span>
                <span style={{ color: '#1E293B' }}>{booking.startTime} - {stopTime?.toTimeString().slice(0, 5)}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirm-amount" className="text-sm" style={{ color: '#1E293B' }}>
                Final Amount (₹)
                <span className="text-xs ml-2" style={{ color: '#64748B' }}>
                  - Adjust if needed
                </span>
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                <Input
                  id="confirm-amount"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={confirmAmount}
                  onChange={(e) => setConfirmAmount(e.target.value)}
                  className="pl-10 text-lg"
                  placeholder="Enter final amount"
                  autoFocus
                />
              </div>
              <p className="text-xs" style={{ color: '#64748B' }}>
                Suggested: ₹{suggestedAmount} • You can adjust for discounts or extra charges
              </p>
            </div>

            <div className="border-t pt-4 space-y-4">
              <p className="text-sm" style={{ color: '#64748B' }}>
                Customer Information (Optional)
              </p>
              
              <div className="space-y-2">
                <Label htmlFor="customer-name" className="text-sm" style={{ color: '#1E293B' }}>
                  Customer Name
                  <span className="text-xs ml-2" style={{ color: '#64748B' }}>
                    (Optional)
                  </span>
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: '#94A3B8' }} />
                  <Input
                    id="customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer-phone" className="text-sm" style={{ color: '#1E293B' }}>
                  Customer Phone
                  <span className="text-xs ml-2" style={{ color: '#64748B' }}>
                    (Optional)
                  </span>
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: '#94A3B8' }} />
                  <Input
                    id="customer-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter customer phone number"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelStop}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmComplete}
              className="shadow-md"
              style={{ backgroundColor: '#21A6C3' }}
            >
              Confirm & Save
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
