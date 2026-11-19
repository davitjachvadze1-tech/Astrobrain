import React, { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Crown, Loader2, Medal, RefreshCw, Trophy } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { db } from '../lib/firebase';
import { calculateLevel, cn, getCosmicRank } from '../lib/utils';

interface LeaderboardRow {
  rank: number;
  displayName: string;
  xp: number;
  level: number;
  isMe: boolean;
}

export function LeaderboardPage() {
  const { user } = useAstro();
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = query(
        collection(db, 'leaderboard'),
        orderBy('xp', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const list: LeaderboardRow[] = snap.docs.map((docSnap, idx) => {
        const data = docSnap.data();
        const xpVal = typeof data.xp === 'number' && data.xp >= 0 ? Math.floor(data.xp) : 0;
        const levelVal =
          typeof data.level === 'number' && data.level >= 1
            ? Math.floor(data.level)
            : calculateLevel(xpVal);
        const rawName = typeof data.displayName === 'string' ? data.displayName.trim() : '';

        return {
          rank: idx + 1,
          displayName: rawName || `მოსწავლე #${idx + 1}`,
          xp: xpVal,
          level: levelVal,
          isMe: Boolean(user && docSnap.id === user.uid),
        };
      });
      setRows(list);
    } catch {
      setError('ლიდერბორდის ჩატვირთვა ვერ მოხერხდა. გთხოვთ, სცადოთ ხელახლა.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-amber-400/15 border border-amber-400/40 text-amber-300">
          <Crown className="w-4 h-4" aria-hidden="true" />
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-slate-300/15 border border-slate-300/35 text-slate-200">
          <Medal className="w-4 h-4" aria-hidden="true" />
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-orange-400/15 border border-orange-400/35 text-orange-300">
          <Medal className="w-4 h-4" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.16)] text-xs font-semibold text-[#A4AEC4] tabular-nums">
        {rank}
      </span>
    );
  };

  const topThree = rows.slice(0, 3);

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(100,130,255,0.16)] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wide uppercase text-[#3478F6]">
            საუკეთესო მკვლევარები
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
            ლიდერბორდი
          </h1>
          <p className="text-sm sm:text-base text-[#A4AEC4]">
            ტოპ 50 მონაწილე დაგროვებული XP ქულების მიხედვით
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchLeaderboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[6px] bg-[#0D152B] border border-[rgba(100,130,255,0.22)] hover:border-[rgba(100,130,255,0.42)] text-sm font-medium text-[#F5F7FF] disabled:opacity-60 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw
            className={cn('w-4 h-4 text-[#3478F6]', loading && 'animate-spin')}
            aria-hidden="true"
          />
          <span>განახლება</span>
        </button>
      </Reveal>

      {loading ? (
        <div className="astro-surface p-12 flex flex-col items-center justify-center gap-3 text-[#A4AEC4]">
          <Loader2 className="w-7 h-7 animate-spin text-[#3478F6]" aria-hidden="true" />
          <p className="text-sm">ლიდერბორდი იტვირთება...</p>
        </div>
      ) : error ? (
        <Reveal>
          <div className="astro-surface p-8 text-center space-y-4">
            <p className="text-sm text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => void fetchLeaderboard()}
              className="inline-flex items-center justify-center h-10 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium cursor-pointer"
            >
              ხელახლა ცდა
            </button>
          </div>
        </Reveal>
      ) : rows.length === 0 ? (
        <Reveal>
          <div className="astro-surface p-10 text-center space-y-3">
            <Trophy className="w-9 h-9 text-[#3478F6] mx-auto" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#F5F7FF]">
              ლიდერბორდი ჯერ ცარიელია
            </h2>
            <p className="text-sm text-[#A4AEC4]">
              დარეგისტრირდი, გაიარე ქვიზები და გახდი პირველი მკვლევარი რეიტინგში.
            </p>
          </div>
        </Reveal>
      ) : (
        <div className="space-y-6">
          {topThree.length >= 3 && (
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {topThree.map((leader) => (
                <StaggerItem key={`podium-${leader.rank}`}>
                  <div
                    className={cn(
                      'astro-surface p-5 space-y-3 h-full flex flex-col justify-between',
                      leader.rank === 1 && 'border-amber-400/40',
                      leader.isMe && 'ring-1 ring-[#3478F6]/60'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {renderRankBadge(leader.rank)}
                      <span className="text-xs font-medium text-[#A4AEC4] tabular-nums">
                        დონე {leader.level}
                      </span>
                    </div>
                    <div className="space-y-1 min-w-0">
                      <p className="text-base font-semibold text-[#F5F7FF] truncate">
                        {leader.displayName}
                        {leader.isMe ? ' (შენ)' : ''}
                      </p>
                      <p className="text-xs text-[#A4AEC4] truncate">
                        {getCosmicRank(leader.xp).title}
                      </p>
                      <p className="text-xl font-bold text-[#3478F6] tabular-nums">
                        {leader.xp} XP
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}

          <Reveal delay={0.08} className="astro-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[rgba(100,130,255,0.18)] bg-[#0A1022] text-xs font-semibold text-[#A4AEC4]">
                    <th className="py-3.5 px-4 sm:px-5 w-20">ადგილი</th>
                    <th className="py-3.5 px-4 sm:px-5">მონაწილე</th>
                    <th className="py-3.5 px-4 sm:px-5 text-right">დონე</th>
                    <th className="py-3.5 px-4 sm:px-5 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(100,130,255,0.12)]">
                  {rows.map((row, idx) => (
                    <motion.tr
                      key={`${row.rank}-${row.displayName}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: Math.min(idx * 0.025, 0.35),
                        ease: ASTRO_EASE,
                      }}
                      className={cn(
                        'transition-colors',
                        row.isMe
                          ? 'bg-[#3478F6]/12'
                          : 'hover:bg-[#0A1022]/60'
                      )}
                    >
                      <td className="py-3.5 px-4 sm:px-5">
                        {renderRankBadge(row.rank)}
                      </td>
                      <td className="py-3.5 px-4 sm:px-5">
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm sm:text-base font-medium text-[#F5F7FF] truncate">
                              {row.displayName}
                            </span>
                            {row.isMe && (
                              <span className="text-xs font-semibold text-[#3478F6] shrink-0">
                                (შენ)
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#A4AEC4] truncate">
                            {getCosmicRank(row.xp).title}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 text-right text-sm text-[#A4AEC4] tabular-nums">
                        დონე {row.level}
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 text-right text-sm sm:text-base font-semibold text-[#3478F6] tabular-nums">
                        {row.xp} XP
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      )}
    </div>
  );
}
