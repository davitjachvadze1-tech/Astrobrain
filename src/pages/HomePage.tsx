import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Compass, Orbit } from 'lucide-react';
import { ASTRONAUTS } from '../data/astronauts';
import { STATIC_SPACE_NEWS } from '../data/spaceNews';
import {
  FUN_FACTS,
  HERO_EARTH_IMAGE,
} from '../data/topics';
import { DailyChallengeCard } from '../components/DailyChallengeCard';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SpaceImage } from '../components/SpaceImage';
import { VirtualSkyMap } from '../components/VirtualSkyMap';
import { useAstro } from '../context/AstroContext';
import { cn } from '../lib/utils';

const HERO_SLIDES = [
  {
    id: 'station',
    image: '/src/assets/images/home_hero_station_1795097094822.jpg',
    alt: 'ორბიტული კოსმოსური სადგური დედამიწის ჰორიზონტზე',
    objectPosition: 'right center',
  },
  {
    id: 'earth',
    image: HERO_EARTH_IMAGE,
    alt: 'დედამიწის ჰორიზონტი მზის ამოსვლისას კოსმოსიდან',
    objectPosition: 'right center',
  },
  {
    id: 'galaxy',
    image: '/src/assets/images/home_hero_galaxy_1795097094153.jpg',
    alt: 'სპირალური გალაქტიკა ღრმა კოსმოსში',
    objectPosition: 'right center',
  },
  {
    id: 'blackhole',
    image: '/src/assets/images/home_course_blackhole_1795097094221.jpg',
    alt: 'სუპერმასიური შავი ხვრელი და გრავიტაციული აკრეციული დისკი',
    objectPosition: 'center center',
  },
];

const FEATURE_CARDS = [
  {
    title: 'VR თამაში',
    description: 'შეიგრძენი კოსმოსი ვირტუალურ რეალობაში',
    to: '/vr-gallery',
    image: '/src/assets/images/home_card_vr_1795097094735.jpg',
  },
  {
    title: 'სასწავლო კურსები',
    description: 'აღმოაჩინე პლანეტები, გალაქტიკები და შავი ხვრელები',
    to: '/learn',
    image: '/src/assets/images/topic_exoplanets_1795034503399.jpg',
  },
  {
    title: 'კოსმოსის ცოდნა',
    description: 'შეამოწმე ცოდნა ქვიზებით და ცის რუკით',
    to: '/quiz',
    image: '/src/assets/images/home_hero_galaxy_1795097094153.jpg',
  },
];

const POPULAR_COURSES = [
  {
    id: 'solar-system',
    title: 'მზის სისტემა',
    description: 'რვა პლანეტა, მზის როლი, გრავიტაცია და კოსმოსური ორბიტები',
    image: HERO_EARTH_IMAGE,
    duration: '5 წთ',
  },
  {
    id: 'space-exploration',
    title: 'ორბიტული სადგურები',
    description: 'სპუტნიკიდან აპოლომდე და თანამედროვე კოსმოსურ მისიებამდე',
    image: '/src/assets/images/home_hero_station_1795097094822.jpg',
    duration: '5 წთ',
  },
  {
    id: 'galaxies',
    title: 'გალაქტიკების სამყარო',
    description: 'ირმის ნახტომი, სპირალური გალაქტიკები და ვარსკვლავთგროვები',
    image: '/src/assets/images/home_hero_galaxy_1795097094153.jpg',
    duration: '5 წთ',
  },
  {
    id: 'exoplanets',
    title: 'ეგზოპლანეტები',
    description: 'უცხო სამყაროები, შორეული მთვარეები და სიცოცხლისთვის ვარგისი ზონები',
    image: '/src/assets/images/home_course_astronaut_1795097095656.jpg',
    duration: '5 წთ',
  },
];

function SectionHeader({
  title,
  actionLabel,
  actionTo,
}: {
  title: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3">
        <span
          className="w-1 h-6 rounded-full bg-[#3478F6] shrink-0"
          aria-hidden="true"
        />
        <h2 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-[#F5F7FF]">
          {title}
        </h2>
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#A4AEC4] hover:text-[#3478F6] whitespace-nowrap shrink-0 transition-colors"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function HomePage() {
  const { authReady, user } = useAstro();
  const [slideIndex, setSlideIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const leadNews = STATIC_SPACE_NEWS[0];
  const secondaryNews = STATIC_SPACE_NEWS.slice(1, 3);

  useEffect(() => {
    if (heroPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <div className="starfield-bg">
      {/* Full-Bleed Cosmic Hero Section */}
      <section
        className="relative w-full min-h-[580px] lg:min-h-[650px] flex items-center overflow-hidden pb-20 lg:pb-24"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={currentSlide.id}
            src={currentSlide.image}
            alt={currentSlide.alt}
            loading="eager"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: ASTRO_EASE }}
            style={{ objectPosition: currentSlide.objectPosition }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Measured Contrast Scrims preserving cosmic brightness on right */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#050816] via-[#050816]/75 to-[#050816]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050816] via-[#050816]/75 to-transparent"
        />

        <div className="relative z-10 max-w-[1400px] w-full mx-auto px-4 sm:px-6 pt-12 pb-8 lg:pt-16 lg:pb-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: ASTRO_EASE }}
            className="max-w-xl space-y-5"
          >
            <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#A4AEC4]">
              აღმოაჩინე · ისწავლე · გამოსცადე
            </p>

            <h1 className="text-[40px] sm:text-[52px] lg:text-[62px] font-bold leading-[1.06] tracking-tight">
              <span className="block text-[#F5F7FF]">აღმოაჩინე</span>
              <span className="block text-[#3478F6]">კოსმოსი.</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-[17px] text-[#A4AEC4] leading-relaxed max-w-md">
              AstroBrain აერთიანებს ასტრონომიის გაკვეთილებს, ინტერაქტიულ ქვიზებს, ცის რუკასა და ვირტუალური რეალობის მისიებს.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                to="/learn"
                className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium shadow-[0_8px_28px_rgba(52,120,246,0.35)] transition-all hover:translate-y-[-1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
              >
                <span>დაიწყე სწავლა</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <a
                href="#popular-courses"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] border-b border-[rgba(164,174,196,0.45)] hover:border-[#F5F7FF] pb-0.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>გაიგე მეტი</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Bottom-Right Hero Slide Controls */}
          <div className="mt-8 lg:mt-0 lg:absolute lg:right-6 lg:bottom-4 flex items-center gap-2">
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === slideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`სლაიდი ${idx + 1}`}
                  aria-pressed={active}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                    active
                      ? 'w-7 bg-[#3478F6]'
                      : 'w-1.5 bg-[#A4AEC4]/45 hover:bg-[#F5F7FF]/75'
                  )}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Floating 3-Card Showcase Strip Overlapping Hero Edge */}
      <section className="relative z-20 max-w-[1400px] mx-auto px-4 sm:px-6 -mt-12 sm:-mt-14 pb-10">
        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          {FEATURE_CARDS.map((card) => (
            <StaggerItem key={card.to}>
              <Link
                to={card.to}
                className="astro-surface astro-card-hover relative overflow-hidden h-[118px] sm:h-[126px] flex items-center justify-between pr-5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
              >
                {/* Left Cosmic Thumbnail Melting into Card Surface */}
                <div className="relative w-28 sm:w-32 h-full shrink-0 overflow-hidden bg-[#050816]">
                  <img
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0D152B]"
                  />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0 px-3 sm:px-4 space-y-1">
                  <h2 className="text-base font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors truncate">
                    {card.title}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#A4AEC4] leading-snug line-clamp-2">
                    {card.description}
                  </p>
                </div>

                <ArrowRight
                  className="w-4 h-4 text-[#3478F6] group-hover:translate-x-1 shrink-0 transition-transform"
                  aria-hidden="true"
                />
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Popular Courses — 4-Column Dark Atmospheric Grid */}
      <section
        id="popular-courses"
        className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 scroll-mt-24"
      >
        <Reveal>
          <SectionHeader
            title="პოპულარული კურსები"
            actionLabel="ყველას ნახვა"
            actionTo="/learn"
          />
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_COURSES.map((course) => (
            <StaggerItem key={course.id}>
              <Link
                to={`/learn?course=${course.id}`}
                className="astro-surface astro-card-hover overflow-hidden flex flex-col h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050816]">
                  <img
                    src={course.image}
                    alt={course.title}
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D152B] to-transparent"
                  />
                </div>

                <div className="p-5 pt-2 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#A4AEC4] leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[rgba(100,130,255,0.14)] text-xs">
                    <span className="text-[#A4AEC4]">
                      ასტრონომია · {course.duration}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-[#3478F6] group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 3D Solar System, Space Lab & Daily Challenge */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            to="/solar-system"
            className="astro-surface astro-card-hover p-6 flex items-center justify-between gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 rounded-[10px] bg-[#3478F6]/15 border border-[#3478F6]/35 flex items-center justify-center shrink-0">
                <Orbit className="w-6 h-6 text-[#3478F6]" aria-hidden="true" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-lg font-bold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                  3D მზის სისტემა
                </h2>
                <p className="text-xs sm:text-sm text-[#A4AEC4] leading-relaxed">
                  დაათვალიერე პლანეტები, სატურნის რგოლები და ასტეროიდთა სარტყელი ინტერაქტიულ 3D სივრცეში.
                </p>
              </div>
            </div>
            <ArrowRight
              className="w-5 h-5 text-[#3478F6] group-hover:translate-x-1 shrink-0 transition-transform"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/sky-map"
            className="astro-surface astro-card-hover p-6 flex items-center justify-between gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 rounded-[10px] bg-[#8957F5]/15 border border-[#8957F5]/35 flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6 text-[#8957F5]" aria-hidden="true" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-lg font-bold text-[#F5F7FF] group-hover:text-[#8957F5] transition-colors">
                  ვირტუალური ცის რუკა
                </h2>
                <p className="text-xs sm:text-sm text-[#A4AEC4] leading-relaxed">
                  დააკლიკე თანავარსკვლავედებს, აღმოაჩინე ვარსკვლავთგროვების მითოლოგია და ასტრონომიული ფაქტები.
                </p>
              </div>
            </div>
            <ArrowRight
              className="w-5 h-5 text-[#8957F5] group-hover:translate-x-1 shrink-0 transition-transform"
              aria-hidden="true"
            />
          </Link>
        </div>

        <Reveal>
          <DailyChallengeCard />
        </Reveal>
      </section>

      {/* Interactive Virtual Sky Map Section */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <Reveal>
          <SectionHeader
            title="ვირტუალური ცის რუკა"
            actionLabel="სრულ ეკრანზე"
            actionTo="/sky-map"
          />
          <VirtualSkyMap compact />
        </Reveal>
      </section>

      {/* Space News Preview — Editorial Asymmetric Split */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <Reveal>
          <SectionHeader
            title="კოსმოსური სიახლეები"
            actionLabel="ყველა სიახლე"
            actionTo="/space-news"
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <Reveal className="lg:col-span-7">
            <Link
              to="/space-news"
              className="astro-surface astro-card-hover overflow-hidden flex flex-col h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <SpaceImage
                  src={leadNews.image ?? ''}
                  alt={leadNews.title}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D152B] to-transparent"
                />
              </div>
              <div className="p-6 pt-3 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                    {leadNews.title}
                  </h3>
                  <p className="text-sm text-[#A4AEC4] leading-relaxed line-clamp-3">
                    {leadNews.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3478F6]">
                  <span>წაიკითხე სრულად</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          </Reveal>

          <div className="lg:col-span-5 flex flex-col gap-5">
            {secondaryNews.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08} className="flex-1">
                <Link
                  to="/space-news"
                  className="astro-surface astro-card-hover p-4 sm:p-5 flex flex-col sm:flex-row gap-4 h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
                >
                  <SpaceImage
                    src={item.image ?? ''}
                    alt={item.title}
                    className="w-full sm:w-36 aspect-video sm:aspect-square rounded-[8px] shrink-0 border border-[rgba(100,130,255,0.18)]"
                    imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#A4AEC4] line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Fun Facts */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <Reveal>
          <SectionHeader title="საინტერესო ფაქტები" />
        </Reveal>

        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FUN_FACTS.map((fact) => (
            <StaggerItem key={fact.id}>
              <div className="relative aspect-square rounded-[12px] overflow-hidden border border-[rgba(100,130,255,0.2)] bg-[#0D152B] group astro-card-hover">
                <SpaceImage
                  src={fact.image}
                  alt={fact.alt}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-[1.05] transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050816]/96 via-[#050816]/45 to-transparent"
                />
                <p className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-xs sm:text-sm font-medium text-[#F5F7FF] leading-snug">
                  {fact.title}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Legendary Astronauts */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <Reveal>
          <SectionHeader title="ლეგენდარული ასტრონავტები" />
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ASTRONAUTS.map((astro) => (
            <StaggerItem key={astro.id}>
              <Link
                to={`/astronaut/${astro.id}`}
                className="astro-surface astro-card-hover overflow-hidden flex flex-col h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <SpaceImage
                    src={astro.image}
                    alt={astro.name}
                    objectPosition={astro.objectPosition}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D152B] to-transparent"
                  />
                </div>
                <div className="p-5 pt-2 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#3478F6] font-medium">
                      <span>{astro.role}</span>
                      <span className="tabular-nums text-[#A4AEC4]">{astro.year}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                      {astro.name}
                    </h3>
                    <p className="text-sm text-[#A4AEC4] leading-relaxed">
                      {astro.shortDescription}
                    </p>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Ready CTA (only visible before signing in / registering) */}
      {authReady && !user && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <Reveal>
            <div className="relative overflow-hidden astro-surface-secondary px-6 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <svg
                aria-hidden="true"
                viewBox="0 0 320 320"
                className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 opacity-25 astro-orbit-spin-reverse"
              >
                <circle
                  cx="160"
                  cy="160"
                  r="130"
                  fill="none"
                  stroke="#3478F6"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="92"
                  fill="none"
                  stroke="#8957F5"
                  strokeWidth="1"
                />
              </svg>

              <div className="relative z-10 space-y-2 max-w-xl">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F7FF]">
                  მზად ხარ თავგადასავლისთვის?
                </h2>
                <p className="text-sm sm:text-base text-[#A4AEC4]">
                  შეუერთდი მოსწავლეებს და დაიწყე კოსმოსის აღმოჩენა.
                </p>
              </div>
              <Link
                to="/auth"
                className="relative z-10 inline-flex items-center justify-center h-11 px-7 rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium whitespace-nowrap shrink-0 shadow-[0_6px_24px_rgba(52,120,246,0.3)] transition-all hover:translate-y-[-1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                დარეგისტრირდი უფასოდ
              </Link>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  );
}
