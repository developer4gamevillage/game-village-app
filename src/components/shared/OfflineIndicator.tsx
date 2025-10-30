import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { setupNetworkListener, getNetworkStatus } from '../../utils/pwa';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [showOnlineToast, setShowOnlineToast] = useState(false);

  useEffect(() => {
    // Initial status
    setIsOnline(navigator.onLine);

    // Setup network listeners
    const cleanup = setupNetworkListener(
      () => {
        setIsOnline(true);
        setShowOnlineToast(true);
        
        // Hide "back online" message after 3 seconds
        setTimeout(() => {
          setShowOnlineToast(false);
        }, 3000);
      },
      () => {
        setIsOnline(false);
        setShowOnlineToast(false);
      }
    );

    return cleanup;
  }, []);

  // Show persistent offline indicator
  if (!isOnline) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50">
        <Alert className="rounded-none border-0 bg-red-500 text-white">
          <div className="flex items-center justify-center gap-2">
            <WifiOff className="h-4 w-4" />
            <AlertDescription className="text-sm font-medium">
              You're offline. Some features may be limited.
            </AlertDescription>
          </div>
        </Alert>
      </div>
    );
  }

  // Show temporary "back online" toast
  if (showOnlineToast) {
    return (
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-2">
        <Alert className="bg-green-500 text-white border-0 shadow-lg">
          <div className="flex items-center gap-2">
            <Wifi className="h-4 w-4" />
            <AlertDescription className="text-sm font-medium">
              Back online!
            </AlertDescription>
          </div>
        </Alert>
      </div>
    );
  }

  return null;
};
