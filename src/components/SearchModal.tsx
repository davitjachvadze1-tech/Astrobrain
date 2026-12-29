import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { LESSON_TOPICS } from '../data/topics';
import { ASTRO_EASE } from './MotionPrimitives';
import { SpaceImage } from './SpaceImage';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery('');
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return LESSON_TOPICS;
    return LESSON_TOPICS.filter(
      (topic) =>
        topic.title.toLowerCase().includes(trimmed) ||
        topic.description.toLowerCase().includes(trimmed)
    );
  }, [query]);

  const handleSelect = (topicId: string) => {
    onClose();
    navigate(`/learn?course=${topicId}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="სასწავლო კურსების ძიება"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: ASTRO_EASE }}
            className="relative w-full max-w-2xl bg-bg border border-line rounded-[2rem] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 pl-6 pr-3 py-3 border-b border-line">
              <Search className="w-5 h-5 text-link shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="მოძებნე გაკვეთილი (მაგ. მარსი, გალაქტიკები, შავი ხვრელები)..."
                aria-label="მოძებნე გაკვეთილი"
                className="w-full bg-transparent text-sm sm:text-base text-ink placeholder-mute focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="ძიების დახურვა"
                className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-mute hover:text-ink hover:bg-panel cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
              {results.length === 0 ? (
                <div className="py-10 text-center space-y-1.5">
                  <p className="text-sm font-medium text-ink">შედეგი ვერ მოიძებნა</p>
                  <p className="text-xs text-mute">
                    სცადე სხვა საძიებო სიტყვა ასტრონომიის კურსებიდან.
                  </p>
                </div>
              ) : (
                results.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleSelect(topic.id)}
                    className="w-full flex items-center gap-3.5 p-3 rounded-2xl hover:bg-card text-left transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <SpaceImage
                      src={topic.image}
                      alt={topic.title}
                      className="w-20 h-14 rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold text-ink truncate">
                        {topic.title}
                      </p>
                      <p className="text-xs text-mute truncate">{topic.description}</p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-mute group-hover:text-link group-hover:translate-x-0.5 shrink-0 transition-all"
                      aria-hidden="true"
                    />
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
