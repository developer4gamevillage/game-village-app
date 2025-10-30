import React from 'react';
import { Home, Building2, CreditCard, TrendingUp, Settings } from 'lucide-react';

interface SuperAdminBottomNavProps {
  currentTab: 'dashboard' | 'centers' | 'subscriptions' | 'reports' | 'settings';
  onTabChange: (tab: 'dashboard' | 'centers' | 'subscriptions' | 'reports' | 'settings') => void;
}

export function SuperAdminBottomNav({ currentTab, onTabChange }: SuperAdminBottomNavProps) {
  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
    { id: 'centers' as const, label: 'Centers', icon: Building2 },
    { id: 'subscriptions' as const, label: 'Billing', icon: CreditCard },
    { id: 'reports' as const, label: 'Reports', icon: TrendingUp },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 bg-white border-t z-50"
      style={{ borderColor: '#E2E8F0' }}
    >
      <div className="flex items-center justify-around h-16 max-w-7xl mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center justify-center flex-1 h-full transition-colors"
              style={{
                color: isActive ? '#21A6C3' : '#64748B',
              }}
            >
              <Icon 
                className="h-5 w-5 sm:h-6 sm:w-6 mb-1" 
                style={{ 
                  strokeWidth: isActive ? 2.5 : 2,
                  color: isActive ? '#21A6C3' : '#64748B'
                }} 
              />
              <span className="text-xs">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
