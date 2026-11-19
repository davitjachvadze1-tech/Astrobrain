import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle, Zap } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { type AchievementDefinition } from '../data/achievements';
import { QUIZZES } from '../data/quizzes';
import { cn } from '../lib/utils';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizPage() {
  const { completedQuizzes, recordQuizCompletion } = useAstro();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const topicParam = searchParams.get('topic');
  const activeQuiz = useMemo(
    () => QUIZZES.find((q) => q.id === topicParam) ?? null,
    [topicParam]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [showResults, setShowResults] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [resultSummary, setResultSummary] = useState<{
    correctCount: number;
    percent: number;
    earnedXp: number;
    alreadyCompleted: boolean;
    newAchievements: AchievementDefinition[];
  } | null>(null);

  const submittedRef = useRef(false);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedAnswers([null, null, null, null, null]);
    setShowResults(false);
    setResultSummary(null);
    setSaveError(null);
    submittedRef.current = false;
  }, [activeQuiz?.id]);

  // Quiz selection overview (/quiz)
  if (!activeQuiz) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
        <Reveal className="space-y-2.5">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#3478F6]">
            ცოდნის შემოწმება
          </p>
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-8 rounded-full bg-[#3478F6] shrink-0" aria-hidden="true" />
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">ქვიზები</h1>
          </div>
          <p className="text-sm sm:text-base text-[#A4AEC4]">
            აირჩიე თემა, უპასუხე 5 კითხვას და დააგროვე 50 XP-მდე თითოეულ ქვიზში.
          </p>
        </Reveal>

        {topicParam && (
          <div className="p-4 rounded-[8px] bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            მითითებული ქვიზი ვერ მოიძებნა. აირჩიე ქვიზი ქვემოთ მოცემული სიიდან.
          </div>
        )}

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {QUIZZES.map((quiz) => {
            const record = completedQuizzes[quiz.id];
            return (
              <StaggerItem key={quiz.id}>
                <Link
                  to={`/quiz?topic=${quiz.id}`}
                  className="astro-surface astro-card-hover p-5 flex flex-col justify-between gap-4 h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#A4AEC4]">{quiz.questions.length} კითხვა</span>
                      {record ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>დასრულებული · {record.score}/{record.maxScore}</span>
                        </span>
                      ) : (
                        <span className="text-[#3478F6] font-medium tabular-nums">
                          მაქსიმუმ {quiz.maxXp} XP
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold text-[#F5F7FF] group-hover:text-[#3478F6] transition-colors">
                      {quiz.title}
                    </h2>
                    <p className="text-sm text-[#A4AEC4] leading-relaxed">{quiz.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[rgba(100,130,255,0.14)] text-sm font-medium text-[#F5F7FF]">
                    <span>{record ? 'ხელახლა გავლა' : 'ქვიზის დაწყება'}</span>
                    <ArrowRight
                      className="w-4 h-4 text-[#3478F6] group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    );
  }

  const totalQuestions = activeQuiz.questions.length;
  const currentQuestion = activeQuiz.questions[currentIndex];
  const currentSelection = selectedAnswers[currentIndex];
  const hasAnsweredCurrent = currentSelection !== null;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnsweredCurrent) return;
    setSelectedAnswers((prev) => {
      const copy = [...prev];
      copy[currentIndex] = optionIdx;
      return copy;
    });
  };

  const handleFinishQuiz = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setShowResults(true);
    setSavingResult(true);
    setSaveError(null);

    const correctCount = activeQuiz.questions.reduce((acc, q, idx) => {
      return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
    }, 0);
    const percent = Math.round((correctCount / totalQuestions) * 100);

    try {
      const outcome = await recordQuizCompletion({
        quizId: activeQuiz.id,
        topicId: activeQuiz.topicId,
        score: correctCount,
        maxScore: totalQuestions,
      });
      setResultSummary({
        correctCount,
        percent,
        earnedXp: outcome.earnedXp,
        alreadyCompleted: outcome.alreadyCompleted,
        newAchievements: outcome.newAchievements,
      });
    } catch {
      setSaveError('შედეგის შენახვა ვერ მოხერხდა. შეამოწმეთ კავშირი და სცადეთ ხელახლა.');
      setResultSummary({
        correctCount,
        percent,
        earnedXp: 0,
        alreadyCompleted: Boolean(completedQuizzes[activeQuiz.id]),
        newAchievements: [],
      });
    } finally {
      setSavingResult(false);
    }
  };

  const handleNext = () => {
    if (!hasAnsweredCurrent) return;
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      void handleFinishQuiz();
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswers([null, null, null, null, null]);
    setShowResults(false);
    setResultSummary(null);
    setSaveError(null);
    submittedRef.current = false;
  };

  // Result Screen
  if (showResults) {
    const correctCount =
      resultSummary?.correctCount ??
      activeQuiz.questions.reduce(
        (acc, q, idx) => acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0),
        0
      );
    const percent = resultSummary?.percent ?? Math.round((correctCount / totalQuestions) * 100);

    return (
      <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, ease: ASTRO_EASE }}
          className="w-full max-w-xl astro-surface p-6 sm:p-8 space-y-6"
        >
          <div className="text-center space-y-2">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.35, delay: 0.1, ease: ASTRO_EASE }}
              className="w-12 h-12 mx-auto rounded-[8px] bg-[#3478F6]/15 border border-[#3478F6]/30 flex items-center justify-center"
            >
              <Trophy className="w-6 h-6 text-[#3478F6]" aria-hidden="true" />
            </motion.div>
            <p className="text-xs font-medium text-[#3478F6]">{activeQuiz.title}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7FF]">ქვიზი დასრულდა</h1>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-center space-y-1">
              <p className="text-xs text-[#A4AEC4]">სწორი პასუხი</p>
              <p className="text-xl sm:text-2xl font-bold text-[#F5F7FF] tabular-nums">
                {correctCount}/{totalQuestions}
              </p>
            </div>
            <div className="p-4 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-center space-y-1">
              <p className="text-xs text-[#A4AEC4]">შედეგი</p>
              <p className="text-xl sm:text-2xl font-bold text-[#F5F7FF] tabular-nums">
                {percent}%
              </p>
            </div>
            <div className="p-4 rounded-[8px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-center space-y-1">
              <p className="text-xs text-[#A4AEC4]">მიღებული XP</p>
              <p className="text-xl sm:text-2xl font-bold text-[#3478F6] tabular-nums">
                {savingResult ? '...' : `+${resultSummary?.earnedXp ?? 0}`}
              </p>
            </div>
          </div>

          {resultSummary?.alreadyCompleted && (
            <p className="text-xs sm:text-sm text-[#A4AEC4] text-center">
              ეს ქვიზი უკვე გავლილი გქონდა. განმეორებით გავლაზე XP ხელახლა არ ირიცხება.
            </p>
          )}

          {saveError && (
            <div className="p-3.5 rounded-[6px] bg-red-500/10 border border-red-500/30 text-xs sm:text-sm text-red-300">
              {saveError}
            </div>
          )}

          {resultSummary && resultSummary.newAchievements.length > 0 && (
            <div className="p-4 rounded-[8px] bg-[#0A1022] border border-[#3478F6]/30 space-y-2">
              <p className="text-xs font-semibold text-[#3478F6]">ახალი მიღწევები მოპოვებულია!</p>
              <ul className="space-y-1.5">
                {resultSummary.newAchievements.map((ach) => (
                  <li key={ach.id} className="flex items-center justify-between text-sm text-[#F5F7FF]">
                    <span>{ach.name}</span>
                    <span className="text-xs font-medium text-[#3478F6] tabular-nums">
                      +{ach.xpReward} XP
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 h-11 px-4 inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(100,130,255,0.24)] bg-[#0A1022] hover:bg-[#111936] text-sm font-medium text-[#F5F7FF] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>თავიდან დაწყება</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="flex-1 h-11 px-4 inline-flex items-center justify-center rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-sm font-medium text-white shadow-[0_6px_22px_rgba(52,120,246,0.3)] transition-all cursor-pointer"
            >
              სწავლის გვერდზე
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 h-11 px-4 inline-flex items-center justify-center rounded-full border border-[rgba(100,130,255,0.24)] text-sm font-medium text-[#A4AEC4] hover:text-[#F5F7FF] transition-colors cursor-pointer"
            >
              მთავარ გვერდზე
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Focused Active Quiz Screen
  const progressRatio = ((currentIndex + 1) / totalQuestions) * 100;
  const isCurrentCorrect = currentSelection === currentQuestion.correctIndex;

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl astro-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 text-xs sm:text-sm">
            <span className="font-semibold text-[#3478F6] truncate">{activeQuiz.title}</span>
            <span className="font-medium text-[#A4AEC4] tabular-nums shrink-0">
              კითხვა {currentIndex + 1}/{totalQuestions}
            </span>
          </div>
          <div className="w-full h-2 rounded-[4px] bg-[#050816] border border-[rgba(100,130,255,0.18)] overflow-hidden">
            <motion.div
              className="h-full bg-[#3478F6]"
              animate={{ width: `${progressRatio}%` }}
              transition={{ duration: 0.3, ease: ASTRO_EASE }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: ASTRO_EASE }}
            className="space-y-5"
          >
            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F7FF] leading-snug">
              {currentQuestion.question}
            </h1>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = currentSelection === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;

                let optionClasses =
                  'bg-[#0A1022] border-[rgba(100,130,255,0.18)] text-[#F5F7FF] hover:border-[rgba(100,130,255,0.45)]';
                if (hasAnsweredCurrent) {
                  if (isCorrectOption) {
                    optionClasses = 'bg-emerald-500/12 border-emerald-500/60 text-[#F5F7FF]';
                  } else if (isSelected && !isCorrectOption) {
                    optionClasses = 'bg-red-500/12 border-red-500/60 text-[#F5F7FF]';
                  } else {
                    optionClasses = 'bg-[#0A1022]/60 border-[rgba(100,130,255,0.12)] text-[#A4AEC4]';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleSelectOption(idx)}
                    className={cn(
                      'w-full p-4 rounded-[8px] border text-left flex items-center justify-between gap-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]',
                      !hasAnsweredCurrent && 'cursor-pointer hover:translate-x-0.5',
                      hasAnsweredCurrent && 'cursor-default',
                      optionClasses
                    )}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-7 h-7 rounded-[6px] bg-[#050816] border border-[rgba(100,130,255,0.24)] text-xs font-semibold flex items-center justify-center shrink-0">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base">{option}</span>
                    </div>

                    {hasAnsweredCurrent && isCorrectOption && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-label="სწორი პასუხი" />
                    )}
                    {hasAnsweredCurrent && isSelected && !isCorrectOption && (
                      <XCircle className="w-5 h-5 text-red-400 shrink-0" aria-label="არასწორი პასუხი" />
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnsweredCurrent && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: ASTRO_EASE }}
                className={cn(
                  'p-4 rounded-[8px] border space-y-2',
                  isCurrentCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-red-500/10 border-red-500/35'
                )}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span className="text-emerald-300">სწორია!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
                      <span className="text-red-300">არასწორია</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-[#F5F7FF] leading-relaxed">{currentQuestion.explanation}</p>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#A4AEC4] tabular-nums">
            <Zap className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
            <span>მაქსიმუმ {activeQuiz.maxXp} XP</span>
          </span>
          <button
            type="button"
            disabled={!hasAnsweredCurrent}
            onClick={handleNext}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium shadow-[0_6px_22px_rgba(52,120,246,0.3)] disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <span>
              {currentIndex + 1 === totalQuestions ? 'შედეგის ნახვა' : 'შემდეგი კითხვა'}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
