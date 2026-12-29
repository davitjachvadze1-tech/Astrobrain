import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, GraduationCap, Loader2, User as UserIcon } from 'lucide-react';
import { mapAuthErrorToGeorgian, useAstro } from '../context/AstroContext';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggle } from '../components/ThemeToggle';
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
    <div className="min-h-screen grid lg:grid-cols-[1.15fr_1fr] gap-2 p-2 sm:p-4">
      <div className="theme-dark relative hidden lg:flex items-end overflow-hidden rounded-[2rem] bg-bg">
        <img
          src="/src/assets/images/home_course_astronaut_1795097095656.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-[43%_center]"
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg/90 to-transparent" />
        <p className="relative p-12 title-lg max-w-xl">სწავლა გართობასთან ერთად</p>
      </div>

      <div className="flex flex-col px-3 sm:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="დაბრუნება AstroBrain მთავარ გვერდზე" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <BrandLogo />
          </Link>
          <ThemeToggle />
        </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: ASTRO_EASE }}
        className="w-full max-w-md m-auto py-10 space-y-6"
      >
        {/* Mode Switch */}
        <div className="relative grid grid-cols-2 gap-1 p-1 rounded-full bg-card">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={cn(
              'relative z-10 h-11 rounded-full text-sm font-semibold transition-colors cursor-pointer',
              mode === 'login' ? 'text-white' : 'text-mute hover:text-ink'
            )}
          >
            {mode === 'login' && (
              <motion.span
                layoutId="auth-mode-pill"
                transition={{ duration: 0.25, ease: ASTRO_EASE }}
                className="absolute inset-0 -z-10 rounded-full bg-brand"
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
              'relative z-10 h-11 rounded-full text-sm font-semibold transition-colors cursor-pointer',
              mode === 'register' ? 'text-white' : 'text-mute hover:text-ink'
            )}
          >
            {mode === 'register' && (
              <motion.span
                layoutId="auth-mode-pill"
                transition={{ duration: 0.25, ease: ASTRO_EASE }}
                className="absolute inset-0 -z-10 rounded-full bg-brand"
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
            className="space-y-3"
          >
            <h1 className="text-4xl leading-tight font-semibold">
              {mode === 'login' ? 'შედი შენს ანგარიშში' : 'შექმენი ანგარიში'}
            </h1>
            <p className="text-sm text-mute">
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
              <span className="block text-sm font-semibold">აირჩიე როლი</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRoleChoice('student')}
                  className={cn(
                    'h-11 px-2 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap',
                    roleChoice === 'student'
                      ? 'bg-raise border-brand text-ink'
                      : 'bg-card border-transparent text-mute hover:text-ink'
                  )}
                >
                  <UserIcon className="w-4 h-4 shrink-0 text-link" aria-hidden="true" />
                  <span>მოსწავლე</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoleChoice('teacher')}
                  className={cn(
                    'h-11 px-2 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap',
                    roleChoice === 'teacher'
                      ? 'bg-raise border-brand text-ink'
                      : 'bg-card border-transparent text-mute hover:text-ink'
                  )}
                >
                  <GraduationCap className="w-4 h-4 shrink-0 text-link" aria-hidden="true" />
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
          className="btn btn-soft w-full disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {googleSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin text-link" aria-hidden="true" />
          ) : (
            <GoogleLogoIcon />
          )}
          <span>
            {mode === 'login' ? 'Google-ით შესვლა' : 'Google-ით რეგისტრაცია'}
          </span>
        </button>

        <div className="relative flex items-center gap-3">
          <span className="flex-1 h-px bg-line" aria-hidden="true" />
          <span className="text-xs text-mute">ან ელფოსტით</span>
          <span className="flex-1 h-px bg-line" aria-hidden="true" />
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
                <label htmlFor="auth-fullname" className="block text-sm font-semibold">
                  სახელი და გვარი
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="მაგ. ნინო ბერიძე"
                  className="w-full h-13 px-4 rounded-2xl bg-card border border-line text-base text-ink placeholder-mute focus:outline-none focus:border-brand transition-colors"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-sm font-semibold">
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
              className="w-full h-13 px-4 rounded-2xl bg-card border border-line text-base text-ink placeholder-mute focus:outline-none focus:border-brand transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-sm font-semibold">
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
                className="w-full h-13 pl-4 pr-13 rounded-2xl bg-card border border-line text-base text-ink placeholder-mute focus:outline-none focus:border-brand transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-full text-mute hover:text-ink cursor-pointer"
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
                className="p-4 rounded-2xl bg-bad/10 text-sm text-bad leading-relaxed"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={submitting || googleSubmitting}
            className="btn btn-main w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{mode === 'login' ? 'ელფოსტით შესვლა' : 'ელფოსტით რეგისტრაცია'}</span>
          </button>
        </form>
      </motion.div>
      </div>
    </div>
  );
}
