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
  /** CSS width of the image, for picking the right file. */
  sizes?: string;
}

/** Our own photos have a 720px copy next to the full one, so cards never load the big file. */
export function smallImage(src: string) {
  return src.startsWith('/img/') ? src.replace(/\.webp$/, '-sm.webp') : undefined;
}

export function SpaceImage({
  src,
  alt,
  className,
  imgClassName,
  objectPosition = 'center',
  priority = false,
  sizes = '(min-width: 1024px) 380px, 90vw',
}: SpaceImageProps) {
  const small = smallImage(src);
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-panel text-mute p-4 text-center',
          className
        )}
      >
        <Telescope className="w-7 h-7 text-link mb-2" aria-hidden="true" />
        <span className="text-xs line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden bg-panel', className)}>
      <img
        src={src}
        srcSet={small ? `${small} 720w, ${src} 1376w` : undefined}
        sizes={small ? sizes : undefined}
        decoding="async"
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
