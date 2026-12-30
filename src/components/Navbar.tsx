import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LogOut, Menu, Search, User as UserIcon, X } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { cn, getCosmicRank } from '../lib/utils';
import { BrandLogo } from './BrandLogo';
import { ASTRO_EASE } from './MotionPrimitives';
import { ThemeToggle } from './ThemeToggle';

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

  // On the home page the bar is see-through glass while it lies over the hero photo.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const overHero = location.pathname === '/' && !scrolled;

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
      <header className="fixed top-2 sm:top-4 inset-x-0 z-40 px-2 sm:px-4 pointer-events-none">
        <div
          className={cn(
            'pointer-events-auto mx-auto max-w-[1400px] h-16 lg:h-[76px] pl-4 pr-2.5 sm:px-6 flex items-center justify-between gap-4 rounded-[1.5rem] border transition-colors duration-200',
            overHero ? 'theme-dark bg-panel/55 border-brand/35' : 'bg-bg border-line'
          )}
        >
          {/* Left: Brand */}
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-2xl py-1"
            aria-label="AstroBrain მთავარი გვერდი"
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Center: Desktop Navigation with sliding active indicator */}
          <nav
            className="hidden xl:flex items-center gap-0.5"
            aria-label="მთავარი ნავიგაცია"
          >
            {DESKTOP_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative px-3 py-2.5 text-sm font-semibold whitespace-nowrap rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    active ? 'text-ink' : 'text-ink/80 hover:text-ink'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="astro-nav-underline"
                      transition={{ duration: 0.25, ease: ASTRO_EASE }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-raise"
                    />
                  )}
                  <span className="relative">{item.label}</span>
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
              className="h-11 w-11 inline-flex items-center justify-center gap-2.5 rounded-full bg-card hover:bg-raise text-mute hover:text-ink transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Search className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>

            <ThemeToggle />

            <div className="hidden sm:flex items-center gap-2.5">
              {user ? (
                <>
                  <span className="hidden min-[1400px]:inline-flex items-center px-4 h-11 rounded-full bg-card text-sm font-semibold tabular-nums whitespace-nowrap">
                    {xp} XP
                  </span>
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setAccountOpen((prev) => !prev)}
                      aria-expanded={accountOpen}
                      aria-haspopup="menu"
                      className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-card hover:bg-raise text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <UserIcon className="w-4 h-4 text-link shrink-0" />
                      <span className="max-w-[130px] truncate xl:max-[1399px]:sr-only">{displayName || 'ანგარიში'}</span>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 text-mute shrink-0 transition-transform duration-200',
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
                          className="absolute right-0 mt-2 w-56 rounded-3xl bg-card border border-line shadow-xl p-2 z-50 origin-top-right"
                        >
                          <div className="px-4 py-2 text-xs text-link font-medium border-b border-line">
                            {getCosmicRank(xp).title}
                          </div>
                          <Link
                            to="/profile"
                            role="menuitem"
                            className="block px-4 py-2.5 rounded-xl text-sm text-ink hover:bg-raise transition-colors"
                          >
                            ჩემი პროფილი
                          </Link>
                          <Link
                            to="/achievements"
                            role="menuitem"
                            className="block px-4 py-2.5 rounded-xl text-sm text-ink hover:bg-raise transition-colors"
                          >
                            მიღწევები
                          </Link>
                          <Link
                            to="/space-news"
                            role="menuitem"
                            className="block px-4 py-2.5 rounded-xl text-sm text-ink hover:bg-raise transition-colors"
                          >
                            კოსმოსური სიახლეები
                          </Link>
                          {canSeeTeacher && (
                            <Link
                              to="/teacher"
                              role="menuitem"
                              className="block px-4 py-2.5 rounded-xl text-sm text-ink hover:bg-raise transition-colors"
                            >
                              მასწავლებლის პანელი
                            </Link>
                          )}
                          <div className="my-1 border-t border-line" />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleSignOut}
                            className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-mute hover:text-ink hover:bg-raise inline-flex items-center gap-2 transition-colors cursor-pointer"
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
                  className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-brand hover:bg-brand-dark text-sm font-semibold text-white whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  შესვლა
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="მენიუს გახსნა"
              className="xl:hidden w-11 h-11 inline-flex items-center justify-center rounded-full bg-card hover:bg-raise text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Animated Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/70"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              aria-label="მობილური მენიუ"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.26, ease: ASTRO_EASE }}
              className="fixed top-0 left-0 bottom-0 w-80 max-w-[88vw] bg-bg flex flex-col justify-between p-5 overflow-y-auto"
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
                    className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-mute hover:text-ink hover:bg-card cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {user && (
                  <div className="p-3.5 rounded-2xl bg-card border border-line space-y-1">
                    <p className="text-sm font-semibold text-ink truncate">
                      {displayName || 'მოსწავლე'}
                    </p>
                    <p className="text-xs text-link font-medium tabular-nums">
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
                          'px-4 py-3 rounded-2xl text-lg font-medium transition-colors',
                          active
                            ? 'bg-raise text-ink'
                            : 'text-mute hover:text-ink hover:bg-card'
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
                      'px-4 py-3 rounded-2xl text-lg font-medium transition-colors',
                      isActive('/profile')
                        ? 'bg-raise text-ink'
                        : 'text-mute hover:text-ink hover:bg-card'
                    )}
                  >
                    ჩემი პროფილი
                  </Link>
                  {canSeeTeacher && (
                    <Link
                      to="/teacher"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'px-4 py-3 rounded-2xl text-lg font-medium transition-colors',
                        isActive('/teacher')
                          ? 'bg-raise text-ink'
                          : 'text-mute hover:text-ink hover:bg-card'
                      )}
                    >
                      მასწავლებლის პანელი
                    </Link>
                  )}
                </nav>
              </div>

              <div className="pt-4 border-t border-line">
                {user ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-card border border-line text-sm font-medium text-ink hover:border-line cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>გასვლა</span>
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-brand hover:bg-brand-dark text-sm font-medium text-white"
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
