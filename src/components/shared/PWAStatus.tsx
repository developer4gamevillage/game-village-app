import React, { useState, useEffect } from 'react';
import { Smartphone, Download, Wifi, WifiOff, HardDrive, CheckCircle, AlertCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  isAppInstalled,
  getNetworkStatus,
  getCacheSize,
  isStoragePersisted,
  requestPersistentStorage,
  showInstallPrompt,
  isInstallPromptAvailable,
  clearAllCaches
} from '../../utils/pwa';

export const PWAStatus: React.FC = () => {
  const [installed, setInstalled] = useState(false);
  const [online, setOnline] = useState(true);
  const [cacheSize, setCacheSize] = useState(0);
  const [persisted, setPersisted] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [isPWASupported, setIsPWASupported] = useState(true);

  useEffect(() => {
    // Check if we're in an environment that supports PWA
    if (window.self !== window.top) {
      setIsPWASupported(false);
      return;
    }

    checkStatus();
    
    // Update online status
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const checkStatus = async () => {
    try {
      setInstalled(isAppInstalled());
      setOnline(navigator.onLine);
      setCanInstall(isInstallPromptAvailable());
      
      const size = await getCacheSize();
      setCacheSize(size);
      
      const isPersisted = await isStoragePersisted();
      setPersisted(isPersisted);
    } catch (error) {
      console.log('[PWAStatus] Error checking status:', error);
    }
  };

  const handleInstall = async () => {
    const success = await showInstallPrompt();
    if (success) {
      setTimeout(() => checkStatus(), 1000);
    }
  };

  const handleRequestStorage = async () => {
    const granted = await requestPersistentStorage();
    if (granted) {
      setPersisted(true);
    }
  };

  const handleClearCache = async () => {
    if (confirm('Clear all cached data? This will require re-downloading app assets.')) {
      await clearAllCaches();
      setCacheSize(0);
      alert('Cache cleared successfully!');
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Show message if PWA not supported
  if (!isPWASupported) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Progressive Web App</h3>
          <Badge className="bg-yellow-100 text-yellow-700">
            <AlertCircle className="w-3 h-3 mr-1" />
            Preview Mode
          </Badge>
        </div>
        <div className="text-sm text-gray-600 space-y-2">
          <p>
            PWA features are disabled in preview/iframe environments.
          </p>
          <p className="text-xs text-gray-500">
            Deploy your app to a production URL to enable installation, offline support, and other PWA features.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Progressive Web App</h3>
          {installed ? (
            <Badge className="bg-green-100 text-green-700">
              <CheckCircle className="w-3 h-3 mr-1" />
              Installed
            </Badge>
          ) : (
            <Badge className="bg-gray-100 text-gray-700">
              <AlertCircle className="w-3 h-3 mr-1" />
              Not Installed
            </Badge>
          )}
        </div>

        <div className="space-y-3">
          {/* Installation Status */}
          <div className="flex items-center justify-between py-2 border-b">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Installation</p>
                <p className="text-xs text-gray-500">
                  {installed ? 'App is installed on this device' : 'Running in browser'}
                </p>
              </div>
            </div>
            {!installed && canInstall && (
              <Button size="sm" onClick={handleInstall} className="bg-[#21A6C3] hover:bg-[#1a8ba3]">
                <Download className="w-3 h-3 mr-1" />
                Install
              </Button>
            )}
          </div>

          {/* Network Status */}
          <div className="flex items-center justify-between py-2 border-b">
            <div className="flex items-center gap-3">
              {online ? (
                <Wifi className="w-5 h-5 text-green-500" />
              ) : (
                <WifiOff className="w-5 h-5 text-red-500" />
              )}
              <div>
                <p className="text-sm font-medium text-gray-900">Network</p>
                <p className="text-xs text-gray-500">
                  {online ? 'Connected' : 'Offline'}
                </p>
              </div>
            </div>
            <Badge className={online ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
              {online ? 'Online' : 'Offline'}
            </Badge>
          </div>

          {/* Cache Size */}
          <div className="flex items-center justify-between py-2 border-b">
            <div className="flex items-center gap-3">
              <HardDrive className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Cache Storage</p>
                <p className="text-xs text-gray-500">
                  {formatBytes(cacheSize)} used
                </p>
              </div>
            </div>
            {cacheSize > 0 && (
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleClearCache}
                className="text-xs"
              >
                Clear
              </Button>
            )}
          </div>

          {/* Storage Persistence */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <CheckCircle className={`w-5 h-5 ${persisted ? 'text-green-500' : 'text-gray-400'}`} />
              <div>
                <p className="text-sm font-medium text-gray-900">Persistent Storage</p>
                <p className="text-xs text-gray-500">
                  {persisted ? 'Enabled - data won\'t be cleared' : 'Request to prevent data clearing'}
                </p>
              </div>
            </div>
            {!persisted && (
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleRequestStorage}
                className="text-xs"
              >
                Request
              </Button>
            )}
          </div>
        </div>

        {/* Service Worker Status */}
        {('serviceWorker' in navigator) && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Service Worker Active</p>
                <p className="text-xs text-blue-700 mt-1">
                  Offline support enabled. App will work without internet.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Information Card */}
      <Card className="p-4 bg-gradient-to-br from-[#21A6C3] to-[#1E293B] text-white">
        <h4 className="font-semibold mb-2">📱 Install for Best Experience</h4>
        <ul className="text-sm space-y-1 opacity-90">
          <li>✓ Quick access from home screen</li>
          <li>✓ Works offline with cached data</li>
          <li>✓ Faster loading times</li>
          <li>✓ No browser UI - more screen space</li>
          <li>✓ App-like experience on mobile & desktop</li>
        </ul>
        
        {!installed && (
          <div className="mt-3 p-3 bg-white/10 rounded-lg">
            <p className="text-xs font-medium mb-1">How to Install:</p>
            <p className="text-xs opacity-90">
              {/iPhone|iPad|iPod/.test(navigator.userAgent) 
                ? '📲 Safari: Tap Share → Add to Home Screen'
                : '📲 Chrome: Tap menu (⋮) → Install app'}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};
