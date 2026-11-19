import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Orbit } from 'lucide-react';
import { SOLAR_BODIES, SolarSystem3D, type CelestialBodySpec } from '../components/SolarSystem3D';
import { Reveal } from '../components/MotionPrimitives';
import { cn } from '../lib/utils';

export function SolarSystemPage() {
  const [selectedId, setSelectedId] = useState<string>('earth');

  const handleSelectBody = (body: CelestialBodySpec) => {
    setSelectedId(body.id);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[rgba(100,130,255,0.16)] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#3478F6]">
            <Orbit className="w-4 h-4" aria-hidden="true" />
            <span>ინტერაქტიული 3D მოდელი</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-8 rounded-full bg-[#3478F6] shrink-0" aria-hidden="true" />
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
              3D მზის სისტემა
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#A4AEC4] max-w-2xl">
            დაატრიალე კამერა მაუსით ან თითით, დააკლიკე პლანეტებს და შეისწავლე მზის სისტემის ორბიტები რეალურ დროში.
          </p>
        </div>

        <Link
          to="/learn?course=solar-system"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#0D152B] border border-[rgba(100,130,255,0.28)] hover:border-[#3478F6] text-xs sm:text-sm font-medium text-[#F5F7FF] whitespace-nowrap shrink-0 transition-colors self-start md:self-auto"
        >
          <span>გაკვეთილი: მზის სისტემა</span>
          <ArrowRight className="w-4 h-4 text-[#3478F6]" aria-hidden="true" />
        </Link>
      </Reveal>

      <SolarSystem3D selectedBodyId={selectedId} onSelectBody={handleSelectBody} />

      <section className="space-y-4 pt-2">
        <h2 className="text-xl font-bold text-[#F5F7FF]">პლანეტების სწრაფი შედარება</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SOLAR_BODIES.map((body) => {
            const active = body.id === selectedId;
            return (
              <button
                key={body.id}
                type="button"
                onClick={() => setSelectedId(body.id)}
                className={cn(
                  'astro-surface astro-card-hover p-4 text-left space-y-2 transition-all cursor-pointer',
                  active && 'border-[#3478F6] ring-1 ring-[#3478F6]/40'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: body.baseColor }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[#F5F7FF] truncate">{body.name}</span>
                  </div>
                  <span className="text-[11px] text-[#3478F6] font-medium shrink-0">
                    {body.moonsCountLabel}
                  </span>
                </div>
                <p className="text-xs text-[#A4AEC4] leading-relaxed line-clamp-2">{body.fact}</p>
                <div className="flex items-center justify-between text-[11px] text-[#A4AEC4] pt-2 border-t border-[rgba(100,130,255,0.12)] tabular-nums">
                  <span>ორბიტა: {body.periodLabel}</span>
                  <span>{body.temperatureLabel}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
