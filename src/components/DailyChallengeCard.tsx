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
    <div className="astro-surface p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(100,130,255,0.16)] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#3478F6]">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>დღის კოსმოსური გამოწვევა</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#F5F7FF]">
            {challenge.question}
          </h3>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-xs font-semibold text-amber-300 tabular-nums">
            <Flame className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span>სერია: {streakDays} დღე</span>
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#3478F6]/15 border border-[#3478F6]/40 text-xs font-semibold text-[#3478F6] tabular-nums">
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
                'p-3.5 rounded-[8px] border text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default',
                showAsCorrect
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : showAsWrong
                  ? 'bg-red-500/15 border-red-400/50 text-red-200'
                  : 'bg-[#0A1022] border-[rgba(100,130,255,0.2)] text-[#F5F7FF] hover:border-[#3478F6]'
              )}
            >
              <span>{opt}</span>
              {showAsCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              )}
              {showAsWrong && (
                <XCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {(alreadySolvedToday || feedback === 'correct') && (
        <div className="p-3.5 rounded-[8px] bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm text-emerald-200 space-y-1">
          <p className="font-semibold">
            {rewardMessage || 'დღევანდელი გამოწვევა შესრულებულია!'}
          </p>
          <p className="text-[#A4AEC4]">{challenge.explanation}</p>
        </div>
      )}

      {feedback === 'wrong' && (
        <p className="text-xs sm:text-sm text-amber-300" role="status">
          სცადე სხვა ვარიანტი და მიიღე +{challenge.xpReward} XP!
        </p>
      )}
    </div>
  );
}
