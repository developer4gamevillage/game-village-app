import React from 'react';

interface GameIconProps {
  icon: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function GameIcon({ icon, size = 'md', className = '' }: GameIconProps) {
  // Size mappings for the container and text
  const sizeMap = {
    sm: { container: 'w-6 h-6', text: 'text-sm', img: 'w-6 h-6' },
    md: { container: 'w-10 h-10', text: 'text-lg', img: 'w-10 h-10' },
    lg: { container: 'w-12 h-12', text: 'text-xl', img: 'w-12 h-12' },
    xl: { container: 'w-16 h-16', text: 'text-2xl', img: 'w-16 h-16' }
  };

  const sizeClasses = sizeMap[size];

  // Check if icon is a base64 image
  if (icon?.startsWith('data:image/')) {
    return (
      <div className={`${sizeClasses.container} flex-shrink-0 overflow-hidden rounded-lg ${className}`}>
        <img 
          src={icon} 
          alt="Game icon" 
          className="w-full h-full object-cover"
          style={{ maxWidth: '100%', maxHeight: '100%' }}
        />
      </div>
    );
  }

  // Otherwise, treat as emoji or text
  return (
    <span className={`${sizeClasses.text} flex-shrink-0 ${className}`}>
      {icon || '🎮'}
    </span>
  );
}
