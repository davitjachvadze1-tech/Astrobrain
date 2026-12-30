import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Send, X } from 'lucide-react';
import { BrandMark } from './BrandLogo';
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
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="chat-trigger"
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            whileHover={{ y: -2, scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.2, ease: ASTRO_EASE }}
            onClick={() => setOpen(true)}
            title="Astrobrain · კოსმოსის გიდი"
            aria-label="გახსენი Astrobrain კოსმოსის გიდი"
            className="group relative w-14 h-14 sm:w-15 sm:h-15 rounded-full bg-brand hover:bg-brand-dark text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <BrandMark mono className="w-8 h-8" />
          </motion.button>
        ) : (
          <motion.section
            key="chat-panel"
            aria-label="Astrobrain კოსმოსის გიდი"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2, ease: ASTRO_EASE }}
            className="w-[calc(100vw-2rem)] sm:w-[390px] h-[540px] max-h-[76vh] bg-bg shadow-2xl border border-line rounded-3xl flex flex-col overflow-hidden origin-bottom-right"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-brand flex items-center justify-center shrink-0">
                  <BrandMark mono className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink leading-tight truncate">
                    Astrobrain
                  </p>
                  <p className="text-xs text-mute leading-tight truncate">
                    კოსმოსის გიდი
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={sending}
                    title="საუბრის თავიდან დაწყება"
                    aria-label="საუბრის თავიდან დაწყება"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-full text-mute hover:text-ink hover:bg-raise disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="ჩატის დახურვა"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-full text-mute hover:text-ink hover:bg-raise transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={listRef} className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: ASTRO_EASE }}
                    className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}
                  >
                    <span className="text-xs text-mute mb-1 px-1.5">
                      {isUser ? 'შენ' : 'Astrobrain'}
                    </span>
                    <div
                      className={cn(
                        'max-w-[88%] px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap',
                        isUser
                          ? 'rounded-2xl rounded-br-sm bg-brand text-white'
                          : 'rounded-2xl rounded-bl-sm bg-card text-ink'
                      )}
                    >
                      {msg.content || (sending ? 'ფიქრობს...' : '')}
                    </div>
                  </motion.div>
                );
              })}

              {showStarterChips && (
                <div className="pt-1 space-y-1.5">
                  <p className="text-xs text-mute px-1">სცადე შეკითხვები:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => void handleSend(question)}
                        className="text-left text-xs px-4 py-2.5 rounded-full bg-card hover:bg-raise text-ink hover:text-ink transition-colors cursor-pointer"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-2xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-bad flex items-center justify-between gap-2.5">
                  <span>{error}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void handleSend(lastFailedPrompt)}
                      className="px-3 py-1.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-bad font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      ხელახლა ცდა
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Rounded Pill Composer */}
            <div className="p-3">
              <div className="flex items-center gap-1.5 p-1 pl-3.5 rounded-full bg-card border border-line focus-within:border-brand transition-colors">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={sending}
                  placeholder="დასვი კითხვა კოსმოსზე..."
                  aria-label="კითხვა კოსმოსის გიდს"
                  className="flex-1 min-w-0 bg-transparent text-sm text-ink placeholder-mute focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={sending || !input.trim()}
                  aria-label="გაგზავნა"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-brand hover:bg-brand-dark text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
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
