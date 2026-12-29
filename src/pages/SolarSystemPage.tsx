import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SOLAR_BODIES, SolarSystem3D, type CelestialBodySpec } from '../components/SolarSystem3D';
import { PageHeader } from '../components/PageHeader';
import { cn } from '../lib/utils';

export function SolarSystemPage() {
  const [selectedId, setSelectedId] = useState<string>('earth');

  const handleSelectBody = (body: CelestialBodySpec) => {
    setSelectedId(body.id);
  };

  return (
    <div className="wrap pt-10 sm:pt-14 space-y-8">
      <PageHeader
        title="3D მზის სისტემა"
        description="დაატრიალე კამერა მაუსით ან თითით, დააკლიკე პლანეტებს და შეისწავლე მზის სისტემის ორბიტები რეალურ დროში."
      >
        <Link to="/learn?course=solar-system" className="btn btn-soft">
          <span>გაკვეთილი: მზის სისტემა</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </Link>
      </PageHeader>

      <SolarSystem3D selectedBodyId={selectedId} onSelectBody={handleSelectBody} />

      <section className="space-y-4 pt-2">
        <h2 className="title-lg pt-12 pb-3">პლანეტების სწრაფი შედარება</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SOLAR_BODIES.map((body) => {
            const active = body.id === selectedId;
            return (
              <button
                key={body.id}
                type="button"
                onClick={() => setSelectedId(body.id)}
                className={cn(
                  'astro-surface astro-card-hover p-6 text-left space-y-2.5 cursor-pointer',
                  active && 'border-brand'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: body.baseColor }}
                      aria-hidden="true"
                    />
                    <span className="text-lg font-semibold text-ink truncate">{body.name}</span>
                  </div>
                  <span className="text-xs text-link font-medium shrink-0">
                    {body.moonsCountLabel}
                  </span>
                </div>
                <p className="text-xs text-mute leading-relaxed line-clamp-2">{body.fact}</p>
                <div className="flex items-center justify-between text-xs text-mute pt-2 border-t border-line tabular-nums">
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
