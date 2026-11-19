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
            className="relative w-full max-w-xl bg-[#0D152B] border border-[rgba(100,130,255,0.28)] rounded-[8px] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[rgba(100,130,255,0.18)]">
              <Search className="w-5 h-5 text-[#3478F6] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="მოძებნე გაკვეთილი (მაგ. მარსი, გალაქტიკები, შავი ხვრელები)..."
                aria-label="მოძებნე გაკვეთილი"
                className="w-full bg-transparent text-sm sm:text-base text-[#F5F7FF] placeholder-[#A4AEC4]/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="ძიების დახურვა"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-[#0A1022] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
              {results.length === 0 ? (
                <div className="py-10 text-center space-y-1.5">
                  <p className="text-sm font-medium text-[#F5F7FF]">შედეგი ვერ მოიძებნა</p>
                  <p className="text-xs text-[#A4AEC4]">
                    სცადე სხვა საძიებო სიტყვა ასტრონომიის კურსებიდან.
                  </p>
                </div>
              ) : (
                results.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleSelect(topic.id)}
                    className="w-full flex items-center gap-3.5 p-2.5 rounded-[6px] hover:bg-[#0A1022] text-left transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6]"
                  >
                    <SpaceImage
                      src={topic.image}
                      alt={topic.title}
                      className="w-16 h-11 rounded-[6px] shrink-0 border border-[rgba(100,130,255,0.18)]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#F5F7FF] truncate">
                        {topic.title}
                      </p>
                      <p className="text-xs text-[#A4AEC4] truncate">{topic.description}</p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#A4AEC4] group-hover:text-[#3478F6] group-hover:translate-x-0.5 shrink-0 transition-all"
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
