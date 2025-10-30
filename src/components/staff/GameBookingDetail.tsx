import React from 'react';
import { ArrowLeft, Clock, IndianRupee, Calendar as CalendarIcon, Edit2, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { useApp } from '../../context/AppContext';
import { CompletedBookingCard } from '../shared/CompletedBookingCard';
import { GameIcon } from '../shared/GameIcon';
import { format } from 'date-fns';
import type { Booking } from '../../context/AppContext';
import { formatHoursToHrMm } from '../../lib/utils';

interface GameBookingDetailProps {
  gameId: string;
  onBack: () => void;
  onEditBooking: (booking: Booking) => void;
}

export function GameBookingDetail({ gameId, onBack, onEditBooking }: GameBookingDetailProps) {
  const { bookings, games } = useApp();
  
  const game = games.find(g => g.id === gameId);
  const today = new Date().toISOString().split('T')[0];
  
  // Filter bookings for this game today
  const todayGameBookings = bookings.filter(b => 
    b.gameId === gameId && b.date === today
  );
  
  // Separate active and completed, sorted by most recent first
  const activeBookings = todayGameBookings
    .filter(b => b.status === 'active')
    .sort((a, b) => b.startTime.localeCompare(a.startTime));
    
  const completedBookings = todayGameBookings
    .filter(b => b.status === 'completed')
    .sort((a, b) => b.startTime.localeCompare(a.startTime));
  
  // Calculate totals
  const totalMinutes = completedBookings.reduce((sum, b) => sum + b.duration, 0);
  const totalHours = formatHoursToHrMm(totalMinutes / 60);
  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.amount, 0);

  if (!game) {
    return null;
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
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/20 overflow-hidden">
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
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="shadow-md border-0" style={{ backgroundColor: '#E0F2F7' }}>
            <CardContent className="pt-4 text-center">
              <p className="text-xs" style={{ color: '#64748B' }}>Bookings</p>
              <p className="text-2xl" style={{ color: '#21A6C3' }}>{completedBookings.length}</p>
            </CardContent>
          </Card>
          
          <Card className="shadow-md border-0" style={{ backgroundColor: '#FEF3C7' }}>
            <CardContent className="pt-4 text-center">
              <p className="text-xs" style={{ color: '#64748B' }}>Hours</p>
              <p className="text-2xl" style={{ color: '#F9B233' }}>{totalHours}h</p>
            </CardContent>
          </Card>
          
          <Card className="shadow-md border-0" style={{ backgroundColor: '#E8F5E9' }}>
            <CardContent className="pt-4 text-center">
              <p className="text-xs" style={{ color: '#64748B' }}>Revenue</p>
              <p className="text-2xl" style={{ color: '#22C55E' }}>₹{totalRevenue}</p>
            </CardContent>
          </Card>
        </div>

        {/* Active Bookings */}
        {activeBookings.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg flex items-center gap-2" style={{ color: '#1E293B' }}>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500 text-white text-xs">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                Live
              </span>
              Active Slots
            </h2>
            {activeBookings.map((booking) => {
              const elapsedMinutes = booking.actualStartTime 
                ? Math.floor((new Date().getTime() - new Date(booking.actualStartTime).getTime()) / 60000)
                : 0;
              
              return (
                <Card key={booking.id} className="shadow-md border-0 bg-gradient-to-r from-green-50 to-blue-50 border-l-4" style={{ borderLeftColor: '#10B981' }}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p style={{ color: '#1E293B' }}>Slot: {booking.startTime} - {booking.endTime}</p>
                        <p className="text-sm" style={{ color: '#64748B' }}>
                          Started at {booking.startTime} • {elapsedMinutes} min elapsed
                        </p>
                        <p className="text-sm mt-1" style={{ color: '#64748B' }}>
                          by {booking.createdBy}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Completed Bookings */}
        <div className="space-y-3">
          {activeBookings.length > 0 && (
            <h2 className="text-lg" style={{ color: '#1E293B' }}>Completed Bookings</h2>
          )}
          {completedBookings.length === 0 && activeBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <CalendarIcon className="h-12 w-12 mx-auto mb-3" style={{ color: '#CBD5E1' }} />
                <p style={{ color: '#94A3B8' }}>No bookings for {game.name} today</p>
              </CardContent>
            </Card>
          ) : completedBookings.length === 0 ? (
            <Card className="shadow-md border-0">
              <CardContent className="py-8 text-center">
                <p style={{ color: '#94A3B8' }}>No completed bookings yet</p>
              </CardContent>
            </Card>
          ) : (
            completedBookings.map((booking) => (
              <CompletedBookingCard
                key={booking.id}
                booking={booking}
                gameIcon={game.icon}
                onClick={() => onEditBooking(booking)}
                onEdit={() => onEditBooking(booking)}
                showEditButton={true}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
