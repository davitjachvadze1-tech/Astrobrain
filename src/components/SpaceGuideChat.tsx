import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Brain, RotateCcw, Send, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { ASTRO_EASE } from './MotionPrimitives';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const INITIAL_GREETING: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  content: 'გამარჯობა! მე ვარ Astrobrain, შენი კოსმოსის გიდი. მკითხე ნებისმიერი კითხვა პლანეტებზე, ვარსკვლავებზე, გალაქტიკებზე ან კოსმოსურ მისიებზე!',
};

const SUGGESTED_QUESTIONS = [
  'როგორ ჩნდება შავი ხვრელი?',
  'რამდენი პლანეტაა მზის სისტემაში?',
  'რა არის ეგზოპლანეტა?',
  'რატომ ანათებენ ვარსკვლავები?',
];

export function SpaceGuideChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const handleReset = () => {
    if (sending) return;
    setMessages([INITIAL_GREETING]);
    setError(null);
    setInput('');
  };

  const handleSend = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    const assistantId = `assistant-${Date.now()}`;
    setMessages([...nextHistory, { id: assistantId, role: 'assistant', content: '' }]);
    if (!overrideText) setInput('');
    setError(null);
    setLastFailedPrompt(null);
    setSending(true);

    try {
      // Exclude initial local greeting so Gemini conversation history starts with user
      const conversationTurns = nextHistory.filter((m) => m.id !== INITIAL_GREETING.id);
      const payloadMessages = conversationTurns.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payloadMessages }),
      });

      if (!response.ok) {
        let errMessage = `კოსმოსის გიდთან დაკავშირება ვერ მოხერხდა (HTTP ${response.status}).`;
        try {
          const rawErr = await response.text();
          const errData = JSON.parse(rawErr) as { error?: string };
          if (errData.error) errMessage = errData.error;
        } catch {
          // Non-JSON response (e.g. serverless gateway error)
        }
        throw new Error(errMessage);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('სტრიმინგის წაკითხვა ვერ მოხერხდა.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      const processSseLine = (rawLine: string) => {
        const clean = rawLine.trim();
        if (!clean.startsWith('data:')) return;
        const jsonStr = clean.slice(5).trim();
        if (!jsonStr) return;
        const parsed = JSON.parse(jsonStr) as { text?: string; error?: string; done?: boolean };
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (parsed.text) {
          accumulated += parsed.text;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
          );
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          buffer += decoder.decode();
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          processSseLine(line);
        }
      }

      if (buffer.trim()) {
        for (const line of buffer.split('\n')) {
          processSseLine(line);
        }
      }

      if (!accumulated.trim()) {
        throw new Error('პასუხის მიღება ვერ მოხერხდა. სცადეთ ხელახლა.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'პასუხის მიღება ვერ მოხერხდა.';
      setError(msg);
      setLastFailedPrompt(trimmed);
      setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.content)));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const showStarterChips = messages.length === 1 && !sending;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="chat-trigger"
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2, ease: ASTRO_EASE }}
            onClick={() => setOpen(true)}
            aria-label="გახსენი Astrobrain კოსმოსის გიდი"
            className="group relative inline-flex items-center gap-3 h-14 pl-2 pr-5 rounded-full bg-[#0A1022]/90 backdrop-blur-xl hover:bg-[#0D152B] text-[#F5F7FF] text-sm font-semibold shadow-[0_14px_40px_rgba(52,120,246,0.34)] border border-[rgba(120,160,255,0.38)] hover:border-[#3478F6] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#3478F6] to-[#6E56CF] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(52,120,246,0.55)]">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-white/30 scale-[1.16] group-hover:scale-[1.24] transition-transform duration-300"
              />
              <Brain className="w-5 h-5 text-white relative z-10" aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap tracking-wide">კოსმოსის გიდი</span>
          </motion.button>
        ) : (
          <motion.section
            key="chat-panel"
            aria-label="Astrobrain კოსმოსის გიდი"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.24, ease: ASTRO_EASE }}
            className="w-[calc(100vw-2rem)] sm:w-[395px] h-[530px] max-h-[80vh] bg-[#0A1022]/95 backdrop-blur-xl border border-[rgba(120,160,255,0.32)] rounded-[28px] shadow-[0_24px_64px_rgba(3,6,20,0.82)] flex flex-col overflow-hidden origin-bottom-right"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#0E1838] via-[#0B132B] to-[#121A3D] border-b border-[rgba(120,160,255,0.18)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#3478F6] to-[#6E56CF] flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(52,120,246,0.45)]">
                  <Brain className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#F5F7FF] leading-tight">Astrobrain</p>
                  <p className="text-xs text-[#A4AEC4] leading-tight">კოსმოსის გიდი</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={sending}
                    title="საუბრის თავიდან დაწყება"
                    aria-label="საუბრის თავიდან დაწყება"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-white/10 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="ჩატის დახურვა"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#A4AEC4] hover:text-[#F5F7FF] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: ASTRO_EASE }}
                    className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}
                  >
                    <span className="text-[11px] text-[#A4AEC4] mb-1 px-2">
                      {isUser ? 'შენ' : 'Astrobrain'}
                    </span>
                    <div
                      className={cn(
                        'max-w-[88%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
                        isUser
                          ? 'rounded-[20px] rounded-br-[6px] bg-gradient-to-br from-[#3478F6] to-[#2563EB] text-white shadow-[0_6px_18px_rgba(52,120,246,0.28)]'
                          : 'rounded-[20px] rounded-bl-[6px] bg-[#111B38] border border-[rgba(120,160,255,0.2)] text-[#F5F7FF]'
                      )}
                    >
                      {msg.content || (sending ? 'ფიქრობს...' : '')}
                    </div>
                  </motion.div>
                );
              })}

              {showStarterChips && (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] text-[#A4AEC4] px-2">სცადე პოპულარული შეკითხვები:</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => void handleSend(question)}
                        className="text-left text-xs px-3.5 py-2 rounded-full bg-[#111B38] hover:bg-[#3478F6]/20 border border-[rgba(120,160,255,0.22)] hover:border-[#3478F6]/60 text-[#CBD5E1] hover:text-[#F5F7FF] transition-colors cursor-pointer"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-2xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-200 flex items-center justify-between gap-3">
                  <span>{error}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void handleSend(lastFailedPrompt)}
                      className="px-3 py-1 rounded-full bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-white font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      ხელახლა ცდა
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Rounded Pill Composer */}
            <div className="p-3.5 bg-[#080E20] border-t border-[rgba(120,160,255,0.16)]">
              <div className="flex items-center gap-2 p-1.5 pl-4 rounded-full bg-[#050816] border border-[rgba(120,160,255,0.22)] focus-within:border-[#3478F6] transition-colors">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={sending}
                  placeholder="დასვი ნებისმიერი კითხვა კოსმოსზე..."
                  aria-label="კითხვა კოსმოსის გიდს"
                  className="flex-1 bg-transparent text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/60 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={sending || !input.trim()}
                  aria-label="გაგზავნა"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-[#3478F6] hover:bg-[#2a67d8] text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 shadow-[0_4px_14px_rgba(52,120,246,0.35)]"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
