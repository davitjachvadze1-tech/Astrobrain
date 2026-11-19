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
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center rounded-[10px] bg-[#3478F6]/12 border border-[#3478F6]/35 shadow-[0_0_20px_rgba(52,120,246,0.22)] transition-all group-hover:border-[#3478F6]/70 group-hover:shadow-[0_0_24px_rgba(52,120,246,0.35)]',
          isLarge ? 'w-10 h-10' : 'w-8 h-8'
        )}
      >
        <Brain
          className={cn(
            'text-[#3478F6] shrink-0 transition-transform duration-300 group-hover:scale-105',
            isLarge ? 'w-5 h-5' : 'w-[18px] h-[18px]'
          )}
          aria-hidden="true"
        />
      </span>
      <span
        className={cn(
          'font-bold tracking-tight text-[#F5F7FF]',
          isLarge ? 'text-xl' : 'text-[18px]'
        )}
      >
        AstroBrain
      </span>
    </span>
  );
}
