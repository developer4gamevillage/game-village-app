import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Edit2, User, IndianRupee, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { format } from 'date-fns';
import { useApp } from '../../context/AppContext';
import { bookingsService } from '../../lib/services/bookings.service';
import { toast } from 'sonner@2.0.3';
import { PaymentModal } from './PaymentModal';
import type { Booking } from '../../context/AppContext';

interface CompletedBookingCardProps {
  booking: Booking;
  gameIcon?: string;
  onClick?: () => void;
  onEdit?: () => void;
  showEditButton?: boolean;
}

export function CompletedBookingCard({ 
  booking, 
  gameIcon, 
  onClick,
  onEdit,
  showEditButton = false
}: CompletedBookingCardProps) {
  const { currentUser, refreshData } = useApp();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const isPaid = booking.payment_status === 'paid';

  const handlePaymentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowPaymentModal(true);
  };

  const handleSavePayment = async (data: {
    customerName: string;
    customerPhone: string;
    cashAmount: number;
    upiAmount: number;
  }) => {
    if (!currentUser) {
      toast.error('User not logged in');
      return;
    }

    setIsProcessing(true);
    try {
      // Update payment information
      const result = await bookingsService.updatePayment(
        booking.id,
        data.cashAmount,
        data.upiAmount,
        currentUser.name,
        currentUser.role
      );

      if (result) {
        // Update customer information if provided
        if (data.customerName || data.customerPhone) {
          await bookingsService.updateBooking(
            booking.id,
            {
              customer_name: data.customerName || undefined,
              customer_phone: data.customerPhone || undefined,
            },
            currentUser.name,
            currentUser.role
          );
        }

        toast.success(isPaid ? 'Payment updated successfully' : 'Payment recorded successfully', {
          description: `Cash: ₹${data.cashAmount} | UPI: ₹${data.upiAmount}`,
        });
        setShowPaymentModal(false);
        await refreshData();
      } else {
        toast.error('Failed to save payment details');
      }
    } catch (error) {
      console.error('Error saving payment:', error);
      toast.error('Failed to save payment details');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card 
      className="shadow-sm border hover:shadow-md transition-shadow"
      onClick={onClick}
      style={{ 
        cursor: onClick ? 'pointer' : 'default',
        borderColor: '#E2E8F0'
      }}
    >
      <CardContent className="p-3">
        {/* Top Row: Game Info + Amount/Edit */}
        <div className="flex items-start justify-between gap-3 mb-3">
          {/* Left: Game Icon + Name */}
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden" 
              style={{ backgroundColor: '#E0F2F7' }}
            >
              {gameIcon?.startsWith('data:image/') ? (
                <img 
                  src={gameIcon} 
                  alt={booking.gameName} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-lg">{gameIcon || '🎮'}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate mb-0.5" style={{ color: '#1E293B' }}>
                {booking.gameName}
              </p>
              <Badge 
                variant={booking.status === 'active' ? 'default' : 'secondary'} 
                className={`${booking.status === 'active' ? 'bg-green-500' : 'bg-slate-100'} text-xs h-5 px-1.5`}
              >
                {booking.status}
              </Badge>
            </div>
          </div>

          {/* Right: Amount + Edit Button */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <div className="text-right">
              <p className="text-lg leading-none" style={{ color: '#22C55E' }}>
                ₹{booking.amount}
              </p>
            </div>
            {showEditButton && onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                className="h-7 w-7 ml-0.5"
                style={{ color: '#21A6C3' }}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Bottom Section: Time + Date + Creator */}
        <div className="space-y-2">
          {/* Time Info */}
          <div className="flex items-center gap-1.5 text-xs" style={{ color: '#64748B' }}>
            <Clock className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
            <span>{booking.startTime} - {booking.endTime}</span>
            <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: '#F1F5F9', color: '#64748B' }}>
              {booking.duration} min
            </span>
          </div>

          {/* Date + Creator Row */}
          <div className="flex items-center justify-between gap-2 text-xs" style={{ color: '#64748B' }}>
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
              <span>{format(new Date(booking.date), 'MMM dd, yyyy')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
              <span className="truncate max-w-[100px]">{booking.createdBy}</span>
            </div>
          </div>

          {/* Payment Button */}
          <div className="pt-2 border-t" style={{ borderColor: '#E2E8F0' }}>
            <Button
              variant={isPaid ? 'default' : 'outline'}
              size="sm"
              className="w-full"
              onClick={handlePaymentClick}
              style={isPaid ? { 
                backgroundColor: '#22C55E',
                color: 'white'
              } : {}}
            >
              {isPaid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Paid (Cash: ₹{booking.cash_amount || 0} | UPI: ₹{booking.upi_amount || 0})
                </>
              ) : (
                <>
                  <IndianRupee className="h-4 w-4 mr-2" />
                  Not Paid
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>

      {/* Payment Modal */}
      <PaymentModal
        open={showPaymentModal}
        onOpenChange={setShowPaymentModal}
        booking={booking}
        onSave={handleSavePayment}
        isProcessing={isProcessing}
      />
    </Card>
  );
}
