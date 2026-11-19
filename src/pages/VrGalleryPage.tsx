import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Glasses, X, Zap } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { VR_MISSIONS, type VrMission } from '../data/vrMissions';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SpaceImage } from '../components/SpaceImage';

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
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(100,130,255,0.16)] pb-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#3478F6]">
            კოსმოსური პროტოტიპები
          </p>
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-8 rounded-full bg-[#3478F6] shrink-0" aria-hidden="true" />
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
              VR პროტოტიპის გალერია
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#A4AEC4]">
            აირჩიე მისია და დაიწყე კოსმოსური თავგადასავალი
          </p>
        </div>

        <div className="astro-surface px-4 py-2.5 inline-flex items-center gap-2.5 self-start sm:self-auto">
          <Glasses className="w-4 h-4 text-[#8957F5]" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium text-[#F5F7FF] tabular-nums">
            {VR_MISSIONS.length} ხელმისაწვდომი მისია
          </span>
        </div>
      </Reveal>

      <AnimatePresence>
        {testModeNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: ASTRO_EASE }}
            role="status"
            className="p-4 rounded-[8px] bg-[#0D152B] border border-[#3478F6]/40 flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#3478F6] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[#F5F7FF]">სატესტო რეჟიმი</p>
                <p className="text-sm text-[#A4AEC4]">{testModeNotice}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTestModeNotice(null)}
              aria-label="შეტყობინების დახურვა"
              className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] text-[#A4AEC4] hover:text-[#F5F7FF] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6 Photo-only VR Missions (No video elements, freely accessible) */}
      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {VR_MISSIONS.map((mission, idx) => (
          <StaggerItem key={mission.id}>
            <button
              type="button"
              onClick={() => setSelectedMission(mission)}
              className="w-full h-full astro-surface astro-card-hover overflow-hidden flex flex-col text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
            >
              <div className="relative w-full">
                <SpaceImage
                  src={mission.image}
                  alt={mission.title}
                  className="aspect-video w-full"
                  imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0D152B] via-[#0D152B]/40 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[6px] bg-[#050816]/85 border border-[rgba(100,130,255,0.28)] text-xs font-semibold text-[#F5F7FF] tabular-nums backdrop-blur-xs">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
              <div className="p-5 flex-1 w-full flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                    {mission.title}
                  </h2>
                  <p className="text-sm text-[#A4AEC4] leading-relaxed">{mission.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[rgba(100,130,255,0.14)] text-xs">
                  <span className="inline-flex items-center gap-1 text-[#3478F6] font-medium tabular-nums">
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{mission.requiredXp} XP</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ხელმისაწვდომი</span>
                  </span>
                </div>
              </div>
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
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              onClick={() => setSelectedMission(null)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: ASTRO_EASE }}
              className="relative w-[95vw] max-w-[672px] max-h-[85vh] overflow-y-auto bg-[#0D152B] border border-[rgba(100,130,255,0.28)] rounded-[8px] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 bg-[#0D152B]/95 backdrop-blur-sm border-b border-[rgba(100,130,255,0.18)]">
                <div className="min-w-0">
                  <p className="text-xs text-[#3478F6] font-medium tabular-nums">
                    საფეხური {selectedMission.requiredXp} XP · ხელმისაწვდომი
                  </p>
                  <h2 id="vr-modal-title" className="text-lg sm:text-xl font-bold text-[#F5F7FF] truncate">
                    {selectedMission.title}
                  </h2>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setSelectedMission(null)}
                  aria-label="მისიის ფანჯრის დახურვა"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0A1022] shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <SpaceImage
                  src={selectedMission.image}
                  alt={selectedMission.title}
                  className="aspect-video w-full rounded-[6px] border border-[rgba(100,130,255,0.18)]"
                />

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#3478F6]">მისიის ისტორია</h3>
                  <p className="text-sm sm:text-base text-[#F5F7FF] leading-relaxed">
                    {selectedMission.story}
                  </p>
                </div>

                <div className="p-4 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#F5F7FF]">მისიის მიზნები</h3>
                  <ul className="space-y-2 text-sm text-[#A4AEC4]">
                    {selectedMission.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-[#3478F6] font-semibold">•</span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-[6px] bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs sm:text-sm text-amber-200">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    სატესტო რეჟიმი: ეს VR მისია წარმოდგენილია კონცეპტუალური პროტოტიპის სახით.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedMission(null)}
                    className="h-11 px-5 rounded-full border border-[rgba(100,130,255,0.24)] text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] cursor-pointer"
                  >
                    დახურვა
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStartMission()}
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium shadow-[0_6px_22px_rgba(52,120,246,0.3)] transition-all cursor-pointer"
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
