import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ASTRONAUTS } from '../data/astronauts';
import { STATIC_SPACE_NEWS } from '../data/spaceNews';
import {
  FUN_FACTS,
  HERO_EARTH_IMAGE,
} from '../data/topics';
import { DailyChallengeCard } from '../components/DailyChallengeCard';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SpaceImage, smallImage } from '../components/SpaceImage';
import { VirtualSkyMap } from '../components/VirtualSkyMap';
import { useAstro } from '../context/AstroContext';
import { cn } from '../lib/utils';

const HERO_SLIDES = [
  {
    id: 'astronaut',
    image: '/img/hero-astronaut.webp',
    alt: 'ასტრონავტი ღია კოსმოსში დედამიწის თავზე',
    objectPosition: '84% center',
  },
  {
    id: 'earth',
    image: HERO_EARTH_IMAGE,
    alt: 'დედამიწის ჰორიზონტი ორბიტიდან',
    objectPosition: '72% center',
  },
  {
    id: 'station',
    image: '/img/hero-station.webp',
    alt: 'საერთაშორისო კოსმოსური სადგური ღამის დედამიწის თავზე',
    objectPosition: '84% center',
  },
  {
    id: 'saturn',
    image: '/img/hero-saturn.webp',
    alt: 'სატურნი და მისი რგოლები',
    objectPosition: '80% center',
  },
];

const FEATURE_CARDS = [
  {
    title: 'VR თამაში',
    description: 'შეიგრძენი კოსმოსი ვირტუალურ რეალობაში',
    to: '/vr-gallery',
    image: '/img/vr-student.webp',
    objectPosition: '38% 30%',
  },
  {
    title: 'სასწავლო კურსები',
    description: 'აღმოაჩინე პლანეტები, გალაქტიკები და შავი ხვრელები',
    to: '/learn',
    image: HERO_EARTH_IMAGE,
    objectPosition: '60% center',
  },
  {
    title: 'კოსმოსის ცოდნა',
    description: 'შეამოწმე ცოდნა ქვიზებით და ცის რუკით',
    to: '/quiz',
    image: '/img/galaxy-card.webp',
    objectPosition: 'center',
  },
];

const POPULAR_COURSES = [
  {
    id: 'solar-system',
    objectPosition: '91% center',
    title: 'მზის სისტემა',
    description: 'რვა პლანეტა, მზის როლი, გრავიტაცია და კოსმოსური ორბიტები',
    image: '/img/solar-system.webp',
    duration: '5 წთ',
  },
  {
    id: 'space-exploration',
    objectPosition: '40% center',
    title: 'ორბიტული სადგურები',
    description: 'სპუტნიკიდან აპოლომდე და თანამედროვე კოსმოსურ მისიებამდე',
    image: '/img/station-card.webp',
    duration: '5 წთ',
  },
  {
    id: 'galaxies',
    objectPosition: 'center',
    title: 'გალაქტიკების სამყარო',
    description: 'ირმის ნახტომი, სპირალური გალაქტიკები და ვარსკვლავთგროვები',
    image: '/img/galaxy-card.webp',
    duration: '5 წთ',
  },
  {
    id: 'exoplanets',
    objectPosition: '44% center',
    title: 'ეგზოპლანეტები',
    description: 'უცხო სამყაროები, შორეული მთვარეები და სიცოცხლისთვის ვარგისი ზონები',
    image: '/img/home-course-astronaut.webp',
    duration: '5 წთ',
  },
];

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand';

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
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 mb-8">
      <h2 className="title-lg">{title}</h2>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 min-h-11 font-semibold text-link hover:text-link-hover transition-colors"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/** Photo card with its text on the photo. Stays dark in both themes. */
function PhotoCard({
  image,
  alt,
  title,
  text,
  objectPosition,
  className,
  large = false,
}: {
  image: string;
  alt: string;
  title: string;
  text?: string;
  objectPosition?: string;
  className?: string;
  large?: boolean;
}) {
  return (
    <div className={cn('theme-dark relative h-full overflow-hidden rounded-[1.75rem] bg-bg group', className)}>
      <SpaceImage
        src={image}
        alt={alt}
        objectPosition={objectPosition}
        sizes={large ? '(min-width: 1024px) 720px, 100vw' : undefined}
        className="absolute inset-0"
        imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-bg/95 via-bg/60 to-transparent"
      />
      <div className={cn('absolute inset-x-0 bottom-0', large ? 'p-6 sm:p-8' : 'p-5')}>
        <h3 className={large ? 'title-lg' : 'text-xl leading-tight font-semibold'}>{title}</h3>
        {text && (
          <p className={cn('mt-2 text-ink/85', large ? 'text-base max-w-xl' : 'text-sm')}>{text}</p>
        )}
      </div>
    </div>
  );
}

const SECTION = 'wrap pt-16 lg:pt-24';
const CARD_LINK =
  'block h-full rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand';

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
    <div>
      {/* Hero */}
      <section
        aria-label="AstroBrain"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div className="theme-dark relative min-h-[620px] lg:min-h-[min(760px,calc(100vh-5rem))] flex items-end overflow-hidden rounded-b-[2rem] bg-bg">
          <AnimatePresence mode="sync">
            <motion.img
              key={currentSlide.id}
              src={currentSlide.image}
              alt={currentSlide.alt}
              srcSet={`${smallImage(currentSlide.image)} 720w, ${currentSlide.image} 1920w`}
              sizes="100vw"
              decoding="async"
              loading="eager"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: ASTRO_EASE }}
              style={{ objectPosition: currentSlide.objectPosition }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-bg via-bg/65 to-transparent sm:bg-gradient-to-r sm:from-bg/80 sm:via-bg/30 sm:to-transparent"
          />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />

          <div className="wrap relative pt-28 pb-8 sm:pb-12 lg:pb-16">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: ASTRO_EASE }}
            >
              <h1 className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.045em]">
                <span className="block">აღმოაჩინე</span>
                <span className="block text-brand">კოსმოსი.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-ink/90">
                AstroBrain აერთიანებს ასტრონომიის გაკვეთილებს, ინტერაქტიულ ქვიზებს, ცის რუკასა და ვირტუალური რეალობის მისიებს.
              </p>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
              <div className="flex flex-wrap gap-3">
                <Link to="/learn" className={cn('btn btn-main', FOCUS)}>
                  დაიწყე სწავლა
                </Link>
                <a href="#popular-courses" className={cn('btn bg-white/15 hover:bg-white/25 text-white', FOCUS)}>
                  გაიგე მეტი
                </a>
              </div>

              <div className="flex" role="group" aria-label="სურათის შეცვლა">
                {HERO_SLIDES.map((slide, idx) => {
                  const active = idx === slideIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`სლაიდი ${idx + 1}`}
                      aria-pressed={active}
                      className={cn('w-11 h-11 flex items-center justify-center cursor-pointer rounded-full', FOCUS)}
                    >
                      <span
                        className={cn(
                          'w-8 h-[5px] rounded-full transition-colors',
                          active ? 'bg-white' : 'bg-white/40'
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three ways in */}
      <section className="wrap pt-5">
        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {FEATURE_CARDS.map((card) => (
            <StaggerItem key={card.to}>
              <Link
                to={card.to}
                className={cn('astro-surface astro-card-hover h-full flex items-center gap-5 p-3.5 pr-6 group', FOCUS)}
              >
                <SpaceImage
                  src={card.image}
                  alt=""
                  objectPosition={card.objectPosition}
                  priority
                  className="w-28 h-26 rounded-2xl shrink-0"
                  imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{card.title}</h2>
                  <p className="mt-1 text-sm text-mute">{card.description}</p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Popular courses */}
      <section id="popular-courses" className={cn(SECTION, 'scroll-mt-4')}>
        <SectionHeader title="პოპულარული კურსები" actionLabel="ყველას ნახვა" actionTo="/learn" />
        <StaggerGrid className="swipe grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_COURSES.map((course) => (
            <StaggerItem key={course.id}>
              <Link to={`/learn?course=${course.id}`} className={CARD_LINK}>
                <PhotoCard
                  image={course.image}
                  alt=""
                  title={course.title}
                  text={`${course.description}. ${course.duration}`}
                  objectPosition={course.objectPosition}
                  className="h-[340px]"
                />
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 3D solar system and the daily challenge */}
      <section className={SECTION}>
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
          <Link to="/solar-system" className={CARD_LINK}>
            <PhotoCard
              large
              image="/img/hero-saturn.webp"
              alt=""
              title="3D მზის სისტემა"
              text="დაათვალიერე პლანეტები, სატურნის რგოლები და ასტეროიდთა სარტყელი ინტერაქტიულ 3D სივრცეში."
              objectPosition="right center"
              className="min-h-[290px] sm:min-h-[420px]"
            />
          </Link>
          <DailyChallengeCard />
        </div>
      </section>

      {/* Sky map */}
      <section className={SECTION}>
        <SectionHeader title="ვირტუალური ცის რუკა" actionLabel="სრულ ეკრანზე" actionTo="/sky-map" />
        <Reveal>
          <VirtualSkyMap compact />
        </Reveal>
      </section>

      {/* News */}
      <section className={SECTION}>
        <SectionHeader title="კოსმოსური სიახლეები" actionLabel="ყველა სიახლე" actionTo="/space-news" />
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
          <Reveal>
            <Link to="/space-news" className={CARD_LINK}>
              <PhotoCard
                large
                image={leadNews.image ?? ''}
                alt=""
                title={leadNews.title}
                text={leadNews.summary}
                className="min-h-[460px]"
              />
            </Link>
          </Reveal>
          <div className="flex flex-col gap-5">
            {secondaryNews.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08} className="flex-1">
                <Link
                  to="/space-news"
                  className={cn('astro-surface astro-card-hover h-full min-h-60 flex overflow-hidden group', FOCUS)}
                >
                  <SpaceImage
                    src={item.image ?? ''}
                    alt=""
                    className="w-2/5 shrink-0"
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="min-w-0 self-center p-5 sm:p-6">
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm text-mute line-clamp-4">{item.summary}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className={SECTION}>
        <SectionHeader title="საინტერესო ფაქტები" />
        <StaggerGrid className="swipe grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FUN_FACTS.map((fact) => (
            <StaggerItem key={fact.id}>
              <PhotoCard image={fact.image} alt={fact.alt} title={fact.title} className="h-[290px]" />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Astronauts */}
      <section className={SECTION}>
        <SectionHeader title="ლეგენდარული ასტრონავტები" />
        <StaggerGrid className="swipe grid sm:grid-cols-3 gap-5">
          {ASTRONAUTS.map((astro) => (
            <StaggerItem key={astro.id}>
              <Link to={`/astronaut/${astro.id}`} className={cn('block group rounded-[1.75rem]', FOCUS)}>
                <SpaceImage
                  src={astro.image}
                  alt={astro.name}
                  objectPosition={astro.objectPosition}
                  className="aspect-square w-full rounded-[1.75rem]"
                  imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
                />
                <h3 className="mt-5 text-2xl leading-tight font-semibold">
                  {astro.name}, <span className="tabular-nums">{astro.year}</span>
                </h3>
                <p className="mt-2 text-mute">
                  {astro.role}. {astro.shortDescription}
                </p>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Sign-up call, only before signing in */}
      {authReady && !user && (
        <section className={SECTION}>
          <div className="rounded-[2rem] bg-brand text-white px-6 py-12 sm:px-12 sm:py-16 lg:py-20 flex flex-wrap items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="title-lg">მზად ხარ თავგადასავლისთვის?</h2>
              <p className="mt-3 text-xl font-medium">შეუერთდი მოსწავლეებს და დაიწყე კოსმოსის აღმოჩენა.</p>
            </div>
            <Link
              to="/auth"
              className="btn bg-white hover:bg-white/90 text-[#0A1024] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
            >
              დარეგისტრირდი უფასოდ
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
