import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CORE_UNITS, SPECIAL_TOPIC_UNITS, UNITS } from '../data/curriculum';
import {
  PracticePoolItem,
  getQuestionCountByUnit,
  samplePracticeQuestions,
} from '../data/practiceQuestionPool';
import { useSettings } from '../settings/settingsContext';
import { MCQOption } from '../types/curriculum';
import { cleanDisplayTag } from '../utils/citationUtils';
import { recordMissedQuestion } from '../utils/missedQuestionsStore';
import { RichMath } from './MathTex';

interface PracticeQuizViewProps {
  initialUnitIds?: string[];
}

type QuizPhase = 'setup' | 'active' | 'review';
type ReviewFilter = 'all' | 'incorrect' | 'flagged';
type CountChoice = 10 | 15 | 25 | 'all';

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const PracticeQuizView: React.FC<PracticeQuizViewProps> = ({ initialUnitIds }) => {
  const { settings } = useSettings();
  const countsByUnit = useMemo(() => getQuestionCountByUnit(), []);
  const allUnitIds = useMemo(() => UNITS.map((u) => u.id), []);

  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>(() =>
    initialUnitIds && initialUnitIds.length > 0 ? initialUnitIds : allUnitIds
  );
  const [countChoice, setCountChoice] = useState<CountChoice>(15);
  const [isTimed, setIsTimed] = useState(false);
  const [timedMinutes, setTimedMinutes] = useState<number>(45);
  const [customMinsInput, setCustomMinsInput] = useState<string>('45');

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [quizQuestions, setQuizQuestions] = useState<PracticePoolItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, MCQOption['label']>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(2700);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const totalAvailable = useMemo(
    () => selectedUnitIds.reduce((sum, id) => sum + (countsByUnit[id] ?? 0), 0),
    [selectedUnitIds, countsByUnit]
  );

  const effectiveQuestionCount = useMemo(() => {
    if (totalAvailable === 0) return 0;
    if (countChoice === 'all') return totalAvailable;
    return Math.min(countChoice, totalAvailable);
  }, [countChoice, totalAvailable]);

  // Keep auto-scaled default minutes proportional when count changes
  useEffect(() => {
    if (effectiveQuestionCount > 0) {
      const autoMins = Math.min(240, Math.max(10, effectiveQuestionCount * 3));
      setTimedMinutes(autoMins);
      setCustomMinsInput(String(autoMins));
    }
  }, [effectiveQuestionCount]);

  // Timer tick during active quiz
  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (isTimed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setPhase('review');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isTimed]);

  const toggleUnit = (uid: string) => {
    setSelectedUnitIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const startQuiz = () => {
    const sampled = samplePracticeQuestions(selectedUnitIds, countChoice);
    if (sampled.length === 0) return;
    setQuizQuestions(sampled);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setSecondsLeft(timedMinutes * 60);
    setConfirmSubmit(false);
    setReviewFilter('all');
    setPhase('active');
  };

  const totalQ = quizQuestions.length;
  const currentQ = quizQuestions[currentIdx] ?? quizQuestions[0];

  // Keyboard shortcuts during active quiz: A-E / 1-5 select option, ←/→ navigate, F flag
  useEffect(() => {
    if (phase !== 'active' || !currentQ) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(totalQ - 1, i + 1));
        return;
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
        return;
      }

      const upper = e.key.toUpperCase();
      const numIdx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      const matchedOpt =
        numIdx >= 0
          ? currentQ.options[numIdx]
          : currentQ.options.find((o) => o.label === upper);
      if (matchedOpt) {
        e.preventDefault();
        setAnswers((prev) => ({ ...prev, [currentQ.id]: matchedOpt.label }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentQ, totalQ]);

  const answeredCount = useMemo(
    () => quizQuestions.filter((q) => answers[q.id] !== undefined).length,
    [quizQuestions, answers]
  );

  const score = useMemo(
    () => quizQuestions.filter((q) => answers[q.id] === q.correct).length,
    [quizQuestions, answers]
  );

  const finishAndRecordMissed = () => {
    quizQuestions.forEach((q) => {
      const picked = answers[q.id];
      if (picked && picked !== q.correct) {
        const unit = UNITS.find((u) => u.id === q.unitId);
        recordMissedQuestion(q, picked, unit ? `${unit.unitCode}: ${unit.title}` : 'Practice Quiz');
      }
    });
    setPhase('review');
  };

  const unitBreakdown = useMemo(() => {
    return UNITS.map((u) => {
      const qs = quizQuestions.filter((q) => q.unitId === u.id);
      const ok = qs.filter((q) => answers[q.id] === q.correct).length;
      return { unit: u, total: qs.length, correct: ok };
    }).filter((item) => item.total > 0);
  }, [quizQuestions, answers]);

  if (phase === 'setup') {
    const renderUnitToggle = (u: (typeof UNITS)[number]) => {
      const checked = selectedUnitIds.includes(u.id);
      const avail = countsByUnit[u.id] ?? 0;
      return (
        <button
          key={u.id}
          type="button"
          onClick={() => toggleUnit(u.id)}
          className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition"
          style={
            checked
              ? {
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--text-primary)',
                }
              : {
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded border"
              style={
                checked
                  ? {
                      backgroundColor: 'var(--accent)',
                      borderColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }
                  : {
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-strong)',
                    }
              }
            >
              {checked && <Check className="h-3 w-3" />}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold">
                <span className="mr-1.5 font-mono" style={{ color: 'var(--accent-text)' }}>
                  {u.unitCode ?? `Unit ${u.number}`}
                </span>
                {u.title}
              </div>
            </div>
          </div>

          <span
            className="shrink-0 font-mono text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            {avail} Qs
          </span>
        </button>
      );
    };

    return (
      <div className="mx-auto max-w-4xl space-y-8 pb-20">
        <header className="space-y-2 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <h1
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            Practice Quiz Builder
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Select any combination of units, choose your question count, and practice timed or untimed with worked step-by-step solutions.
          </p>
        </header>

        {/* Step 1: Select Units */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                1. Choose Topics
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {selectedUnitIds.length} selected · {totalAvailable} available questions
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedUnitIds(allUnitIds)}
                className="rounded border px-2.5 py-1 font-medium transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedUnitIds([])}
                className="rounded border px-2.5 py-1 font-medium transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {CORE_UNITS.map(renderUnitToggle)}
          </div>

          <div className="space-y-2 pt-1">
            <div
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Special Topics
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SPECIAL_TOPIC_UNITS.map(renderUnitToggle)}
            </div>
          </div>
        </section>

        {/* Step 2: Question Count & Timing */}
        <section
          className="grid gap-6 border-t pt-6 sm:grid-cols-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="space-y-3">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              2. Question Count
            </h2>
            <div className="flex flex-wrap gap-2">
              {([10, 15, 25, 'all'] as CountChoice[]).map((choice) => {
                const active = countChoice === choice;
                const label =
                  choice === 'all' ? `All Selected (${totalAvailable})` : `${choice} Questions`;
                return (
                  <button
                    key={String(choice)}
                    type="button"
                    onClick={() => setCountChoice(choice)}
                    className="rounded-md border px-3.5 py-2 text-xs font-medium transition"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent)',
                            borderColor: 'var(--accent)',
                            color: '#FFFFFF',
                          }
                        : {
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              3. Timing Mode
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setIsTimed(false)}
                className="rounded-md border px-3.5 py-2 text-xs font-medium transition"
                style={
                  !isTimed
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'var(--accent)',
                        color: '#FFFFFF',
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                Untimed Practice
              </button>
              <button
                type="button"
                onClick={() => setIsTimed(true)}
                className="rounded-md border px-3.5 py-2 text-xs font-medium transition"
                style={
                  isTimed
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'var(--accent)',
                        color: '#FFFFFF',
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                Timed Mode
              </button>
            </div>

            {isTimed && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {[30, 45, 60, 90].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setTimedMinutes(m);
                      setCustomMinsInput(String(m));
                    }}
                    className="rounded border px-2.5 py-1 font-mono text-[11px]"
                    style={
                      timedMinutes === m
                        ? {
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent)',
                            color: 'var(--accent-text)',
                          }
                        : {
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {m}m
                  </button>
                ))}
                <label htmlFor="quiz-custom-mins" className="ml-1" style={{ color: 'var(--text-muted)' }}>
                  Custom:
                </label>
                <input
                  id="quiz-custom-mins"
                  type="number"
                  min={1}
                  max={240}
                  value={customMinsInput}
                  onChange={(e) => {
                    setCustomMinsInput(e.target.value);
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val) && val >= 1 && val <= 240) {
                      setTimedMinutes(val);
                    }
                  }}
                  className="w-16 rounded border px-2 py-1 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <span style={{ color: 'var(--text-muted)' }}>min</span>
              </div>
            )}
          </div>
        </section>

        {/* Launch Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-t pt-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Missed answers automatically collect in Missed Questions for review.
          </div>
          <button
            type="button"
            disabled={effectiveQuestionCount === 0}
            onClick={startQuiz}
            className="inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>
              Start Quiz ({effectiveQuestionCount}{' '}
              {effectiveQuestionCount === 1 ? 'Question' : 'Questions'})
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'active' && currentQ) {
    const isLow = isTimed && secondsLeft < 600 && secondsLeft >= 180;
    const isCritical = isTimed && secondsLeft < 180;
    const displayTag = cleanDisplayTag(currentQ.tag, settings.showTextbookRefs);

    return (
      <div className="mx-auto max-w-6xl space-y-5 pb-20">
        {/* Sticky Quiz Bar */}
        <div
          className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 94%, transparent)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div>
            <div
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              Practice Quiz
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Answered{' '}
              <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                {answeredCount}
              </span>{' '}
              / {totalQ}
            </div>
          </div>

          <div
            className="flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-sm font-semibold"
            style={
              isCritical
                ? {
                    backgroundColor: 'var(--err-soft)',
                    borderColor: 'var(--err-border)',
                    color: 'var(--err-text)',
                  }
                : isLow
                ? {
                    backgroundColor: 'var(--gold-soft)',
                    borderColor: 'var(--gold-border)',
                    color: 'var(--gold-text)',
                  }
                : {
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }
            }
          >
            <Clock className="h-4 w-4" />
            {isTimed ? formatTimer(secondsLeft) : `Elapsed ${formatTimer(elapsedSeconds)}`}
          </div>

          <button
            type="button"
            onClick={() => {
              if (answeredCount < totalQ) setConfirmSubmit(true);
              else finishAndRecordMissed();
            }}
            className="rounded-md px-4 py-2 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Submit Quiz
          </button>
        </div>

        {confirmSubmit && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 text-xs"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'var(--gold-border)',
              color: 'var(--text-primary)',
            }}
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--gold-text)' }} />
              <span>
                You still have <strong>{totalQ - answeredCount}</strong> unanswered question(s).
                Submit anyway?
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="rounded border px-3 py-1.5 font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={finishAndRecordMissed}
                className="rounded px-3 py-1.5 font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Confirm Submit
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Question Card */}
          <div
            className="rounded-lg border p-5 lg:col-span-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded px-2.5 py-1 font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-text)',
                  }}
                >
                  Question {currentIdx + 1} of {totalQ}
                </span>
                {displayTag && (
                  <span
                    className="rounded border px-2 py-0.5 text-[11px]"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {displayTag}
                  </span>
                )}
                {currentQ.isMatlab && (
                  <span
                    className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px]"
                    style={{
                      backgroundColor: 'var(--gold-soft)',
                      borderColor: 'var(--gold-border)',
                      color: 'var(--gold-text)',
                    }}
                  >
                    <Terminal className="h-3 w-3" /> MATLAB
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                }
                className="inline-flex items-center gap-1.5 rounded border px-3 py-1 text-xs font-medium transition"
                style={
                  flagged[currentQ.id]
                    ? {
                        backgroundColor: 'var(--gold-soft)',
                        borderColor: 'var(--gold-border)',
                        color: 'var(--gold-text)',
                      }
                    : {
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                <Flag className="h-3.5 w-3.5" />
                {flagged[currentQ.id] ? 'Flagged' : 'Flag'}
              </button>
            </div>

            <div className="lesson-prose mb-5 font-medium" style={{ color: 'var(--text-primary)' }}>
              <RichMath text={currentQ.prompt} />
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = answers[currentQ.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.label }))
                    }
                    className="flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent)',
                            color: 'var(--text-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold"
                      style={
                        isSelected
                          ? {
                              backgroundColor: 'var(--accent)',
                              borderColor: 'var(--accent)',
                              color: '#FFFFFF',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-strong)',
                              color: 'var(--text-muted)',
                            }
                      }
                    >
                      {opt.label}
                    </span>
                    <div className="min-w-0 flex-1">
                      <RichMath text={opt.text} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="mt-6 flex items-center justify-between border-t pt-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-md border px-4 py-2 text-xs font-medium disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === totalQ - 1}
                onClick={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
                className="rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Next →
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div
            className="rounded-lg border p-4 lg:col-span-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h3
              className="mb-3 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Question Navigator
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {quizQuestions.map((q, idx) => {
                const isCur = idx === currentIdx;
                const isAns = answers[q.id] !== undefined;
                const isFlg = !!flagged[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className="relative flex h-9 items-center justify-center rounded border font-mono text-xs font-semibold transition"
                    style={
                      isCur
                        ? {
                            backgroundColor: 'var(--accent)',
                            borderColor: 'var(--accent)',
                            color: '#FFFFFF',
                          }
                        : isAns
                        ? {
                            backgroundColor: 'var(--ok-soft)',
                            borderColor: 'var(--ok-border)',
                            color: 'var(--ok-text)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    {idx + 1}
                    {isFlg && (
                      <span
                        className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--gold)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className="mt-4 space-y-1.5 border-t pt-3 text-[11px]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded border"
                  style={{ backgroundColor: 'var(--ok-soft)', borderColor: 'var(--ok-border)' }}
                />
                Answered ({answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded border"
                  style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--border-subtle)' }}
                />
                Unanswered ({totalQ - answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--gold)' }} />
                Flagged for review
              </div>
              <div className="pt-2 font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                Keys: A–E / 1–4 select · ← → move · F flag
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Review Phase
  const pct = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0;
  const filteredQs = quizQuestions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => {
      if (reviewFilter === 'incorrect') return answers[q.id] !== q.correct;
      if (reviewFilter === 'flagged') return !!flagged[q.id];
      return true;
    });

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-20">
      <section
        className="rounded-lg border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold-border)',
                color: 'var(--gold-text)',
              }}
            >
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-text)' }}
              >
                Practice Quiz · Review
              </span>
              <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                Score: {score} / {totalQ} ({pct}%)
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Time elapsed: {formatTimer(elapsedSeconds)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Configure New Quiz
          </button>
        </div>

        {/* Per-Unit Breakdown */}
        {unitBreakdown.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {unitBreakdown.map(({ unit, total, correct }) => {
              const p = Math.round((correct / total) * 100);
              return (
                <div
                  key={unit.id}
                  className="rounded-md border p-3"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="truncate text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {unit.unitCode}: {unit.shortTitle}
                  </div>
                  <div
                    className="mt-1.5 flex items-center justify-between font-mono text-xs"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    <span>
                      {correct} / {total}
                    </span>
                    <span>{p}%</span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${p}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {(
          [
            { id: 'all', label: `All (${totalQ})` },
            {
              id: 'incorrect',
              label: `Incorrect / Unanswered (${quizQuestions.filter((q) => answers[q.id] !== q.correct).length})`,
            },
            {
              id: 'flagged',
              label: `Flagged (${quizQuestions.filter((q) => !!flagged[q.id]).length})`,
            },
          ] as { id: ReviewFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setReviewFilter(tab.id)}
            className="rounded-md border px-3.5 py-2 font-medium transition"
            style={
              reviewFilter === tab.id
                ? {
                    backgroundColor: 'var(--accent)',
                    borderColor: 'var(--accent)',
                    color: '#FFFFFF',
                  }
                : {
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Full Worked Solutions */}
      <div className="space-y-4">
        {filteredQs.length === 0 ? (
          <div
            className="rounded-lg border p-6 text-center text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            No questions match this filter.
          </div>
        ) : (
          filteredQs.map(({ q, idx }) => {
            const userAns = answers[q.id];
            const ok = userAns === q.correct;
            const displayTag = cleanDisplayTag(q.tag, settings.showTextbookRefs);
            return (
              <div
                key={q.id}
                className="rounded-lg border p-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: ok ? 'var(--ok-border)' : 'var(--err-border)',
                }}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded px-2 py-0.5 font-mono text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Q{idx + 1}
                    </span>
                    {displayTag && (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {displayTag}
                      </span>
                    )}
                    {settings.showTextbookRefs && q.sourceRef && (
                      <span
                        className="rounded border px-2 py-0.5 font-mono text-[10px]"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {q.sourceRef}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {ok ? (
                      <span className="inline-flex items-center gap-1" style={{ color: 'var(--ok-text)' }}>
                        <CheckCircle2 className="h-4 w-4" /> Correct ({q.correct})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1" style={{ color: 'var(--err-text)' }}>
                        <XCircle className="h-4 w-4" /> Your answer: {userAns ?? 'None'} · Correct:{' '}
                        {q.correct}
                      </span>
                    )}
                  </div>
                </div>

                <div className="lesson-prose mb-3 font-medium" style={{ color: 'var(--text-primary)' }}>
                  <RichMath text={q.prompt} />
                </div>

                <div className="mb-3 grid gap-1.5 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isCorr = opt.label === q.correct;
                    const isPicked = opt.label === userAns;
                    return (
                      <div
                        key={opt.label}
                        className="flex items-center gap-2 rounded border px-3 py-2 text-xs"
                        style={
                          isCorr
                            ? {
                                backgroundColor: 'var(--ok-soft)',
                                borderColor: 'var(--ok-border)',
                                color: 'var(--text-primary)',
                              }
                            : isPicked
                            ? {
                                backgroundColor: 'var(--err-soft)',
                                borderColor: 'var(--err-border)',
                                color: 'var(--text-primary)',
                              }
                            : {
                                backgroundColor: 'var(--bg-page)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-muted)',
                              }
                        }
                      >
                        <span className="font-mono font-semibold">{opt.label}.</span>
                        <RichMath text={opt.text} />
                      </div>
                    );
                  })}
                </div>

                <div
                  className="lesson-prose rounded-lg border p-3.5 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <div
                    className="mb-1 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    Worked Solution
                  </div>
                  <RichMath text={q.solution} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
