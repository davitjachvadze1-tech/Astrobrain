import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { ASTRO_EASE } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { SpaceGuideChat } from './components/SpaceGuideChat';
import { cn } from './lib/utils';
import { AstroProvider } from './context/AstroContext';
import { HomePage } from './pages/HomePage';

// Each page loads on its own, so the first visit does not download the 3D engine.
const AchievementsPage = lazy(() => import('./pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage })));
const AstronautPage = lazy(() => import('./pages/AstronautPage').then((m) => ({ default: m.AstronautPage })));
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })));
const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const QuizPage = lazy(() => import('./pages/QuizPage').then((m) => ({ default: m.QuizPage })));
const SkyMapPage = lazy(() => import('./pages/SkyMapPage').then((m) => ({ default: m.SkyMapPage })));
const SolarSystemPage = lazy(() => import('./pages/SolarSystemPage').then((m) => ({ default: m.SolarSystemPage })));
const SpaceNewsPage = lazy(() => import('./pages/SpaceNewsPage').then((m) => ({ default: m.SpaceNewsPage })));
const TeacherPage = lazy(() => import('./pages/TeacherPage').then((m) => ({ default: m.TeacherPage })));
const VrGalleryPage = lazy(() => import('./pages/VrGalleryPage').then((m) => ({ default: m.VrGalleryPage })));

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}

const KNOWN_FOOTER_PATHS = new Set([
  '/',
  '/learn',
  '/solar-system',
  '/sky-map',
  '/vr-gallery',
  '/leaderboard',
  '/achievements',
  '/space-news',
  '/teacher',
]);

function AppShell() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  const isAuthRoute = location.pathname === '/auth';
  const searchParams = new URLSearchParams(location.search);
  const isQuizTopicActive =
    location.pathname === '/quiz' && Boolean(searchParams.get('topic'));

  const showFooter =
    !isAuthRoute &&
    !isQuizTopicActive &&
    location.pathname !== '/profile' &&
    (KNOWN_FOOTER_PATHS.has(location.pathname) ||
      location.pathname === '/quiz' ||
      location.pathname.startsWith('/astronaut/'));

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <ScrollToTop />
      {!isAuthRoute && <Navbar onOpenSearch={() => setSearchOpen(true)} />}

      <main className={isAuthRoute ? 'flex-1' : cn('flex-1', location.pathname !== '/' && 'pt-20 lg:pt-24')}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: ASTRO_EASE }}
          >
            <Suspense fallback={<div className="min-h-screen" />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/solar-system" element={<SolarSystemPage />} />
              <Route path="/sky-map" element={<SkyMapPage />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/vr-gallery" element={<VrGalleryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/teacher" element={<TeacherPage />} />
              <Route path="/astronaut/:id" element={<AstronautPage />} />
              <Route path="/space-news" element={<SpaceNewsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {showFooter && <Footer />}
      {location.pathname === '/' && <SpaceGuideChat />}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <AstroProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </AstroProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
