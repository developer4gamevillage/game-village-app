import React from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '../ui/button';

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  onLogout?: () => void;
}

export function AdminHeader({ title, subtitle, onLogout }: AdminHeaderProps) {
  return (
    <div className="p-3 sm:p-4" style={{ backgroundColor: '#1E293B' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl text-white truncate">{title}</h1>
            <p className="text-xs sm:text-sm text-white/80 truncate">{subtitle}</p>
          </div>
          {onLogout && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              className="text-white hover:bg-white/10 h-8 w-8 flex-shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
