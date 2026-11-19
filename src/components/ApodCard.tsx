import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Camera, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { SpaceImage } from './SpaceImage';

interface ApodPayload {
  date: string;
  title: string;
  explanation: string;
  mediaType: string;
  url: string;
  hdUrl?: string;
  copyright?: string;
  originalTitle?: string;
}

export function ApodCard() {
  const [apod, setApod] = useState<ApodPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadApod = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/apod');
      const json = (await res.json()) as ApodPayload & { imageUrl?: string; error?: string };
      const resolvedUrl = json.url || json.imageUrl || '';
      if (!res.ok || !json.title || !resolvedUrl) {
        throw new Error(json.error || 'დღის კოსმოსური ფოტო ვერ ჩაიტვირთა.');
      }
      setApod({ ...json, url: resolvedUrl });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'NASA-ს დღის ფოტოს სერვისთან დაკავშირება ვერ მოხერხდა.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApod();
  }, [loadApod]);

  return (
    <section className="astro-surface p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[rgba(100,130,255,0.16)] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#3478F6]">
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>NASA Astronomy Picture of the Day</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FF]">
            დღის კოსმოსური ფოტო
          </h2>
        </div>

        {apod?.date && (
          <span className="text-xs font-medium text-[#A4AEC4] px-3 py-1.5 rounded-full bg-[#0A1022] border border-[rgba(100,130,255,0.2)] tabular-nums self-start sm:self-auto">
            {apod.date}
          </span>
        )}
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-3 text-sm text-[#A4AEC4]">
          <Loader2 className="w-5 h-5 animate-spin text-[#3478F6]" aria-hidden="true" />
          <span>NASA-ს არქივიდან ფოტო იტვირთება...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-[8px] bg-[#0A1022] border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadApod()}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#3478F6] text-white text-xs font-medium cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ხელახლა ცდა</span>
          </button>
        </div>
      ) : (
        apod && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6">
              {apod.mediaType === 'image' ? (
                <SpaceImage
                  src={apod.url}
                  alt={apod.title}
                  className="aspect-[16/10] w-full rounded-[8px] border border-[rgba(100,130,255,0.2)]"
                />
              ) : (
                <a
                  href={apod.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-6 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.2)] flex items-center justify-between text-sm text-[#3478F6] hover:text-[#5b93ff]"
                >
                  <span>დღევანდელი კოსმოსური მედიამასალის გახსნა</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-lg sm:text-xl font-bold text-[#F5F7FF] leading-snug">
                {apod.title}
              </h3>
              <p className="text-sm text-[#A4AEC4] leading-relaxed">{apod.explanation}</p>
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A4AEC4]">
                {apod.copyright && <span>ავტორი: {apod.copyright}</span>}
                {apod.hdUrl && (
                  <a
                    href={apod.hdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#3478F6] hover:text-[#5b93ff]"
                  >
                    <span>სრული HD ვერსია</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </section>
  );
}
