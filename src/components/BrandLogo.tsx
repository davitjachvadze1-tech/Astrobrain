import React from 'react';
import { Brain } from 'lucide-react';
import { cn } from '../lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'sm', className }: BrandLogoProps) {
  const isLarge = size === 'lg';
  return (
    <span className={cn('inline-flex items-center gap-3 whitespace-nowrap shrink-0', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-xl bg-brand text-white',
          isLarge ? 'w-12 h-12' : 'w-10 h-10'
        )}
      >
        <Brain className={isLarge ? 'w-7 h-7' : 'w-[23px] h-[23px]'} aria-hidden="true" />
      </span>
      <span
        className={cn(
          'font-bold tracking-[-0.02em] text-ink',
          isLarge ? 'text-[26px]' : 'text-[22px]'
        )}
      >
        AstroBrain
      </span>
    </span>
  );
}
