import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { ActiveRoute, DrillModeTab } from '../types/curriculum';
import { findLecture } from '../data/curriculum';
import {
  DRILL_TOPICS,
  DrillDifficulty,
  DrillProblem,
  DrillTopicId,
  generateRandomDrill,
  parseRationalInput,
  ratEq,
} from '../utils/drillGenerator';
import { MathTex, RichMath } from './MathTex';
import { RrefTrainer } from './RrefTrainer';
import { TrueFalseTrainer } from './TrueFalseTrainer';

interface DrillsViewProps {
  initialTab?: DrillModeTab;
  onNavigate: (route: ActiveRoute) => void;
}

type CheckStatus = 'idle' | 'correct' | 'incorrect' | 'invalid';

export const DrillsView: React.FC<DrillsViewProps> = ({ initialTab = 'compute', onNavigate }) => {
  const [activeTab, setActiveTab] = useState<DrillModeTab>(initialTab);
  const [selectedTopics, setSelectedTopics] = useState<DrillTopicId[]>(() =>
    DRILL_TOPICS.map((t) => t.id)
  );
  const [difficulty, setDifficulty] = useState<DrillDifficulty>('standard');
  const [problem, setProblem] = useState<DrillProblem>(() =>
    generateRandomDrill(
      DRILL_TOPICS.map((t) => t.id),
      'standard'
    )
  );

  // Input states
  const [scalarVal, setScalarVal] = useState('');
  const [vecVals, setVecVals] = useState<string[]>(['', '', '']);
  const [pairVals, setPairVals] = useState<[string, string]>(['', '']);
  const [matVals, setMatVals] = useState<[string, string, string, string]>(['', '', '', '']);
  const [complexVals, setComplexVals] = useState<[string, string]>(['', '']);

  const [status, setStatus] = useState<CheckStatus>('idle');
  const [invalidMsg, setInvalidMsg] = useState<string>('');
  const [revealedSteps, setRevealedSteps] = useState<number>(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [alreadyScored, setAlreadyScored] = useState(false);

  const firstInputRef = useRef<HTMLInputElement>(null);

  const resetInputs = useCallback(() => {
    setScalarVal('');
    setVecVals(['', '', '']);
    setPairVals(['', '']);
    setMatVals(['', '', '', '']);
    setComplexVals(['', '']);
    setStatus('idle');
    setInvalidMsg('');
    setRevealedSteps(0);
    setAlreadyScored(false);
    window.requestAnimationFrame(() => {
      firstInputRef.current?.focus();
    });
  }, []);

  const loadNextProblem = useCallback(
    (topicsOverride?: DrillTopicId[], diffOverride?: DrillDifficulty) => {
      const next = generateRandomDrill(
        topicsOverride ?? selectedTopics,
        diffOverride ?? difficulty
      );
      setProblem(next);
      resetInputs();
    },
    [selectedTopics, difficulty, resetInputs]
  );

  const toggleTopic = (id: DrillTopicId) => {
    setSelectedTopics((prev) => {
      const exists = prev.includes(id);
      if (exists && prev.length === 1) return prev; // keep at least one topic active
      const next = exists ? prev.filter((t) => t !== id) : [...prev, id];
      if (!next.includes(problem.topicId)) {
        loadNextProblem(next, difficulty);
      }
      return next;
    });
  };

  const selectSingleTopic = (id: DrillTopicId) => {
    const next = [id];
    setSelectedTopics(next);
    loadNextProblem(next, difficulty);
  };

  const selectAllTopics = () => {
    const all = DRILL_TOPICS.map((t) => t.id);
    setSelectedTopics(all);
    loadNextProblem(all, difficulty);
  };

  const handleDifficultyChange = (nextDiff: DrillDifficulty) => {
    if (nextDiff === difficulty) return;
    setDifficulty(nextDiff);
    loadNextProblem(selectedTopics, nextDiff);
  };

  const checkAnswer = useCallback(() => {
    const spec = problem.answerSpec;
    let isCorrect = false;

    if (spec.kind === 'scalar') {
      const parsed = parseRationalInput(scalarVal);
      if (!parsed) {
        setStatus('invalid');
        setInvalidMsg('Enter an integer or fraction such as -3/2.');
        return;
      }
      isCorrect = ratEq(parsed, spec.expected);
    } else if (spec.kind === 'vector') {
      const count = spec.expected.length;
      const parsed = vecVals.slice(0, count).map((v) => parseRationalInput(v));
      if (parsed.some((p) => p === null)) {
        setStatus('invalid');
        setInvalidMsg('Fill every coordinate with an integer or fraction (e.g. 5/2).');
        return;
      }
      isCorrect = parsed.every((p, idx) => p !== null && ratEq(p, spec.expected[idx]));
    } else if (spec.kind === 'unordered-pair') {
      const p1 = parseRationalInput(pairVals[0]);
      const p2 = parseRationalInput(pairVals[1]);
      if (!p1 || !p2) {
        setStatus('invalid');
        setInvalidMsg('Enter both eigenvalues as integers or fractions.');
        return;
      }
      const [e1, e2] = spec.expected;
      isCorrect = (ratEq(p1, e1) && ratEq(p2, e2)) || (ratEq(p1, e2) && ratEq(p2, e1));
    } else if (spec.kind === 'matrix-2x2') {
      const parsed = matVals.map((v) => parseRationalInput(v));
      if (parsed.some((p) => p === null)) {
        setStatus('invalid');
        setInvalidMsg('Fill all four matrix entries with integers or fractions.');
        return;
      }
      isCorrect =
        ratEq(parsed[0]!, spec.expected[0][0]) &&
        ratEq(parsed[1]!, spec.expected[0][1]) &&
        ratEq(parsed[2]!, spec.expected[1][0]) &&
        ratEq(parsed[3]!, spec.expected[1][1]);
    } else if (spec.kind === 'complex') {
      const re = parseRationalInput(complexVals[0]);
      const im = parseRationalInput(complexVals[1]);
      if (!re || !im) {
        setStatus('invalid');
        setInvalidMsg('Enter both real and imaginary coefficients (use 0 if absent).');
        return;
      }
      isCorrect = ratEq(re, spec.expectedReal) && ratEq(im, spec.expectedImag);
    }

    setInvalidMsg('');
    if (!alreadyScored) {
      setAttemptedCount((c) => c + 1);
      if (isCorrect) setSolvedCount((c) => c + 1);
      setAlreadyScored(true);
    }
    setStatus(isCorrect ? 'correct' : 'incorrect');
  }, [problem, scalarVal, vecVals, pairVals, matVals, complexVals, alreadyScored]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Keyboard shortcuts when not focused inside an input: N = next problem, H = reveal next step
  useEffect(() => {
    if (activeTab !== 'compute') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isEditable) return;

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        loadNextProblem();
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setRevealedSteps((s) => Math.min(problem.steps.length, s + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, loadNextProblem, problem.steps.length]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'correct') {
      loadNextProblem();
    } else {
      checkAnswer();
    }
  };

  const relatedLecture = findLecture(problem.relatedLectureId);
  const allStepsRevealed = revealedSteps >= problem.steps.length;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-20">
      {/* Header */}
      <header
        className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-1.5">
          <h1
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            Computational Drills
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Offline procedural practice, playable RREF row operations, and True/False conceptual traps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'compute' && attemptedCount > 0 && (
            <div
              className="rounded-md border px-3 py-1.5 font-mono text-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              Solved{' '}
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {solvedCount}
              </span>{' '}
              / {attemptedCount}
            </div>
          )}

          {activeTab !== 'tf' && (
            <div
              className="inline-flex rounded-md border p-0.5 text-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
              role="group"
              aria-label="Difficulty"
            >
              {(['standard', 'exam'] as DrillDifficulty[]).map((d) => {
                const active = difficulty === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDifficultyChange(d)}
                    className="rounded px-2.5 py-1 font-medium transition"
                    style={
                      active
                        ? { backgroundColor: 'var(--accent)', color: '#FFFFFF' }
                        : { color: 'var(--text-muted)' }
                    }
                  >
                    {d === 'standard' ? 'Standard' : 'Exam'}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Mode Switcher */}
      <div
        className="flex items-center gap-1 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
        role="tablist"
        aria-label="Drill mode"
      >
        {(
          [
            { id: 'compute', label: 'Procedural Compute' },
            { id: 'rref', label: 'Interactive RREF' },
            { id: 'tf', label: 'True / False Traps' },
          ] as { id: DrillModeTab; label: string }[]
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                onNavigate({ type: 'drills', tab: tab.id });
              }}
              className="border-b-2 px-3.5 py-2 text-xs font-medium transition-colors"
              style={
                isActive
                  ? {
                      borderBottomColor: 'var(--accent)',
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                    }
                  : {
                      borderBottomColor: 'transparent',
                      color: 'var(--text-muted)',
                    }
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'rref' && <RrefTrainer difficulty={difficulty} onNavigate={onNavigate} />}

      {activeTab === 'tf' && <TrueFalseTrainer onNavigate={onNavigate} />}

      {activeTab === 'compute' && (
        <>
          {/* Topic Selector */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className="font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            Topics (click to toggle, double-click to isolate)
          </span>
          {selectedTopics.length < DRILL_TOPICS.length && (
            <button
              type="button"
              onClick={selectAllTopics}
              className="font-medium hover:underline"
              style={{ color: 'var(--accent-text)' }}
            >
              All Topics
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DRILL_TOPICS.map((t) => {
            const active = selectedTopics.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTopic(t.id)}
                onDoubleClick={() => selectSingleTopic(t.id)}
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
                <span
                  className="mr-1.5 font-mono text-[10px]"
                  style={{ color: active ? 'var(--accent-text)' : 'var(--text-muted)' }}
                >
                  {t.unitLabel}
                </span>
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Problem Card */}
      <section
        className="rounded-lg border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Top Meta Bar */}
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
              {problem.unitLabel}
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              {problem.topicLabel}
            </span>
          </div>

          {relatedLecture && (
            <button
              type="button"
              onClick={() => onNavigate({ type: 'lecture', lectureId: relatedLecture.lecture.id })}
              className="inline-flex items-center gap-1.5 text-xs transition hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
              <span>
                Review {relatedLecture.lecture.numberLabel} {relatedLecture.lecture.title}
              </span>
            </button>
          )}
        </div>

        {/* Prompt */}
        <div className="space-y-4">
          <div className="lesson-prose text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            <RichMath text={problem.promptIntro} inline />
          </div>

          <div
            className="overflow-x-auto rounded-md border px-5 py-4 text-center"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <MathTex tex={problem.promptMath} block />
          </div>
        </div>

        {/* Answer Form */}
        <form onSubmit={handleFormSubmit} className="mt-6 space-y-5">
          {problem.answerSpec.kind === 'scalar' && (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="drill-scalar"
                className="font-mono text-sm font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {problem.answerSpec.label} =
              </label>
              <input
                ref={firstInputRef}
                id="drill-scalar"
                type="text"
                value={scalarVal}
                onChange={(e) => {
                  setScalarVal(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder={problem.answerSpec.placeholder}
                autoComplete="off"
                className="w-44 rounded-md border px-3 py-2 font-mono text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          {problem.answerSpec.kind === 'vector' && (() => {
            const specLabels = problem.answerSpec.labels;
            const specLabelsLength = specLabels.length;
            return (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
                (
              </span>
              {specLabels.map((lbl, idx) => (
                <React.Fragment key={lbl}>
                  <label className="flex items-center gap-1.5">
                    <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                      {lbl}
                    </span>
                    <input
                      ref={idx === 0 ? firstInputRef : undefined}
                      type="text"
                      value={vecVals[idx] ?? ''}
                      onChange={(e) => {
                        const next = vecVals.slice();
                        next[idx] = e.target.value;
                        setVecVals(next);
                        if (status !== 'idle') setStatus('idle');
                      }}
                      placeholder="0"
                      autoComplete="off"
                      className="w-24 rounded-md border px-2.5 py-2 text-center font-mono text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </label>
                  {idx < specLabelsLength - 1 && (
                    <span className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
                      ,
                    </span>
                  )}
                </React.Fragment>
              ))}
              <span className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
                )
              </span>
            </div>
            );
          })()}

          {problem.answerSpec.kind === 'unordered-pair' && (
            <div className="flex flex-wrap items-center gap-4">
              {problem.answerSpec.labels.map((lbl, idx) => (
                <label key={lbl} className="flex items-center gap-2">
                  <span
                    className="font-mono text-sm font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {lbl} =
                  </span>
                  <input
                    ref={idx === 0 ? firstInputRef : undefined}
                    type="text"
                    value={pairVals[idx]}
                    onChange={(e) => {
                      const next: [string, string] = [pairVals[0], pairVals[1]];
                      next[idx] = e.target.value;
                      setPairVals(next);
                      if (status !== 'idle') setStatus('idle');
                    }}
                    placeholder="0"
                    autoComplete="off"
                    className="w-24 rounded-md border px-2.5 py-2 text-center font-mono text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </label>
              ))}
            </div>
          )}

          {problem.answerSpec.kind === 'matrix-2x2' && (
            <div className="inline-flex items-center gap-2">
              <div
                className="grid grid-cols-2 gap-2 rounded-md border-x-2 px-3 py-2.5"
                style={{ borderColor: 'var(--text-secondary)' }}
              >
                {[0, 1, 2, 3].map((idx) => (
                  <input
                    key={idx}
                    ref={idx === 0 ? firstInputRef : undefined}
                    type="text"
                    value={matVals[idx]}
                    onChange={(e) => {
                      const next: [string, string, string, string] = [
                        matVals[0],
                        matVals[1],
                        matVals[2],
                        matVals[3],
                      ];
                      next[idx] = e.target.value;
                      setMatVals(next);
                      if (status !== 'idle') setStatus('idle');
                    }}
                    placeholder="0"
                    aria-label={`Row ${Math.floor(idx / 2) + 1} Column ${(idx % 2) + 1}`}
                    autoComplete="off"
                    className="w-20 rounded-md border px-2 py-2 text-center font-mono text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                ))}
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Fractions like <code className="font-mono">-3/2</code> accepted
              </span>
            </div>
          )}

          {problem.answerSpec.kind === 'complex' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={firstInputRef}
                type="text"
                value={complexVals[0]}
                onChange={(e) => {
                  setComplexVals([e.target.value, complexVals[1]]);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="a (real)"
                aria-label="Real part"
                autoComplete="off"
                className="w-28 rounded-md border px-2.5 py-2 text-center font-mono text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="font-mono text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                +
              </span>
              <input
                type="text"
                value={complexVals[1]}
                onChange={(e) => {
                  setComplexVals([complexVals[0], e.target.value]);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="b (imag)"
                aria-label="Imaginary coefficient"
                autoComplete="off"
                className="w-28 rounded-md border px-2.5 py-2 text-center font-mono text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="font-mono text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                i
              </span>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white transition"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {status === 'correct' ? (
                  <>
                    <span>Next Problem</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <span>Check Answer</span>
                )}
              </button>

              {!allStepsRevealed && (
                <button
                  type="button"
                  onClick={() => setRevealedSteps((s) => Math.min(problem.steps.length, s + 1))}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition hover:border-[var(--accent-border)]"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>
                    {revealedSteps === 0
                      ? 'Reveal Step 1'
                      : `Reveal Step ${revealedSteps + 1}`}
                  </span>
                </button>
              )}

              {!allStepsRevealed && (
                <button
                  type="button"
                  onClick={() => setRevealedSteps(problem.steps.length)}
                  className="rounded-md px-2.5 py-2 text-xs font-medium transition hover:underline"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Show Full Solution
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => loadNextProblem()}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>New Problem</span>
            </button>
          </div>
        </form>

        {/* Feedback Banner */}
        {status === 'invalid' && (
          <div
            className="mt-4 rounded-md border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'var(--gold-border)',
              color: 'var(--gold-text)',
            }}
          >
            {invalidMsg}
          </div>
        )}

        {status === 'correct' && (
          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--ok-soft)',
              borderColor: 'var(--ok-border)',
              color: 'var(--ok-text)',
            }}
          >
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Exact match. Press Enter or click Next Problem to continue.</span>
            </div>
            <MathTex tex={problem.finalAnswerLatex} />
          </div>
        )}

        {status === 'incorrect' && (
          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--err-soft)',
              borderColor: 'var(--err-border)',
              color: 'var(--err-text)',
            }}
          >
            <div className="flex items-center gap-2 font-medium">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>Not quite. Try again or reveal the worked steps below.</span>
            </div>
          </div>
        )}

        {/* Step-by-step Worked Solution */}
        {revealedSteps > 0 && (
          <div
            className="mt-6 space-y-3 border-t pt-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Worked Solution
            </div>

            <ol className="space-y-3">
              {problem.steps.slice(0, revealedSteps).map((step, idx) => (
                <li
                  key={idx}
                  className="rounded-md border px-4 py-3"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    <span className="mr-2 font-mono" style={{ color: 'var(--accent-text)' }}>
                      Step {idx + 1}.
                    </span>
                    {step.title}
                  </div>
                  <div className="overflow-x-auto">
                    <MathTex tex={step.math} block />
                  </div>
                </li>
              ))}
            </ol>

            {allStepsRevealed && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-4 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <span className="font-semibold">Final Answer</span>
                <MathTex tex={problem.finalAnswerLatex} />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Quiet Keyboard Hint */}
      <div className="flex flex-wrap items-center gap-4 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <span>
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            Enter
          </kbd>{' '}
          Check / Next
        </span>
        <span>
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            H
          </kbd>{' '}
          Reveal next step
        </span>
        <span>
          <kbd
            className="rounded border px-1.5 py-0.5 font-mono"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            N
          </kbd>{' '}
          New problem
        </span>
      </div>
        </>
      )}
    </div>
  );
};
