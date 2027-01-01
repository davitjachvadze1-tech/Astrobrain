import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Glasses, X } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { VR_MISSIONS, type VrMission } from '../data/vrMissions';
import { ASTRO_EASE, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';
import { SpaceImage } from '../components/SpaceImage';
import { VrFilm } from '../components/VrFilm';

export function VrGalleryPage() {
  const { recordVrAttempt } = useAstro();
  const [selectedMission, setSelectedMission] = useState<VrMission | null>(null);
  const [testModeNotice, setTestModeNotice] = useState<string | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selectedMission) {
      const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 30);
      return () => window.clearTimeout(timer);
    }
  }, [selectedMission]);

  useEffect(() => {
    if (!selectedMission) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMission(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMission]);

  const handleStartMission = async () => {
    setSelectedMission(null);
    setTestModeNotice('VR თამაში ჯერჯერობით სატესტო რეჟიმშია. მალე ხელმისაწვდომი იქნება!');
    try {
      await recordVrAttempt();
    } catch {
      // Non-blocking achievement check
    }
  };

  return (
    <div className="wrap pt-10 sm:pt-14 space-y-12">
      <PageHeader
        title="VR პროტოტიპის გალერია"
        description="აირჩიე მისია და დაიწყე კოსმოსური თავგადასავალი"
      >
        <p className="font-semibold text-mute tabular-nums">{VR_MISSIONS.length} ხელმისაწვდომი მისია</p>
      </PageHeader>

      <VrFilm />

      <AnimatePresence>
        {testModeNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: ASTRO_EASE }}
            role="status"
            className="p-5 rounded-3xl bg-card flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-link shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-ink">სატესტო რეჟიმი</p>
                <p className="text-sm text-mute">{testModeNotice}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTestModeNotice(null)}
              aria-label="შეტყობინების დახურვა"
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-mute hover:text-ink cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6 Photo-only VR Missions (No video elements, freely accessible) */}
      <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-6 gap-x-5 gap-y-10">
        {VR_MISSIONS.map((mission, idx) => (
          <StaggerItem key={mission.id} className={idx < 2 ? 'lg:col-span-3' : idx < 5 ? 'lg:col-span-2' : 'md:col-span-2 lg:col-span-6'}>
            <button
              type="button"
              onClick={() => setSelectedMission(mission)}
              className="w-full text-left cursor-pointer group rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <SpaceImage
                src={mission.image}
                alt=""
                sizes={idx === 5 ? '100vw' : '(min-width: 1024px) 600px, 95vw'}
                className={idx === 5 ? 'aspect-video lg:aspect-[3/1] w-full rounded-[1.75rem]' : 'aspect-video w-full rounded-[1.75rem]'}
                imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
              />
              <h2 className="mt-5 text-2xl leading-tight font-semibold">{mission.title}</h2>
              <p className="mt-1.5 text-mute">{mission.description}</p>
              <p className="mt-2 flex items-center gap-5 text-sm font-semibold">
                <span className="tabular-nums">{mission.requiredXp} XP</span>
                <span className="text-ok">ხელმისაწვდომი</span>
              </p>
            </button>
          </StaggerItem>
        ))}
      </StaggerGrid>

      {/* Mission Detail Modal (Photo only) */}
      <AnimatePresence>
        {selectedMission && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vr-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/80"
              onClick={() => setSelectedMission(null)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: ASTRO_EASE }}
              className="relative w-[95vw] max-w-[860px] max-h-[90vh] overflow-y-auto bg-bg border border-line rounded-[2rem] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-8 py-5 bg-bg">
                <div className="min-w-0">
                  <p className="text-xs text-link font-medium tabular-nums">
                    საფეხური {selectedMission.requiredXp} XP · ხელმისაწვდომი
                  </p>
                  <h2 id="vr-modal-title" className="text-2xl sm:text-3xl leading-tight font-semibold">
                    {selectedMission.title}
                  </h2>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setSelectedMission(null)}
                  aria-label="მისიის ფანჯრის დახურვა"
                  className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-mute hover:text-ink hover:bg-panel shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 sm:px-8 pb-8 space-y-7">
                <SpaceImage
                  src={selectedMission.image}
                  alt={selectedMission.title}
                  sizes="(min-width: 900px) 800px, 95vw"
                  className="aspect-video w-full rounded-3xl"
                />

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">მისიის ისტორია</h3>
                  <p className="text-lg leading-relaxed">
                    {selectedMission.story}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-card space-y-3">
                  <h3 className="text-lg font-semibold">მისიის მიზნები</h3>
                  <ul className="space-y-2 text-sm text-mute">
                    {selectedMission.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-link font-semibold">•</span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-warn/10 flex items-start gap-2.5 text-xs sm:text-sm text-warn">
                  <AlertCircle className="w-4 h-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    სატესტო რეჟიმი: ეს VR მისია წარმოდგენილია კონცეპტუალური პროტოტიპის სახით.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedMission(null)}
                    className="btn btn-soft"
                  >
                    დახურვა
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStartMission()}
                    className="btn btn-main"
                  >
                    <Glasses className="w-4 h-4" aria-hidden="true" />
                    <span>მისიის დაწყება</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
