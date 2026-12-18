import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { ActiveRoute } from '../types/curriculum';
import {
  DrillDifficulty,
  Rational,
  parseRationalInput,
  ratToLatex,
} from '../utils/drillGenerator';
import {
  RrefProblem,
  RowOp,
  analyzeRref,
  applyRowOp,
  cloneMatrix,
  formatRowOpLatex,
  generateRrefProblem,
  ratIsZero,
  suggestNextRowOp,
} from '../utils/rrefEngine';
import { MathTex } from './MathTex';

interface RrefTrainerProps {
  difficulty: DrillDifficulty;
  onNavigate: (route: ActiveRoute) => void;
}

type OpTab = 'add' | 'scale' | 'swap';

interface HistoryEntry {
  op: RowOp;
  before: Rational[][];
}

export const RrefTrainer: React.FC<RrefTrainerProps> = ({ difficulty, onNavigate }) => {
  const [problem, setProblem] = useState<RrefProblem>(() => generateRrefProblem(difficulty));
  const [matrix, setMatrix] = useState<Rational[][]>(() => cloneMatrix(problem.initial));
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [lastDiff, setLastDiff] = useState<DrillDifficulty>(difficulty);

  // Operation builder state
  const [opTab, setOpTab] = useState<OpTab>('add');
  const [targetRow, setTargetRow] = useState(1);
  const [sourceRow, setSourceRow] = useState(0);
  const [scaleRow, setScaleRow] = useState(0);
  const [swapR1, setSwapR1] = useState(0);
  const [swapR2, setSwapR2] = useState(1);
  const [scalarText, setScalarText] = useState('-1');
  const [opError, setOpError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);
  const [scoredCurrent, setScoredCurrent] = useState(false);

  const loadNewProblem = (diff: DrillDifficulty) => {
    const next = generateRrefProblem(diff);
    setProblem(next);
    setMatrix(cloneMatrix(next.initial));
    setHistory([]);
    setTargetRow(1);
    setSourceRow(0);
    setScaleRow(0);
    setSwapR1(0);
    setSwapR2(1);
    setScalarText('-1');
    setOpError(null);
    setShowHint(false);
    setScoredCurrent(false);
  };

  // Sync when parent difficulty toggle changes
  if (difficulty !== lastDiff) {
    setLastDiff(difficulty);
    loadNewProblem(difficulty);
  }

  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;
  const analysis = useMemo(() => analyzeRref(matrix, problem.coeffCols), [matrix, problem.coeffCols]);
  const suggestedOp = useMemo(
    () => (analysis.isRref ? null : suggestNextRowOp(matrix, problem.coeffCols)),
    [matrix, problem.coeffCols, analysis.isRref]
  );

  const pivotKeySet = useMemo(() => {
    const set = new Set<string>();
    for (const [r, c] of analysis.pivotPositions) {
      set.add(`${r}-${c}`);
    }
    return set;
  }, [analysis.pivotPositions]);

  const executeOp = (op: RowOp) => {
    const before = cloneMatrix(matrix);
    const next = applyRowOp(matrix, op);
    setMatrix(next);
    setHistory((prev) => [...prev, { op, before }]);
    setOpError(null);
    setShowHint(false);

    if (!scoredCurrent && analyzeRref(next, problem.coeffCols).isRref) {
      setSolvedCount((c) => c + 1);
      setScoredCurrent(true);
    }
  };

  const handleApplyForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (analysis.isRref) {
      loadNewProblem(difficulty);
      return;
    }

    if (opTab === 'swap') {
      if (swapR1 === swapR2) {
        setOpError('Choose two different rows to swap.');
        return;
      }
      executeOp({ kind: 'swap', r1: swapR1, r2: swapR2 });
      return;
    }

    const parsed = parseRationalInput(scalarText);
    if (!parsed || ratIsZero(parsed)) {
      setOpError('Enter a non-zero integer or fraction (for example -2 or 1/3).');
      return;
    }

    if (opTab === 'scale') {
      executeOp({ kind: 'scale', row: scaleRow, k: parsed });
      return;
    }

    if (targetRow === sourceRow) {
      setOpError('Target row and source row must be different.');
      return;
    }
    executeOp({ kind: 'add', target: targetRow, source: sourceRow, k: parsed });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setMatrix(last.before);
    setHistory((prev) => prev.slice(0, -1));
    setOpError(null);
    setShowHint(false);
  };

  const handleReset = () => {
    setMatrix(cloneMatrix(problem.initial));
    setHistory([]);
    setOpError(null);
    setShowHint(false);
  };

  const rowIndices = Array.from({ length: rows }, (_, i) => i);

  return (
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
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            Unit 1
          </span>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            Interactive Row Reduction ({rows}×{cols})
          </span>
          {solvedCount > 0 && (
            <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
              · {solvedCount} solved
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'lecture', lectureId: 'lec-1-2' })}
          className="inline-flex items-center gap-1.5 text-xs transition hover:underline"
          style={{ color: 'var(--text-muted)' }}
        >
          <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
          <span>Review 1.2 Gaussian Elimination &amp; RREF</span>
        </button>
      </div>

      <p className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
        {problem.description}
      </p>

      {/* Live Augmented Matrix Display */}
      <div
        className="flex flex-col items-center justify-center rounded-lg border px-4 py-6"
        style={{
          backgroundColor: 'var(--bg-page)',
          borderColor: analysis.isRref ? 'var(--ok-border)' : 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3 overflow-x-auto">
          {/* Row Labels */}
          <div className="flex flex-col justify-around gap-2 py-1">
            {rowIndices.map((r) => (
              <div
                key={r}
                className="flex h-11 items-center font-mono text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                R{r + 1}
              </div>
            ))}
          </div>

          {/* Bracketed Matrix Grid */}
          <div
            className="rounded-md border-x-2 px-4 py-2"
            style={{ borderColor: 'var(--text-secondary)' }}
          >
            <div className="space-y-2">
              {matrix.map((row, r) => (
                <div key={r} className="flex items-center gap-2">
                  {row.map((cell, c) => {
                    const isPivot = pivotKeySet.has(`${r}-${c}`);
                    const isAugDivider = c === problem.coeffCols;
                    return (
                      <React.Fragment key={c}>
                        {isAugDivider && (
                          <div
                            className="mx-1 h-9 w-px self-stretch"
                            style={{ backgroundColor: 'var(--border-strong)' }}
                          />
                        )}
                        <div
                          className="flex h-11 min-w-[54px] items-center justify-center rounded px-2 text-sm transition-colors"
                          style={
                            isPivot
                              ? {
                                  backgroundColor: analysis.isRref
                                    ? 'var(--ok-soft)'
                                    : 'var(--accent-soft)',
                                  color: analysis.isRref
                                    ? 'var(--ok-text)'
                                    : 'var(--accent-text)',
                                  fontWeight: 600,
                                }
                              : {
                                  color: ratIsZero(cell)
                                    ? 'var(--text-muted)'
                                    : 'var(--text-primary)',
                                }
                          }
                        >
                          <MathTex tex={ratToLatex(cell)} />
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Minimal Status Line */}
        <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[11px]">
          <span style={{ color: 'var(--text-muted)' }}>
            Moves: <strong style={{ color: 'var(--text-primary)' }}>{history.length}</strong>
          </span>
          <span style={{ color: 'var(--border-strong)' }}>·</span>
          <span
            style={{
              color: analysis.isRref
                ? 'var(--ok-text)'
                : analysis.isRef
                ? 'var(--gold-text)'
                : 'var(--text-muted)',
            }}
          >
            {analysis.isRref
              ? 'RREF reached'
              : analysis.isRef
              ? 'In Row Echelon Form (continue to RREF)'
              : 'Not yet in echelon form'}
          </span>
        </div>
      </div>

      {/* Solved Banner */}
      {analysis.isRref && (
        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-3 text-xs"
          style={{
            backgroundColor: 'var(--ok-soft)',
            borderColor: 'var(--ok-border)',
            color: 'var(--ok-text)',
          }}
        >
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Matrix reduced to RREF in {history.length}{' '}
              {history.length === 1 ? 'operation' : 'operations'}. Solution:{' '}
              <span className="font-mono font-semibold">
                (
                {matrix
                  .map((r) => ratToLatex(r[problem.coeffCols]))
                  .join(', ')}
                )
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => loadNewProblem(difficulty)}
            className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span>Next Matrix</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Elementary Row Operation Builder */}
      {!analysis.isRref && (
        <form onSubmit={handleApplyForm} className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="inline-flex rounded-md border p-0.5 text-xs"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
              }}
              role="tablist"
              aria-label="Row operation type"
            >
              {(
                [
                  { id: 'add', label: 'Add Multiple' },
                  { id: 'scale', label: 'Scale Row' },
                  { id: 'swap', label: 'Swap Rows' },
                ] as { id: OpTab; label: string }[]
              ).map((t) => {
                const active = opTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setOpTab(t.id);
                      setOpError(null);
                    }}
                    className="rounded px-3 py-1.5 font-medium transition"
                    style={
                      active
                        ? { backgroundColor: 'var(--accent)', color: '#FFFFFF' }
                        : { color: 'var(--text-muted)' }
                    }
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Controls for chosen op */}
          <div
            className="flex flex-wrap items-center gap-2.5 rounded-md border px-4 py-3 text-xs"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {opTab === 'add' && (
              <>
                <select
                  aria-label="Target row"
                  value={targetRow}
                  onChange={(e) => setTargetRow(Number(e.target.value))}
                  className="rounded border px-2.5 py-1.5 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {rowIndices.map((r) => (
                    <option key={r} value={r}>
                      R{r + 1}
                    </option>
                  ))}
                </select>
                <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                  ← R{targetRow + 1} +
                </span>
                <input
                  type="text"
                  value={scalarText}
                  onChange={(e) => {
                    setScalarText(e.target.value);
                    setOpError(null);
                  }}
                  aria-label="Scalar multiplier"
                  placeholder="-2 or 1/3"
                  className="w-20 rounded border px-2 py-1.5 text-center font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                  ·
                </span>
                <select
                  aria-label="Source row"
                  value={sourceRow}
                  onChange={(e) => setSourceRow(Number(e.target.value))}
                  className="rounded border px-2.5 py-1.5 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {rowIndices.map((r) => (
                    <option key={r} value={r}>
                      R{r + 1}
                    </option>
                  ))}
                </select>
              </>
            )}

            {opTab === 'scale' && (
              <>
                <select
                  aria-label="Row to scale"
                  value={scaleRow}
                  onChange={(e) => setScaleRow(Number(e.target.value))}
                  className="rounded border px-2.5 py-1.5 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {rowIndices.map((r) => (
                    <option key={r} value={r}>
                      R{r + 1}
                    </option>
                  ))}
                </select>
                <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                  ←
                </span>
                <input
                  type="text"
                  value={scalarText}
                  onChange={(e) => {
                    setScalarText(e.target.value);
                    setOpError(null);
                  }}
                  aria-label="Scale factor"
                  placeholder="1/2"
                  className="w-20 rounded border px-2 py-1.5 text-center font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                  · R{scaleRow + 1}
                </span>
              </>
            )}

            {opTab === 'swap' && (
              <>
                <select
                  aria-label="First row"
                  value={swapR1}
                  onChange={(e) => setSwapR1(Number(e.target.value))}
                  className="rounded border px-2.5 py-1.5 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {rowIndices.map((r) => (
                    <option key={r} value={r}>
                      R{r + 1}
                    </option>
                  ))}
                </select>
                <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                  ↔
                </span>
                <select
                  aria-label="Second row"
                  value={swapR2}
                  onChange={(e) => setSwapR2(Number(e.target.value))}
                  className="rounded border px-2.5 py-1.5 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {rowIndices.map((r) => (
                    <option key={r} value={r}>
                      R{r + 1}
                    </option>
                  ))}
                </select>
              </>
            )}

            <button
              type="submit"
              className="ml-auto rounded-md px-3.5 py-1.5 text-xs font-semibold text-white transition"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Apply Operation
            </button>
          </div>

          {opError && (
            <div
              className="rounded-md border px-3 py-2 text-xs"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold-border)',
                color: 'var(--gold-text)',
              }}
            >
              {opError}
            </div>
          )}

          {/* Hint + New Matrix Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Lightbulb className="h-3.5 w-3.5" style={{ color: 'var(--gold-text)' }} />
              <span>{showHint ? 'Hide Next Move' : 'Suggest Next Move'}</span>
            </button>

            <button
              type="button"
              onClick={() => loadNewProblem(difficulty)}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>New Matrix</span>
            </button>
          </div>

          {showHint && suggestedOp && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-xs"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold-border)',
                color: 'var(--text-primary)',
              }}
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold" style={{ color: 'var(--gold-text)' }}>
                  Suggested move:
                </span>
                <MathTex tex={formatRowOpLatex(suggestedOp)} />
              </div>
              <button
                type="button"
                onClick={() => executeOp(suggestedOp)}
                className="rounded border px-2.5 py-1 text-xs font-medium transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--gold-border)',
                  color: 'var(--text-primary)',
                }}
              >
                Apply Move
              </button>
            </div>
          )}
        </form>
      )}

      {/* Operation History Trail */}
      {history.length > 0 && (
        <div
          className="mt-5 border-t pt-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div
            className="mb-2 text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            Operation Log
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((entry, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {idx + 1}.
                </span>
                <MathTex tex={formatRowOpLatex(entry.op)} />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
