import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Layers,
  Loader2,
  Newspaper,
  Pause,
  RotateCw,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { LESSON_TOPICS } from '../data/topics';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SpaceImage } from '../components/SpaceImage';
import { db } from '../lib/firebase';
import { cn } from '../lib/utils';

interface ClassAssignment {
  id: string;
  classCode: string;
  teacherId: string;
  title: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  xpReward: number;
}

interface ClassSubmissionRecord {
  assignmentId: string;
  isCorrect: boolean;
}

export function LearnPage() {
  const { user, displayName, classroomCode, completedQuizzes, awardBonusXp } = useAstro();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const courseParam = searchParams.get('course');
  const activeTopic = useMemo(
    () => LESSON_TOPICS.find((t) => t.id === courseParam) ?? null,
    [courseParam]
  );

  const completedTopicCount = useMemo(
    () => LESSON_TOPICS.filter((t) => Boolean(completedQuizzes[t.quizId])).length,
    [completedQuizzes]
  );
  const progressPercent = Math.round((completedTopicCount / LESSON_TOPICS.length) * 100);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Modal Tabs & Flashcard state
  const [modalTab, setModalTab] = useState<'lesson' | 'flashcards'>('lesson');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Georgian TTS Narration state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioObjectUrlRef = useRef<string | null>(null);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [ttsTopicLoaded, setTtsTopicLoaded] = useState<string | null>(null);

  // Classroom Assignments state (when student joined a classroom)
  const [assignments, setAssignments] = useState<ClassAssignment[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, ClassSubmissionRecord>>({});
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<string | null>(null);
  const [assignmentError, setAssignmentError] = useState<string | null>(null);

  const revokeAudioUrl = useCallback(() => {
    if (audioObjectUrlRef.current) {
      URL.revokeObjectURL(audioObjectUrlRef.current);
      audioObjectUrlRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTtsPlaying(false);
  }, []);

  useEffect(() => {
    setModalTab('lesson');
    setCardIndex(0);
    setCardFlipped(false);
    setTtsError(null);
    stopAudio();
    if (audioRef.current) {
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    revokeAudioUrl();
    setTtsTopicLoaded(null);
  }, [activeTopic?.id, revokeAudioUrl, stopAudio]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      revokeAudioUrl();
    };
  }, [revokeAudioUrl]);

  useEffect(() => {
    if (activeTopic) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 30);
      return () => window.clearTimeout(timer);
    }
  }, [activeTopic]);

  const closeModal = () => {
    stopAudio();
    const next = new URLSearchParams(searchParams);
    next.delete('course');
    setSearchParams(next);
    window.setTimeout(() => lastFocusedRef.current?.focus(), 10);
  };

  useEffect(() => {
    if (!activeTopic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openLesson = (topicId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('course', topicId);
    setSearchParams(next);
  };

  const handleToggleAudio = async () => {
    if (!activeTopic) return;
    setTtsError(null);

    if (ttsPlaying && audioRef.current) {
      audioRef.current.pause();
      setTtsPlaying(false);
      return;
    }

    if (ttsTopicLoaded === activeTopic.id && audioRef.current && audioObjectUrlRef.current) {
      try {
        await audioRef.current.play();
        setTtsPlaying(true);
        return;
      } catch {
        // Re-fetch if playback failed
      }
    }

    setTtsLoading(true);
    try {
      const text = `${activeTopic.title}. ${activeTopic.content.join(' ')}`;
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId: activeTopic.id, text }),
      });
      const rawBody = await res.text();
      let json: { audioBase64?: string; mimeType?: string; error?: string } = {};
      try {
        json = JSON.parse(rawBody) as typeof json;
      } catch {
        // Non-JSON response (e.g. gateway timeout)
      }
      if (!res.ok || !json.audioBase64) {
        throw new Error(
          json.error || `გახმოვანების გენერაცია ვერ მოხერხდა (HTTP ${res.status}).`
        );
      }

      const binaryStr = window.atob(json.audioBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const audioBlob = new Blob([bytes], { type: json.mimeType || 'audio/wav' });
      revokeAudioUrl();
      const objectUrl = URL.createObjectURL(audioBlob);
      audioObjectUrlRef.current = objectUrl;

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = objectUrl;
      audioRef.current.onended = () => setTtsPlaying(false);
      audioRef.current.onerror = () => {
        setTtsPlaying(false);
        setTtsError('აუდიო ჩანაწერის დაკვრა ვერ მოხერხდა. სცადეთ ხელახლა.');
      };
      setTtsTopicLoaded(activeTopic.id);
      await audioRef.current.play();
      setTtsPlaying(true);
    } catch (err) {
      setTtsError(
        err instanceof Error ? err.message : 'აუდიო გახმოვანება ამ ეტაპზე მიუწვდომელია.'
      );
    } finally {
      setTtsLoading(false);
    }
  };

  // Fetch Classroom Assignments if user is enrolled
  const loadClassroomData = useCallback(async () => {
    if (!user || !classroomCode) {
      setAssignments([]);
      setSubmissions({});
      return;
    }
    setLoadingAssignments(true);
    setAssignmentError(null);
    try {
      const aSnap = await getDocs(
        query(
          collection(db, 'classrooms', classroomCode, 'assignments'),
          where('isPublished', '==', true),
          where('classCode', '==', classroomCode)
        )
      );
      const list: ClassAssignment[] = aSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          classCode: String(data.classCode ?? classroomCode),
          teacherId: String(data.teacherId ?? ''),
          title: String(data.title ?? ''),
          question: String(data.question ?? ''),
          options: (Array.isArray(data.options) && data.options.length === 4
            ? data.options
            : ['ა', 'ბ', 'გ', 'დ']) as [string, string, string, string],
          correctIndex: Number(data.correctIndex ?? 0),
          xpReward: Number(data.xpReward ?? 20),
        };
      });
      setAssignments(list);

      const sSnap = await getDocs(
        query(collection(db, 'classroom_submissions'), where('userId', '==', user.uid))
      );
      const subMap: Record<string, ClassSubmissionRecord> = {};
      sSnap.forEach((d) => {
        const data = d.data();
        if (typeof data.assignmentId === 'string') {
          subMap[data.assignmentId] = {
            assignmentId: data.assignmentId,
            isCorrect: Boolean(data.isCorrect),
          };
        }
      });
      setSubmissions(subMap);
    } catch {
      setAssignmentError('კლასის დავალებების ჩატვირთვა ვერ მოხერხდა.');
    } finally {
      setLoadingAssignments(false);
    }
  }, [classroomCode, user]);

  useEffect(() => {
    void loadClassroomData();
  }, [loadClassroomData]);

  const handleSubmitAssignment = async (assignment: ClassAssignment, chosenIdx: number) => {
    if (!user || submissions[assignment.id] || submittingAssignmentId) return;
    setSubmittingAssignmentId(assignment.id);
    setAssignmentError(null);
    const isCorrect = chosenIdx === assignment.correctIndex;
    try {
      await setDoc(
        doc(db, 'classroom_submissions', `${user.uid}_${assignment.id}`),
        {
          userId: user.uid,
          displayName: (displayName || user.displayName || 'მოსწავლე').slice(0, 100),
          classCode: assignment.classCode,
          assignmentId: assignment.id,
          teacherId: assignment.teacherId,
          isCorrect,
          completedAt: serverTimestamp(),
        }
      );
      setSubmissions((prev) => ({
        ...prev,
        [assignment.id]: { assignmentId: assignment.id, isCorrect },
      }));
      if (isCorrect) {
        await awardBonusXp(assignment.xpReward);
      }
    } catch {
      setAssignmentError('პასუხის გაგზავნა ვერ მოხერხდა. სცადეთ ხელახლა.');
    } finally {
      setSubmittingAssignmentId(null);
    }
  };

  const currentCard =
    activeTopic && activeTopic.flashcards.length > 0
      ? activeTopic.flashcards[cardIndex % activeTopic.flashcards.length]
      : null;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      {/* Header & Overall Progress */}
      <Reveal className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#3478F6]">
              აღმოაჩინე · ისწავლე
            </p>
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-8 rounded-full bg-[#3478F6] shrink-0" aria-hidden="true" />
              <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
                სასწავლო კურსები
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/solar-system"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] transition-colors"
            >
              <Compass className="w-4 h-4 text-[#8957F5]" aria-hidden="true" />
              <span>3D მზის სისტემა</span>
            </Link>
            <Link
              to="/sky-map"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] transition-colors"
            >
              <Compass className="w-4 h-4 text-[#3478F6]" aria-hidden="true" />
              <span>ვირტუალური ცის რუკა</span>
            </Link>
            <Link
              to="/space-news"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#3478F6] hover:text-[#5c94ff] transition-colors"
            >
              <Newspaper className="w-4 h-4" aria-hidden="true" />
              <span>კვირის კოსმოსური სიახლეები</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="astro-surface p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-[#F5F7FF]">
              დასრულებული თემები:{' '}
              <span className="tabular-nums">
                {completedTopicCount} / {LESSON_TOPICS.length}
              </span>
            </span>
            <span className="text-[#3478F6] font-semibold tabular-nums">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 rounded-[4px] bg-[#050816] border border-[rgba(100,130,255,0.18)] overflow-hidden">
            <motion.div
              className="h-full bg-[#3478F6]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, ease: ASTRO_EASE }}
            />
          </div>
        </div>
      </Reveal>

      {/* Classroom Assignments Section for Enrolled Students */}
      {user && classroomCode && (
        <Reveal className="astro-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(100,130,255,0.16)] pb-3">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="w-5 h-5 text-[#8957F5]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#F5F7FF]">
                კლასის დავალებები ({classroomCode})
              </h2>
            </div>
            {loadingAssignments && (
              <Loader2 className="w-4 h-4 animate-spin text-[#3478F6]" aria-hidden="true" />
            )}
          </div>

          {assignmentError && (
            <p className="text-xs text-red-300" role="alert">
              {assignmentError}
            </p>
          )}

          {assignments.length === 0 && !loadingAssignments ? (
            <p className="text-sm text-[#A4AEC4]">
              ამ კლასში მასწავლებლის მიერ დამატებული დავალებები ჯერ არ არის.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignments.map((a) => {
                const sub = submissions[a.id];
                const isSubmitting = submittingAssignmentId === a.id;
                return (
                  <div
                    key={a.id}
                    className="p-4 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.2)] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#F5F7FF]">{a.title}</h3>
                      <span className="text-xs font-semibold text-[#3478F6] tabular-nums shrink-0">
                        +{a.xpReward} XP
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#A4AEC4] leading-relaxed">
                      {a.question}
                    </p>

                    {sub ? (
                      <div
                        className={cn(
                          'p-2.5 rounded-[6px] text-xs font-medium',
                          sub.isCorrect
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
                        )}
                      >
                        {sub.isCorrect
                          ? `შესრულებულია სწორად (+${a.xpReward} XP)`
                          : `პასუხი გაგზავნილია. სწორი ვარიანტი: ${a.options[a.correctIndex]}`}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {a.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => void handleSubmitAssignment(a, idx)}
                            className="p-2.5 rounded-[6px] bg-[#0D152B] border border-[rgba(100,130,255,0.22)] hover:border-[#3478F6] text-left text-xs text-[#F5F7FF] cursor-pointer disabled:opacity-60 transition-colors"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Reveal>
      )}

      {/* 10 Topics Grid */}
      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {LESSON_TOPICS.map((topic) => {
          const isCompleted = Boolean(completedQuizzes[topic.quizId]);
          return (
            <StaggerItem key={topic.id}>
              <button
                type="button"
                onClick={() => openLesson(topic.id)}
                className="astro-surface astro-card-hover overflow-hidden flex flex-col w-full h-full text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
              >
                <div className="relative w-full">
                  <SpaceImage
                    src={topic.image}
                    alt={topic.title}
                    priority={topic.number <= 3}
                    className="aspect-video w-full"
                    imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0D152B] via-[#0D152B]/40 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
                <div className="p-5 flex-1 w-full flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-[#A4AEC4] tabular-nums">
                        გაკვეთილი {String(topic.number).padStart(2, '0')}
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>დასრულებული</span>
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                      {topic.title}
                    </h2>
                    <p className="text-sm text-[#A4AEC4] leading-relaxed">{topic.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[rgba(100,130,255,0.14)] text-xs text-[#A4AEC4]">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-[#3478F6] font-medium tabular-nums">
                        <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{topic.maxXp} XP</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{topic.durationLabel}</span>
                      </span>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#A4AEC4] group-hover:text-[#3478F6] group-hover:translate-x-1 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            </StaggerItem>
          );
        })}
      </StaggerGrid>

      {/* Animated Lesson Modal with TTS Narration + Interactive Flashcards */}
      <AnimatePresence>
        {activeTopic && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lesson-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              onClick={closeModal}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: ASTRO_EASE }}
              className="relative w-[95vw] max-w-[680px] max-h-[86vh] overflow-y-auto bg-[#0D152B] border border-[rgba(100,130,255,0.28)] rounded-[8px] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 bg-[#0D152B]/95 backdrop-blur-sm border-b border-[rgba(100,130,255,0.18)]">
                <div className="min-w-0">
                  <p className="text-xs text-[#3478F6] font-medium tabular-nums">
                    გაკვეთილი {String(activeTopic.number).padStart(2, '0')} · {activeTopic.durationLabel} · მაქსიმუმ {activeTopic.maxXp} XP
                  </p>
                  <h2 id="lesson-modal-title" className="text-lg sm:text-xl font-bold text-[#F5F7FF] truncate">
                    {activeTopic.title}
                  </h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeModal}
                  aria-label="გაკვეთილის დახურვა"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0A1022] shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Audio Narration & Lesson / Flashcards Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-[8px] bg-[#0A1022] p-1 border border-[rgba(100,130,255,0.2)]">
                    <button
                      type="button"
                      onClick={() => setModalTab('lesson')}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer',
                        modalTab === 'lesson'
                          ? 'bg-[#3478F6] text-white'
                          : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
                      )}
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>გაკვეთილი</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('flashcards')}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer',
                        modalTab === 'flashcards'
                          ? 'bg-[#8957F5] text-white'
                          : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
                      )}
                    >
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ფლეშბარათები ({activeTopic.flashcards.length})</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={ttsLoading}
                    onClick={() => void handleToggleAudio()}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#0A1022] border border-[rgba(100,130,255,0.28)] hover:border-[#3478F6] text-xs font-medium text-[#F5F7FF] disabled:opacity-60 cursor-pointer"
                  >
                    {ttsLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3478F6]" aria-hidden="true" />
                        <span>გახმოვანება იტვირთება...</span>
                      </>
                    ) : ttsPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
                        <span>პაუზა</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
                        <span>მოუსმინე გაკვეთილს</span>
                      </>
                    )}
                  </button>
                </div>

                {ttsError && (
                  <div
                    role="alert"
                    className="p-3 rounded-[6px] bg-amber-500/10 border border-amber-500/35 flex items-center gap-2 text-xs text-amber-200"
                  >
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                    <span>{ttsError}</span>
                  </div>
                )}

                {modalTab === 'lesson' ? (
                  <>
                    <SpaceImage
                      src={activeTopic.image}
                      alt={activeTopic.title}
                      className="aspect-video w-full rounded-[6px] border border-[rgba(100,130,255,0.18)]"
                    />

                    <div className="space-y-4 text-sm sm:text-base text-[#F5F7FF] leading-relaxed">
                      {activeTopic.content.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="p-4 sm:p-5 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] space-y-3">
                      <h3 className="text-sm font-semibold text-[#3478F6]">საინტერესო ფაქტები</h3>
                      <ul className="space-y-2 text-sm text-[#A4AEC4]">
                        {activeTopic.facts.map((fact, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="text-[#3478F6] font-semibold mt-0.5">•</span>
                            <span>{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  currentCard && (
                    <div className="space-y-4 py-2">
                      <button
                        type="button"
                        onClick={() => setCardFlipped((prev) => !prev)}
                        className="w-full min-h-[220px] p-6 sm:p-8 rounded-[12px] bg-[#0A1022] border border-[rgba(100,130,255,0.28)] hover:border-[#8957F5] flex flex-col items-center justify-center text-center gap-4 cursor-pointer transition-colors"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3478F6]">
                          {cardFlipped ? 'პასუხი' : `შეკითხვა ${cardIndex + 1} / ${activeTopic.flashcards.length}`}
                        </span>
                        <p className="text-base sm:text-xl font-bold text-[#F5F7FF] leading-relaxed max-w-lg">
                          {cardFlipped ? currentCard.back : currentCard.front}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#A4AEC4]">
                          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{cardFlipped ? 'კითხვაზე დაბრუნება' : 'დააკლიკე პასუხის სანახავად'}</span>
                        </span>
                      </button>

                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setCardFlipped(false);
                            setCardIndex((prev) =>
                              (prev - 1 + activeTopic.flashcards.length) % activeTopic.flashcards.length
                            );
                          }}
                          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-xs font-medium text-[#F5F7FF] cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>წინა</span>
                        </button>
                        <span className="text-xs text-[#A4AEC4] tabular-nums">
                          {cardIndex + 1} / {activeTopic.flashcards.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCardFlipped(false);
                            setCardIndex((prev) => (prev + 1) % activeTopic.flashcards.length);
                          }}
                          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-xs font-medium text-[#F5F7FF] cursor-pointer"
                        >
                          <span>შემდეგი</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )
                )}

                <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-11 px-5 rounded-full border border-[rgba(100,130,255,0.24)] text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0A1022] transition-colors cursor-pointer"
                  >
                    დახურვა
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      navigate(`/quiz?topic=${activeTopic.quizId}`);
                    }}
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium shadow-[0_6px_22px_rgba(52,120,246,0.3)] transition-all cursor-pointer"
                  >
                    <span>დაიწყე ქვიზი</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
