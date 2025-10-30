import React from 'react';
import { ArrowLeft, Calendar as CalendarIcon, IndianRupee } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { CompletedBookingCard } from '../shared/CompletedBookingCard';
import type { Booking, Game } from '../../context/AppContext';

interface AdminSummaryRevenueDetailProps {
  onBack: () => void;
  bookings: Booking[];
  games: Game[];
  dateRangeText: string;
  totalRevenue: number;
}

export function AdminSummaryRevenueDetail({ 
  onBack, 
  bookings, 
  games, 
  dateRangeText, 
  totalRevenue 
}: AdminSummaryRevenueDetailProps) {
  // Sort completed bookings by most recent first
  const completedBookings = bookings
    .filter(b => b.status === 'completed')
    .sort((a, b) => {
      // Sort by date (descending), then by start time (descending)
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.startTime.localeCompare(a.startTime);
    });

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
              <p className="text-xs sm:text-sm text-white/90">{dateRangeText}</p>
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
                <p className="text-sm mt-1" style={{ color: '#64748B' }}>
                  {completedBookings.length} completed booking{completedBookings.length !== 1 ? 's' : ''}
                </p>
              </div>
              <IndianRupee className="h-12 w-12" style={{ color: '#22C55E' }} />
            </div>
          </CardContent>
        </Card>

        {/* Revenue List */}
        <div className="space-y-3">
          <h2 className="text-lg" style={{ color: '#1E293B' }}>Revenue Entries</h2>
          {completedBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <IndianRupee className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No revenue entries for selected period</p>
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
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
