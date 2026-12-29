import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Reveal } from '../components/MotionPrimitives';

export function NotFoundPage() {
  return (
    <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-20">
      <Reveal>
        <div className="astro-surface p-8 sm:p-10 text-center space-y-5">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <span
              className="absolute inset-0 rounded-full border border-dashed border-brand/45 astro-orbit-slow"
              aria-hidden="true"
            />
            <div className="w-12 h-12 rounded-2xl bg-panel border border-line flex items-center justify-center">
              <Compass className="w-6 h-6 text-link" aria-hidden="true" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-link tabular-nums">404</p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
              გვერდი ვერ მოიძებნა
            </h1>
            <p className="text-sm sm:text-base text-mute">
              სამწუხაროდ, ეს კოსმოსური მარშრუტი არ არსებობს ან გადატანილია სხვა მისამართზე.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>მთავარ გვერდზე დაბრუნება</span>
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
