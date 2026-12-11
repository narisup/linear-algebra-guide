import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Shuffle, X } from 'lucide-react';
import { BracketedMatrixInput } from './BracketedMatrixInput';
import { MathTex } from './MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { findLecture } from '../data/curriculum';
import {
  findExactFraction,
  toFraction,
  toLatexFraction,
} from '../visualizers/canvasUtils';

type MatrixSize = 2 | 3;
type PresetKey = 'invertible' | 'singular-row' | 'upper-zero-diag';

interface ImtCheckerPanelProps {
  onNavigateLecture: (lectureId: string) => void;
}

interface MatrixAnalysis {
  n: MatrixSize;
  det: number;
  isInvertible: boolean;
  rref: number[][];
  pivotCols: number[];
  freeCols: number[];
  zeroRowFlags: boolean[];
  rank: number;
  nullity: number;
  inverse: number[][] | null;
  witness: number[] | null;
  flipSuggestion: {
    row: number;
    col: number;
    from: number;
    to: number;
    targetInvertible: boolean;
  } | null;
}

const PRESETS: Record<MatrixSize, Record<PresetKey, number[][]>> = {
  2: {
    invertible: [
      [3, 1],
      [2, 2],
    ],
    'singular-row': [
      [2, 4],
      [1, 2],
    ],
    'upper-zero-diag': [
      [2, 3],
      [0, 0],
    ],
  },
  3: {
    invertible: [
      [1, 2, 0],
      [0, 1, 1],
      [1, 0, 2],
    ],
    'singular-row': [
      [1, 2, 3],
      [2, 1, 0],
      [3, 3, 3],
    ],
    'upper-zero-diag': [
      [2, 1, -1],
      [0, 0, 3],
      [0, 0, 4],
    ],
  },
};

function cloneMatrix(m: number[][]): number[][] {
  return m.map((row) => row.slice());
}

function cleanZero(v: number, eps = 1e-9): number {
  return Math.abs(v) < eps ? 0 : v;
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcmInt(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcdInt(a, b);
}

function determinant(m: number[][]): number {
  if (m.length === 2) {
    return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  }
  const [r0, r1, r2] = m;
  return (
    r0[0] * (r1[1] * r2[2] - r1[2] * r2[1]) -
    r0[1] * (r1[0] * r2[2] - r1[2] * r2[0]) +
    r0[2] * (r1[0] * r2[1] - r1[1] * r2[0])
  );
}

function cofactor(m: number[][], row: number, col: number): number {
  const n = m.length;
  const sign = (row + col) % 2 === 0 ? 1 : -1;
  if (n === 2) {
    return sign * m[1 - row][1 - col];
  }
  const sub: number[][] = [];
  for (let r = 0; r < 3; r++) {
    if (r === row) continue;
    const subRow: number[] = [];
    for (let c = 0; c < 3; c++) {
      if (c === col) continue;
      subRow.push(m[r][c]);
    }
    sub.push(subRow);
  }
  return sign * (sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0]);
}

function computeRref(matrix: number[][]): {
  rref: number[][];
  pivotCols: number[];
  freeCols: number[];
  zeroRowFlags: boolean[];
} {
  const n = matrix.length;
  const a = cloneMatrix(matrix);
  const maxEntry = Math.max(1, ...a.flat().map((v) => Math.abs(v)));
  const eps = 1e-9 * maxEntry;

  const pivotCols: number[] = [];
  let pivotRow = 0;

  for (let col = 0; col < n && pivotRow < n; col++) {
    let bestRow = pivotRow;
    let bestAbs = Math.abs(a[pivotRow][col]);
    for (let r = pivotRow + 1; r < n; r++) {
      const valAbs = Math.abs(a[r][col]);
      if (valAbs > bestAbs) {
        bestAbs = valAbs;
        bestRow = r;
      }
    }
    if (bestAbs <= eps) continue;

    if (bestRow !== pivotRow) {
      const tmp = a[pivotRow];
      a[pivotRow] = a[bestRow];
      a[bestRow] = tmp;
    }

    const pivotVal = a[pivotRow][col];
    for (let c = col; c < n; c++) {
      a[pivotRow][c] = cleanZero(a[pivotRow][c] / pivotVal, eps);
    }
    a[pivotRow][col] = 1;

    for (let r = 0; r < n; r++) {
      if (r === pivotRow) continue;
      const factor = a[r][col];
      if (Math.abs(factor) <= eps) continue;
      for (let c = col; c < n; c++) {
        a[r][c] = cleanZero(a[r][c] - factor * a[pivotRow][c], eps);
      }
      a[r][col] = 0;
    }

    pivotCols.push(col);
    pivotRow += 1;
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      a[r][c] = cleanZero(a[r][c], 1e-9);
    }
  }

  const pivotSet = new Set(pivotCols);
  const freeCols: number[] = [];
  for (let c = 0; c < n; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  const zeroRowFlags = a.map((row) => row.every((v) => Math.abs(v) < 1e-9));

  return { rref: a, pivotCols, freeCols, zeroRowFlags };
}

function buildCleanWitness(
  n: number,
  rref: number[][],
  pivotCols: number[],
  freeCols: number[]
): number[] | null {
  if (freeCols.length === 0) return null;
  const f = freeCols[0];
  const raw = new Array<number>(n).fill(0);
  raw[f] = 1;
  for (let r = 0; r < pivotCols.length; r++) {
    raw[pivotCols[r]] = cleanZero(-rref[r][f], 1e-9);
  }

  const fracs = raw.map((v) => findExactFraction(v, 500));
  if (fracs.every((fr): fr is { num: number; den: number } => fr !== null)) {
    let commonDen = 1;
    for (const fr of fracs) {
      commonDen = lcmInt(commonDen, fr.den);
    }
    const ints = fracs.map((fr) => Math.round((fr.num * commonDen) / fr.den));
    let commonGcd = 0;
    for (const val of ints) {
      if (val !== 0) commonGcd = commonGcd === 0 ? Math.abs(val) : gcdInt(commonGcd, val);
    }
    const reduced = commonGcd > 1 ? ints.map((val) => val / commonGcd) : ints;
    return reduced.map((val) => (val === 0 ? 0 : val));
  }

  return raw;
}

function findSingleEntryFlip(
  m: number[][],
  det: number,
  isInvertible: boolean
): MatrixAnalysis['flipSuggestion'] {
  const n = m.length;

  if (!isInvertible) {
    // Prefer a zero diagonal entry first (highlights upper-triangular traps), then any diagonal, then any entry
    const candidates: Array<{ r: number; c: number; priority: number; cofAbs: number }> = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cof = cofactor(m, r, c);
        if (Math.abs(cof) <= 1e-9) continue;
        const isDiag = r === c;
        const isZeroDiag = isDiag && Math.abs(m[r][c]) < 1e-9;
        const priority = isZeroDiag ? 0 : isDiag ? 1 : 2;
        candidates.push({ r, c, priority, cofAbs: Math.abs(cof) });
      }
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.priority - b.priority || a.cofAbs - b.cofAbs);
    const pick = candidates[0];
    const from = m[pick.r][pick.c];
    const to = from < 20 ? from + 1 : from - 1;
    return {
      row: pick.r,
      col: pick.c,
      from,
      to: cleanZero(to),
      targetInvertible: true,
    };
  }

  // Invertible -> solve det + (to - from) * C_rc = 0  =>  to = from - det / C_rc
  type Candidate = {
    row: number;
    col: number;
    from: number;
    to: number;
    tier: number;
    deltaAbs: number;
  };
  const candidates: Candidate[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cof = cofactor(m, r, c);
      if (Math.abs(cof) <= 1e-9) continue;
      const from = m[r][c];
      const target = cleanZero(from - det / cof);
      if (target < -20 || target > 20) continue;
      const deltaAbs = Math.abs(target - from);
      const frac = findExactFraction(target, 12);
      const isInt = Math.abs(target - Math.round(target)) < 1e-7;
      const isHalfOrQuarter =
        frac !== null && (frac.den === 1 || frac.den === 2 || frac.den === 4);
      const tier = isInt ? 0 : isHalfOrQuarter ? 1 : 2;
      candidates.push({
        row: r,
        col: c,
        from,
        to: isInt ? Math.round(target) : Number(target.toFixed(4)),
        tier,
        deltaAbs,
      });
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.tier - b.tier || a.deltaAbs - b.deltaAbs);
  const best = candidates[0];
  return {
    row: best.row,
    col: best.col,
    from: best.from,
    to: best.to,
    targetInvertible: false,
  };
}

function analyzeMatrix(matrix: number[][]): MatrixAnalysis {
  const n = matrix.length as MatrixSize;
  const det = cleanZero(determinant(matrix));
  const maxEntry = Math.max(1, ...matrix.flat().map((v) => Math.abs(v)));
  const detTol = 1e-9 * Math.pow(maxEntry, n);
  const isInvertible = Math.abs(det) > detTol;

  const { rref, pivotCols, freeCols, zeroRowFlags } = computeRref(matrix);
  const rank = isInvertible ? n : pivotCols.length;
  const nullity = n - rank;

  let inverse: number[][] | null = null;
  if (isInvertible) {
    inverse = Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => cleanZero(cofactor(matrix, c, r) / det))
    );
  }

  const witness = isInvertible ? null : buildCleanWitness(n, rref, pivotCols, freeCols);
  const flipSuggestion = findSingleEntryFlip(matrix, det, isInvertible);

  return {
    n,
    det,
    isInvertible,
    rref,
    pivotCols,
    freeCols,
    zeroRowFlags,
    rank,
    nullity,
    inverse,
    witness,
    flipSuggestion,
  };
}

function formatLatexMatrix(m: number[][]): string {
  const rows = m.map((row) => row.map((v) => toLatexFraction(v, 1000)).join(' & '));
  return String.raw`\begin{bmatrix} ` + rows.join(String.raw` \\ `) + String.raw` \end{bmatrix}`;
}

function formatLatexVector(v: number[]): string {
  const entries = v.map((val) => toLatexFraction(val, 1000));
  return String.raw`\begin{bmatrix} ` + entries.join(String.raw` \\ `) + String.raw` \end{bmatrix}`;
}

interface ImtStatement {
  index: number;
  lectureId: string;
  sectionBadge: string;
  render: () => React.ReactNode;
}

const IMT_STATEMENTS: ImtStatement[] = [
  {
    index: 1,
    lectureId: 'lec-1-4',
    sectionBadge: '1.4',
    render: () => (
      <>
        <MathTex tex={String.raw`A`} /> is invertible (<MathTex tex={String.raw`A^{-1}`} /> exists)
      </>
    ),
  },
  {
    index: 2,
    lectureId: 'lec-1-2',
    sectionBadge: '1.2',
    render: () => (
      <>
        <MathTex tex={String.raw`A\mathbf{x} = \mathbf{0}`} /> has only the trivial solution{' '}
        <MathTex tex={String.raw`\mathbf{x} = \mathbf{0}`} />
      </>
    ),
  },
  {
    index: 3,
    lectureId: 'lec-1-2',
    sectionBadge: '1.2',
    render: () => <MathTex tex={String.raw`\operatorname{rref}(A) = I_n`} />,
  },
  {
    index: 4,
    lectureId: 'lec-1-5',
    sectionBadge: '1.5',
    render: () => (
      <>
        <MathTex tex={String.raw`A`} /> is a product of elementary matrices
      </>
    ),
  },
  {
    index: 5,
    lectureId: 'lec-1-6',
    sectionBadge: '1.6',
    render: () => (
      <>
        <MathTex tex={String.raw`A\mathbf{x} = \mathbf{b}`} /> has a unique solution for every{' '}
        <MathTex tex={String.raw`\mathbf{b} \in \mathbb{R}^n`} />
      </>
    ),
  },
  {
    index: 6,
    lectureId: 'lec-2-3',
    sectionBadge: '2.3',
    render: () => <MathTex tex={String.raw`\det(A) \neq 0`} />,
  },
  {
    index: 7,
    lectureId: 'lec-post-2',
    sectionBadge: '4.4',
    render: () => (
      <>
        Columns of <MathTex tex={String.raw`A`} /> are linearly independent and form a basis for{' '}
        <MathTex tex={String.raw`\mathbb{R}^n`} />
      </>
    ),
  },
  {
    index: 8,
    lectureId: 'lec-post-6',
    sectionBadge: '5.3',
    render: () => (
      <>
        Rows of <MathTex tex={String.raw`A`} /> are linearly independent and span{' '}
        <MathTex tex={String.raw`\mathbb{R}^n`} />
      </>
    ),
  },
  {
    index: 9,
    lectureId: 'lec-post-6',
    sectionBadge: '5.3',
    render: () => (
      <>
        <MathTex tex={String.raw`\operatorname{rank}(A) = n`} /> and{' '}
        <MathTex tex={String.raw`\operatorname{nullity}(A) = 0`} />
      </>
    ),
  },
  {
    index: 10,
    lectureId: 'lec-14-15',
    sectionBadge: '6.1',
    render: () => (
      <>
        <MathTex tex={String.raw`\lambda = 0`} /> is not an eigenvalue of{' '}
        <MathTex tex={String.raw`A`} />
      </>
    ),
  },
];

export const ImtCheckerPanel: React.FC<ImtCheckerPanelProps> = ({ onNavigateLecture }) => {
  const palette = useCanvasPalette();
  const [size, setSize] = useState<MatrixSize>(2);
  const [matrix, setMatrix] = useState<number[][]>(() => cloneMatrix(PRESETS[2].invertible));
  const [activePreset, setActivePreset] = useState<PresetKey | null>('invertible');
  const [hoverFlip, setHoverFlip] = useState(false);
  const [lastFlippedCell, setLastFlippedCell] = useState<{ row: number; col: number } | null>(null);

  const analysis = useMemo(() => analyzeMatrix(matrix), [matrix]);

  const handleSizeChange = (nextSize: MatrixSize) => {
    if (nextSize === size) return;
    setSize(nextSize);
    const presetToLoad = activePreset ?? 'invertible';
    setMatrix(cloneMatrix(PRESETS[nextSize][presetToLoad]));
    setLastFlippedCell(null);
  };

  const handlePreset = (key: PresetKey) => {
    setMatrix(cloneMatrix(PRESETS[size][key]));
    setActivePreset(key);
    setLastFlippedCell(null);
  };

  const handleCellChange = (r: number, c: number, numValue: number) => {
    setMatrix((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? numValue : v)) : row))
    );
    setActivePreset(null);
    setLastFlippedCell(null);
  };

  const handleFlipOneEntry = () => {
    const flip = analysis.flipSuggestion;
    if (!flip) return;
    setMatrix((prev) =>
      prev.map((row, ri) =>
        ri === flip.row ? row.map((v, ci) => (ci === flip.col ? flip.to : v)) : row
      )
    );
    setActivePreset(null);
    setLastFlippedCell({ row: flip.row, col: flip.col });
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-page)',
    borderColor: 'var(--border-subtle)',
  };

  const inverseTex = useMemo(() => {
    if (!analysis.inverse) return '';
    return String.raw`A^{-1} = ` + formatLatexMatrix(analysis.inverse);
  }, [analysis.inverse]);

  const identityTex = useMemo(() => {
    return String.raw`\operatorname{rref}(A) = I_${analysis.n}`;
  }, [analysis.n]);

  const witnessTex = useMemo(() => {
    if (!analysis.witness) return '';
    const zeroVec = formatLatexVector(new Array<number>(analysis.n).fill(0));
    return (
      String.raw`\mathbf{x} = ` +
      formatLatexVector(analysis.witness) +
      String.raw`\neq \mathbf{0}, \qquad A\mathbf{x} = ` +
      zeroVec +
      String.raw` = 0\mathbf{x}`
    );
  }, [analysis.witness, analysis.n]);

  const rrefDisplayValues = useMemo(
    () => analysis.rref.map((row) => row.map((v) => toFraction(v, 1000))),
    [analysis.rref]
  );

  const detDisplay = toLatexFraction(analysis.det, 1000);

  return (
    <div className="space-y-4">
      {/* Matrix Input & Presets Card */}
      <div className="space-y-3.5 rounded-lg border p-4" style={cardStyle}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              Test Square Matrix A
            </div>
            <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Edit any entry to watch all 10 equivalent statements switch together.
            </p>
          </div>

          {/* 2x2 | 3x3 Size Toggle */}
          <div
            className="inline-flex rounded-md border p-0.5 text-[11px]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label="Matrix size"
          >
            {([2, 3] as MatrixSize[]).map((n) => {
              const active = size === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleSizeChange(n)}
                  className="rounded px-2.5 py-1 font-mono font-semibold transition"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent)',
                          color: '#FFFFFF',
                        }
                      : {
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {n}×{n}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editable Matrix + Preset Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex justify-center sm:justify-start">
            <BracketedMatrixInput
              label="A ="
              values={matrix}
              onChange={handleCellChange}
              step={1}
              min={-20}
              max={20}
              cellWidthClass="w-12 sm:w-14"
              highlightCell={(r, c) => {
                if (
                  hoverFlip &&
                  analysis.flipSuggestion &&
                  analysis.flipSuggestion.row === r &&
                  analysis.flipSuggestion.col === c
                ) {
                  return {
                    bg: palette.secondaryFill,
                    border: palette.secondary,
                    color: palette.text,
                  };
                }
                if (lastFlippedCell && lastFlippedCell.row === r && lastFlippedCell.col === c) {
                  return {
                    bg: analysis.isInvertible ? palette.okFill : palette.errFill,
                    border: analysis.isInvertible ? palette.ok : palette.err,
                    color: palette.text,
                  };
                }
                return undefined;
              }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 sm:max-w-[17rem] sm:justify-end">
            {(
              [
                { key: 'invertible', label: 'Invertible' },
                { key: 'singular-row', label: 'Singular (Dependent Row)' },
                { key: 'upper-zero-diag', label: 'Upper Triangular (Zero Diagonal)' },
              ] as { key: PresetKey; label: string }[]
            ).map((preset) => {
              const active = activePreset === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handlePreset(preset.key)}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-medium transition"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          borderColor: 'var(--accent-border)',
                          color: 'var(--accent-text)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {preset.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleFlipOneEntry}
              disabled={!analysis.flipSuggestion}
              onMouseEnter={() => setHoverFlip(true)}
              onMouseLeave={() => setHoverFlip(false)}
              className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition disabled:cursor-not-allowed disabled:opacity-45"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--gold-border)',
                color: 'var(--gold-text)',
              }}
            >
              <Shuffle className="h-3 w-3" />
              <span>Flip One Entry</span>
            </button>
          </div>
        </div>

        {/* Single-Entry Flip Helper Note */}
        <div
          className="rounded-md border px-3 py-1.5 text-[11px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          {analysis.flipSuggestion ? (
            <>
              <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                Single-entry sensitivity:
              </span>{' '}
              changing{' '}
              <MathTex
                tex={
                  String.raw`a_{${analysis.flipSuggestion.row + 1}${analysis.flipSuggestion.col + 1}}`
                }
              />{' '}
              from{' '}
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
                {toFraction(analysis.flipSuggestion.from, 1000)}
              </span>{' '}
              to{' '}
              <span className="font-mono" style={{ color: 'var(--gold-text)' }}>
                {toFraction(analysis.flipSuggestion.to, 1000)}
              </span>{' '}
              {analysis.flipSuggestion.targetInvertible
                ? 'restores invertibility.'
                : 'breaks invertibility and makes det(A) = 0.'}
            </>
          ) : (
            <>
              <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                Rank gap {analysis.nullity}:
              </span>{' '}
              changing a single entry can raise rank by at most 1, so at least {analysis.nullity}{' '}
              entries must change to restore invertibility.
            </>
          )}
        </div>
      </div>

      {/* Live Exact Math Telemetry */}
      <div className="space-y-3 rounded-lg border p-4" style={cardStyle}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <div
              className="rounded-md border px-2.5 py-1 font-mono"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: analysis.isInvertible ? 'var(--ok-border)' : 'var(--err-border)',
                color: analysis.isInvertible ? 'var(--ok-text)' : 'var(--err-text)',
              }}
            >
              <MathTex tex={String.raw`\det(A) = ` + detDisplay} />
            </div>
            <div
              className="rounded-md border px-2.5 py-1 font-mono"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <MathTex tex={String.raw`\operatorname{rank}(A) = ${analysis.rank}`} />
            </div>
            <div
              className="rounded-md border px-2.5 py-1 font-mono"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <MathTex tex={String.raw`\operatorname{nullity}(A) = ${analysis.nullity}`} />
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200"
            style={
              analysis.isInvertible
                ? {
                    backgroundColor: 'var(--ok-soft)',
                    borderColor: 'var(--ok-border)',
                    color: 'var(--ok-text)',
                  }
                : {
                    backgroundColor: 'var(--err-soft)',
                    borderColor: 'var(--err-border)',
                    color: 'var(--err-text)',
                  }
            }
          >
            {analysis.isInvertible ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Invertible · 10/10 Hold</span>
              </>
            ) : (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Singular · 0/10 Hold</span>
              </>
            )}
          </span>
        </div>

        {analysis.isInvertible ? (
          <div
            className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-around"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Full Pivot Form
              </span>
              <MathTex tex={identityTex} block />
            </div>
            <div
              className="hidden h-12 w-px sm:block"
              style={{ backgroundColor: 'var(--border-subtle)' }}
              aria-hidden="true"
            />
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ok-text)' }}
              >
                Exact Inverse
              </span>
              <MathTex tex={inverseTex} block />
            </div>
          </div>
        ) : (
          <div
            className="space-y-3 rounded-md border p-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--err-text)' }}
                >
                  RREF Zero Row (Missing Pivot)
                </div>
                <BracketedMatrixInput
                  label="rref(A) ="
                  values={rrefDisplayValues}
                  cellWidthClass="w-11 sm:w-12"
                  highlightCell={(r) =>
                    analysis.zeroRowFlags[r]
                      ? {
                          bg: palette.errFill,
                          border: palette.err,
                          color: palette.err,
                        }
                      : undefined
                  }
                />
              </div>

              {analysis.witness && (
                <div className="min-w-0 flex-1 space-y-1 sm:border-l sm:pl-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--err-text)' }}
                  >
                    Null-Space Witness Vector
                  </div>
                  <MathTex tex={witnessTex} block />
                  <p className="text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                    Confirms a nontrivial solution to <MathTex tex={String.raw`A\mathbf{x}=\mathbf{0}`} />,
                    linearly dependent columns, and eigenvalue{' '}
                    <MathTex tex={String.raw`\lambda = 0`} />.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* The 10 Equivalent Statements Checklist */}
      <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
        <div className="flex items-center justify-between gap-2 pb-1">
          <div
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-text)' }}
          >
            Invertible Matrix Theorem (All-or-Nothing Equivalences)
          </div>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Click a badge to open its lesson
          </span>
        </div>

        <ul className="divide-y">
          {IMT_STATEMENTS.map((stmt) => {
            const lectureTitle = findLecture(stmt.lectureId)?.lecture.title ?? `Lesson ${stmt.sectionBadge}`;
            return (
              <li
                key={stmt.index}
                className="flex items-center justify-between gap-2.5 py-2 transition-colors duration-200 first:pt-1 last:pb-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex min-w-0 items-baseline gap-2">
                  <span
                    className="w-4 shrink-0 font-mono text-[11px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {stmt.index}.
                  </span>
                  <span
                    className="text-xs leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {stmt.render()}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onNavigateLecture(stmt.lectureId)}
                    title={`Go to ${stmt.sectionBadge}: ${lectureTitle}`}
                    className="inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium transition hover:border-[var(--accent-border)] hover:text-[var(--accent-text)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span>{stmt.sectionBadge}</span>
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  </button>

                  <span
                    className="inline-flex w-[58px] items-center justify-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold transition-colors duration-200"
                    style={
                      analysis.isInvertible
                        ? {
                            backgroundColor: 'var(--ok-soft)',
                            borderColor: 'var(--ok-border)',
                            color: 'var(--ok-text)',
                          }
                        : {
                            backgroundColor: 'var(--err-soft)',
                            borderColor: 'var(--err-border)',
                            color: 'var(--err-text)',
                          }
                    }
                  >
                    {analysis.isInvertible ? (
                      <>
                        <Check className="h-2.5 w-2.5" />
                        <span>Holds</span>
                      </>
                    ) : (
                      <>
                        <X className="h-2.5 w-2.5" />
                        <span>Fails</span>
                      </>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
