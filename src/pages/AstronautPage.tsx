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
            <h1 className="text-2xl font-bold text-[#F5F7FF]">ასტრონავტი ვერ მოიძებნა</h1>
            <p className="text-sm text-[#A4AEC4]">
              მოთხოვნილი კოსმონავტის ბიოგრაფია ვერ მოიძებნა. გთხოვთ, დაბრუნდეთ მთავარ გვერდზე.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium transition-colors"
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
    <div className="max-w-[1150px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
      <Reveal>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>მთავარ გვერდზე დაბრუნება</span>
        </Link>
      </Reveal>

      {/* Main Profile Split */}
      <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] lg:grid-cols-[360px_1fr] gap-6 sm:gap-8 items-start">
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
          <Reveal delay={0.05} className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#3478F6]">
              <span>{astronaut.role}</span>
              <span className="text-[#A4AEC4] tabular-nums">{astronaut.year} წელი</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
              {astronaut.name}
            </h1>
            <p className="text-sm sm:text-base text-[#A4AEC4] leading-relaxed">
              {astronaut.shortDescription}
            </p>
          </Reveal>

          {/* Metadata Grid */}
          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StaggerItem>
              <div className="astro-surface p-3.5 space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-[#A4AEC4]">
                  <Calendar className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
                  <span>წლები</span>
                </div>
                <p className="text-sm font-semibold text-[#F5F7FF] tabular-nums">
                  {astronaut.birthYear} · {astronaut.deathYear}
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="astro-surface p-3.5 space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-[#A4AEC4]">
                  <Flag className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
                  <span>ქვეყანა</span>
                </div>
                <p className="text-sm font-semibold text-[#F5F7FF]">{astronaut.country}</p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="astro-surface p-3.5 space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-[#A4AEC4]">
                  <Rocket className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
                  <span>მისია</span>
                </div>
                <p className="text-sm font-semibold text-[#F5F7FF]">{astronaut.mission}</p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="astro-surface p-3.5 space-y-1 h-full">
                <div className="flex items-center gap-1.5 text-xs text-[#A4AEC4]">
                  <Clock className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
                  <span>ხანგრძლივობა</span>
                </div>
                <p className="text-sm font-semibold text-[#F5F7FF]">{astronaut.duration}</p>
              </div>
            </StaggerItem>
          </StaggerGrid>

          {/* Biography */}
          <Reveal delay={0.1} className="astro-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#F5F7FF]">ბიოგრაფია</h2>
            <div className="space-y-3 text-sm sm:text-base text-[#A4AEC4] leading-relaxed">
              {astronaut.biography.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {/* Achievements */}
          <Reveal delay={0.14} className="astro-surface p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#F5F7FF]">მთავარი მიღწევები</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {astronaut.achievements.map((item, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.16)] flex items-center gap-2.5 text-sm text-[#F5F7FF]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#3478F6] shrink-0"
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
      <section className="space-y-5 pt-4 border-t border-[rgba(100,130,255,0.18)]">
        <Reveal>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FF]">
            სხვა ლეგენდარული ასტრონავტები
          </h2>
        </Reveal>
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {others.map((other) => (
            <StaggerItem key={other.id}>
              <Link
                to={`/astronaut/${other.id}`}
                className="astro-surface astro-card-hover p-4 flex items-center gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] h-full"
              >
                <SpaceImage
                  src={other.image}
                  alt={other.name}
                  objectPosition={other.objectPosition}
                  className="w-20 h-24 rounded-[6px] shrink-0 border border-[rgba(100,130,255,0.18)]"
                  imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-[#3478F6]">
                    {other.role} · {other.year}
                  </p>
                  <h3 className="text-base font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                    {other.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A4AEC4] line-clamp-2">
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
