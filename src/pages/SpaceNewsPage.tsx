import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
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
import { PageHeader } from '../components/PageHeader';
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
    <div className="wrap pt-10 sm:pt-14 space-y-16">
      <PageHeader
        title="კოსმოსური სიახლეები"
        description={`კვირა ${currentWeekNum}: ახალი ასტრონომიული აღმოჩენები, კოსმოსური მისიები და საინტერესო სამეცნიერო ფაქტები`}
      >
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loadingWeekly}
          className="btn btn-main disabled:opacity-60"
        >
          <RefreshCw className={cn('w-[18px] h-[18px]', loadingWeekly && 'animate-spin')} aria-hidden="true" />
          <span>ახალი სიახლეების მიღება</span>
        </button>
      </PageHeader>

      {/* NASA Astronomy Picture of the Day */}
      <ApodCard />

      {/* Weekly Dynamic Stories Section */}
      <section className="space-y-5">
        <Reveal className="flex items-center justify-between gap-3">
          <h2 className="title-lg">
            კვირის მიმოხილვა
          </h2>
          {loadingWeekly && (
            <span className="inline-flex items-center gap-2 text-xs text-mute">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-link" aria-hidden="true" />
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
              className="p-4 rounded-2xl bg-card border border-amber-500/35 flex items-start gap-3 text-sm text-warn"
            >
              <AlertCircle className="w-5 h-5 text-warn shrink-0 mt-0.5" aria-hidden="true" />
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
                  className="astro-surface astro-card-hover p-7 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-link">
                      {SPACE_NEWS_CATEGORY_LABELS[story.category] ?? 'აღმოჩენა'}
                    </p>
                    <h3 className="text-2xl leading-tight font-semibold">
                      {story.title}
                    </h3>
                    <p className="text-sm text-mute leading-relaxed">
                      {story.summary}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-line">
                    {story.funFact && (
                      <div className="p-4 rounded-2xl bg-panel flex items-start gap-2 text-sm text-ink">
                        <Lightbulb
                          className="w-4 h-4 text-violet shrink-0 mt-0.5"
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
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-link hover:text-link-hover transition-colors"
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
          <h2 className="title-lg">
            მნიშვნელოვანი კოსმოსური მისიები და აღმოჩენები
          </h2>
        </Reveal>

        <StaggerGrid className="grid md:grid-cols-2 gap-5">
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
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-link">
                      {SPACE_NEWS_CATEGORY_LABELS[item.category]}
                    </p>
                    <h3 className="text-2xl leading-tight font-semibold">
                      {item.title}
                    </h3>
                    <p className="text-sm text-mute leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-panel flex items-start gap-2 text-sm text-ink">
                    <Lightbulb
                      className="w-4 h-4 text-violet shrink-0 mt-0.5"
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
