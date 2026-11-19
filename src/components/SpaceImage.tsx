import React, { useState } from 'react';
import { Telescope } from 'lucide-react';
import { cn } from '../lib/utils';

interface SpaceImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  priority?: boolean;
}

export function SpaceImage({
  src,
  alt,
  className,
  imgClassName,
  objectPosition = 'center',
  priority = false,
}: SpaceImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-[#0A1022] text-[#A4AEC4] p-4 text-center',
          className
        )}
      >
        <Telescope className="w-7 h-7 text-[#3478F6] mb-2" aria-hidden="true" />
        <span className="text-xs line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden bg-[#0A1022]', className)}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{ objectPosition }}
        className={cn('w-full h-full object-cover', imgClassName)}
      />
    </div>
  );
}
