import React from 'react';
import { ArrowLeft, Clock, IndianRupee, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useApp } from '../../context/AppContext';
import { CompletedBookingCard } from '../shared/CompletedBookingCard';
import { GameIcon } from '../shared/GameIcon';
import { format } from 'date-fns';
import { formatHoursToHrMm } from '../../lib/utils';

interface AdminGameBookingDetailProps {
  gameId: string;
  onBack: () => void;
}

export function AdminGameBookingDetail({ gameId, onBack }: AdminGameBookingDetailProps) {
  const { bookings, games } = useApp();
  
  const game = games.find(g => g.id === gameId);
  const today = new Date().toISOString().split('T')[0];
  
  // Get all bookings for this game today
  const gameBookings = bookings.filter(b => b.gameId === gameId && b.date === today);
  
  // Separate active and completed bookings, sorted by most recent first
  const activeBookings = gameBookings
    .filter(b => b.status === 'active')
    .sort((a, b) => b.startTime.localeCompare(a.startTime));
    
  const completedBookings = gameBookings
    .filter(b => b.status === 'completed')
    .sort((a, b) => b.startTime.localeCompare(a.startTime));
  
  // Calculate stats
  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.amount, 0);
  const totalHours = gameBookings.reduce((sum, b) => sum + b.duration, 0) / 60;

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F1F5F9' }}>
        <p style={{ color: '#64748B' }}>Game not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: '#F1F5F9' }}>
      {/* Header */}
      <div className="p-3 sm:p-4" style={{ backgroundColor: '#21A6C3' }}>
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
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/20 overflow-hidden flex-shrink-0">
              <GameIcon icon={game.icon} size="md" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl text-white truncate">{game.name}</h1>
              <p className="text-xs sm:text-sm text-white/90">Today's Bookings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Card className="shadow-md border-0">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: '#64748B' }}>Total Bookings</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>{gameBookings.length}</p>
                </div>
                <CalendarIcon className="h-8 w-8" style={{ color: '#21A6C3' }} />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: '#64748B' }}>Total Hours</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>{formatHoursToHrMm(totalHours)}</p>
                </div>
                <Clock className="h-8 w-8" style={{ color: '#F9B233' }} />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: '#64748B' }}>Revenue</p>
                  <p className="text-2xl" style={{ color: '#1E293B' }}>₹{totalRevenue}</p>
                </div>
                <IndianRupee className="h-8 w-8" style={{ color: '#22C55E' }} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Completed Bookings */}
        <div className="space-y-3">
          <h2 className="text-lg" style={{ color: '#1E293B' }}>
            Completed Bookings ({completedBookings.length})
          </h2>
          {completedBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <CalendarIcon className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No completed bookings yet</p>
              </CardContent>
            </Card>
          ) : (
            completedBookings.map((booking) => (
              <CompletedBookingCard
                key={booking.id}
                booking={booking}
                gameIcon={game.icon}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
