import React from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Glasses,
  Lock,
  Rocket,
  Shield,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { ACHIEVEMENTS_CATALOG, type AchievementDefinition } from '../data/achievements';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { cn } from '../lib/utils';

function AchievementBadgeIcon({
  icon,
  earned,
}: {
  icon: AchievementDefinition['icon'];
  earned: boolean;
}) {
  const iconClass = cn(
    'w-6 h-6',
    earned ? 'text-[#3478F6]' : 'text-[#A4AEC4]'
  );

  switch (icon) {
    case 'compass':
      return <Compass className={iconClass} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={iconClass} aria-hidden="true" />;
    case 'award':
      return <Award className={iconClass} aria-hidden="true" />;
    case 'zap':
      return <Zap className={iconClass} aria-hidden="true" />;
    case 'rocket':
      return <Rocket className={iconClass} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={iconClass} aria-hidden="true" />;
    case 'shield':
      return <Shield className={iconClass} aria-hidden="true" />;
    case 'crown':
      return <Crown className={iconClass} aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 className={iconClass} aria-hidden="true" />;
    case 'glasses':
      return <Glasses className={iconClass} aria-hidden="true" />;
    default:
      return <Award className={iconClass} aria-hidden="true" />;
  }
}

export function AchievementsPage() {
  const {
    xp,
    level,
    completedQuizzes,
    earnedAchievements,
    perfectQuiz,
    vrAttempted,
  } = useAstro();

  const completedCount = Object.keys(completedQuizzes).length;
  const earnedCount = ACHIEVEMENTS_CATALOG.filter((ach) =>
    Boolean(earnedAchievements[ach.id])
  ).length;

  const getCurrentValue = (ach: AchievementDefinition): number => {
    switch (ach.requirementType) {
      case 'quizzes':
        return Math.min(ach.requirementValue, completedCount);
      case 'xp':
        return Math.min(ach.requirementValue, xp);
      case 'level':
        return Math.min(ach.requirementValue, level);
      case 'perfect':
        return perfectQuiz ? 1 : 0;
      case 'vr':
        return vrAttempted ? 1 : 0;
      default:
        return 0;
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(100,130,255,0.16)] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wide uppercase text-[#3478F6]">
            კოსმოსური ჯილდოები
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
            მიღწევები
          </h1>
          <p className="text-sm sm:text-base text-[#A4AEC4]">
            დაასრულე ქვიზები, დააგროვე XP და მოიპოვე ყველა ჯილდო
          </p>
        </div>

        <div className="astro-surface px-5 py-3 flex items-center gap-3 self-start sm:self-auto">
          <div className="w-10 h-10 rounded-[6px] bg-[#3478F6]/15 border border-[#3478F6]/35 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-[#3478F6]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-[#A4AEC4]">მოპოვებული</p>
            <p className="text-lg font-bold text-[#F5F7FF] tabular-nums">
              {earnedCount} / {ACHIEVEMENTS_CATALOG.length}
            </p>
          </div>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ACHIEVEMENTS_CATALOG.map((ach) => {
          const isEarned = Boolean(earnedAchievements[ach.id]);
          const currentVal = isEarned ? ach.requirementValue : getCurrentValue(ach);
          const pct = Math.min(
            100,
            Math.round((currentVal / Math.max(1, ach.requirementValue)) * 100)
          );

          return (
            <StaggerItem key={ach.id}>
              <article
                className={cn(
                  'astro-surface astro-card-hover h-full p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors',
                  isEarned ? 'border-[#3478F6]/50' : 'opacity-90'
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-[8px] border flex items-center justify-center shrink-0 transition-colors',
                      isEarned
                        ? 'bg-[#3478F6]/15 border-[#3478F6]/45'
                        : 'bg-[#0A1022] border-[rgba(100,130,255,0.18)]'
                    )}
                  >
                    <AchievementBadgeIcon icon={ach.icon} earned={isEarned} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base sm:text-lg font-semibold text-[#F5F7FF]">
                        {ach.name}
                      </h2>
                      <span className="text-xs font-semibold text-[#3478F6] tabular-nums shrink-0">
                        +{ach.xpReward} XP
                      </span>
                    </div>
                    <p className="text-sm text-[#A4AEC4] leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[rgba(100,130,255,0.14)]">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 font-medium',
                        isEarned ? 'text-emerald-400' : 'text-[#A4AEC4]'
                      )}
                    >
                      {isEarned ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>მოპოვებულია</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>მიმდინარე პროგრესი</span>
                        </>
                      )}
                    </span>
                    <span className="text-[#F5F7FF] font-medium tabular-nums">
                      {currentVal} / {ach.requirementValue}
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-[4px] bg-[#0A1022] border border-[rgba(100,130,255,0.16)] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.7, ease: ASTRO_EASE }}
                      className={cn(
                        'h-full',
                        isEarned ? 'bg-emerald-500' : 'bg-[#3478F6]'
                      )}
                    />
                  </div>
                </div>
              </article>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </div>
  );
}
