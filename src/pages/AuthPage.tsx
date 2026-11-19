import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, GraduationCap, Loader2, User as UserIcon } from 'lucide-react';
import { mapAuthErrorToGeorgian, useAstro } from '../context/AstroContext';
import { BrandLogo } from '../components/BrandLogo';
import { ASTRO_EASE } from '../components/MotionPrimitives';
import { cn } from '../lib/utils';

function GoogleLogoIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.04c1.94 0 3.51.68 4.6 1.72l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.61l4 3.1C6.24 6.83 8.88 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.87 3c2.26-2.09 3.55-5.17 3.55-8.82z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29c-.24-.71-.38-1.48-.38-2.29s.14-1.58.38-2.29l-4-3.1A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.87-3c-1.08.72-2.45 1.16-4.07 1.16-3.12 0-5.76-1.79-6.72-4.67l-4 3.1C3.26 21.31 7.31 24 12 24z"
      />
    </svg>
  );
}

export function AuthPage() {
  const { authReady, user, signIn, signUp, signInWithGoogle } = useAstro();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [roleChoice, setRoleChoice] = useState<'student' | 'teacher'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && user) {
      navigate('/', { replace: true });
    }
  }, [authReady, user, navigate]);

  const handleGoogleAuth = async () => {
    if (submitting || googleSubmitting) return;
    setError(null);
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle(mode === 'register' ? roleChoice : 'student');
      navigate('/', { replace: true });
    } catch (err) {
      setError(mapAuthErrorToGeorgian(err));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || googleSubmitting) return;
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('გთხოვთ, შეიყვანოთ ელფოსტა.');
      return;
    }
    if (password.length < 6) {
      setError('პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setError('გთხოვთ, შეიყვანოთ სახელი და გვარი.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(cleanEmail, password);
      } else {
        await signUp(fullName.trim(), cleanEmail, password, roleChoice);
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(mapAuthErrorToGeorgian(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen starfield-bg bg-[#050816] flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: ASTRO_EASE }}
        className="mb-8"
      >
        <Link to="/" aria-label="დაბრუნება AstroBrain მთავარ გვერდზე">
          <BrandLogo size="lg" />
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.06, ease: ASTRO_EASE }}
        className="w-full max-w-md astro-surface p-6 sm:p-8 space-y-5"
      >
        {/* Mode Switch */}
        <div className="relative grid grid-cols-2 gap-1 p-1 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={cn(
              'relative z-10 h-10 rounded-[5px] text-sm font-medium transition-colors cursor-pointer',
              mode === 'login' ? 'text-white' : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
            )}
          >
            {mode === 'login' && (
              <motion.span
                layoutId="auth-mode-pill"
                transition={{ duration: 0.25, ease: ASTRO_EASE }}
                className="absolute inset-0 -z-10 rounded-[5px] bg-[#3478F6]"
                aria-hidden="true"
              />
            )}
            შესვლა
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={cn(
              'relative z-10 h-10 rounded-[5px] text-sm font-medium transition-colors cursor-pointer',
              mode === 'register' ? 'text-white' : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
            )}
          >
            {mode === 'register' && (
              <motion.span
                layoutId="auth-mode-pill"
                transition={{ duration: 0.25, ease: ASTRO_EASE }}
                className="absolute inset-0 -z-10 rounded-[5px] bg-[#3478F6]"
                aria-hidden="true"
              />
            )}
            რეგისტრაცია
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: ASTRO_EASE }}
            className="space-y-1"
          >
            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F7FF]">
              {mode === 'login' ? 'შედი შენს ანგარიშში' : 'შექმენი ანგარიში'}
            </h1>
            <p className="text-sm text-[#A4AEC4]">
              {mode === 'login'
                ? 'შეინახე ქულები, მიღწევები და გააგრძელე სწავლა მონაცემთა ბაზაში.'
                : 'აირჩიე როლი და შეუერთდი ასტრონომიის სასწავლო პლატფორმას.'}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Role choice in register mode applies to both Google & Email registration */}
        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.div
              key="role-selector"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: ASTRO_EASE }}
              className="space-y-2 overflow-hidden"
            >
              <span className="block text-xs font-medium text-[#A4AEC4]">აირჩიე როლი</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRoleChoice('student')}
                  className={cn(
                    'h-11 px-2 rounded-[6px] border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap',
                    roleChoice === 'student'
                      ? 'bg-[#3478F6]/15 border-[#3478F6] text-[#F5F7FF]'
                      : 'bg-[#0A1022] border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF]'
                  )}
                >
                  <UserIcon className="w-4 h-4 shrink-0 text-[#3478F6]" aria-hidden="true" />
                  <span>მოსწავლე</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoleChoice('teacher')}
                  className={cn(
                    'h-11 px-2 rounded-[6px] border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap',
                    roleChoice === 'teacher'
                      ? 'bg-[#3478F6]/15 border-[#3478F6] text-[#F5F7FF]'
                      : 'bg-[#0A1022] border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF]'
                  )}
                >
                  <GraduationCap className="w-4 h-4 shrink-0 text-[#3478F6]" aria-hidden="true" />
                  <span>მასწავლებელი</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Google Auth Button */}
        <button
          type="button"
          onClick={() => void handleGoogleAuth()}
          disabled={submitting || googleSubmitting}
          className="w-full h-11 inline-flex items-center justify-center gap-2.5 rounded-[6px] bg-[#0A1022] hover:bg-[#101935] border border-[rgba(100,130,255,0.32)] hover:border-[#3478F6] text-[#F5F7FF] text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {googleSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#3478F6]" aria-hidden="true" />
          ) : (
            <GoogleLogoIcon />
          )}
          <span>
            {mode === 'login' ? 'Google-ით შესვლა' : 'Google-ით რეგისტრაცია'}
          </span>
        </button>

        <div className="relative flex items-center gap-3">
          <span className="flex-1 h-px bg-[rgba(100,130,255,0.18)]" aria-hidden="true" />
          <span className="text-[11px] uppercase tracking-wider text-[#A4AEC4]">ან ელფოსტით</span>
          <span className="flex-1 h-px bg-[rgba(100,130,255,0.18)]" aria-hidden="true" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence initial={false}>
            {mode === 'register' && (
              <motion.div
                key="register-name-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: ASTRO_EASE }}
                className="space-y-1.5 overflow-hidden"
              >
                <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#A4AEC4]">
                  სახელი და გვარი
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="მაგ. ნინო ბერიძე"
                  className="w-full h-11 px-3.5 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/50 focus:outline-none focus:border-[#3478F6] transition-colors"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#A4AEC4]">
              ელფოსტა
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 px-3.5 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/50 focus:outline-none focus:border-[#3478F6] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#A4AEC4]">
              პაროლი
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="მინიმუმ 6 სიმბოლო"
                className="w-full h-11 pl-3.5 pr-11 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.18)] text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/50 focus:outline-none focus:border-[#3478F6] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-[4px] text-[#A4AEC4] hover:text-[#F5F7FF] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: ASTRO_EASE }}
                role="alert"
                className="p-3.5 rounded-[6px] bg-red-500/10 border border-red-500/35 text-xs sm:text-sm text-red-300 leading-relaxed"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={submitting || googleSubmitting}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{mode === 'login' ? 'ელფოსტით შესვლა' : 'ელფოსტით რეგისტრაცია'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}
