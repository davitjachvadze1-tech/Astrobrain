import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { ASTRO_EASE } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { SpaceGuideChat } from './components/SpaceGuideChat';
import { AstroProvider } from './context/AstroContext';
import { AchievementsPage } from './pages/AchievementsPage';
import { AstronautPage } from './pages/AstronautPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LearnPage } from './pages/LearnPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage } from './pages/QuizPage';
import { SkyMapPage } from './pages/SkyMapPage';
import { SolarSystemPage } from './pages/SolarSystemPage';
import { SpaceNewsPage } from './pages/SpaceNewsPage';
import { TeacherPage } from './pages/TeacherPage';
import { VrGalleryPage } from './pages/VrGalleryPage';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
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
    <div className="min-h-screen flex flex-col bg-[#050816] text-[#F5F7FF]">
      <ScrollToTop />
      {!isAuthRoute && <Navbar onOpenSearch={() => setSearchOpen(true)} />}

      <main className={isAuthRoute ? 'flex-1' : 'flex-1 pt-16 lg:pt-20'}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: ASTRO_EASE }}
          >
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
          </motion.div>
        </AnimatePresence>
      </main>

      {showFooter && <Footer />}
      {!isAuthRoute && !isQuizTopicActive && <SpaceGuideChat />}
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
