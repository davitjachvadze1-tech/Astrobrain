import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Flag, Rocket } from 'lucide-react';
import { ASTRONAUTS } from '../data/astronauts';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SpaceImage } from '../components/SpaceImage';

export function AstronautPage() {
  const { id } = useParams<{ id: string }>();
  const astronaut = ASTRONAUTS.find((a) => a.id === id);

  if (!astronaut) {
    return (
      <div className="max-w-[700px] mx-auto px-4 sm:px-6 py-16">
        <Reveal>
          <div className="astro-surface p-8 text-center space-y-4">
            <h1 className="text-2xl font-semibold text-ink">ასტრონავტი ვერ მოიძებნა</h1>
            <p className="text-sm text-mute">
              მოთხოვნილი კოსმონავტის ბიოგრაფია ვერ მოიძებნა. გთხოვთ, დაბრუნდეთ მთავარ გვერდზე.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>მთავარ გვერდზე დაბრუნება</span>
            </Link>
          </div>
        </Reveal>
      </div>
    );
  }

  const others = ASTRONAUTS.filter((a) => a.id !== astronaut.id);

  return (
    <div className="wrap pt-8 sm:pt-10 space-y-10">
      <Reveal>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-mute hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>მთავარ გვერდზე დაბრუნება</span>
        </Link>
      </Reveal>

      {/* Main Profile Split */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.15fr] gap-8 lg:gap-16 items-start">
        <Reveal className="astro-surface overflow-hidden group">
          <SpaceImage
            src={astronaut.image}
            alt={astronaut.name}
            objectPosition={astronaut.objectPosition}
            priority
            className="aspect-[4/5] w-full"
            imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
          />
        </Reveal>

        <div className="space-y-6">
          <Reveal delay={0.05} className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-base font-semibold text-link">
              <span>{astronaut.role}</span>
              <span className="text-mute tabular-nums">{astronaut.year} წელი</span>
            </div>
            <h1 className="title-xl">
              {astronaut.name}
            </h1>
            <p className="text-xl text-mute leading-relaxed">
              {astronaut.shortDescription}
            </p>
          </Reveal>

          {/* Metadata Grid */}
          <StaggerGrid className="grid grid-cols-2 gap-x-6 gap-y-5 py-6 border-y border-line">
            <StaggerItem>
              <div className="space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-mute">
                  <Calendar className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                  <span>წლები</span>
                </div>
                <p className="text-lg font-semibold text-ink tabular-nums">
                  {astronaut.birthYear} · {astronaut.deathYear}
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-mute">
                  <Flag className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                  <span>ქვეყანა</span>
                </div>
                <p className="text-2xl leading-tight font-semibold">{astronaut.country}</p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-mute">
                  <Rocket className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                  <span>მისია</span>
                </div>
                <p className="text-2xl leading-tight font-semibold">{astronaut.mission}</p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-mute">
                  <Clock className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                  <span>ხანგრძლივობა</span>
                </div>
                <p className="text-2xl leading-tight font-semibold">{astronaut.duration}</p>
              </div>
            </StaggerItem>
          </StaggerGrid>

          {/* Biography */}
          <Reveal delay={0.1} className="space-y-4">
            <h2 className="text-3xl font-semibold">ბიოგრაფია</h2>
            <div className="space-y-4 text-base sm:text-lg text-mute leading-relaxed">
              {astronaut.biography.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {/* Achievements */}
          <Reveal delay={0.14} className="space-y-4">
            <h2 className="text-3xl font-semibold">მთავარი მიღწევები</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {astronaut.achievements.map((item, idx) => (
                <li
                  key={idx}
                  className="p-4 rounded-2xl bg-card flex items-center gap-2.5 text-sm text-ink"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-link shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      {/* Other Astronauts */}
      <section className="space-y-8 pt-16">
        <Reveal>
          <h2 className="title-lg">
            სხვა ლეგენდარული ასტრონავტები
          </h2>
        </Reveal>
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {others.map((other) => (
            <StaggerItem key={other.id}>
              <Link
                to={`/astronaut/${other.id}`}
                className="astro-surface astro-card-hover p-4 flex items-center gap-5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand h-full"
              >
                <SpaceImage
                  src={other.image}
                  alt={other.name}
                  objectPosition={other.objectPosition}
                  className="w-28 h-32 rounded-2xl shrink-0"
                  imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-link">
                    {other.role} · {other.year}
                  </p>
                  <h3 className="text-xl font-semibold text-ink group-hover:text-link transition-colors">
                    {other.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-mute line-clamp-2">
                    {other.shortDescription}
                  </p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </div>
  );
}
