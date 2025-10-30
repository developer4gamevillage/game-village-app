import React from 'react';
import { ArrowLeft, IndianRupee, Banknote, CreditCard, Clock, Calendar as CalendarIcon, User, Phone } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { GameIcon } from '../shared/GameIcon';
import { useApp } from '../../context/AppContext';
import { format } from 'date-fns';

interface StaffRevenueDetailProps {
  onBack: () => void;
}

export function StaffRevenueDetail({ 
  onBack
}: StaffRevenueDetailProps) {
  const { bookings, games } = useApp();
  
  // Filter for today's completed bookings
  const today = new Date().toISOString().split('T')[0];
  const todayBookings = bookings.filter(b => b.date === today && b.status === 'completed');
  const totalRevenue = todayBookings.reduce((sum, b) => sum + b.amount, 0);
  
  // Calculate payment method totals
  const totalCash = todayBookings.reduce((sum, b) => sum + (b.cash_amount || 0), 0);
  const totalUPI = todayBookings.reduce((sum, b) => sum + (b.upi_amount || 0), 0);

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#22C55E' }}>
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
              <h1 className="text-lg sm:text-xl text-white">Today's Revenue</h1>
              <p className="text-xs sm:text-sm text-white/90">Completed Bookings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Summary Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#E8F5E9' }}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm" style={{ color: '#64748B' }}>Total Revenue</p>
                <p className="text-3xl" style={{ color: '#1E293B' }}>₹{totalRevenue}</p>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>
                  {todayBookings.length} booking{todayBookings.length !== 1 ? 's' : ''}
                </p>
              </div>
              <IndianRupee className="h-12 w-12" style={{ color: '#22C55E' }} />
            </div>
            
            {/* Payment Method Breakdown */}
            {(totalCash > 0 || totalUPI > 0) && (
              <div className="flex gap-3 pt-3 border-t" style={{ borderColor: '#D1FAE5' }}>
                <div className="flex items-center gap-2 flex-1">
                  <Banknote className="h-4 w-4" style={{ color: '#22C55E' }} />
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

        {/* Revenue List */}
        <div className="space-y-3">
          <h2 className="text-lg" style={{ color: '#1E293B' }}>Revenue Entries</h2>
          {todayBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <IndianRupee className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No completed bookings yet today</p>
              </CardContent>
            </Card>
          ) : (
            todayBookings.map((booking) => {
              const game = games.find(g => g.id === booking.gameId);
              const hasPaymentInfo = booking.cash_amount !== undefined && 
                                    booking.upi_amount !== undefined && 
                                    (booking.cash_amount > 0 || booking.upi_amount > 0);
              const hasCustomerInfo = booking.customerName || booking.customerPhone;
              
              return (
                <Card 
                  key={booking.id} 
                  className="shadow-sm border hover:shadow-md transition-shadow"
                  style={{ borderColor: '#E2E8F0' }}
                >
                  <CardContent className="p-3">
                    {/* Top Row: Game Icon + Name/Slot + Amount */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      {/* Left: Game Icon + Name + Slot Badge */}
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden" 
                          style={{ backgroundColor: '#E0F2F7' }}
                        >
                          {game?.icon?.startsWith('data:image/') ? (
                            <img 
                              src={game.icon} 
                              alt={booking.gameName} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <GameIcon icon={game?.icon || 'trophy'} size="md" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate mb-0.5" style={{ color: '#1E293B' }}>
                            {booking.gameName}
                          </p>
                          <Badge 
                            variant="secondary"
                            className="bg-slate-100 text-xs h-5 px-1.5"
                          >
                            {booking.slotName}
                          </Badge>
                        </div>
                      </div>

                      {/* Right: Amount */}
                      <div className="text-right flex-shrink-0">
                        <p className="text-lg leading-none" style={{ color: '#22C55E' }}>
                          ₹{booking.amount}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Section: Metadata */}
                    <div className="space-y-2">
                      {/* Time Info */}
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: '#64748B' }}>
                        <Clock className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
                        <span>{booking.startTime} - {booking.endTime}</span>
                        <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: '#F1F5F9', color: '#64748B' }}>
                          {booking.duration} min
                        </span>
                      </div>

                      {/* Customer Info Row - Only if exists */}
                      {hasCustomerInfo && (
                        <div className="flex items-center justify-between gap-2 text-xs" style={{ color: '#64748B' }}>
                          {booking.customerName && (
                            <div className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
                              <span className="truncate max-w-[150px]">{booking.customerName}</span>
                            </div>
                          )}
                          {booking.customerPhone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#94A3B8' }} />
                              <span>{booking.customerPhone}</span>
                            </div>
                          )}
                        </div>
                      )}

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

                      {/* Payment Method - Only if exists */}
                      {hasPaymentInfo && (
                        <div className="pt-2 border-t" style={{ borderColor: '#E2E8F0' }}>
                          <div className="flex items-center gap-3 text-xs">
                            {booking.cash_amount! > 0 && (
                              <div className="flex items-center gap-1.5" style={{ color: '#64748B' }}>
                                <Banknote className="h-3.5 w-3.5" style={{ color: '#22C55E' }} />
                                <span>Cash: ₹{booking.cash_amount}</span>
                              </div>
                            )}
                            {booking.upi_amount! > 0 && (
                              <div className="flex items-center gap-1.5" style={{ color: '#64748B' }}>
                                <CreditCard className="h-3.5 w-3.5" style={{ color: '#21A6C3' }} />
                                <span>UPI: ₹{booking.upi_amount}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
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
