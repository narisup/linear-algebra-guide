import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { ActiveRoute } from '../types/curriculum';
import { findLecture } from '../data/curriculum';
import { TRUE_FALSE_BANK, TfUnitGroup, TrueFalseItem } from '../data/trueFalseBank';
import { MathTex, RichMath } from './MathTex';

interface TrueFalseTrainerProps {
  onNavigate: (route: ActiveRoute) => void;
}

type GroupFilter = 'all' | TfUnitGroup;

const GROUP_FILTERS: { id: GroupFilter; label: string }[] = [
  { id: 'all', label: 'All Units' },
  { id: 'unit-1-2', label: 'Units 1–2' },
  { id: 'unit-3-4', label: 'Units 3–4' },
  { id: 'unit-5-6', label: 'Units 5–6' },
  { id: 'special', label: 'Complex & Crypto' },
];

function shuffleItems(list: TrueFalseItem[]): TrueFalseItem[] {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const TrueFalseTrainer: React.FC<TrueFalseTrainerProps> = ({ onNavigate }) => {
  const [filter, setFilter] = useState<GroupFilter>('all');
  const [deck, setDeck] = useState<TrueFalseItem[]>(() => shuffleItems(TRUE_FALSE_BANK));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);

  const pool = useMemo(
    () => (filter === 'all' ? TRUE_FALSE_BANK : TRUE_FALSE_BANK.filter((i) => i.unitGroup === filter)),
    [filter]
  );

  const handleFilterChange = (nextFilter: GroupFilter) => {
    setFilter(nextFilter);
    const nextPool =
      nextFilter === 'all'
        ? TRUE_FALSE_BANK
        : TRUE_FALSE_BANK.filter((i) => i.unitGroup === nextFilter);
    setDeck(shuffleItems(nextPool));
    setIndex(0);
    setPicked(null);
  };

  const current = deck[index] ?? pool[0];

  const handleAnswer = useCallback(
    (choice: boolean) => {
      if (picked !== null || !current) return;
      setPicked(choice);
      setAttemptedCount((c) => c + 1);
      if (choice === current.answer) {
        setCorrectCount((c) => c + 1);
      }
    },
    [picked, current]
  );

  const handleNext = useCallback(() => {
    setPicked(null);
    if (index + 1 < deck.length) {
      setIndex((i) => i + 1);
    } else {
      setDeck(shuffleItems(pool));
      setIndex(0);
    }
  }, [index, deck.length, pool]);

  // Keyboard shortcuts: T = True, F = False, N / Enter = Next once answered
  useEffect(() => {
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

      const key = e.key.toLowerCase();
      if (picked === null) {
        if (key === 't') {
          e.preventDefault();
          handleAnswer(true);
        } else if (key === 'f') {
          e.preventDefault();
          handleAnswer(false);
        }
      } else if (key === 'n' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [picked, handleAnswer, handleNext]);

  if (!current) return null;

  const isCorrect = picked !== null && picked === current.answer;
  const related = findLecture(current.relatedLectureId);

  return (
    <div className="space-y-4">
      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {GROUP_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleFilterChange(f.id)}
                className="rounded-md border px-2.5 py-1.5 text-xs font-medium transition"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-border)',
                        color: 'var(--text-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-muted)',
                      }
                }
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {attemptedCount > 0 && (
          <div className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            Score:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {correctCount} / {attemptedCount}
            </strong>
          </div>
        )}
      </div>

      {/* Statement Card */}
      <section
        className="rounded-lg border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
              }}
            >
              {current.unitLabel}
            </span>
            <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              Statement {index + 1} of {deck.length}
            </span>
          </div>

          {related && (
            <button
              type="button"
              onClick={() => onNavigate({ type: 'lecture', lectureId: related.lecture.id })}
              className="inline-flex items-center gap-1.5 text-xs transition hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
              <span>
                {related.lecture.numberLabel} {related.lecture.title}
              </span>
            </button>
          )}
        </div>

        {/* Claim */}
        <div
          className="lesson-prose rounded-md border px-5 py-5 text-base font-medium"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <RichMath text={current.statement} />
        </div>

        {/* True / False Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            { value: true, label: 'Always True', keyHint: 'T' },
            { value: false, label: 'False (Has Counterexample)', keyHint: 'F' },
          ].map((opt) => {
            const isChosen = picked === opt.value;
            const isAnswer = current.answer === opt.value;
            let style: React.CSSProperties = {
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            };

            if (picked !== null) {
              if (isAnswer) {
                style = {
                  backgroundColor: 'var(--ok-soft)',
                  borderColor: 'var(--ok-border)',
                  color: 'var(--ok-text)',
                };
              } else if (isChosen) {
                style = {
                  backgroundColor: 'var(--err-soft)',
                  borderColor: 'var(--err-border)',
                  color: 'var(--err-text)',
                };
              } else {
                style = {
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                  opacity: 0.65,
                };
              }
            }

            return (
              <button
                key={String(opt.value)}
                type="button"
                disabled={picked !== null}
                onClick={() => handleAnswer(opt.value)}
                className="flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-left text-sm font-medium transition hover:border-[var(--accent-border)] disabled:cursor-default"
                style={style}
              >
                <span>{opt.label}</span>
                <kbd
                  className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {opt.keyHint}
                </kbd>
              </button>
            );
          })}
        </div>

        {/* Proof / Counterexample Reveal */}
        {picked !== null && (
          <div
            className="mt-5 space-y-3 rounded-lg border p-4"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: isCorrect ? 'var(--ok-border)' : 'var(--err-border)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex items-center gap-2 text-xs font-semibold"
                style={{ color: isCorrect ? 'var(--ok-text)' : 'var(--err-text)' }}
              >
                {isCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {isCorrect ? 'Correct.' : 'Incorrect.'}{' '}
                  {current.answer ? 'Proof:' : 'Counterexample:'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold text-white transition"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <span>Next Statement</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="lesson-prose text-xs" style={{ color: 'var(--text-secondary)' }}>
              <RichMath text={current.explanation} />
            </div>

            {current.math && (
              <div
                className="overflow-x-auto rounded border px-4 py-3 text-center"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <MathTex tex={current.math} block />
              </div>
            )}
          </div>
        )}

        {picked === null && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Skip</span>
            </button>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-4 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <span>
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            T
          </kbd>{' '}
          True
        </span>
        <span>
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            F
          </kbd>{' '}
          False
        </span>
        <span>
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            N
          </kbd>{' '}
          or{' '}
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            Enter
          </kbd>{' '}
          Next statement
        </span>
      </div>
    </div>
  );
};
