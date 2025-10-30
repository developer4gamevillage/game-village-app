import React from 'react';
import { Play, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner@2.0.3';
import { GameIcon } from '../shared/GameIcon';

interface QuickStartProps {
  onBack: () => void;
  onStarted: () => void;
}

export function QuickStart({ onBack, onStarted }: QuickStartProps) {
  const { games, bookings, addBooking, currentUser } = useApp();

  const handleQuickStart = (gameId: string, gameName: string) => {
    // Check if this game already has an active booking
    const activeBookingForGame = bookings.find(
      booking => booking.gameId === gameId && booking.status === 'active'
    );

    if (activeBookingForGame) {
      toast.error('Please stop the previous game first.');
      return;
    }

    const now = new Date();
    const startTime = now.toTimeString().slice(0, 5); // HH:MM format
    const today = now.toISOString().split('T')[0];

    addBooking({
      gameId,
      gameName,
      startTime,
      endTime: '', // Will be filled when stopped
      duration: 0, // Will be calculated when stopped
      amount: 0, // Will be calculated when stopped
      date: today,
      status: 'active',
      actualStartTime: now.toISOString(),
    });

    toast.success(`${gameName} slot started!`);
    onStarted();
  };

  const activeGames = games.filter(g => g.isActive);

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
              <h1 className="text-lg sm:text-xl truncate" style={{ color: '#1E293B' }}>Quick Start</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 sm:space-y-6">
        <Card className="shadow-md border-0 bg-blue-50">
          <CardContent className="pt-4">
            <p className="text-sm" style={{ color: '#475569' }}>
              Tap on a game to start tracking a slot. The timer will begin immediately. 
              You can stop and complete the booking from the Bookings list.
            </p>
          </CardContent>
        </Card>

        {/* Games Grid */}
        <div className="grid grid-cols-1 gap-3">
          {activeGames.map((game) => (
            <Card
              key={game.id}
              className="shadow-md border-0 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleQuickStart(game.id, game.name)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden"
                      style={{ backgroundColor: '#E0F2FE' }}
                    >
                      <GameIcon icon={game.icon} size="lg" />
                    </div>
                    <div>
                      <h3 className="text-lg" style={{ color: '#1E293B' }}>{game.name}</h3>
                      <p className="text-sm" style={{ color: '#64748B' }}>
                        {game.durations.map(d => `${d}min`).join(', ')}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="icon"
                    className="bg-green-500 hover:bg-green-600 text-white h-10 w-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickStart(game.id, game.name);
                    }}
                  >
                    <Play className="h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {activeGames.length === 0 && (
          <Card className="shadow-md border-0">
            <CardContent className="pt-6 pb-6 text-center">
              <p style={{ color: '#64748B' }}>No active games available</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
