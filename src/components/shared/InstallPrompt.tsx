import React, { useState, useEffect } from 'react';
import { X, Download } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import {
  setupInstallPrompt,
  showInstallPrompt,
  isAppInstalled,
  isInstallPromptAvailable
} from '../../utils/pwa';

export const InstallPrompt: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    // Don't show in iframe or non-PWA environments
    if (window.self !== window.top) {
      return;
    }

    // Don't show if already installed
    if (isAppInstalled()) {
      return;
    }

    // Setup install prompt handlers
    try {
      setupInstallPrompt(
        () => {
          // Show banner when prompt becomes available
          setShowBanner(true);
        },
        () => {
          // Hide banner when installed
          setShowBanner(false);
        }
      );

      // Check if prompt is already available
      if (isInstallPromptAvailable()) {
        setShowBanner(true);
      }
    } catch (error) {
      // Silently fail in environments that don't support PWA
      console.log('[InstallPrompt] PWA not supported in this environment');
    }
  }, []);

  const handleInstall = async () => {
    setIsInstalling(true);
    try {
      const accepted = await showInstallPrompt();
      if (accepted) {
        setShowBanner(false);
      }
    } catch (error) {
      console.error('Install error:', error);
    } finally {
      setIsInstalling(false);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    // Remember dismissal for this session
    sessionStorage.setItem('installPromptDismissed', 'true');
  };

  // Don't show if dismissed in this session
  if (sessionStorage.getItem('installPromptDismissed') === 'true') {
    return null;
  }

  if (!showBanner) {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-in slide-in-from-bottom-4">
      <Card className="border-2 shadow-lg bg-white">
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#21A6C3] to-[#1E293B] rounded-xl flex items-center justify-center">
              <Download className="w-6 h-6 text-white" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 mb-1">
                Install Game Village
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Install our app for quick access, offline support, and a better experience!
              </p>
              
              <div className="flex gap-2">
                <Button
                  onClick={handleInstall}
                  disabled={isInstalling}
                  className="flex-1 bg-[#21A6C3] hover:bg-[#1a8ba3] text-white"
                >
                  {isInstalling ? 'Installing...' : 'Install'}
                </Button>
                <Button
                  onClick={handleDismiss}
                  variant="outline"
                  className="px-3"
                >
                  Later
                </Button>
              </div>
            </div>
            
            <button
              onClick={handleDismiss}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};
