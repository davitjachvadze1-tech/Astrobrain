import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  Glasses,
  Loader2,
  Lock,
  School,
  Trash2,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { QUIZZES } from '../data/quizzes';
import { VR_MISSIONS } from '../data/vrMissions';
import { CertificateCard } from '../components/CertificateCard';
import { DailyChallengeCard } from '../components/DailyChallengeCard';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import {
  cn,
  getCosmicRank,
  levelProgressPercentage,
  xpRemainingForNextLevel,
} from '../lib/utils';

const ROLE_LABELS: Record<string, string> = {
  student: 'მოსწავლე',
  teacher: 'მასწავლებელი',
  admin: 'ადმინისტრატორი',
};

export function ProfilePage() {
  const {
    authReady,
    progressLoading,
    authSyncError,
    user,
    displayName,
    role,
    xp,
    level,
    streakDays,
    classroomCode,
    completedQuizzes,
    joinClassroom,
    leaveClassroom,
    retryAccountSync,
    resetProgress,
  } = useAstro();

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joiningClass, setJoiningClass] = useState(false);
  const [classError, setClassError] = useState<string | null>(null);
  const [classSuccess, setClassSuccess] = useState<string | null>(null);

  const completedList = Object.values(completedQuizzes);
  const completedCount = completedList.length;
  const totalQuizzes = QUIZZES.length;
  const unlockedVrCount = VR_MISSIONS.filter((m) => xp >= m.requiredXp).length;
  const progressPct = levelProgressPercentage(xp);
  const xpToNext = xpRemainingForNextLevel(xp);
  const cosmicRank = getCosmicRank(xp);

  const handleConfirmReset = async () => {
    setResetting(true);
    setResetError(null);
    setResetSuccess(false);
    try {
      await resetProgress();
      setConfirmReset(false);
      setResetSuccess(true);
    } catch {
      setResetError('პროგრესის წაშლა ვერ მოხერხდა. გთხოვთ, სცადოთ ხელახლა.');
    } finally {
      setResetting(false);
    }
  };

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim() || joiningClass) return;
    setJoiningClass(true);
    setClassError(null);
    setClassSuccess(null);
    try {
      const info = await joinClassroom(joinCodeInput);
      setJoinCodeInput('');
      setClassSuccess(`წარმატებით გაწევრიანდი კლასში "${info.name}" (${info.teacherName})`);
    } catch (err) {
      setClassError(err instanceof Error ? err.message : 'კლასში გაწევრიანება ვერ მოხერხდა.');
    } finally {
      setJoiningClass(false);
    }
  };

  if (!authReady || progressLoading) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-3 text-mute">
        <Loader2 className="w-7 h-7 animate-spin text-link" aria-hidden="true" />
        <p className="text-sm">პროფილის მონაცემები იტვირთება...</p>
      </div>
    );
  }

  return (
    <div className="wrap pt-10 sm:pt-14 space-y-8">
      {/* Header & Level Summary */}
      <Reveal className="astro-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-raise flex items-center justify-center shrink-0">
              <UserIcon className="w-9 h-9" aria-hidden="true" />
            </div>
            <div className="space-y-1 min-w-0">
              <h1 className="title-lg truncate">
                {user ? displayName || 'მოსწავლე' : 'სტუმრის პროფილი'}
              </h1>
              <p className="text-sm text-mute">
                {user
                  ? `${ROLE_LABELS[role ?? 'student'] ?? 'მოსწავლე'} · წოდება: ${cosmicRank.title}`
                  : `წოდება: ${cosmicRank.title} · დროებითი პროგრესი`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-3 text-left min-w-20">
              <p className="text-xs text-mute">სერია</p>
              <p className="text-3xl font-semibold text-warn tabular-nums inline-flex items-center gap-1">
                <Flame className="w-4 h-4 text-warn" aria-hidden="true" />
                <span>{streakDays}</span>
              </p>
            </div>
            <div className="px-3 text-left min-w-20">
              <p className="text-xs text-mute">დონე</p>
              <p className="text-3xl font-semibold text-ink tabular-nums">{level}</p>
            </div>
            <div className="px-3 text-left min-w-20">
              <p className="text-xs text-mute">სულ XP</p>
              <p className="text-3xl font-semibold text-link tabular-nums">{xp}</p>
            </div>
          </div>
        </div>

        {/* XP Progress Bar to Next Level */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-mute">
              პროგრესი დონემდე {level + 1}
              {cosmicRank.nextThreshold && ` · შემდეგი წოდება ${cosmicRank.nextThreshold} XP-ზე`}
            </span>
            <span className="text-ink font-medium tabular-nums">
              {progressPct} / 100 XP (დარჩენილია {xpToNext} XP)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-raise overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.75, ease: ASTRO_EASE }}
              className="h-full bg-brand"
            />
          </div>
        </div>

        {authSyncError && user && (
          <div className="p-4 rounded-xl bg-bad/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-bad">{authSyncError}</p>
            <button
              type="button"
              onClick={() => void retryAccountSync()}
              className="inline-flex items-center justify-center h-11 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              თავიდან სინქრონიზაცია
            </button>
          </div>
        )}

        {!user && (
          <div className="p-4 rounded-xl bg-panel flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-mute">
              შედი ანგარიშში, რათა შეინახო შენი პროგრესი, მოხვდე ლიდერბორდში და მიიღო მიღწევები ყველა მოწყობილობაზე.
            </p>
            <Link
              to="/auth"
              className="inline-flex items-center justify-center h-11 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              შესვლა / რეგისტრაცია
            </Link>
          </div>
        )}
      </Reveal>

      {/* Daily Challenge */}
      <DailyChallengeCard />

      {/* Classroom Membership Widget (for signed-in students) */}
      {user && (
        <Reveal className="astro-surface p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-link">
                <School className="w-4 h-4" aria-hidden="true" />
                <span>სასკოლო კლასი</span>
              </div>
              <h2 className="text-2xl leading-tight font-semibold">
                {classroomCode ? `გაწევრიანებული კლასი: ${classroomCode}` : 'შეუერთდი მასწავლებლის კლასს'}
              </h2>
              <p className="text-xs sm:text-sm text-mute">
                {classroomCode
                  ? 'შენი კლასის დავალებები ხელმისაწვდომია სასწავლო კურსების გვერდზე.'
                  : 'შეიყვანე მასწავლებლის მიერ მოწოდებული კლასის კოდი და შეასრულე დავალებები.'}
              </p>
            </div>

            {classroomCode ? (
              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  to="/learn"
                  className="inline-flex items-center justify-center h-11 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-medium"
                >
                  დავალებების ნახვა
                </Link>
                <button
                  type="button"
                  onClick={() => void leaveClassroom()}
                  className="h-11 px-4 rounded-full border border-line text-xs sm:text-sm text-mute hover:text-ink cursor-pointer"
                >
                  კლასის დატოვება
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleJoinClass(e)} className="flex items-center gap-2 min-w-0">
                <input
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="კოდი (მაგ: ASTRO7)"
                  maxLength={12}
                  className="w-52 min-w-0 h-11 px-4 rounded-full bg-panel border border-line text-sm text-ink uppercase focus:outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  disabled={joiningClass}
                  className="h-11 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  გაწევრიანება
                </button>
              </form>
            )}
          </div>

          {classError && <p className="text-xs text-bad">{classError}</p>}
          {classSuccess && <p className="text-xs text-ok">{classSuccess}</p>}
        </Reveal>
      )}

      {/* Summary Stats */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-mute">
              <BookOpen className="w-4 h-4 text-link" aria-hidden="true" />
              <span>დასრულებული ქვიზები</span>
            </div>
            <p className="text-2xl font-semibold text-ink tabular-nums">
              {completedCount} / {totalQuizzes}
            </p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-mute">
              <Glasses className="w-4 h-4 text-violet" aria-hidden="true" />
              <span>XP საფეხურით გახსნილი VR მისიები</span>
            </div>
            <p className="text-2xl font-semibold text-ink tabular-nums">
              {unlockedVrCount} / {VR_MISSIONS.length}
            </p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-mute">
              <Award className="w-4 h-4 text-link" aria-hidden="true" />
              <span>კოსმოსური წოდება</span>
            </div>
            <p className="text-2xl font-semibold text-ink truncate">
              {cosmicRank.title}
            </p>
          </div>
        </StaggerItem>
      </StaggerGrid>

      {/* Downloadable PNG Certificate */}
      <CertificateCard />

      {/* Completed Quizzes & VR Mission Unlock Statuses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completed Quizzes List */}
        <Reveal delay={0.05} className="astro-surface p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl leading-tight font-semibold">დასრულებული ქვიზები</h2>
            <Link
              to="/quiz"
              className="text-xs font-medium text-link hover:text-link-hover transition-colors"
            >
              ყველა ქვიზი
            </Link>
          </div>

          {completedList.length === 0 ? (
            <div className="p-5 rounded-xl bg-panel text-center space-y-3">
              <p className="text-sm text-mute">
                ჯერ არცერთი ქვიზი არ გაქვს დასრულებული.
              </p>
              <Link
                to="/quiz"
                className="inline-flex items-center justify-center h-11 px-4 rounded-full bg-brand hover:bg-brand-dark text-white text-xs font-medium transition-colors"
              >
                პირველი ქვიზის დაწყება
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {completedList.map((record) => {
                const quizInfo = QUIZZES.find((q) => q.id === record.quizId);
                return (
                  <li
                    key={record.quizId}
                    className="p-3.5 rounded-xl bg-panel flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2
                        className="w-4 h-4 text-ok shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium text-ink truncate">
                        {quizInfo?.title ?? record.quizId}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-link tabular-nums shrink-0">
                      {record.score} / {record.maxScore}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>

        {/* VR Missions XP Unlock Statuses */}
        <Reveal delay={0.1} className="astro-surface p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl leading-tight font-semibold">VR მისიების სტატუსი</h2>
            <Link
              to="/vr-gallery"
              className="text-xs font-medium text-link hover:text-link-hover transition-colors"
            >
              გალერიაში გადასვლა
            </Link>
          </div>

          <ul className="space-y-2.5">
            {VR_MISSIONS.map((mission) => {
              const unlocked = xp >= mission.requiredXp;
              return (
                <li
                  key={mission.id}
                  className={cn(
                    'p-3.5 rounded-xl bg-panel flex items-center justify-between gap-3',
                    unlocked
                      ? 'border-line'
                      : 'border-line opacity-80'
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {unlocked ? (
                      <CheckCircle2
                        className="w-4 h-4 text-ok shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="w-4 h-4 text-mute shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-sm font-medium text-ink truncate">
                      {mission.title}
                    </span>
                  </div>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-xs font-medium tabular-nums shrink-0',
                      unlocked ? 'text-ok' : 'text-mute'
                    )}
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{mission.requiredXp} XP</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>

      {/* Reset Progress Action */}
      <Reveal delay={0.12} className="astro-surface p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink">პროგრესის მართვა</h2>
            <p className="text-xs sm:text-sm text-mute">
              ქულების (XP), დონის, დასრულებული ქვიზებისა და მიღწევების სრული გასუფთავება.
            </p>
          </div>

          {!confirmReset && (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                setResetSuccess(false);
                setResetError(null);
              }}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-bad text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>პროგრესის წაშლა</span>
            </button>
          )}
        </div>

        <AnimatePresence>
          {confirmReset && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: ASTRO_EASE }}
              className="p-4 rounded-xl bg-bad/10 space-y-3"
            >
              <div className="flex items-start gap-2.5 text-sm text-bad">
                <AlertTriangle className="w-5 h-5 text-bad shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  დარწმუნებული ხარ, რომ გსურს მთელი პროგრესის წაშლა? ეს მოქმედება შეუქცევადია და ქულები განულდება.
                </p>
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setConfirmReset(false)}
                  className="h-11 px-3.5 rounded-xl border border-line text-xs sm:text-sm text-mute hover:text-ink cursor-pointer"
                >
                  გაუქმება
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => void handleConfirmReset()}
                  className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  {resetting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>დიახ, წაშლა</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {resetError && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="text-sm text-bad"
            >
              {resetError}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {resetSuccess && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="status"
              className="text-sm text-ok"
            >
              შენი პროგრესი წარმატებით წაიშალა.
            </motion.p>
          )}
        </AnimatePresence>
      </Reveal>
    </div>
  );
}
