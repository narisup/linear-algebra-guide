import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import { toLatexFraction } from './canvasUtils';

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
              onChange={
                mode === 'sandbox'
                  ? (r, c, val) =>
                      setCustomMat((prev) =>
                        prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row))
                      )
                  : undefined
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

        {mode === 'walkthrough2' && walkthroughStep >= 2 && (
          <div
            className="rounded-lg border px-3.5 py-2.5"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.secondary }}
          >
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.secondary }}>
              Dependency Relations (Read from Non-Pivot Columns of R)
            </div>
            <MathTex
              block
              tex={String.raw`\mathbf{v}_2 = 2\mathbf{v}_1, \qquad \mathbf{v}_4 = -\mathbf{v}_1 + 2\mathbf{v}_3, \qquad \mathbf{v}_5 = 3\mathbf{v}_1 - 2\mathbf{v}_3`}
            />
          </div>
        )}

        <div
          className="flex items-start gap-2 rounded-lg border px-3.5 py-2.5"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.secondary }} />
          <span>
            {mode === 'hook'
              ? PRESETS[2].note
              : mode === 'discovery'
              ? PRESETS[presetIdx]?.note
              : 'Row operations preserve Row(A) and Null(A), never Col(A). Always read Col(A) basis vectors from the original matrix A.'}
          </span>
        </div>

        {(mode === 'discovery' || mode === 'sandbox') && (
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
                    (mode === 'discovery' ? presetIdx === idx : JSON.stringify(customMat) === JSON.stringify(pr.A))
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
            {mode === 'sandbox' && (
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
            )}
          </div>
        )}
      </div>
    </div>
  );
};
