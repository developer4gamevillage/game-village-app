import React from 'react';
import { Home, Calendar, Receipt, User, LayoutDashboard, Settings, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const { currentUser } = useApp();
  const isAdmin = currentUser?.role === 'super_admin';

  const staffTabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'daily-report', label: 'Report', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const adminTabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'daily-report', label: 'Report', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const tabs = isAdmin ? adminTabs : staffTabs;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg"
      style={{ borderTopColor: '#E2E8F0' }}
    >
      <div className="max-w-md mx-auto px-1 py-2">
        <div className="flex justify-around items-center">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className="flex flex-col items-center justify-center px-2 py-2 rounded-lg transition-colors flex-1 max-w-[80px]"
                style={{
                  backgroundColor: isActive ? '#E0F2F7' : 'transparent',
                  color: isActive ? '#21A6C3' : '#64748B',
                }}
              >
                <Icon className="h-5 w-5 sm:h-6 sm:w-6 mb-1" />
                <span className="text-[10px] sm:text-xs leading-tight text-center">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
