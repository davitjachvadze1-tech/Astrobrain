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
  Orbit,
  Pause,
  RotateCw,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { LESSON_TOPICS } from '../data/topics';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';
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
    <div className="wrap pt-10 sm:pt-14 space-y-12">
      {/* Header & Overall Progress */}
      <PageHeader title="სასწავლო კურსები">
        <div className="w-full sm:w-96">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold">
              დასრულებული თემები:{' '}
              <span className="tabular-nums">
                {completedTopicCount} / {LESSON_TOPICS.length}
              </span>
            </span>
            <span className="text-mute tabular-nums">{progressPercent}%</span>
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-raise overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-brand"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, ease: ASTRO_EASE }}
            />
          </div>
        </div>
      </PageHeader>

      <nav aria-label="სხვა გზები" className="flex flex-wrap gap-3">
        <Link to="/solar-system" className="btn btn-soft">
          <Orbit className="w-5 h-5" aria-hidden="true" />
          <span>3D მზის სისტემა</span>
        </Link>
        <Link to="/sky-map" className="btn btn-soft">
          <Compass className="w-5 h-5" aria-hidden="true" />
          <span>ვირტუალური ცის რუკა</span>
        </Link>
        <Link to="/space-news" className="btn btn-soft whitespace-normal text-left">
          <Newspaper className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>კვირის კოსმოსური სიახლეები</span>
        </Link>
      </nav>

      {/* Classroom Assignments Section for Enrolled Students */}
      {user && classroomCode && (
        <Reveal className="astro-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="w-5 h-5 text-violet" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-ink">
                კლასის დავალებები ({classroomCode})
              </h2>
            </div>
            {loadingAssignments && (
              <Loader2 className="w-4 h-4 animate-spin text-link" aria-hidden="true" />
            )}
          </div>

          {assignmentError && (
            <p className="text-xs text-bad" role="alert">
              {assignmentError}
            </p>
          )}

          {assignments.length === 0 && !loadingAssignments ? (
            <p className="text-sm text-mute">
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
                    className="p-4 rounded-2xl bg-panel border border-line space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink">{a.title}</h3>
                      <span className="text-xs font-semibold text-link tabular-nums shrink-0">
                        +{a.xpReward} XP
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-mute leading-relaxed">
                      {a.question}
                    </p>

                    {sub ? (
                      <div
                        className={cn(
                          'p-2.5 rounded-xl text-xs font-medium',
                          sub.isCorrect
                            ? 'bg-emerald-500/15 text-ok border border-emerald-500/30'
                            : 'bg-amber-500/15 text-warn border border-amber-500/30'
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
                            className="p-2.5 rounded-xl bg-card border border-line hover:border-brand text-left text-xs text-ink cursor-pointer disabled:opacity-60 transition-colors"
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
      <StaggerGrid className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">
        {LESSON_TOPICS.map((topic, idx) => {
          const isCompleted = Boolean(completedQuizzes[topic.quizId]);
          const isLead = idx === 0;
          return (
            <StaggerItem key={topic.id} className={isLead ? 'sm:col-span-2 lg:col-span-3' : undefined}>
              <button
                type="button"
                onClick={() => openLesson(topic.id)}
                className="block w-full text-left cursor-pointer group rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <div className="relative">
                  <SpaceImage
                    src={topic.image}
                    alt=""
                    priority={topic.number <= 3}
                    sizes={isLead ? '100vw' : undefined}
                    className={cn(
                      'w-full rounded-[1.75rem]',
                      isLead ? 'aspect-[16/10] lg:aspect-[2.6/1]' : 'aspect-[16/10]'
                    )}
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  {isCompleted && (
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-[#0F6B3D]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>დასრულებული</span>
                    </span>
                  )}
                </div>
                <h2 className={cn('mt-5 leading-tight font-semibold', isLead ? 'text-3xl lg:text-4xl' : 'text-2xl')}>
                  {topic.title}
                </h2>
                <p className="mt-1.5 text-mute">{topic.description}</p>
                <p className="mt-3 flex items-center gap-5 text-sm text-mute">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>{topic.durationLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Zap className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>{topic.maxXp} XP</span>
                  </span>
                </p>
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
              className="fixed inset-0 bg-black/80"
              onClick={closeModal}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: ASTRO_EASE }}
              className="relative w-[95vw] max-w-[860px] max-h-[90vh] overflow-y-auto bg-bg border border-line rounded-[2rem] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-8 py-5 bg-bg">
                <div className="min-w-0">
                  <p className="text-xs text-link font-medium tabular-nums">
                    გაკვეთილი {String(activeTopic.number).padStart(2, '0')} · {activeTopic.durationLabel} · მაქსიმუმ {activeTopic.maxXp} XP
                  </p>
                  <h2 id="lesson-modal-title" className="text-2xl sm:text-3xl leading-tight font-semibold truncate">
                    {activeTopic.title}
                  </h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeModal}
                  aria-label="გაკვეთილის დახურვა"
                  className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-mute hover:text-ink hover:bg-panel shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 sm:px-8 pb-8 space-y-7">
                {/* Audio Narration & Lesson / Flashcards Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-full bg-card p-1">
                    <button
                      type="button"
                      onClick={() => setModalTab('lesson')}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer',
                        modalTab === 'lesson'
                          ? 'bg-brand text-white'
                          : 'text-mute hover:text-ink'
                      )}
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>გაკვეთილი</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('flashcards')}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer',
                        modalTab === 'flashcards'
                          ? 'bg-brand text-white'
                          : 'text-mute hover:text-ink'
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
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-full bg-card hover:bg-raise text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {ttsLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-link" aria-hidden="true" />
                        <span>გახმოვანება იტვირთება...</span>
                      </>
                    ) : ttsPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                        <span>პაუზა</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                        <span>მოუსმინე გაკვეთილს</span>
                      </>
                    )}
                  </button>
                </div>

                {ttsError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-center gap-2 text-xs text-warn"
                  >
                    <AlertCircle className="w-4 h-4 text-warn shrink-0" aria-hidden="true" />
                    <span>{ttsError}</span>
                  </div>
                )}

                {modalTab === 'lesson' ? (
                  <>
                    <SpaceImage
                      src={activeTopic.image}
                      alt={activeTopic.title}
                      sizes="(min-width: 900px) 800px, 95vw"
                  className="aspect-video w-full rounded-3xl"
                    />

                    <div className="space-y-5 text-lg sm:text-xl leading-relaxed">
                      {activeTopic.content.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="p-6 sm:p-7 rounded-3xl bg-card space-y-3">
                      <h3 className="text-lg font-semibold">საინტერესო ფაქტები</h3>
                      <ul className="space-y-2.5 text-base text-mute">
                        {activeTopic.facts.map((fact, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="text-link font-semibold mt-0.5">•</span>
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
                        className="w-full min-h-[280px] p-6 sm:p-10 rounded-3xl bg-card border border-transparent hover:border-brand/55 flex flex-col items-center justify-center text-center gap-4 cursor-pointer transition-colors"
                      >
                        <span className="text-xs font-semibold text-link">
                          {cardFlipped ? 'პასუხი' : `შეკითხვა ${cardIndex + 1} / ${activeTopic.flashcards.length}`}
                        </span>
                        <p className="text-2xl sm:text-3xl font-semibold leading-snug max-w-xl">
                          {cardFlipped ? currentCard.back : currentCard.front}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs text-mute">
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
                          className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-card hover:bg-raise text-sm font-semibold cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>წინა</span>
                        </button>
                        <span className="text-xs text-mute tabular-nums">
                          {cardIndex + 1} / {activeTopic.flashcards.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCardFlipped(false);
                            setCardIndex((prev) => (prev + 1) % activeTopic.flashcards.length);
                          }}
                          className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-card hover:bg-raise text-sm font-semibold cursor-pointer"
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
                    className="btn btn-soft"
                  >
                    დახურვა
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      navigate(`/quiz?topic=${activeTopic.quizId}`);
                    }}
                    className="btn btn-main"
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
