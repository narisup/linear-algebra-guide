import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import { toLatexFraction } from './canvasUtils';

function matToTex(mat: number[][]): string {
  return `\\begin{bmatrix} ${mat.map((row) => row.map((v) => toLatexFraction(v)).join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;
}

interface SpacePreset {
  id: string;
  label: string;
  A: number[][];
  note: string;
}

const PRESETS: SpacePreset[] = [
  {
    id: 'rank2-2x3',
    label: '2×3 (Rank 2, Nullity 1)',
    A: [
      [1, 3, -1],
      [2, 6, 4],
    ],
    note: 'Pivot columns 1 & 3 of original A form Col(A); nonzero rows of RREF form Row(A).',
  },
  {
    id: 'rank2-3x4',
    label: '3×4 (Rank 2, Nullity 2)',
    A: [
      [1, -2, 0, 3],
      [2, -4, 1, 5],
      [-1, 2, 2, -5],
    ],
    note: 'Row 3 of RREF vanishes (rank = 2), while 2 free variables give nullity = 2 (2 + 2 = 4).',
  },
  {
    id: 'col-trap',
    label: 'Col(A) ≠ Col(R) Trap (2×2)',
    A: [
      [1, 2],
      [2, 4],
    ],
    note: 'Row reduction turns Col(A) = span{(1, 2)} into Col(R) = span{(1, 0)} — always pick columns from original A.',
  },
  {
    id: 'full-3x3',
    label: '3×3 Full Rank (Nullity 0)',
    A: [
      [1, 0, 2],
      [2, 1, 1],
      [0, 1, 3],
    ],
    note: 'Every column has a pivot: rank = 3, nullity = 0, and Null(A) = {0}.',
  },
];

function computeRrefAndSpaces(matrix: number[][]): {
  rref: number[][];
  pivotCols: number[];
  freeCols: number[];
  colBasisTex: string;
  rowBasisTex: string;
  nullBasisTex: string;
} {
  const m = matrix.length;
  const n = matrix[0]?.length ?? 0;
  const R = matrix.map((row) => row.map((v) => v));
  const pivotCols: number[] = [];
  const eps = 1e-8;
  let r = 0;

  for (let c = 0; c < n && r < m; c++) {
    let piv = r;
    for (let i = r + 1; i < m; i++) {
      if (Math.abs(R[i][c]) > Math.abs(R[piv][c])) piv = i;
    }
    if (Math.abs(R[piv][c]) < eps) continue;
    [R[r], R[piv]] = [R[piv], R[r]];
    const scale = R[r][c];
    for (let j = c; j < n; j++) R[r][j] /= scale;
    for (let i = 0; i < m; i++) {
      if (i !== r && Math.abs(R[i][c]) > eps) {
        const factor = R[i][c];
        for (let j = c; j < n; j++) R[i][j] -= factor * R[r][j];
      }
    }
    pivotCols.push(c);
    r++;
  }

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (Math.abs(R[i][j]) < 1e-7) R[i][j] = 0;
    }
  }

  const freeCols = Array.from({ length: n }, (_, j) => j).filter((j) => !pivotCols.includes(j));

  const colBasisTex =
    pivotCols.length === 0
      ? String.raw`\{\mathbf{0}\}`
      : String.raw`\left\{ ${pivotCols
          .map((c) => String.raw`\begin{bmatrix}${matrix.map((row) => toLatexFraction(row[c])).join(String.raw`\\`)}\end{bmatrix}`)
          .join(',\\; ')} \right\}`;

  const rowBasisTex =
    pivotCols.length === 0
      ? String.raw`\{\mathbf{0}\}`
      : String.raw`\left\{ ${pivotCols
          .map((_, idx) => `[${R[idx].map((v) => toLatexFraction(v)).join(',\\; ')}]`)
          .join(',\\; ')} \right\}`;

  const nullBasisTex =
    freeCols.length === 0
      ? String.raw`\{\mathbf{0}\} \quad (\text{only trivial solution})`
      : String.raw`\left\{ ${freeCols
          .map((fc) => {
            const vec = Array(n).fill(0);
            vec[fc] = 1;
            pivotCols.forEach((pc, pRow) => {
              vec[pc] = -R[pRow][fc];
            });
            return String.raw`\begin{bmatrix}${vec.map((v) => toLatexFraction(v)).join(String.raw`\\`)}\end{bmatrix}`;
          })
          .join(',\\; ')} \right\}`;

  return { rref: R, pivotCols, freeCols, colBasisTex, rowBasisTex, nullBasisTex };
}

export const FundamentalSpacesVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [presetIdx, setPresetIdx] = useState(0);
  const [customMat, setCustomMat] = useState<number[][]>(PRESETS[0].A.map((r) => [...r]));

  const activeMat = useMemo<number[][]>(() => {
    if (mode === 'hook') return PRESETS[2].A; // [1 2; 2 4] matches Stage 1 narrative
    if (mode === 'discovery') return PRESETS[presetIdx]?.A ?? PRESETS[0].A;
    if (mode === 'walkthrough') {
      return [
        [1, -3, 2, 2, 1, 0],
        [-2, 6, -4, -3, -1, 1],
        [0, 0, 1, 2, 1, -1],
        [1, -3, 3, 4, 2, 0],
      ];
    }
    if (mode === 'walkthrough2') {
      return [
        [1, 2, 0, -1, 3],
        [0, 0, 1, 2, -2],
        [2, 4, 1, 0, 4],
        [-1, -2, 2, 5, -7],
      ];
    }
    return customMat;
  }, [mode, presetIdx, customMat]);

  const spaces = useMemo(() => computeRrefAndSpaces(activeMat), [activeMat]);
  const m = activeMat.length;
  const n = activeMat[0]?.length ?? 0;
  const rank = spaces.pivotCols.length;
  const nullity = n - rank;

  const hudItems: TelemetryItem[] = [
    { label: 'Size', value: `${m} × ${n}`, tone: 'tertiary' },
    { label: 'rank(A)', value: String(rank), tone: 'ok' },
    { label: 'nullity(A)', value: String(nullity), tone: 'secondary' },
    { label: 'rank + nullity', value: `${rank} + ${nullity} = ${n}`, tone: 'primary' },
  ];

  const highlightA = (_r: number, c: number) => {
    const isPiv = spaces.pivotCols.includes(c);
    if (mode === 'walkthrough' && walkthroughStep === 2 && isPiv) {
      return { bg: palette.primaryFill, border: palette.primary, color: palette.primary };
    }
    if (mode === 'walkthrough2' && walkthroughStep === 1 && isPiv) {
      return { bg: palette.primaryFill, border: palette.primary, color: palette.primary };
    }
    return isPiv
      ? { bg: palette.tertiaryFill, border: palette.tertiary, color: palette.tertiary }
      : { bg: palette.surface, border: palette.border, color: palette.textMuted };
  };

  const highlightR = (r: number, c: number) => {
    const isNonZeroRow = spaces.rref[r]?.some((v) => Math.abs(v) > 1e-6);
    const isFreeCol = spaces.freeCols.includes(c);
    if (mode === 'walkthrough2' && walkthroughStep >= 2 && isFreeCol && isNonZeroRow) {
      return { bg: palette.secondaryFill, border: palette.secondary, color: palette.secondary };
    }
    if (isNonZeroRow) {
      return { bg: palette.okFill, border: palette.ok, color: palette.ok };
    }
    return { bg: palette.surface, border: palette.border, color: palette.textMuted, muted: true };
  };

  if (mode === 'hook') {
    return (
      <div
        className="space-y-4 px-5 py-5 sm:px-6 sm:py-5"
        style={{ backgroundColor: palette.surface, color: palette.text }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            One row operation changes Col(A) while keeping Row(A)
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              Original Col(A)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              RREF Col(R)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto text-center">
          <MathTex
            block
            tex={String.raw`A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix} \;\xrightarrow{R_2 - 2R_1}\; R = \begin{bmatrix} 1 & 2 \\ 0 & 0 \end{bmatrix}`}
          />
        </div>

        <div
          className="flex flex-col items-center gap-5 border-t pt-4 sm:flex-row sm:items-center"
          style={{ borderColor: palette.border }}
        >
          <svg
            viewBox="0 0 210 140"
            className="h-auto w-[200px] shrink-0"
            role="img"
            aria-label="Column space of A lies on the slanted line y = 2x along (1, 2), while column space of R lies on the horizontal x-axis along (1, 0)."
          >
            <defs>
              <marker
                id="fs-hook-tert"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={palette.tertiary} />
              </marker>
              <marker
                id="fs-hook-sec"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={palette.secondary} />
              </marker>
            </defs>

            {/* Axes */}
            <line x1="18" y1="110" x2="196" y2="110" stroke={palette.axes} strokeWidth="1" />
            <line x1="50" y1="130" x2="50" y2="12" stroke={palette.axes} strokeWidth="1" />

            {/* Slanted line y = 2x (Col(A)) */}
            <line
              x1="36"
              y1="138"
              x2="108"
              y2="-6"
              stroke={palette.tertiary}
              strokeOpacity="0.35"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            {/* Horizontal line y = 0 (Col(R)) */}
            <line
              x1="22"
              y1="110"
              x2="188"
              y2="110"
              stroke={palette.secondary}
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />

            {/* Vector (1, 2) in tertiary (scale: 34px per unit) */}
            <line
              x1="50"
              y1="110"
              x2="84"
              y2="42"
              stroke={palette.tertiary}
              strokeWidth="2.5"
              markerEnd="url(#fs-hook-tert)"
            />
            {/* Vector (1, 0) in secondary */}
            <line
              x1="50"
              y1="110"
              x2="84"
              y2="110"
              stroke={palette.secondary}
              strokeWidth="2.5"
              markerEnd="url(#fs-hook-sec)"
            />

            <circle cx="50" cy="110" r="3" fill={palette.textMuted} />
            <text x="92" y="38" fontSize="11" fontWeight="600" fill={palette.tertiary}>
              Col(A): (1, 2), y = 2x
            </text>
            <text x="92" y="126" fontSize="11" fontWeight="600" fill={palette.secondary}>
              Col(R): (1, 0), y = 0
            </text>
          </svg>

          <div className="space-y-2 text-xs leading-relaxed" style={{ color: palette.textMuted }}>
            <p>
              <strong style={{ color: palette.text }}>Column space rotated:</strong>{' '}
              <span style={{ color: palette.tertiary }}>Col(A)</span> is the line{' '}
              <span className="font-mono">y = 2x</span>, while{' '}
              <span style={{ color: palette.secondary }}>Col(R)</span> lies on the{' '}
              <span className="font-mono">x</span>-axis, so always take pivot columns from original{' '}
              <span className="font-mono">A</span>.
            </p>
            <p>
              <strong style={{ color: palette.text }}>Row space &amp; ratio survived:</strong> both
              matrices share <span className="font-mono">Row = span&#123;(1, 2)&#125;</span> and the
              column relation <span className="font-mono">Col 2 = 2 · Col 1</span>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (mode !== 'sandbox') {
    const stepNote =
      mode === 'discovery'
        ? PRESETS[presetIdx]?.note
        : 'Row operations preserve Row(A) and Null(A), never Col(A). Always read Col(A) basis vectors from the original matrix A.';
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="space-y-4 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-around gap-6">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                Original A (Pivot Cols → Col(A))
              </span>
              <MathTex block tex={`A = ${matToTex(activeMat)}`} />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-semibold" style={{ color: palette.secondary }}>
                rref(A) (Nonzero Rows → Row(A))
              </span>
              <MathTex block tex={`R = ${matToTex(spaces.rref)}`} />
            </div>
          </div>

          <div
            className="grid gap-4 border-t pt-3 sm:grid-cols-3"
            style={{ borderColor: palette.border }}
          >
            <div>
              <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                Col(A) ⊆ ℝ^{m} (Original A)
              </div>
              <MathTex tex={spaces.colBasisTex} />
            </div>
            <div>
              <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.secondary }}>
                Row(A) ⊆ ℝ^{n} (Rows of R)
              </div>
              <MathTex tex={spaces.rowBasisTex} />
            </div>
            <div>
              <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.text }}>
                Null(A) ⊆ ℝ^{n} (Ax = 0)
              </div>
              <MathTex tex={spaces.nullBasisTex} />
            </div>
          </div>

          {mode === 'walkthrough2' && walkthroughStep >= 2 && (
            <div className="border-t pt-3" style={{ borderColor: palette.border }}>
              <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.secondary }}>
                Dependency Relations (Read from Non-Pivot Columns of R)
              </div>
              <MathTex
                block
                tex={String.raw`\mathbf{v}_2 = 2\mathbf{v}_1, \qquad \mathbf{v}_4 = -\mathbf{v}_1 + 2\mathbf{v}_3, \qquad \mathbf{v}_5 = 3\mathbf{v}_1 - 2\mathbf{v}_3`}
              />
            </div>
          )}

          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
            style={{ borderColor: palette.border }}
          >
            {mode === 'discovery' && (
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((pr, idx) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => {
                      setPresetIdx(idx);
                      setCustomMat(pr.A.map((r) => [...r]));
                    }}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                    style={
                      presetIdx === idx
                        ? {
                            backgroundColor: palette.primaryFill,
                            borderColor: palette.primary,
                            color: palette.primary,
                          }
                        : {
                            backgroundColor: palette.badgeBg,
                            borderColor: palette.border,
                            color: palette.textMuted,
                          }
                    }
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            )}
            <p className="text-[11px]" style={{ color: palette.textMuted }}>
              {stepNote}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Fundamental Spaces & Rank-Nullity"
        badge={{ text: `dim Col = dim Row = ${rank}`, tone: 'ok' }}
        items={hudItems}
      />

      <div className="space-y-4 p-4 text-xs">
        <div className="flex flex-wrap items-center justify-around gap-6">
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.tertiary }}>
              Original A (Pivot Cols → Col(A))
            </span>
            <BracketedMatrixInput
              label="A ="
              values={activeMat}
              cellWidthClass="w-10 sm:w-11"
              highlightCell={highlightA}
              onChange={(r, c, val) =>
                setCustomMat((prev) =>
                  prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row))
                )
              }
            />
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.ok }}>
              rref(A) (Nonzero Rows → Row(A))
            </span>
            <BracketedMatrixInput
              label="R ="
              values={spaces.rref}
              cellWidthClass="w-10 sm:w-11"
              highlightCell={highlightR}
            />
          </div>
        </div>

        {/* Fundamental Spaces Bases */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div
            className="rounded-lg border px-3 py-2.5"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.tertiary }}>
              Col(A) ⊆ ℝ^{m} (Original A)
            </div>
            <MathTex tex={spaces.colBasisTex} />
          </div>

          <div
            className="rounded-lg border px-3 py-2.5"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.ok }}>
              Row(A) ⊆ ℝ^{n} (Rows of R)
            </div>
            <MathTex tex={spaces.rowBasisTex} />
          </div>

          <div
            className="rounded-lg border px-3 py-2.5"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.secondary }}>
              <span>Null(A) ⊆ ℝ^{n}</span>
              <span className="inline-flex items-center gap-1" style={{ color: palette.ok }}>
                <CheckCircle2 className="h-3 w-3" /> Ax = 0
              </span>
            </div>
            <MathTex tex={spaces.nullBasisTex} />
          </div>
        </div>

        <div
          className="flex items-start gap-2 rounded-lg border px-3.5 py-2.5"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.secondary }} />
          <span>
            Row operations preserve Row(A) and Null(A), never Col(A). Always read Col(A) basis vectors from the original matrix A.
          </span>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
          style={{ borderColor: palette.border }}
        >
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((pr, idx) => (
              <button
                key={pr.id}
                type="button"
                onClick={() => {
                  setPresetIdx(idx);
                  setCustomMat(pr.A.map((r) => [...r]));
                }}
                className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                style={
                  JSON.stringify(customMat) === JSON.stringify(pr.A)
                    ? {
                        backgroundColor: palette.primaryFill,
                        borderColor: palette.primary,
                        color: palette.primary,
                      }
                    : {
                        backgroundColor: palette.badgeBg,
                        borderColor: palette.border,
                        color: palette.textMuted,
                      }
                }
              >
                {pr.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCustomMat(PRESETS[0].A.map((r) => [...r]))}
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px]"
            style={{
              backgroundColor: palette.badgeBg,
              borderColor: palette.border,
              color: palette.textMuted,
            }}
          >
            <RefreshCw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
};
