import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, HelpCircle, XCircle, Zap } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { getTodaysDailyChallenge } from '../data/dailyChallenges';
import { cn, getLocalDateKey } from '../lib/utils';

export function DailyChallengeCard() {
  const { streakDays, lastDailyDate, completeDailyChallenge } = useAstro();
  const todayKey = useMemo(() => getLocalDateKey(), []);
  const challenge = useMemo(() => getTodaysDailyChallenge(todayKey), [todayKey]);

  const alreadySolvedToday = lastDailyDate === todayKey;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    alreadySolvedToday ? challenge.correctIndex : null
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(
    alreadySolvedToday ? 'correct' : null
  );
  const [rewardMessage, setRewardMessage] = useState<string | null>(null);

  const handleChooseOption = async (idx: number) => {
    if (alreadySolvedToday || submitting) return;
    setSelectedIndex(idx);
    if (idx === challenge.correctIndex) {
      setFeedback('correct');
      setSubmitting(true);
      try {
        const res = await completeDailyChallenge(challenge.xpReward);
        if (!res.alreadyCompleted) {
          setRewardMessage(`+${res.earnedXp} XP დაემატა! სერია: ${res.newStreak} დღე`);
        }
      } finally {
        setSubmitting(false);
      }
    } else {
      setFeedback('wrong');
    }
  };

  return (
    <div className="astro-surface h-full p-6 sm:p-9 flex flex-col justify-between gap-7">
      <div className="flex flex-col-reverse gap-5">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-link">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>დღის კოსმოსური გამოწვევა</span>
          </div>
          <h3 className="text-2xl sm:text-[1.9rem] leading-tight font-semibold">
            {challenge.question}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-raise text-sm font-semibold text-warn tabular-nums">
            <Flame className="w-3.5 h-3.5 text-warn" aria-hidden="true" />
            <span>სერია: {streakDays} დღე</span>
          </span>
          <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-raise text-sm font-semibold text-link tabular-nums">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>+{challenge.xpReward} XP</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {challenge.options.map((opt, idx) => {
          const isSelected = selectedIndex === idx;
          const isCorrectChoice = idx === challenge.correctIndex;
          const showAsCorrect =
            (alreadySolvedToday || feedback === 'correct') && isCorrectChoice;
          const showAsWrong = feedback === 'wrong' && isSelected && !isCorrectChoice;

          return (
            <button
              key={idx}
              type="button"
              disabled={alreadySolvedToday || feedback === 'correct' || submitting}
              onClick={() => void handleChooseOption(idx)}
              className={cn(
                'px-5 py-4 min-h-16 rounded-2xl border-2 text-left text-base font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default',
                showAsCorrect
                  ? 'bg-ok/12 border-ok text-ink'
                  : showAsWrong
                  ? 'bg-bad/12 border-bad text-ink'
                  : 'bg-bg border-line text-ink hover:border-brand'
              )}
            >
              <span>{opt}</span>
              {showAsCorrect && (
                <CheckCircle2 className="w-4 h-4 text-ok shrink-0" aria-hidden="true" />
              )}
              {showAsWrong && (
                <XCircle className="w-4 h-4 text-bad shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {(alreadySolvedToday || feedback === 'correct') && (
        <div className="p-5 rounded-2xl bg-ok/10 text-xs sm:text-sm text-ok space-y-1">
          <p className="font-semibold">
            {rewardMessage || 'დღევანდელი გამოწვევა შესრულებულია!'}
          </p>
          <p className="text-mute">{challenge.explanation}</p>
        </div>
      )}

      {feedback === 'wrong' && (
        <p className="text-xs sm:text-sm text-warn" role="status">
          სცადე სხვა ვარიანტი და მიიღე +{challenge.xpReward} XP!
        </p>
      )}
    </div>
  );
}
