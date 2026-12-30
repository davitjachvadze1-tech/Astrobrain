import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle, Zap } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { type AchievementDefinition } from '../data/achievements';
import { QUIZZES } from '../data/quizzes';
import { LESSON_TOPICS } from '../data/topics';
import { SpaceImage } from '../components/SpaceImage';
import { cn } from '../lib/utils';
import { ASTRO_EASE, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';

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
      <div className="wrap pt-10 sm:pt-14 space-y-12">
        <PageHeader
          title="ქვიზები"
          description="აირჩიე თემა, უპასუხე 5 კითხვას და დააგროვე 50 XP-მდე თითოეულ ქვიზში."
        />

        {topicParam && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-bad">
            მითითებული ქვიზი ვერ მოიძებნა. აირჩიე ქვიზი ქვემოთ მოცემული სიიდან.
          </div>
        )}

        <StaggerGrid className="grid lg:grid-cols-2 gap-x-14 border-t border-line">
          {QUIZZES.map((quiz) => {
            const record = completedQuizzes[quiz.id];
            const topic = LESSON_TOPICS.find((t) => t.quizId === quiz.id);
            return (
              <StaggerItem key={quiz.id} className="border-b border-line">
                <Link
                  to={`/quiz?topic=${quiz.id}`}
                  className="h-full flex items-center gap-5 sm:gap-7 py-6 group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <SpaceImage
                    src={topic?.image ?? ''}
                    alt=""
                    sizes="160px"
                    className="w-24 sm:w-32 aspect-[4/3] rounded-2xl shrink-0"
                    imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                  />
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-2xl leading-tight font-semibold">{quiz.title}</h2>
                    <p className="mt-1.5 text-sm text-mute">{quiz.description}</p>
                    <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold tabular-nums">
                      {record ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 text-ok">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>დასრულებული, {record.score}/{record.maxScore}</span>
                          </span>
                          <span className="text-link">ხელახლა გავლა</span>
                        </>
                      ) : (
                        <>
                          <span className="text-link">ქვიზის დაწყება</span>
                          <span className="font-normal text-mute">მაქსიმუმ {quiz.maxXp} XP</span>
                        </>
                      )}
                    </p>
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
          className="w-full max-w-3xl space-y-9"
        >
          <div className="text-center space-y-2">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.35, delay: 0.1, ease: ASTRO_EASE }}
              className="w-20 h-20 mx-auto rounded-full bg-brand flex items-center justify-center"
            >
              <Trophy className="w-10 h-10 text-white" aria-hidden="true" />
            </motion.div>
            <p className="pt-3 text-base font-semibold text-link">{activeQuiz.title}</p>
            <h1 className="title-xl">ქვიზი დასრულდა</h1>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="px-2 py-6 sm:p-7 rounded-3xl bg-card text-center space-y-1.5">
              <p className="text-xs text-mute">სწორი პასუხი</p>
              <p className="text-3xl sm:text-5xl font-semibold tabular-nums">
                {correctCount}/{totalQuestions}
              </p>
            </div>
            <div className="px-2 py-6 sm:p-7 rounded-3xl bg-card text-center space-y-1.5">
              <p className="text-xs text-mute">შედეგი</p>
              <p className="text-3xl sm:text-5xl font-semibold tabular-nums">
                {percent}%
              </p>
            </div>
            <div className="px-2 py-6 sm:p-7 rounded-3xl bg-card text-center space-y-1.5">
              <p className="text-xs text-mute">მიღებული XP</p>
              <p className="text-3xl sm:text-5xl font-semibold text-link tabular-nums">
                {savingResult ? '...' : `+${resultSummary?.earnedXp ?? 0}`}
              </p>
            </div>
          </div>

          {resultSummary?.alreadyCompleted && (
            <p className="text-xs sm:text-sm text-mute text-center">
              ეს ქვიზი უკვე გავლილი გქონდა. განმეორებით გავლაზე XP ხელახლა არ ირიცხება.
            </p>
          )}

          {saveError && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs sm:text-sm text-bad">
              {saveError}
            </div>
          )}

          {resultSummary && resultSummary.newAchievements.length > 0 && (
            <div className="p-4 rounded-2xl bg-panel border border-brand/30 space-y-2">
              <p className="text-xs font-semibold text-link">ახალი მიღწევები მოპოვებულია!</p>
              <ul className="space-y-1.5">
                {resultSummary.newAchievements.map((ach) => (
                  <li key={ach.id} className="flex items-center justify-between text-sm text-ink">
                    <span>{ach.name}</span>
                    <span className="text-xs font-medium text-link tabular-nums">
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
              className="btn btn-soft flex-1"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>თავიდან დაწყება</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="btn btn-main flex-1"
            >
              სწავლის გვერდზე
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn btn-soft flex-1"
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
    <div className="wrap min-h-[calc(100vh-5rem)] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 text-sm sm:text-base">
            <span className="font-semibold text-link truncate">{activeQuiz.title}</span>
            <span className="font-medium text-mute tabular-nums shrink-0">
              კითხვა {currentIndex + 1}/{totalQuestions}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-raise overflow-hidden">
            <motion.div
              className="h-full bg-brand"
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
            className="space-y-8"
          >
            <h1 className="title-xl max-w-4xl">
              {currentQuestion.question}
            </h1>

            <div className="grid sm:grid-cols-2 gap-4">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = currentSelection === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;

                let optionClasses =
                  'bg-card border-transparent text-ink hover:border-brand';
                if (hasAnsweredCurrent) {
                  if (isCorrectOption) {
                    optionClasses = 'bg-ok/12 border-ok text-ink';
                  } else if (isSelected && !isCorrectOption) {
                    optionClasses = 'bg-bad/12 border-bad text-ink';
                  } else {
                    optionClasses = 'bg-card border-transparent text-mute';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleSelectOption(idx)}
                    className={cn(
                      'w-full min-h-24 p-5 sm:p-6 rounded-3xl border-2 text-left flex items-center justify-between gap-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      !hasAnsweredCurrent && 'cursor-pointer',
                      hasAnsweredCurrent && 'cursor-default',
                      optionClasses
                    )}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-raise text-sm font-semibold flex items-center justify-center shrink-0">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-lg sm:text-xl font-semibold">{option}</span>
                    </div>

                    {hasAnsweredCurrent && isCorrectOption && (
                      <CheckCircle2 className="w-7 h-7 text-ok shrink-0" aria-label="სწორი პასუხი" />
                    )}
                    {hasAnsweredCurrent && isSelected && !isCorrectOption && (
                      <XCircle className="w-7 h-7 text-bad shrink-0" aria-label="არასწორი პასუხი" />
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
                  'p-6 rounded-3xl space-y-2',
                  isCurrentCorrect
                    ? 'bg-ok/10'
                    : 'bg-bad/10'
                )}
              >
                <div className="flex items-center gap-2 text-lg font-semibold">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-ok shrink-0" aria-hidden="true" />
                      <span className="text-ok">სწორია!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-bad shrink-0" aria-hidden="true" />
                      <span className="text-bad">არასწორია</span>
                    </>
                  )}
                </div>
                <p className="text-ink leading-relaxed max-w-3xl">{currentQuestion.explanation}</p>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-mute tabular-nums">
            <Zap className="w-3.5 h-3.5 text-link" aria-hidden="true" />
            <span>მაქსიმუმ {activeQuiz.maxXp} XP</span>
          </span>
          <button
            type="button"
            disabled={!hasAnsweredCurrent}
            onClick={handleNext}
            className="btn btn-main disabled:bg-raise disabled:text-mute disabled:cursor-not-allowed"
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
