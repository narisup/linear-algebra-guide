import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, Loader2, MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { LectureData, UnitData } from '../types/curriculum';
import {
  askProfessorTutor,
  getApiKeySource,
  subscribeApiKeyChanges,
} from '../services/geminiService';
import { RichMath } from './MathTex';

interface ChatTurn {
  id: string;
  role: 'user' | 'prof';
  text: string;
}

interface AskProfDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  lecture: LectureData;
  unit: UnitData;
  activeStageLabel: string;
}

export const AskProfDrawer: React.FC<AskProfDrawerProps> = ({
  isOpen,
  onClose,
  onOpenSettings,
  lecture,
  unit,
  activeStageLabel,
}) => {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keySource, setKeySource] = useState<'local' | 'env' | 'none'>(() => getApiKeySource());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeApiKeyChanges(() => setKeySource(getApiKeySource()));
  }, []);

  useEffect(() => {
    setMessages([]);
    setError(null);
    setInput('');
  }, [lecture.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  if (!isOpen) return null;

  const hasKey = keySource !== 'none';

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    if (!hasKey) {
      setError('MISSING_API_KEY');
      return;
    }

    const priorTurns = messages.map((m) => ({ role: m.role, text: m.text }));
    setError(null);
    setInput('');
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userTurn]);
    setLoading(true);

    try {
      const res = await askProfessorTutor({
        question: trimmed,
        history: priorTurns,
        context: {
          unitNumber: unit.number,
          unitTitle: unit.title,
          lectureTitle: lecture.title,
          numberLabel: lecture.numberLabel,
          sectionRef: lecture.sectionRef,
          activeStageLabel,
          formulas: lecture.quickFormulas,
          examTraps: lecture.stage2Theory.examRadar.map((t) => `${t.trapTitle}: ${t.detail}`),
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `p-${Date.now()}`,
          role: 'prof',
          text: res.reply,
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />

      <aside
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <MessageSquare className="h-4 w-4" style={{ color: 'var(--accent-text)' }} />
              <span className="text-sm font-semibold">AI Tutor</span>
              <button
                type="button"
                onClick={onOpenSettings}
                className="rounded border px-2 py-0.5 text-[10px] font-medium transition"
                style={
                  hasKey
                    ? {
                        backgroundColor: 'var(--ok-soft)',
                        borderColor: 'var(--ok-border)',
                        color: 'var(--ok-text)',
                      }
                    : {
                        backgroundColor: 'var(--gold-soft)',
                        borderColor: 'var(--gold-border)',
                        color: 'var(--gold-text)',
                      }
                }
              >
                {hasKey ? 'Key Configured' : 'Add Key in Settings'}
              </button>
            </div>
            <p className="mt-1 truncate text-xs" style={{ color: 'var(--text-muted)' }}>
              {lecture.numberLabel} · {activeStageLabel}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                title="Clear conversation"
                className="rounded border p-1.5"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1.5"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Close AI Tutor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chat Body */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {messages.length === 0 && (
            <div className="space-y-4">
              <div
                className="rounded-lg border border-l-2 p-4 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  borderLeftColor: 'var(--accent)',
                  color: 'var(--text-secondary)',
                }}
              >
                <div className="mb-1 font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Topic Q&amp;A · {lecture.title}
                </div>
                <p>
                  Ask about geometric intuition, step-by-step algebra, or common conceptual pitfalls for this topic. Math renders inline with KaTeX.
                </p>
              </div>

              <div className="space-y-2">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Suggested Questions
                </div>
                <div className="space-y-2">
                  {lecture.aiStarterPrompts.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendPrompt(chip)}
                      className="flex w-full items-start gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs transition hover:border-[var(--accent-border)]"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <span className="min-w-0 flex-1">
                        <RichMath text={chip} inline />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className="max-w-[92%] rounded-lg border px-4 py-3 text-xs leading-relaxed"
                style={
                  m.role === 'user'
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-border)',
                        color: 'var(--text-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {m.role === 'prof' && (
                  <div
                    className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    AI Tutor
                  </div>
                )}
                <RichMath text={m.text} />
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: 'var(--accent-text)' }} />
                <span>Thinking...</span>
              </div>
            </div>
          )}

          {error && (
            <div
              className="rounded-lg border p-3.5 text-xs"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold-border)',
                color: 'var(--text-primary)',
              }}
            >
              {error === 'MISSING_API_KEY' ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>Add your Gemini API key in Settings to use the AI Tutor.</span>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="inline-flex items-center gap-1.5 rounded border px-3 py-1 font-medium text-white"
                    style={{ backgroundColor: 'var(--accent)', borderColor: 'var(--accent)' }}
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Open Settings
                  </button>
                </div>
              ) : (
                <div>{error}</div>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="border-t p-4"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendPrompt(input);
                }
              }}
              placeholder="Ask about intuition, algebra steps, or pitfalls... (Enter to send)"
              className="min-h-[44px] flex-1 resize-none rounded-md border px-3 py-2 text-xs focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-md px-4 text-xs font-medium text-white transition disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Ask</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
};
