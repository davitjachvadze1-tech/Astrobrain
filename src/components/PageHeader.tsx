import React from 'react';
import { Reveal } from './MotionPrimitives';

interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  /** Actions or a progress summary, aligned to the end of the row. */
  children?: React.ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-x-14 gap-y-6">
      <div className="min-w-0 max-w-3xl">
        <h1 className="title-xl">{title}</h1>
        {description && <p className="mt-4 text-lg leading-relaxed text-mute">{description}</p>}
      </div>
      {children}
    </Reveal>
  );
}
