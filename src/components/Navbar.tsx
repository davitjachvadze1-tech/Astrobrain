import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LogOut, Menu, Search, User as UserIcon, X } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { cn, getCosmicRank } from '../lib/utils';
import { BrandLogo } from './BrandLogo';
import { ASTRO_EASE } from './MotionPrimitives';

interface NavbarProps {
  onOpenSearch: () => void;
}

const DESKTOP_LINKS = [
  { to: '/', label: 'მთავარი' },
  { to: '/learn', label: 'კურსები' },
  { to: '/solar-system', label: '3D სისტემა' },
  { to: '/sky-map', label: 'ცის რუკა' },
  { to: '/vr-gallery', label: 'VR თამაში' },
  { to: '/leaderboard', label: 'ლიდერბორდი' },
  { to: '/achievements', label: 'მიღწევები' },
];

const MOBILE_LINKS = [
  { to: '/', label: 'მთავარი' },
  { to: '/learn', label: 'კურსები' },
  { to: '/solar-system', label: '3D მზის სისტემა' },
  { to: '/sky-map', label: 'ცის რუკა' },
  { to: '/quiz', label: 'ქვიზები' },
  { to: '/vr-gallery', label: 'VR თამაში' },
  { to: '/space-news', label: 'კოსმოსური სიახლეები' },
  { to: '/leaderboard', label: 'ლიდერბორდი' },
  { to: '/achievements', label: 'მიღწევები' },
];

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { user, displayName, role, xp, signOutUser } = useAstro();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    setMobileOpen(false);
    await signOutUser();
    navigate('/');
  };

  const canSeeTeacher = Boolean(user && (role === 'teacher' || role === 'admin'));

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 h-16 lg:h-20 bg-[#050816]/75 backdrop-blur-lg border-b border-[rgba(100,130,255,0.14)]">
        <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
          {/* Left: Brand */}
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] rounded-[8px] py-1"
            aria-label="AstroBrain მთავარი გვერდი"
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Center: Desktop Navigation with sliding active indicator */}
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-6"
            aria-label="მთავარი ნავიგაცია"
          >
            {DESKTOP_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'relative py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] rounded-[4px]',
                    active
                      ? 'text-[#F5F7FF]'
                      : 'text-[#A4AEC4] hover:text-[#F5F7FF]'
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="astro-nav-underline"
                      transition={{ duration: 0.25, ease: ASTRO_EASE }}
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[#3478F6]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Pill Search Trigger & Outlined Account CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="კურსების ძიება"
              className="h-10 w-10 md:w-40 xl:w-48 md:px-4 inline-flex items-center justify-center md:justify-start gap-2.5 rounded-full border border-[rgba(100,130,255,0.22)] bg-[#0A1022]/85 text-[#A4AEC4] hover:text-[#F5F7FF] hover:border-[#3478F6]/50 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline text-xs truncate">ძებნა...</span>
            </button>

            <div className="hidden lg:flex items-center gap-2.5">
              {user ? (
                <>
                  <span className="hidden xl:inline-flex items-center px-3.5 h-10 rounded-full bg-[#0D152B]/85 border border-[rgba(100,130,255,0.22)] text-xs font-medium text-[#F5F7FF] tabular-nums whitespace-nowrap shrink-0">
                    {xp} XP
                  </span>
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setAccountOpen((prev) => !prev)}
                      aria-expanded={accountOpen}
                      aria-haspopup="menu"
                      className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[#0D152B]/85 border border-[rgba(100,130,255,0.28)] hover:border-[#3478F6]/60 text-sm font-medium text-[#F5F7FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
                    >
                      <UserIcon className="w-4 h-4 text-[#3478F6] shrink-0" />
                      <span className="max-w-[130px] truncate">{displayName || 'ანგარიში'}</span>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 text-[#A4AEC4] shrink-0 transition-transform duration-200',
                          accountOpen && 'rotate-180'
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {accountOpen && (
                        <motion.div
                          role="menu"
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.16, ease: ASTRO_EASE }}
                          className="absolute right-0 mt-2 w-56 rounded-[12px] bg-[#0D152B] border border-[rgba(100,130,255,0.24)] shadow-2xl py-1.5 z-50 origin-top-right"
                        >
                          <div className="px-4 py-2 text-[11px] text-[#3478F6] font-medium border-b border-[rgba(100,130,255,0.14)]">
                            {getCosmicRank(xp).title}
                          </div>
                          <Link
                            to="/profile"
                            role="menuitem"
                            className="block px-4 py-2.5 text-sm text-[#F5F7FF] hover:bg-[#0A1022] transition-colors"
                          >
                            ჩემი პროფილი
                          </Link>
                          <Link
                            to="/achievements"
                            role="menuitem"
                            className="block px-4 py-2.5 text-sm text-[#F5F7FF] hover:bg-[#0A1022] transition-colors"
                          >
                            მიღწევები
                          </Link>
                          <Link
                            to="/space-news"
                            role="menuitem"
                            className="block px-4 py-2.5 text-sm text-[#F5F7FF] hover:bg-[#0A1022] transition-colors"
                          >
                            კოსმოსური სიახლეები
                          </Link>
                          {canSeeTeacher && (
                            <Link
                              to="/teacher"
                              role="menuitem"
                              className="block px-4 py-2.5 text-sm text-[#F5F7FF] hover:bg-[#0A1022] transition-colors"
                            >
                              მასწავლებლის პანელი
                            </Link>
                          )}
                          <div className="my-1 border-t border-[rgba(100,130,255,0.18)]" />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleSignOut}
                            className="w-full text-left px-4 py-2.5 text-sm text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0A1022] inline-flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>გასვლა</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <Link
                  to="/auth"
                  className="inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#0A1022]/70 border border-[rgba(100,130,255,0.38)] hover:border-[#3478F6] hover:bg-[#3478F6]/15 text-sm font-medium text-[#F5F7FF] whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
                >
                  შესვლა
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="მენიუს გახსნა"
              className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-full border border-[rgba(100,130,255,0.22)] bg-[#0A1022] text-[#F5F7FF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Animated Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              aria-label="მობილური მენიუ"
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ duration: 0.26, ease: ASTRO_EASE }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-[#0A1022] border-r border-[rgba(100,130,255,0.18)] flex flex-col justify-between p-5 overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Link to="/" onClick={() => setMobileOpen(false)}>
                    <BrandLogo size="sm" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="მენიუს დახურვა"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-[6px] text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {user && (
                  <div className="p-3.5 rounded-[8px] bg-[#0D152B] border border-[rgba(100,130,255,0.18)] space-y-1">
                    <p className="text-sm font-semibold text-[#F5F7FF] truncate">
                      {displayName || 'მოსწავლე'}
                    </p>
                    <p className="text-xs text-[#3478F6] font-medium tabular-nums">
                      {xp} XP
                    </p>
                  </div>
                )}

                <nav className="flex flex-col space-y-1">
                  {MOBILE_LINKS.map((item) => {
                    const active = isActive(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          'px-3.5 py-2.5 rounded-[6px] text-sm font-medium transition-colors',
                          active
                            ? 'bg-[#3478F6]/15 text-[#3478F6]'
                            : 'text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B]'
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'px-3.5 py-2.5 rounded-[6px] text-sm font-medium transition-colors',
                      isActive('/profile')
                        ? 'bg-[#3478F6]/15 text-[#3478F6]'
                        : 'text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B]'
                    )}
                  >
                    ჩემი პროფილი
                  </Link>
                  {canSeeTeacher && (
                    <Link
                      to="/teacher"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'px-3.5 py-2.5 rounded-[6px] text-sm font-medium transition-colors',
                        isActive('/teacher')
                          ? 'bg-[#3478F6]/15 text-[#3478F6]'
                          : 'text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0D152B]'
                      )}
                    >
                      მასწავლებლის პანელი
                    </Link>
                  )}
                </nav>
              </div>

              <div className="pt-4 border-t border-[rgba(100,130,255,0.18)]">
                {user ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#0D152B] border border-[rgba(100,130,255,0.18)] text-sm font-medium text-[#F5F7FF] hover:border-[rgba(100,130,255,0.36)] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>გასვლა</span>
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="w-full h-11 inline-flex items-center justify-center rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-sm font-medium text-white"
                  >
                    შესვლა / რეგისტრაცია
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
