'use client';

import { useState } from 'react';
import { User } from 'lucide-react';

interface LegendAvatarProps {
  photo?: string;
  name: string;
  size?: 'sm' | 'lg';
}

export default function LegendAvatar({ photo, name, size = 'lg' }: LegendAvatarProps) {
  const [hasError, setHasError] = useState(false);

  if (photo && !hasError) {
    return (
      <img
        src={photo}
        alt={name}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover object-top"
      />
    );
  }

  return (
    <User
      className={size === 'lg' ? 'w-11 h-11 text-amber-400/70' : 'w-6 h-6 text-textSecondary'}
    />
  );
}