import React, { useState } from 'react';
import { ArrowLeft, Clock, StopCircle } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useApp } from '../../context/AppContext';
import { GameIcon } from '../shared/GameIcon';
import { StopBooking } from './StopBooking';

interface ActiveGamesProps {
  onBack: () => void;
}

export function ActiveGames({ onBack }: ActiveGamesProps) {
  const { bookings, games } = useApp();
  const [stoppingBooking, setStoppingBooking] = useState<any>(null);
  
  // If stopping a booking, show the stop screen
  if (stoppingBooking) {
    return (
      <StopBooking 
        booking={stoppingBooking} 
        onBack={() => setStoppingBooking(null)} 
        onStopped={() => setStoppingBooking(null)} 
      />
    );
  }
  
  // Get all active bookings across all games, sorted by most recent first
  const activeBookings = bookings
    .filter(b => b.status === 'active')
    .sort((a, b) => {
      // Sort by date (descending), then by start time (descending)
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.startTime.localeCompare(a.startTime);
    });
  
  // Calculate elapsed time for each booking
  const getElapsedTime = (booking: any) => {
    if (!booking.actualStartTime) return '0m';
    
    try {
      const start = new Date(booking.actualStartTime);
      const now = new Date();
      
      // Validate the dates
      if (isNaN(start.getTime())) {
        console.error('[ActiveGames] Invalid actualStartTime:', booking.actualStartTime);
        return '0m';
      }
      
      const diffMs = now.getTime() - start.getTime();
      
      // Prevent negative time
      if (diffMs < 0) {
        console.error('[ActiveGames] Negative elapsed time detected');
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
      console.error('[ActiveGames] Error calculating elapsed time:', error);
      return '0m';
    }
  };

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
              <h1 className="text-lg sm:text-xl text-white">Active Games</h1>
              <p className="text-xs sm:text-sm text-white/90">
                {activeBookings.length} game{activeBookings.length !== 1 ? 's' : ''} running
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4">
        {activeBookings.length === 0 ? (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6 pb-6 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8" style={{ color: '#94A3B8' }} />
              </div>
              <p style={{ color: '#64748B' }}>No active games at the moment</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activeBookings.map((booking) => {
              const game = games.find(g => g.id === booking.gameId);
              const elapsedTime = getElapsedTime(booking);
              
              return (
                <Card 
                  key={booking.id} 
                  className="shadow-md border-0 border-l-4"
                  style={{ borderLeftColor: '#22C55E' }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
                          style={{ backgroundColor: '#DCFCE7' }}
                        >
                          <GameIcon icon={game?.icon || '⚽'} size="lg" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="truncate" style={{ color: '#1E293B' }}>
                            {booking.gameName}
                          </h3>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500 text-white text-xs">
                              <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                              Live
                            </span>
                            <span style={{ color: '#64748B' }}>
                              <Clock className="inline h-3 w-3 mr-1" />
                              {elapsedTime} elapsed
                            </span>
                          </div>
                          <p className="text-xs mt-1" style={{ color: '#64748B' }}>
                            Started at {booking.startTime}
                          </p>
                          {booking.customerName && (
                            <p className="text-xs" style={{ color: '#64748B' }}>
                              Customer: {booking.customerName}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setStoppingBooking(booking)}
                        className="bg-red-500 hover:bg-red-600 text-white flex-shrink-0 ml-2"
                      >
                        <StopCircle className="h-4 w-4 mr-1" />
                        Stop
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
