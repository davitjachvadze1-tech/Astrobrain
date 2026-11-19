import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  Lightbulb,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  SPACE_NEWS_CATEGORY_LABELS,
  STATIC_SPACE_NEWS,
  type SpaceNewsItem,
} from '../data/spaceNews';
import { ApodCard } from '../components/ApodCard';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SpaceImage } from '../components/SpaceImage';
import { cn, getIsoWeekKey, getIsoWeekNumber } from '../lib/utils';

const WEEKLY_NEWS_STORAGE_KEY = 'weeklySpaceNews';
const WEEKLY_NEWS_WEEK_KEY = 'weeklySpaceNewsWeek';

export function SpaceNewsPage() {
  const currentWeekKey = getIsoWeekKey();
  const currentWeekNum = getIsoWeekNumber();

  const [weeklyStories, setWeeklyStories] = useState<SpaceNewsItem[]>([]);
  const [loadingWeekly, setLoadingWeekly] = useState(false);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);

  const fetchWeeklyNews = useCallback(async () => {
    setLoadingWeekly(true);
    setWeeklyError(null);
    try {
      const response = await fetch('/api/space-news');
      const data = (await response.json()) as {
        weekId?: string;
        stories?: SpaceNewsItem[];
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.stories) || data.stories.length === 0) {
        throw new Error(
          data.error || 'ახალი კოსმოსური სიახლეების ჩატვირთვა ვერ მოხერხდა.'
        );
      }

      const validStories = data.stories.slice(0, 3);
      setWeeklyStories(validStories);
      try {
        localStorage.setItem(WEEKLY_NEWS_STORAGE_KEY, JSON.stringify(validStories));
        localStorage.setItem(WEEKLY_NEWS_WEEK_KEY, data.weekId || currentWeekKey);
      } catch {
        // Ignore storage quota issues
      }
    } catch (err) {
      setWeeklyError(
        err instanceof Error
          ? err.message
          : 'ახალი კოსმოსური სიახლეების ჩატვირთვა ვერ მოხერხდა. სტატიკური მასალა კვლავ ხელმისაწვდომია.'
      );
    } finally {
      setLoadingWeekly(false);
    }
  }, [currentWeekKey]);

  useEffect(() => {
    let cachedValid = false;
    try {
      const savedWeek = localStorage.getItem(WEEKLY_NEWS_WEEK_KEY);
      const rawStories = localStorage.getItem(WEEKLY_NEWS_STORAGE_KEY);
      if (savedWeek === currentWeekKey && rawStories) {
        const parsed = JSON.parse(rawStories) as SpaceNewsItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWeeklyStories(parsed);
          cachedValid = true;
        }
      }
    } catch {
      cachedValid = false;
    }

    if (!cachedValid) {
      void fetchWeeklyNews();
    }
  }, [currentWeekKey, fetchWeeklyNews]);

  const handleRefresh = () => {
    try {
      localStorage.removeItem(WEEKLY_NEWS_STORAGE_KEY);
      localStorage.removeItem(WEEKLY_NEWS_WEEK_KEY);
    } catch {
      // Ignore storage errors
    }
    void fetchWeeklyNews();
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10">
      {/* Header */}
      <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[rgba(100,130,255,0.16)] pb-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#3478F6]">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">კვირა {currentWeekNum} · ორბიტული დაიჯესტი</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
            კოსმოსური სიახლეები
          </h1>
          <p className="text-sm sm:text-base text-[#A4AEC4]">
            ახალი ასტრონომიული აღმოჩენები, კოსმოსური მისიები და საინტერესო სამეცნიერო ფაქტები
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loadingWeekly}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium disabled:opacity-60 transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={cn('w-4 h-4', loadingWeekly && 'animate-spin')}
            aria-hidden="true"
          />
          <span>ახალი სიახლეების მიღება</span>
        </button>
      </Reveal>

      {/* NASA Astronomy Picture of the Day */}
      <ApodCard />

      {/* Weekly Dynamic Stories Section */}
      <section className="space-y-5">
        <Reveal className="flex items-center justify-between gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FF]">
            კვირის მიმოხილვა
          </h2>
          {loadingWeekly && (
            <span className="inline-flex items-center gap-2 text-xs text-[#A4AEC4]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3478F6]" aria-hidden="true" />
              <span>მიმდინარეობს განახლება...</span>
            </span>
          )}
        </Reveal>

        <AnimatePresence>
          {weeklyError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: ASTRO_EASE }}
              role="status"
              className="p-4 rounded-[8px] bg-[#0D152B] border border-amber-500/35 flex items-start gap-3 text-sm text-amber-200"
            >
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{weeklyError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {weeklyStories.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: ASTRO_EASE }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              {weeklyStories.map((story) => (
                <article
                  key={story.id}
                  className="astro-surface astro-card-hover p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#3478F6]">
                      {SPACE_NEWS_CATEGORY_LABELS[story.category] ?? 'აღმოჩენა'}
                    </p>
                    <h3 className="text-lg font-semibold text-[#F5F7FF] leading-snug">
                      {story.title}
                    </h3>
                    <p className="text-sm text-[#A4AEC4] leading-relaxed">
                      {story.summary}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[rgba(100,130,255,0.14)]">
                    {story.funFact && (
                      <div className="p-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.16)] flex items-start gap-2 text-xs text-[#F5F7FF]">
                        <Lightbulb
                          className="w-4 h-4 text-[#8957F5] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{story.funFact}</span>
                      </div>
                    )}

                    {story.sourceUrl && (
                      <a
                        href={story.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3478F6] hover:text-[#5b93ff] transition-colors"
                      >
                        <span>{story.sourceTitle || 'წყაროს ნახვა'}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Always-available Static Educational Stories */}
      <section className="space-y-5">
        <Reveal>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FF]">
            მნიშვნელოვანი კოსმოსური მისიები და აღმოჩენები
          </h2>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {STATIC_SPACE_NEWS.map((item) => (
            <StaggerItem key={item.id}>
              <article className="astro-surface astro-card-hover overflow-hidden flex flex-col h-full group">
                {item.image && (
                  <SpaceImage
                    src={item.image}
                    alt={item.title}
                    className="aspect-video w-full"
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
                  />
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#3478F6]">
                      {SPACE_NEWS_CATEGORY_LABELS[item.category]}
                    </p>
                    <h3 className="text-lg font-semibold text-[#F5F7FF] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#A4AEC4] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="p-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.16)] flex items-start gap-2 text-xs text-[#F5F7FF]">
                    <Lightbulb
                      className="w-4 h-4 text-[#8957F5] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{item.funFact}</span>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </div>
  );
}
