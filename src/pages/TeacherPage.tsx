import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { motion } from 'motion/react';
import {
  BookOpen,
  Check,
  ClipboardPlus,
  Copy,
  GraduationCap,
  Loader2,
  Plus,
  School,
  Search,
  ShieldAlert,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { ASTRO_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { db } from '../lib/firebase';
import { calculateLevel } from '../lib/utils';

interface StudentProgressRow {
  id: string;
  displayName: string;
  xp: number;
  level: number;
  completedCount: number;
  classroomCode: string;
}

interface ClassroomItem {
  code: string;
  name: string;
  teacherId: string;
  teacherName: string;
}

interface TeacherAssignment {
  id: string;
  classCode: string;
  title: string;
  question: string;
  xpReward: number;
}

function generateClassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function TeacherPage() {
  const { authReady, progressLoading, user, displayName, role } = useAstro();
  const isAuthorized = Boolean(user && (role === 'teacher' || role === 'admin'));

  const [students, setStudents] = useState<StudentProgressRow[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomItem[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [submissionCounts, setSubmissionCounts] = useState<Record<string, number>>({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Create Classroom form state
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState(() => generateClassCode());
  const [creatingClass, setCreatingClass] = useState(false);
  const [classMessage, setClassMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Create Assignment form state
  const [targetClassCode, setTargetClassCode] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignQuestion, setAssignQuestion] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [xpReward, setXpReward] = useState(25);
  const [creatingAssignment, setCreatingAssignment] = useState(false);
  const [assignmentFeedback, setAssignmentFeedback] = useState<string | null>(null);

  const fetchTeacherDashboard = useCallback(async () => {
    if (!isAuthorized || !user) return;
    setLoading(true);
    setError(null);
    try {
      const q = query(collection(db, 'user_progress'), orderBy('xp', 'desc'));
      const snap = await getDocs(q);
      const list: StudentProgressRow[] = snap.docs
        .map((docSnap) => {
          const data = docSnap.data();
          const xpVal = typeof data.xp === 'number' && data.xp >= 0 ? Math.floor(data.xp) : 0;
          const levelVal =
            typeof data.level === 'number' && data.level >= 1
              ? Math.floor(data.level)
              : calculateLevel(xpVal);
          const completedVal =
            typeof data.completedCount === 'number' && data.completedCount >= 0
              ? Math.floor(data.completedCount)
              : 0;
          const rawName = typeof data.displayName === 'string' ? data.displayName.trim() : '';

          return {
            id: docSnap.id,
            displayName: rawName || 'მოსწავლე',
            xp: xpVal,
            level: levelVal,
            completedCount: completedVal,
            classroomCode: typeof data.classroomCode === 'string' ? data.classroomCode : '',
          };
        })
        .sort((a, b) => b.xp - a.xp);
      setStudents(list);

      // Load teacher classrooms
      const cSnap = await getDocs(
        query(collection(db, 'classrooms'), where('teacherId', '==', user.uid))
      );
      const cList: ClassroomItem[] = cSnap.docs.map((d) => {
        const data = d.data();
        return {
          code: String(data.code ?? d.id),
          name: String(data.name ?? d.id),
          teacherId: String(data.teacherId ?? ''),
          teacherName: String(data.teacherName ?? ''),
        };
      });
      setClassrooms(cList);
      if (cList.length > 0 && !targetClassCode) {
        setTargetClassCode(cList[0].code);
      }

      // Load assignments across teacher's classrooms
      const allAssigns: TeacherAssignment[] = [];
      for (const cls of cList) {
        const aSnap = await getDocs(
          query(
            collection(db, 'classrooms', cls.code, 'assignments'),
            where('teacherId', '==', user.uid)
          )
        );
        aSnap.docs.forEach((d) => {
          const data = d.data();
          allAssigns.push({
            id: d.id,
            classCode: cls.code,
            title: String(data.title ?? ''),
            question: String(data.question ?? ''),
            xpReward: Number(data.xpReward ?? 20),
          });
        });
      }
      setAssignments(allAssigns);

      // Load submission counts
      const subSnap = await getDocs(
        query(collection(db, 'classroom_submissions'), where('teacherId', '==', user.uid))
      );
      const counts: Record<string, number> = {};
      subSnap.forEach((d) => {
        const aid = d.data().assignmentId;
        if (typeof aid === 'string') {
          counts[aid] = (counts[aid] ?? 0) + 1;
        }
      });
      setSubmissionCounts(counts);
    } catch {
      setError('მასწავლებლის პანელის მონაცემების ჩატვირთვა ვერ მოხერხდა.');
    } finally {
      setLoading(false);
    }
  }, [isAuthorized, targetClassCode, user]);

  useEffect(() => {
    if (authReady && !progressLoading && isAuthorized) {
      void fetchTeacherDashboard();
    }
  }, [authReady, progressLoading, isAuthorized, fetchTeacherDashboard]);

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || creatingClass) return;
    const cleanName = newClassName.trim().slice(0, 80);
    const cleanCode = newClassCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cleanName || cleanCode.length < 4 || cleanCode.length > 12) {
      setClassMessage('შეიყვანეთ კლასის სახელი და 4-დან 12 სიმბოლომდე კოდი (ლათინური ასოები და ციფრები).');
      return;
    }

    setCreatingClass(true);
    setClassMessage(null);
    try {
      const teacherLabel = (displayName || user.displayName || 'მასწავლებელი').slice(0, 100);
      await setDoc(doc(db, 'classrooms', cleanCode), {
        code: cleanCode,
        name: cleanName,
        teacherId: user.uid,
        teacherName: teacherLabel,
        createdAt: serverTimestamp(),
      });
      setClassrooms((prev) => [
        ...prev,
        { code: cleanCode, name: cleanName, teacherId: user.uid, teacherName: teacherLabel },
      ]);
      setTargetClassCode(cleanCode);
      setNewClassName('');
      setNewClassCode(generateClassCode());
      setClassMessage(`კლასი "${cleanName}" კოდით ${cleanCode} შეიქმნა!`);
    } catch {
      setClassMessage('კლასის შექმნა ვერ მოხერხდა. შესაძლოა ეს კოდი უკვე დაკავებულია.');
    } finally {
      setCreatingClass(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || creatingAssignment || !targetClassCode) return;
    const title = assignTitle.trim().slice(0, 100);
    const question = assignQuestion.trim().slice(0, 300);
    const options = [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()];
    if (!title || !question || options.some((o) => !o)) {
      setAssignmentFeedback('შეავსეთ დავალების სათაური, შეკითხვა და ოთხივე სავარაუდო პასუხი.');
      return;
    }

    setCreatingAssignment(true);
    setAssignmentFeedback(null);
    const assignmentId = `assign_${Date.now()}`;
    try {
      await setDoc(doc(db, 'classrooms', targetClassCode, 'assignments', assignmentId), {
        classCode: targetClassCode,
        teacherId: user.uid,
        title,
        question,
        options,
        correctIndex,
        xpReward: Math.max(10, Math.min(50, Math.floor(xpReward))),
        isPublished: true,
        createdAt: serverTimestamp(),
      });
      setAssignments((prev) => [
        { id: assignmentId, classCode: targetClassCode, title, question, xpReward },
        ...prev,
      ]);
      setAssignTitle('');
      setAssignQuestion('');
      setOpt0('');
      setOpt1('');
      setOpt2('');
      setOpt3('');
      setAssignmentFeedback('დავალება წარმატებით გამოქვეყნდა კლასში!');
    } catch {
      setAssignmentFeedback('დავალების დამატება ვერ მოხერხდა.');
    } finally {
      setCreatingAssignment(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch = !q || s.displayName.toLowerCase().includes(q);
      const matchesClass =
        selectedClassFilter === 'ALL' || s.classroomCode === selectedClassFilter;
      return matchesSearch && matchesClass;
    });
  }, [searchTerm, selectedClassFilter, students]);

  const stats = useMemo(() => {
    const count = filteredStudents.length;
    const totalXp = filteredStudents.reduce((acc, s) => acc + s.xp, 0);
    const totalQuizzes = filteredStudents.reduce((acc, s) => acc + s.completedCount, 0);
    const avgLevel =
      count > 0
        ? (filteredStudents.reduce((acc, s) => acc + s.level, 0) / count).toFixed(1)
        : '0.0';
    return { count, totalXp, avgLevel, totalQuizzes };
  }, [filteredStudents]);

  if (!authReady || (user && progressLoading)) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-3 text-[#A4AEC4]">
        <Loader2 className="w-7 h-7 animate-spin text-[#3478F6]" aria-hidden="true" />
        <p className="text-sm">უფლებების შემოწმება მიმდინარეობს...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="max-w-[700px] mx-auto px-4 sm:px-6 py-16">
        <Reveal>
          <div className="astro-surface p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-[8px] bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6 text-amber-400" aria-hidden="true" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F7FF]">
              ეს გვერდი ხელმისაწვდომია მხოლოდ მასწავლებლებისთვის
            </h1>
            <p className="text-sm text-[#A4AEC4]">
              მოსწავლეების საერთო პროგრესისა და სტატისტიკის სანახავად საჭიროა მასწავლებლის ანგარიშით შესვლა.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center justify-center h-10 px-5 rounded-[6px] border border-[rgba(100,130,255,0.24)] text-sm font-medium text-[#F5F7FF] hover:bg-[#0A1022] transition-colors"
              >
                მთავარ გვერდზე დაბრუნება
              </Link>
              {!user && (
                <Link
                  to="/auth"
                  className="inline-flex items-center justify-center h-10 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-sm font-medium text-white transition-colors"
                >
                  შესვლა
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <Reveal className="space-y-2 border-b border-[rgba(100,130,255,0.16)] pb-6">
        <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-[#3478F6]">
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
          <span>მასწავლებლის პანელი</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
          კლასები, დავალებები და პროგრესი
        </h1>
        <p className="text-sm sm:text-base text-[#A4AEC4]">
          შექმენი ვირტუალური კლასი, გაუზიარე მოსწავლეებს მოწვევის კოდი და თვალი ადევნე მათ მიღწევებს
        </p>
      </Reveal>

      {/* Classrooms & Custom Assignment Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Classroom & Existing Class Codes */}
        <section className="astro-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[rgba(100,130,255,0.14)] pb-3">
            <School className="w-5 h-5 text-[#3478F6]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#F5F7FF]">ჩემი კლასები</h2>
          </div>

          <form onSubmit={(e) => void handleCreateClassroom(e)} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="მაგ: მე-7 კლასი ასტრონომია"
                maxLength={80}
                className="sm:col-span-2 h-10 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/60 focus:outline-none focus:border-[#3478F6]"
              />
              <input
                type="text"
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                placeholder="კოდი (6 სიმბ.)"
                maxLength={12}
                className="h-10 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm font-mono text-[#F5F7FF] uppercase focus:outline-none focus:border-[#3478F6]"
              />
            </div>

            <button
              type="submit"
              disabled={creatingClass}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-xs sm:text-sm font-medium disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>კლასის შექმნა</span>
            </button>
            {classMessage && <p className="text-xs text-[#A4AEC4]">{classMessage}</p>}
          </form>

          {classrooms.length > 0 && (
            <ul className="space-y-2 pt-2 border-t border-[rgba(100,130,255,0.14)]">
              {classrooms.map((cls) => (
                <li
                  key={cls.code}
                  className="p-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F5F7FF] truncate">{cls.name}</p>
                    <p className="text-xs text-[#3478F6] font-mono">კოდი: {cls.code}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(cls.code)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] bg-[#0D152B] border border-[rgba(100,130,255,0.24)] text-xs text-[#A4AEC4] hover:text-[#F5F7FF] cursor-pointer shrink-0"
                  >
                    {copiedCode === cls.code ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <span>კოპირებულია</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>კოპირება</span>
                      </>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Create Custom Assignment */}
        <section className="astro-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[rgba(100,130,255,0.14)] pb-3">
            <ClipboardPlus className="w-5 h-5 text-[#8957F5]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#F5F7FF]">დავალების შექმნა კლასისთვის</h2>
          </div>

          {classrooms.length === 0 ? (
            <p className="text-sm text-[#A4AEC4]">
              დავალების გამოსაქვეყნებლად ჯერ შექმენი მინიმუმ ერთი კლასი.
            </p>
          ) : (
            <form onSubmit={(e) => void handleCreateAssignment(e)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={targetClassCode}
                  onChange={(e) => setTargetClassCode(e.target.value)}
                  className="h-10 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm text-[#F5F7FF]"
                >
                  {classrooms.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="დავალების სათაური"
                  maxLength={100}
                  className="h-10 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm text-[#F5F7FF]"
                />
              </div>

              <input
                type="text"
                value={assignQuestion}
                onChange={(e) => setAssignQuestion(e.target.value)}
                placeholder="დავალების შეკითხვა"
                maxLength={300}
                className="w-full h-10 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm text-[#F5F7FF]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={opt0}
                  onChange={(e) => setOpt0(e.target.value)}
                  placeholder="ვარიანტი 1"
                  maxLength={140}
                  className="h-9 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.2)] text-xs text-[#F5F7FF]"
                />
                <input
                  type="text"
                  value={opt1}
                  onChange={(e) => setOpt1(e.target.value)}
                  placeholder="ვარიანტი 2"
                  maxLength={140}
                  className="h-9 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.2)] text-xs text-[#F5F7FF]"
                />
                <input
                  type="text"
                  value={opt2}
                  onChange={(e) => setOpt2(e.target.value)}
                  placeholder="ვარიანტი 3"
                  maxLength={140}
                  className="h-9 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.2)] text-xs text-[#F5F7FF]"
                />
                <input
                  type="text"
                  value={opt3}
                  onChange={(e) => setOpt3(e.target.value)}
                  placeholder="ვარიანტი 4"
                  maxLength={140}
                  className="h-9 px-3 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.2)] text-xs text-[#F5F7FF]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3 text-xs text-[#A4AEC4]">
                  <label className="flex items-center gap-1.5">
                    <span>სწორი პასუხი:</span>
                    <select
                      value={correctIndex}
                      onChange={(e) => setCorrectIndex(Number(e.target.value))}
                      className="h-8 px-2 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-[#F5F7FF]"
                    >
                      <option value={0}>ვარიანტი 1</option>
                      <option value={1}>ვარიანტი 2</option>
                      <option value={2}>ვარიანტი 3</option>
                      <option value={3}>ვარიანტი 4</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>XP:</span>
                    <input
                      type="number"
                      min={10}
                      max={50}
                      value={xpReward}
                      onChange={(e) => setXpReward(Number(e.target.value))}
                      className="w-16 h-8 px-2 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-[#F5F7FF] tabular-nums"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={creatingAssignment}
                  className="h-9 px-4 rounded-[6px] bg-[#8957F5] hover:bg-[#7746e0] text-white text-xs font-medium disabled:opacity-60 cursor-pointer"
                >
                  გამოქვეყნება
                </button>
              </div>
              {assignmentFeedback && (
                <p className="text-xs text-[#A4AEC4]">{assignmentFeedback}</p>
              )}
            </form>
          )}

          {assignments.length > 0 && (
            <div className="pt-2 border-t border-[rgba(100,130,255,0.14)] space-y-2">
              <p className="text-xs font-semibold text-[#A4AEC4]">გამოქვეყნებული დავალებები</p>
              <ul className="space-y-1.5">
                {assignments.slice(0, 4).map((a) => (
                  <li
                    key={a.id}
                    className="text-xs flex items-center justify-between gap-2 p-2.5 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.14)]"
                  >
                    <span className="text-[#F5F7FF] truncate">
                      [{a.classCode}] {a.title}
                    </span>
                    <span className="text-[#3478F6] shrink-0 tabular-nums">
                      შესრულდა: {submissionCounts[a.id] ?? 0}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* 4 KPI Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-[#A4AEC4]">
              <Users className="w-4 h-4 text-[#3478F6]" aria-hidden="true" />
              <span>მოსწავლეების რაოდენობა</span>
            </div>
            <p className="text-2xl font-bold text-[#F5F7FF] tabular-nums">{stats.count}</p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-[#A4AEC4]">
              <Zap className="w-4 h-4 text-[#3478F6]" aria-hidden="true" />
              <span>სულ XP</span>
            </div>
            <p className="text-2xl font-bold text-[#F5F7FF] tabular-nums">{stats.totalXp}</p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-[#A4AEC4]">
              <TrendingUp className="w-4 h-4 text-[#8957F5]" aria-hidden="true" />
              <span>საშუალო დონე</span>
            </div>
            <p className="text-2xl font-bold text-[#F5F7FF] tabular-nums">{stats.avgLevel}</p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="astro-surface astro-card-hover p-5 space-y-1.5 h-full">
            <div className="flex items-center gap-2 text-xs text-[#A4AEC4]">
              <BookOpen className="w-4 h-4 text-[#3478F6]" aria-hidden="true" />
              <span>დასრულებული ქვიზები</span>
            </div>
            <p className="text-2xl font-bold text-[#F5F7FF] tabular-nums">
              {stats.totalQuizzes}
            </p>
          </div>
        </StaggerItem>
      </StaggerGrid>

      {/* Search & Classroom Filter */}
      <Reveal delay={0.04} className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            className="w-4 h-4 text-[#A4AEC4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="მოძებნე მოსწავლე სახელით..."
            aria-label="მოსწავლის ძიება სახელით"
            className="w-full h-11 pl-10 pr-4 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/60 focus:outline-none focus:border-[#3478F6] transition-colors"
          />
        </div>

        {classrooms.length > 0 && (
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
            aria-label="კლასით გაფილტვრა"
            className="h-11 px-4 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-sm text-[#F5F7FF]"
          >
            <option value="ALL">ყველა მოსწავლე</option>
            {classrooms.map((c) => (
              <option key={c.code} value={c.code}>
                კლასი: {c.name} ({c.code})
              </option>
            ))}
          </select>
        )}
      </Reveal>

      {/* Table */}
      {loading ? (
        <div className="astro-surface p-12 flex flex-col items-center justify-center gap-3 text-[#A4AEC4]">
          <Loader2 className="w-7 h-7 animate-spin text-[#3478F6]" aria-hidden="true" />
          <p className="text-sm">მონაცემები იტვირთება...</p>
        </div>
      ) : error ? (
        <Reveal>
          <div className="astro-surface p-8 text-center space-y-4">
            <p className="text-sm text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => void fetchTeacherDashboard()}
              className="inline-flex items-center justify-center h-10 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium cursor-pointer"
            >
              ხელახლა ცდა
            </button>
          </div>
        </Reveal>
      ) : filteredStudents.length === 0 ? (
        <Reveal>
          <div className="astro-surface p-10 text-center text-sm text-[#A4AEC4]">
            {searchTerm.trim() || selectedClassFilter !== 'ALL'
              ? 'მითითებული ფილტრით მოსწავლე ვერ მოიძებნა.'
              : 'მოსწავლეების მონაცემები ჯერ არ არის.'}
          </div>
        </Reveal>
      ) : (
        <Reveal delay={0.08} className="astro-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[rgba(100,130,255,0.18)] bg-[#0A1022] text-xs font-semibold text-[#A4AEC4]">
                  <th className="py-3.5 px-4 sm:px-5 w-20">ადგილი</th>
                  <th className="py-3.5 px-4 sm:px-5">მოსწავლე</th>
                  <th className="py-3.5 px-4 sm:px-5">კლასი</th>
                  <th className="py-3.5 px-4 sm:px-5 text-right">დონე</th>
                  <th className="py-3.5 px-4 sm:px-5 text-right">XP</th>
                  <th className="py-3.5 px-4 sm:px-5 text-right">ქვიზები</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(100,130,255,0.12)]">
                {filteredStudents.map((student, idx) => (
                  <motion.tr
                    key={student.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.02, 0.3),
                      ease: ASTRO_EASE,
                    }}
                    className="hover:bg-[#0A1022]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-5 text-sm font-semibold text-[#A4AEC4] tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-sm sm:text-base font-medium text-[#F5F7FF]">
                      {student.displayName}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-xs font-mono text-[#A4AEC4]">
                      {student.classroomCode || 'არაა მიბმული'}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right text-sm text-[#A4AEC4] tabular-nums">
                      {student.level}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right text-sm font-semibold text-[#3478F6] tabular-nums">
                      {student.xp}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right text-sm text-[#F5F7FF] tabular-nums">
                      {student.completedCount} / 10
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      )}
    </div>
  );
}
