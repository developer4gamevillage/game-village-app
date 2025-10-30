import React from 'react';
import { ArrowLeft, Calendar as CalendarIcon, IndianRupee, Clock } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useApp } from '../../context/AppContext';
import { CompletedBookingCard } from '../shared/CompletedBookingCard';
import { format } from 'date-fns';

interface AdminRevenueDetailProps {
  onBack: () => void;
}

export function AdminRevenueDetail({ onBack }: AdminRevenueDetailProps) {
  const { bookings, games } = useApp();
  
  const today = new Date().toISOString().split('T')[0];
  
  // Only count completed bookings for revenue
  const todayBookings = bookings.filter(b => b.date === today && b.status === 'completed');
  
  const totalRevenue = todayBookings.reduce((sum, b) => sum + b.amount, 0);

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
              <h1 className="text-lg sm:text-xl text-white">Revenue Details</h1>
              <p className="text-xs sm:text-sm text-white/90">Today's Revenue Breakdown</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Summary Card */}
        <Card className="shadow-md border-0" style={{ backgroundColor: '#E8F5E9' }}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#64748B' }}>Total Revenue</p>
                <p className="text-3xl" style={{ color: '#1E293B' }}>₹{totalRevenue}</p>
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>{todayBookings.length} booking{todayBookings.length !== 1 ? 's' : ''}</p>
              </div>
              <IndianRupee className="h-12 w-12" style={{ color: '#22C55E' }} />
            </div>
          </CardContent>
        </Card>

        {/* Revenue List */}
        <div className="space-y-3">
          <h2 className="text-lg" style={{ color: '#1E293B' }}>Revenue Entries</h2>
          {todayBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <IndianRupee className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No revenue entries today</p>
              </CardContent>
            </Card>
          ) : (
            todayBookings.map((booking) => {
              const game = games.find(g => g.id === booking.gameId);
              return (
                <CompletedBookingCard
                  key={booking.id}
                  booking={booking}
                  gameIcon={game?.icon}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
