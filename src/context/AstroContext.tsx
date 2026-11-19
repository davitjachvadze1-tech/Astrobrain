import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ACHIEVEMENTS_CATALOG, type AchievementDefinition } from '../data/achievements';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { calculateLevel, getLocalDateKey } from '../lib/utils';

export type UserRole = 'student' | 'teacher' | 'admin';

export interface CompletedQuizRecord {
  quizId: string;
  topicId: string;
  score: number;
  maxScore: number;
  completedAt: string;
}

export interface EarnedAchievementRecord {
  achievementId: string;
  earnedAt: string;
}

interface GuestProgressStorage {
  xp: number;
  level: number;
  completedQuizzes: Record<string, CompletedQuizRecord>;
  earnedAchievements: Record<string, EarnedAchievementRecord>;
  perfectQuiz: boolean;
  vrAttempted: boolean;
  streakDays: number;
  lastDailyDate: string;
}

const GUEST_STORAGE_KEY = 'astrobrain-progress';

const DEFAULT_GUEST_STORAGE: GuestProgressStorage = {
  xp: 0,
  level: 1,
  completedQuizzes: {},
  earnedAchievements: {},
  perfectQuiz: false,
  vrAttempted: false,
  streakDays: 0,
  lastDailyDate: '',
};

function loadGuestStorage(): GuestProgressStorage {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GUEST_STORAGE };
    const parsed = JSON.parse(raw) as Partial<GuestProgressStorage>;
    const xp = typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0;
    return {
      xp,
      level: calculateLevel(xp),
      completedQuizzes: parsed.completedQuizzes && typeof parsed.completedQuizzes === 'object' ? parsed.completedQuizzes : {},
      earnedAchievements: parsed.earnedAchievements && typeof parsed.earnedAchievements === 'object' ? parsed.earnedAchievements : {},
      perfectQuiz: Boolean(parsed.perfectQuiz),
      vrAttempted: Boolean(parsed.vrAttempted),
      streakDays: typeof parsed.streakDays === 'number' && parsed.streakDays >= 0 ? Math.floor(parsed.streakDays) : 0,
      lastDailyDate: typeof parsed.lastDailyDate === 'string' ? parsed.lastDailyDate : '',
    };
  } catch {
    return { ...DEFAULT_GUEST_STORAGE };
  }
}

function saveGuestStorage(data: GuestProgressStorage) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues silently
  }
}

function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

function checkAchievementCondition(
  ach: AchievementDefinition,
  state: {
    xp: number;
    level: number;
    completedCount: number;
    perfectQuiz: boolean;
    vrAttempted: boolean;
  }
): boolean {
  switch (ach.requirementType) {
    case 'quizzes':
      return state.completedCount >= ach.requirementValue;
    case 'xp':
      return state.xp >= ach.requirementValue;
    case 'level':
      return state.level >= ach.requirementValue;
    case 'perfect':
      return state.perfectQuiz;
    case 'vr':
      return state.vrAttempted;
    default:
      return false;
  }
}

export function mapAuthErrorToGeorgian(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  const message = err instanceof Error ? err.message : String(err);

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google-ით შესვლის ფანჯარა დაიხურა. გთხოვთ, სცადოთ ხელახლა.';
  }
  if (code === 'auth/popup-blocked') {
    return 'ბრაუზერმა დაბლოკა ამომხტარი ფანჯარა. დაუშვით pop-up ფანჯრები და სცადეთ ხელახლა.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'მიმდინარე დომენი Firebase ავტორიზაციაში ნებადართული არ არის.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'ამ ელფოსტით ანგარიში უკვე არსებობს სხვა შესვლის მეთოდით.';
  }
  if (code === 'auth/operation-not-allowed' || message.includes('operation-not-allowed')) {
    return 'ელფოსტით და პაროლით ავტორიზაცია ამ პროექტში ჩართული არ არის. გთხოვთ, ისარგებლოთ Google-ით შესვლის ღილაკით.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'ელფოსტა ან პაროლი არასწორია.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'ეს ელფოსტა უკვე რეგისტრირებულია.';
  }
  if (code === 'auth/weak-password') {
    return 'პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.';
  }
  if (code === 'auth/invalid-email') {
    return 'გთხოვთ, მიუთითოთ სწორი ელფოსტის მისამართი.';
  }
  if (code === 'auth/too-many-requests') {
    return 'ძალიან ბევრი მცდელობა დაფიქსირდა. გთხოვთ, სცადოთ ცოტა მოგვიანებით.';
  }
  if (code === 'auth/network-request-failed') {
    return 'ქსელის კავშირი ვერ დამყარდა. შეამოწმეთ ინტერნეტი.';
  }
  if (message.includes('Firestore Error:') || message.includes('PERMISSION_DENIED') || message.includes('permission-denied')) {
    return 'მონაცემთა ბაზასთან წვდომის შეცდომა დაფიქსირდა. გთხოვთ, სცადოთ ხელახლა.';
  }
  return 'ავტორიზაცია ვერ შესრულდა. გთხოვთ, სცადოთ ხელახლა.';
}

interface AstroContextValue {
  authReady: boolean;
  progressLoading: boolean;
  authSyncError: string | null;
  user: User | null;
  displayName: string;
  role: UserRole | null;
  xp: number;
  level: number;
  completedQuizzes: Record<string, CompletedQuizRecord>;
  earnedAchievements: Record<string, EarnedAchievementRecord>;
  perfectQuiz: boolean;
  vrAttempted: boolean;
  streakDays: number;
  lastDailyDate: string;
  classroomCode: string;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string, role: 'student' | 'teacher') => Promise<void>;
  signInWithGoogle: (preferredRole?: 'student' | 'teacher') => Promise<void>;
  retryAccountSync: () => Promise<void>;
  signOutUser: () => Promise<void>;
  recordQuizCompletion: (params: {
    quizId: string;
    topicId: string;
    score: number;
    maxScore: number;
  }) => Promise<{ earnedXp: number; alreadyCompleted: boolean; newAchievements: AchievementDefinition[] }>;
  recordVrAttempt: () => Promise<{ newAchievements: AchievementDefinition[] }>;
  completeDailyChallenge: (xpReward: number) => Promise<{
    alreadyCompleted: boolean;
    earnedXp: number;
    newStreak: number;
    newAchievements: AchievementDefinition[];
  }>;
  awardBonusXp: (xpAmount: number) => Promise<{ newAchievements: AchievementDefinition[] }>;
  joinClassroom: (code: string) => Promise<{ code: string; name: string; teacherName: string }>;
  leaveClassroom: () => Promise<void>;
  resetProgress: () => Promise<void>;
}

const AstroContext = createContext<AstroContextValue | null>(null);

export function AstroProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [progressLoading, setProgressLoading] = useState(true);
  const [authSyncError, setAuthSyncError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole | null>(null);

  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [completedQuizzes, setCompletedQuizzes] = useState<Record<string, CompletedQuizRecord>>({});
  const [earnedAchievements, setEarnedAchievements] = useState<Record<string, EarnedAchievementRecord>>({});
  const [perfectQuiz, setPerfectQuiz] = useState(false);
  const [vrAttempted, setVrAttempted] = useState(false);
  const [streakDays, setStreakDays] = useState(0);
  const [lastDailyDate, setLastDailyDate] = useState('');
  const [classroomCode, setClassroomCode] = useState('');

  // Coordinates explicit signUp / Google auth so onAuthStateChanged does not double-create docs
  const deferAutoSyncRef = useRef(false);
  const pendingRoleRef = useRef<'student' | 'teacher'>('student');
  const syncChainRef = useRef<Promise<void>>(Promise.resolve());

  const loadGuestIntoState = useCallback(() => {
    const guest = loadGuestStorage();
    setAuthSyncError(null);
    setDisplayName('');
    setRole(null);
    setXp(guest.xp);
    setLevel(guest.level);
    setCompletedQuizzes(guest.completedQuizzes);
    setEarnedAchievements(guest.earnedAchievements);
    setPerfectQuiz(guest.perfectQuiz);
    setVrAttempted(guest.vrAttempted);
    setStreakDays(guest.streakDays);
    setLastDailyDate(guest.lastDailyDate);
    setClassroomCode('');
    setProgressLoading(false);
  }, []);

  const runSerializedSync = useCallback(
    (
      firebaseUser: User,
      options?: { preferredRole?: 'student' | 'teacher'; preferredName?: string; rethrow?: boolean }
    ) => {
      const task = syncChainRef.current.then(async () => {
        setProgressLoading(true);
        setAuthSyncError(null);
        const uid = firebaseUser.uid;
        const cleanPreferredName = options?.preferredName?.trim().slice(0, 100);
        const fallbackName = (
          cleanPreferredName ||
          firebaseUser.displayName?.trim() ||
          firebaseUser.email?.split('@')[0] ||
          'მოსწავლე'
        ).slice(0, 100);
        const initialRole = options?.preferredRole ?? pendingRoleRef.current ?? 'student';

        try {
          const roleRef = doc(db, 'user_roles', uid);
          const progressRef = doc(db, 'user_progress', uid);
          const leaderboardRef = doc(db, 'leaderboard', uid);

          let roleSnap;
          try {
            roleSnap = await getDoc(roleRef);
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, `user_roles/${uid}`);
          }

          let progressSnap;
          try {
            progressSnap = await getDoc(progressRef);
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, `user_progress/${uid}`);
          }

          let resolvedRole: UserRole = initialRole;
          if (roleSnap.exists()) {
            const rawRole = roleSnap.data().role;
            if (rawRole === 'student' || rawRole === 'teacher' || rawRole === 'admin') {
              resolvedRole = rawRole;
            }
          }

          let currentXp = 0;
          let currentLevel = 1;
          let currentDisplayName = fallbackName;
          let currentPerfect = false;
          let currentVr = false;
          let currentStreak = 0;
          let currentLastDaily = '';
          let currentClassroomCode = '';

          if (!roleSnap.exists() || !progressSnap.exists()) {
            const batch = writeBatch(db);
            if (!roleSnap.exists()) {
              batch.set(roleRef, {
                userId: uid,
                role: initialRole,
                createdAt: serverTimestamp(),
              });
            }
            if (!progressSnap.exists()) {
              batch.set(progressRef, {
                userId: uid,
                displayName: fallbackName,
                xp: 0,
                level: 1,
                completedCount: 0,
                perfectQuiz: false,
                vrAttempted: false,
                streakDays: 0,
                lastDailyDate: '',
                classroomCode: '',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              batch.set(leaderboardRef, {
                displayName: fallbackName,
                xp: 0,
                level: 1,
                updatedAt: serverTimestamp(),
              });
            }
            try {
              await batch.commit();
            } catch (error) {
              handleFirestoreError(error, OperationType.WRITE, `user_progress/${uid}`);
            }
          }

          if (progressSnap.exists()) {
            const data = progressSnap.data();
            currentXp = typeof data.xp === 'number' ? data.xp : 0;
            currentLevel = typeof data.level === 'number' ? data.level : calculateLevel(currentXp);
            currentDisplayName =
              typeof data.displayName === 'string' && data.displayName.trim()
                ? data.displayName
                : fallbackName;
            currentPerfect = Boolean(data.perfectQuiz);
            currentVr = Boolean(data.vrAttempted);
            currentStreak =
              typeof data.streakDays === 'number' && data.streakDays >= 0
                ? Math.floor(data.streakDays)
                : 0;
            currentLastDaily = typeof data.lastDailyDate === 'string' ? data.lastDailyDate : '';
            currentClassroomCode = typeof data.classroomCode === 'string' ? data.classroomCode : '';
          }

          const quizzesMap: Record<string, CompletedQuizRecord> = {};
          try {
            const qSnap = await getDocs(
              query(collection(db, 'completed_quizzes'), where('userId', '==', uid))
            );
            qSnap.forEach((docSnap) => {
              const d = docSnap.data();
              if (typeof d.quizId === 'string') {
                quizzesMap[d.quizId] = {
                  quizId: d.quizId,
                  topicId: String(d.topicId ?? ''),
                  score: Number(d.score ?? 0),
                  maxScore: Number(d.maxScore ?? 5),
                  completedAt: d.completedAt?.toDate
                    ? d.completedAt.toDate().toISOString()
                    : new Date().toISOString(),
                };
              }
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.LIST, 'completed_quizzes');
          }

          const achMap: Record<string, EarnedAchievementRecord> = {};
          try {
            const aSnap = await getDocs(
              query(collection(db, 'user_achievements'), where('userId', '==', uid))
            );
            aSnap.forEach((docSnap) => {
              const d = docSnap.data();
              if (typeof d.achievementId === 'string') {
                achMap[d.achievementId] = {
                  achievementId: d.achievementId,
                  earnedAt: d.earnedAt?.toDate
                    ? d.earnedAt.toDate().toISOString()
                    : new Date().toISOString(),
                };
              }
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.LIST, 'user_achievements');
          }

          setRole(resolvedRole);
          setDisplayName(currentDisplayName);
          setXp(currentXp);
          setLevel(currentLevel);
          setCompletedQuizzes(quizzesMap);
          setEarnedAchievements(achMap);
          setPerfectQuiz(currentPerfect);
          setVrAttempted(currentVr);
          setStreakDays(currentStreak);
          setLastDailyDate(currentLastDaily);
          setClassroomCode(currentClassroomCode);
        } catch (err) {
          setAuthSyncError('მონაცემთა ბაზასთან სინქრონიზაცია ვერ მოხერხდა. სცადეთ ხელახლა.');
          if (options?.rethrow) {
            throw err;
          }
        } finally {
          setProgressLoading(false);
        }
      });

      syncChainRef.current = task.catch(() => {
        // Keep queue alive for subsequent sync attempts
      });
      return task;
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        if (!deferAutoSyncRef.current) {
          void runSerializedSync(firebaseUser);
        }
      } else {
        loadGuestIntoState();
      }
    });
    return () => unsubscribe();
  }, [loadGuestIntoState, runSerializedSync]);

  const signIn = useCallback(async (email: string, password: string) => {
    pendingRoleRef.current = 'student';
    deferAutoSyncRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      deferAutoSyncRef.current = false;
      await runSerializedSync(cred.user, { rethrow: true });
    } finally {
      deferAutoSyncRef.current = false;
    }
  }, [runSerializedSync]);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string, selectedRole: 'student' | 'teacher') => {
      const cleanName = fullName.trim().slice(0, 100);
      pendingRoleRef.current = selectedRole;
      deferAutoSyncRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: cleanName });
        deferAutoSyncRef.current = false;
        await runSerializedSync(cred.user, {
          preferredRole: selectedRole,
          preferredName: cleanName,
          rethrow: true,
        });
      } finally {
        deferAutoSyncRef.current = false;
      }
    },
    [runSerializedSync]
  );

  const signInWithGoogle = useCallback(
    async (preferredRole: 'student' | 'teacher' = 'student') => {
      pendingRoleRef.current = preferredRole;
      deferAutoSyncRef.current = true;
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        deferAutoSyncRef.current = false;
        await runSerializedSync(cred.user, {
          preferredRole,
          preferredName: cred.user.displayName ?? undefined,
          rethrow: true,
        });
      } finally {
        deferAutoSyncRef.current = false;
      }
    },
    [runSerializedSync]
  );

  const retryAccountSync = useCallback(async () => {
    if (!auth.currentUser) return;
    await runSerializedSync(auth.currentUser);
  }, [runSerializedSync]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const awardEligibleAchievements = useCallback(
    async (params: {
      uid: string | null;
      startingXp: number;
      completedCount: number;
      isPerfect: boolean;
      isVr: boolean;
      currentEarned: Record<string, EarnedAchievementRecord>;
    }): Promise<{
      finalXp: number;
      finalLevel: number;
      updatedEarned: Record<string, EarnedAchievementRecord>;
      newlyUnlocked: AchievementDefinition[];
    }> => {
      let runningXp = params.startingXp;
      let runningLevel = calculateLevel(runningXp);
      const updatedEarned = { ...params.currentEarned };
      const newlyUnlocked: AchievementDefinition[] = [];

      // Multi-pass so XP rewards can cascade to XP/level milestones cleanly
      let changed = true;
      let guard = 0;
      while (changed && guard < 10) {
        changed = false;
        guard += 1;
        for (const ach of ACHIEVEMENTS_CATALOG) {
          if (updatedEarned[ach.id]) continue;
          const ok = checkAchievementCondition(ach, {
            xp: runningXp,
            level: runningLevel,
            completedCount: params.completedCount,
            perfectQuiz: params.isPerfect,
            vrAttempted: params.isVr,
          });
          if (!ok) continue;

          runningXp = Math.min(5000, runningXp + ach.xpReward);
          runningLevel = calculateLevel(runningXp);

          if (params.uid) {
            const uid = params.uid;
            const batch = writeBatch(db);
            batch.update(doc(db, 'user_progress', uid), {
              xp: runningXp,
              level: runningLevel,
              completedCount: params.completedCount,
              perfectQuiz: params.isPerfect,
              vrAttempted: params.isVr,
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'leaderboard', uid), {
              displayName: (displayName || 'მოსწავლე').slice(0, 100),
              xp: runningXp,
              level: runningLevel,
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'user_achievements', `${uid}_${ach.id}`), {
              userId: uid,
              achievementId: ach.id,
              earnedAt: serverTimestamp(),
            });
            try {
              await batch.commit();
            } catch (error) {
              handleFirestoreError(error, OperationType.WRITE, `user_achievements/${uid}_${ach.id}`);
            }
          }

          updatedEarned[ach.id] = {
            achievementId: ach.id,
            earnedAt: new Date().toISOString(),
          };
          newlyUnlocked.push(ach);
          changed = true;
        }
      }

      return {
        finalXp: runningXp,
        finalLevel: runningLevel,
        updatedEarned,
        newlyUnlocked,
      };
    },
    [displayName]
  );

  const recordQuizCompletion = useCallback(
    async ({
      quizId,
      topicId,
      score,
      maxScore,
    }: {
      quizId: string;
      topicId: string;
      score: number;
      maxScore: number;
    }) => {
      const clampedScore = Math.max(0, Math.min(maxScore, Math.floor(score)));
      const alreadyCompleted = Boolean(completedQuizzes[quizId]);
      const earnedXp = alreadyCompleted ? 0 : Math.floor((clampedScore / maxScore) * 50);

      if (alreadyCompleted) {
        return {
          earnedXp: 0,
          alreadyCompleted: true,
          newAchievements: [],
        };
      }

      const nextQuizRecord: CompletedQuizRecord = {
        quizId,
        topicId,
        score: clampedScore,
        maxScore,
        completedAt: new Date().toISOString(),
      };
      const nextCompletedMap = {
        ...completedQuizzes,
        [quizId]: nextQuizRecord,
      };
      const nextCompletedCount = Object.keys(nextCompletedMap).length;
      const nextPerfect = perfectQuiz || clampedScore === maxScore;
      const baseXp = Math.min(5000, xp + earnedXp);
      const baseLevel = calculateLevel(baseXp);

      if (user) {
        const uid = user.uid;
        const batch = writeBatch(db);
        batch.set(doc(db, 'completed_quizzes', `${uid}_${quizId}`), {
          userId: uid,
          quizId,
          topicId,
          score: clampedScore,
          maxScore,
          completedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'user_progress', uid), {
          xp: baseXp,
          level: baseLevel,
          completedCount: nextCompletedCount,
          perfectQuiz: nextPerfect,
          vrAttempted,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'leaderboard', uid), {
          displayName: (displayName || user.displayName || 'მოსწავლე').slice(0, 100),
          xp: baseXp,
          level: baseLevel,
          updatedAt: serverTimestamp(),
        });
        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `completed_quizzes/${uid}_${quizId}`);
        }
      }

      const achResult = await awardEligibleAchievements({
        uid: user ? user.uid : null,
        startingXp: baseXp,
        completedCount: nextCompletedCount,
        isPerfect: nextPerfect,
        isVr: vrAttempted,
        currentEarned: earnedAchievements,
      });

      setCompletedQuizzes(nextCompletedMap);
      setPerfectQuiz(nextPerfect);
      setXp(achResult.finalXp);
      setLevel(achResult.finalLevel);
      setEarnedAchievements(achResult.updatedEarned);

      if (!user) {
        saveGuestStorage({
          xp: achResult.finalXp,
          level: achResult.finalLevel,
          completedQuizzes: nextCompletedMap,
          earnedAchievements: achResult.updatedEarned,
          perfectQuiz: nextPerfect,
          vrAttempted,
          streakDays,
          lastDailyDate,
        });
      }

      return {
        earnedXp,
        alreadyCompleted: false,
        newAchievements: achResult.newlyUnlocked,
      };
    },
    [awardEligibleAchievements, completedQuizzes, displayName, earnedAchievements, lastDailyDate, perfectQuiz, streakDays, user, vrAttempted, xp]
  );

  const recordVrAttempt = useCallback(async () => {
    if (vrAttempted) {
      return { newAchievements: [] };
    }

    const nextCompletedCount = Object.keys(completedQuizzes).length;

    if (user) {
      const uid = user.uid;
      const batch = writeBatch(db);
      batch.update(doc(db, 'user_progress', uid), {
        vrAttempted: true,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `user_progress/${uid}`);
      }
    }

    const achResult = await awardEligibleAchievements({
      uid: user ? user.uid : null,
      startingXp: xp,
      completedCount: nextCompletedCount,
      isPerfect: perfectQuiz,
      isVr: true,
      currentEarned: earnedAchievements,
    });

    setVrAttempted(true);
    setXp(achResult.finalXp);
    setLevel(achResult.finalLevel);
    setEarnedAchievements(achResult.updatedEarned);

    if (!user) {
      saveGuestStorage({
        xp: achResult.finalXp,
        level: achResult.finalLevel,
        completedQuizzes,
        earnedAchievements: achResult.updatedEarned,
        perfectQuiz,
        vrAttempted: true,
        streakDays,
        lastDailyDate,
      });
    }

    return { newAchievements: achResult.newlyUnlocked };
  }, [awardEligibleAchievements, completedQuizzes, earnedAchievements, lastDailyDate, perfectQuiz, streakDays, user, vrAttempted, xp]);

  const completeDailyChallenge = useCallback(
    async (xpReward: number) => {
      const todayKey = getLocalDateKey();
      if (lastDailyDate === todayKey) {
        return {
          alreadyCompleted: true,
          earnedXp: 0,
          newStreak: streakDays,
          newAchievements: [],
        };
      }

      const yesterdayKey = getYesterdayDateKey();
      const nextStreak = lastDailyDate === yesterdayKey ? streakDays + 1 : 1;
      const safeReward = Math.max(5, Math.min(100, Math.floor(xpReward)));
      const nextXp = Math.min(5000, xp + safeReward);
      const nextLevel = calculateLevel(nextXp);
      const completedCount = Object.keys(completedQuizzes).length;

      if (user) {
        const uid = user.uid;
        const batch = writeBatch(db);
        batch.update(doc(db, 'user_progress', uid), {
          xp: nextXp,
          level: nextLevel,
          streakDays: nextStreak,
          lastDailyDate: todayKey,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'leaderboard', uid), {
          displayName: (displayName || user.displayName || 'მოსწავლე').slice(0, 100),
          xp: nextXp,
          level: nextLevel,
          updatedAt: serverTimestamp(),
        });
        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `user_progress/${uid}`);
        }
      }

      const achResult = await awardEligibleAchievements({
        uid: user ? user.uid : null,
        startingXp: nextXp,
        completedCount,
        isPerfect: perfectQuiz,
        isVr: vrAttempted,
        currentEarned: earnedAchievements,
      });

      setStreakDays(nextStreak);
      setLastDailyDate(todayKey);
      setXp(achResult.finalXp);
      setLevel(achResult.finalLevel);
      setEarnedAchievements(achResult.updatedEarned);

      if (!user) {
        saveGuestStorage({
          xp: achResult.finalXp,
          level: achResult.finalLevel,
          completedQuizzes,
          earnedAchievements: achResult.updatedEarned,
          perfectQuiz,
          vrAttempted,
          streakDays: nextStreak,
          lastDailyDate: todayKey,
        });
      }

      return {
        alreadyCompleted: false,
        earnedXp: safeReward,
        newStreak: nextStreak,
        newAchievements: achResult.newlyUnlocked,
      };
    },
    [awardEligibleAchievements, completedQuizzes, displayName, earnedAchievements, lastDailyDate, perfectQuiz, streakDays, user, vrAttempted, xp]
  );

  const awardBonusXp = useCallback(
    async (xpAmount: number) => {
      const safeAmount = Math.max(0, Math.min(50, Math.floor(xpAmount)));
      if (safeAmount === 0) return { newAchievements: [] };

      const nextXp = Math.min(5000, xp + safeAmount);
      const nextLevel = calculateLevel(nextXp);
      const completedCount = Object.keys(completedQuizzes).length;

      if (user) {
        const uid = user.uid;
        const batch = writeBatch(db);
        batch.update(doc(db, 'user_progress', uid), {
          xp: nextXp,
          level: nextLevel,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'leaderboard', uid), {
          displayName: (displayName || user.displayName || 'მოსწავლე').slice(0, 100),
          xp: nextXp,
          level: nextLevel,
          updatedAt: serverTimestamp(),
        });
        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `user_progress/${uid}`);
        }
      }

      const achResult = await awardEligibleAchievements({
        uid: user ? user.uid : null,
        startingXp: nextXp,
        completedCount,
        isPerfect: perfectQuiz,
        isVr: vrAttempted,
        currentEarned: earnedAchievements,
      });

      setXp(achResult.finalXp);
      setLevel(achResult.finalLevel);
      setEarnedAchievements(achResult.updatedEarned);

      if (!user) {
        saveGuestStorage({
          xp: achResult.finalXp,
          level: achResult.finalLevel,
          completedQuizzes,
          earnedAchievements: achResult.updatedEarned,
          perfectQuiz,
          vrAttempted,
          streakDays,
          lastDailyDate,
        });
      }

      return { newAchievements: achResult.newlyUnlocked };
    },
    [awardEligibleAchievements, completedQuizzes, displayName, earnedAchievements, lastDailyDate, perfectQuiz, streakDays, user, vrAttempted, xp]
  );

  const joinClassroom = useCallback(
    async (rawCode: string) => {
      if (!user) {
        throw new Error('კლასში გასაწევრიანებლად გთხოვთ შეხვიდეთ ანგარიშში.');
      }
      const cleanCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleanCode.length < 4 || cleanCode.length > 12) {
        throw new Error('კლასის კოდი უნდა შედგებოდეს 4-დან 12-მდე სიმბოლოსგან.');
      }

      const classRef = doc(db, 'classrooms', cleanCode);
      const classSnap = await getDoc(classRef);
      if (!classSnap.exists()) {
        throw new Error('მითითებული კოდით კლასი ვერ მოიძებნა.');
      }

      const classData = classSnap.data();
      const batch = writeBatch(db);
      batch.update(doc(db, 'user_progress', user.uid), {
        classroomCode: cleanCode,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `user_progress/${user.uid}`);
      }

      setClassroomCode(cleanCode);
      return {
        code: cleanCode,
        name: String(classData.name ?? cleanCode),
        teacherName: String(classData.teacherName ?? 'მასწავლებელი'),
      };
    },
    [user]
  );

  const leaveClassroom = useCallback(async () => {
    if (!user) return;
    const batch = writeBatch(db);
    batch.update(doc(db, 'user_progress', user.uid), {
      classroomCode: '',
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `user_progress/${user.uid}`);
    }
    setClassroomCode('');
  }, [user]);

  const resetProgress = useCallback(async () => {
    if (user) {
      const uid = user.uid;
      const batch = writeBatch(db);

      try {
        const qSnap = await getDocs(
          query(collection(db, 'completed_quizzes'), where('userId', '==', uid))
        );
        qSnap.forEach((d) => batch.delete(d.ref));

        const aSnap = await getDocs(
          query(collection(db, 'user_achievements'), where('userId', '==', uid))
        );
        aSnap.forEach((d) => batch.delete(d.ref));

        batch.update(doc(db, 'user_progress', uid), {
          xp: 0,
          level: 1,
          completedCount: 0,
          perfectQuiz: false,
          vrAttempted: false,
          streakDays: 0,
          lastDailyDate: '',
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'leaderboard', uid), {
          displayName: (displayName || user.displayName || 'მოსწავლე').slice(0, 100),
          xp: 0,
          level: 1,
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `user_progress/${uid}`);
      }
    } else {
      saveGuestStorage({ ...DEFAULT_GUEST_STORAGE });
    }

    setXp(0);
    setLevel(1);
    setCompletedQuizzes({});
    setEarnedAchievements({});
    setPerfectQuiz(false);
    setVrAttempted(false);
    setStreakDays(0);
    setLastDailyDate('');
  }, [displayName, user]);

  const value = useMemo<AstroContextValue>(
    () => ({
      authReady,
      progressLoading,
      authSyncError,
      user,
      displayName,
      role,
      xp,
      level,
      completedQuizzes,
      earnedAchievements,
      perfectQuiz,
      vrAttempted,
      streakDays,
      lastDailyDate,
      classroomCode,
      signIn,
      signUp,
      signInWithGoogle,
      retryAccountSync,
      signOutUser,
      recordQuizCompletion,
      recordVrAttempt,
      completeDailyChallenge,
      awardBonusXp,
      joinClassroom,
      leaveClassroom,
      resetProgress,
    }),
    [
      authReady,
      authSyncError,
      awardBonusXp,
      classroomCode,
      completeDailyChallenge,
      completedQuizzes,
      displayName,
      earnedAchievements,
      joinClassroom,
      lastDailyDate,
      leaveClassroom,
      level,
      perfectQuiz,
      progressLoading,
      recordQuizCompletion,
      recordVrAttempt,
      resetProgress,
      retryAccountSync,
      role,
      signIn,
      signInWithGoogle,
      signOutUser,
      signUp,
      streakDays,
      user,
      vrAttempted,
      xp,
    ]
  );

  return <AstroContext.Provider value={value}>{children}</AstroContext.Provider>;
}

export function useAstro() {
  const ctx = useContext(AstroContext);
  if (!ctx) {
    throw new Error('useAstro must be used inside AstroProvider');
  }
  return ctx;
}
