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
import { ASTRO_EASE, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';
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
    earned ? 'text-white' : 'text-mute'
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
    <div className="wrap pt-10 sm:pt-14 space-y-8">
      <PageHeader title="მიღწევები" description="დაასრულე ქვიზები, დააგროვე XP და მოიპოვე ყველა ჯილდო">
        <p className="title-xl tabular-nums" aria-label={`მოპოვებულია ${earnedCount}, სულ ${ACHIEVEMENTS_CATALOG.length}`}>
          {earnedCount} / {ACHIEVEMENTS_CATALOG.length}
        </p>
      </PageHeader>

      <StaggerGrid className="grid lg:grid-cols-2 gap-x-16 border-t border-line">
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
                  'h-full py-7 flex flex-col justify-between gap-4 border-b border-line'
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-15 h-15 rounded-full flex items-center justify-center shrink-0 transition-colors',
                      isEarned
                        ? 'bg-brand'
                        : 'bg-raise'
                    )}
                  >
                    <AchievementBadgeIcon icon={ach.icon} earned={isEarned} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xl font-semibold text-ink">
                        {ach.name}
                      </h2>
                      <span className="text-xs font-semibold text-link tabular-nums shrink-0">
                        +{ach.xpReward} XP
                      </span>
                    </div>
                    <p className="text-sm text-mute leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 sm:pl-19">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 font-medium',
                        isEarned ? 'text-ok' : 'text-mute'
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
                    <span className="text-ink font-medium tabular-nums">
                      {currentVal} / {ach.requirementValue}
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-raise overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.7, ease: ASTRO_EASE }}
                      className={cn(
                        'h-full',
                        isEarned ? 'bg-ok' : 'bg-brand'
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
