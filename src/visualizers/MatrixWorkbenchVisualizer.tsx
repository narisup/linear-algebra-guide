import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import { toFraction, toLatexFraction } from './canvasUtils';

/* ============================================================================
 * 1. Lesson 1.3 — Matrix Arithmetic & Block Views (Row i × Col j Workbench)
 * ========================================================================== */
const ARITH_A: number[][] = [
  [1, 2, 4],
  [2, 6, 0],
];
const ARITH_B: number[][] = [
  [4, 1, 4],
  [0, -1, 3],
  [2, 7, 5],
];

function matMul(A: number[][], B: number[][]): number[][] {
  const m = A.length;
  const k = A[0].length;
  const n = B[0].length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let sum = 0;
      for (let t = 0; t < k; t++) sum += A[i][t] * B[t][j];
      return sum;
    })
  );
}

export const MatrixArithmeticVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [A, setA] = useState<number[][]>(ARITH_A);
  const [B, setB] = useState<number[][]>(ARITH_B);
  const [selRow, setSelRow] = useState<number>(0);
  const [selCol, setSelCol] = useState<number>(0);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [conceptTab, setConceptTab] = useState<'entry' | 'column' | 'transpose'>('entry');

  const activeA = mode === 'sandbox' ? A : ARITH_A;
  const activeB = mode === 'sandbox' ? B : ARITH_B;
  const prod = useMemo(() => matMul(activeA, activeB), [activeA, activeB]);

  const baseRow =
    mode === 'walkthrough' || mode === 'walkthrough2'
      ? Math.min(1, Math.floor(walkthroughStep / 2))
      : selRow;
  const baseCol =
    mode === 'walkthrough' || mode === 'walkthrough2'
      ? walkthroughStep % 3
      : selCol;

  const effectiveRow = hoverCell ? hoverCell[0] : baseRow;
  const effectiveCol = hoverCell ? hoverCell[1] : baseCol;

  const dotTerms = activeA[effectiveRow].map((aVal, k) => ({
    a: aVal,
    b: activeB[k][effectiveCol],
    p: aVal * activeB[k][effectiveCol],
    k: k + 1,
  }));
  const dotSum = dotTerms.reduce((acc, t) => acc + t.p, 0);

  const symSum = dotTerms
    .map((t) => `a_{${effectiveRow + 1}${t.k}}b_{${t.k}${effectiveCol + 1}}`)
    .join(' + ');
  const numSum = dotTerms
    .map((t) => `(${toLatexFraction(t.a)})(${toLatexFraction(t.b)})`)
    .join(' + ');
  const dotFormulaTex = String.raw`(AB)_{${effectiveRow + 1}${effectiveCol + 1}} = ${symSum} = ${numSum} = ${toLatexFraction(dotSum)}`;

  const colComboTex = String.raw`\text{col}_{${effectiveCol + 1}}(AB) = ${toLatexFraction(
    activeB[0][effectiveCol]
  )}\begin{bmatrix}${toLatexFraction(activeA[0][0])}\\${toLatexFraction(
    activeA[1][0]
  )}\end{bmatrix} + (${toLatexFraction(activeB[1][effectiveCol])})\begin{bmatrix}${toLatexFraction(
    activeA[0][1]
  )}\\${toLatexFraction(activeA[1][1])}\end{bmatrix} + (${toLatexFraction(
    activeB[2][effectiveCol]
  )})\begin{bmatrix}${toLatexFraction(activeA[0][2])}\\${toLatexFraction(
    activeA[1][2]
  )}\end{bmatrix} = \begin{bmatrix}${toLatexFraction(prod[0][effectiveCol])}\\${toLatexFraction(
    prod[1][effectiveCol]
  )}\end{bmatrix}`;

  const telemetry: TelemetryItem[] = [
    { label: 'Shape', value: '(2×3)(3×3) → 2×3', tone: 'tertiary' },
    {
      label: 'Active Entry',
      value: `(AB)₍${effectiveRow + 1},${effectiveCol + 1}₎ = ${toFraction(dotSum)}`,
      tone: 'primary',
    },
    { label: 'Inner Dim', value: '3 = 3 ✓', tone: 'ok' },
  ];

  const interactiveCells = true;

  const rowColor = mode === 'sandbox' ? palette.primary : palette.tertiary;
  const colColor = mode === 'sandbox' ? palette.tertiary : palette.secondary;
  const outColor = mode === 'sandbox' ? palette.secondary : palette.tertiary;
  const rowFill = mode === 'sandbox' ? palette.primaryFill : palette.tertiaryFill;
  const colFill = mode === 'sandbox' ? palette.tertiaryFill : palette.secondaryFill;
  const outFill = mode === 'sandbox' ? palette.secondaryFill : palette.tertiaryFill;

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      {mode === 'sandbox' ? (
        <DockedTelemetryBar title="Matrix Multiplication Workbench" items={telemetry} />
      ) : (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-medium" style={{ color: palette.textMuted }}>
            Hover or tap any entry in AB to trace Row i × Col j
          </span>
          <span className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
            (2×3)(3×3) → 2×3
          </span>
        </div>
      )}

      <div className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-center gap-4">
          {/* Matrix A */}
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: rowColor }}>
              A (Row {effectiveRow + 1})
            </span>
            <BracketedMatrixInput
              values={activeA}
              cellWidthClass="w-11 sm:w-12"
              highlightCell={(i) =>
                i === effectiveRow
                  ? { bg: rowFill, border: rowColor, color: rowColor }
                  : { bg: palette.surface, border: palette.border, color: palette.textMuted, muted: true }
              }
            />
          </div>

          <span className="font-mono text-sm font-bold" style={{ color: palette.textMuted }}>
            ×
          </span>

          {/* Matrix B */}
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: colColor }}>
              B (Col {effectiveCol + 1})
            </span>
            <BracketedMatrixInput
              values={activeB}
              cellWidthClass="w-11 sm:w-12"
              highlightCell={(_k, j) =>
                j === effectiveCol
                  ? { bg: colFill, border: colColor, color: colColor }
                  : { bg: palette.surface, border: palette.border, color: palette.textMuted, muted: true }
              }
            />
          </div>

          <span className="font-mono text-sm font-bold" style={{ color: palette.textMuted }}>
            =
          </span>

          {/* Product Matrix AB */}
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: outColor }}>
              AB {interactiveCells ? '(Hover or Tap)' : ''}
            </span>
            <BracketedMatrixInput
              values={prod}
              cellWidthClass="w-11 sm:w-12"
              onCellHover={(i, j) => setHoverCell([i, j])}
              onCellLeave={() => setHoverCell(null)}
              onCellClick={(i, j) => {
                setSelRow(i);
                setSelCol(j);
              }}
              highlightCell={(i, j) =>
                i === effectiveRow && j === effectiveCol
                  ? { bg: outFill, border: outColor, color: outColor }
                  : { bg: palette.surface, border: palette.border, color: palette.text }
              }
            />
          </div>
        </div>

        {/* Formula Readout */}
        <div
          className={
            mode === 'sandbox'
              ? 'rounded-lg border px-3.5 py-2.5 text-xs'
              : 'border-t pt-3 text-xs'
          }
          style={
            mode === 'sandbox'
              ? { backgroundColor: palette.badgeBg, borderColor: palette.border }
              : { borderColor: palette.border }
          }
        >
          {mode === 'discovery' && conceptTab === 'column' ? (
            <MathTex block tex={colComboTex} />
          ) : mode === 'discovery' && conceptTab === 'transpose' ? (
            <MathTex
              block
              tex={String.raw`(AB)^T = B^T A^T \quad (\text{order reverses so inner dimensions match: } (3\times 3)(3\times 2) \to 3\times 2)`}
            />
          ) : (
            <MathTex block tex={dotFormulaTex} />
          )}
        </div>

        {/* Stage 2 Concepts: 3 Conceptual View Presets */}
        {mode === 'discovery' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'entry', label: 'Row × Column Entry' },
                { id: 'column', label: 'Column Combination A·bⱼ' },
                { id: 'transpose', label: 'Transpose Rule (AB)ᵀ' },
              ] as const
            ).map((tab) => {
              const active = conceptTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setConceptTab(tab.id)}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    active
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
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Stage 5 Lab: Editable A entries */}
        {mode === 'sandbox' && (
          <div
            className="space-y-2.5 border-t pt-3 text-xs"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px]" style={{ color: palette.textMuted }}>
                Hover or tap any entry in <strong>AB</strong> to trace Row i × Col j, or tweak entries of A &amp; B:
              </span>
              <button
                type="button"
                onClick={() => {
                  setA(ARITH_A);
                  setB(ARITH_B);
                  setSelRow(0);
                  setSelCol(0);
                }}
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
            <div className="flex flex-wrap items-center gap-6">
              <BracketedMatrixInput
                label="A ="
                values={A}
                step={1}
                min={-9}
                max={9}
                cellWidthClass="w-13 sm:w-14"
                highlightCell={(i) =>
                  i === selRow ? { border: palette.primary, bg: palette.surface } : undefined
                }
                onChange={(i, k, numVal) =>
                  setA((prev) =>
                    prev.map((r, ri) =>
                      ri === i ? r.map((c, ci) => (ci === k ? numVal : c)) : r
                    )
                  )
                }
              />
              <BracketedMatrixInput
                label="B ="
                values={B}
                step={1}
                min={-9}
                max={9}
                cellWidthClass="w-13 sm:w-14"
                highlightCell={(_k, j) =>
                  j === selCol ? { border: palette.tertiary, bg: palette.surface } : undefined
                }
                onChange={(k, j, numVal) =>
                  setB((prev) =>
                    prev.map((r, ri) =>
                      ri === k ? r.map((c, ci) => (ci === j ? numVal : c)) : r
                    )
                  )
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Lesson 1.4 — Matrix Inverses & Non-Commutativity Workbench
 * ========================================================================== */
type Mat2 = [[number, number], [number, number]];

const INV_PRESETS: { id: string; label: string; A: Mat2; B: Mat2; note: string }[] = [
  {
    id: 'invertible',
    label: 'Invertible (ad − bc ≠ 0)',
    A: [
      [2, 1],
      [5, 3],
    ],
    B: [
      [1, 2],
      [0, 1],
    ],
    note: 'det(A) = 1 ≠ 0, so A⁻¹ exists cleanly and (AB)⁻¹ = B⁻¹A⁻¹.',
  },
  {
    id: 'singular',
    label: 'Singular (ad − bc = 0)',
    A: [
      [2, 4],
      [1, 2],
    ],
    B: [
      [1, -2],
      [-0.5, 1],
    ],
    note: 'det(A) = 0: A has no inverse, and nonzero A, B can satisfy AB = 0!',
  },
  {
    id: 'noncommute',
    label: 'Non-Commuting (AB ≠ BA)',
    A: [
      [1, 2],
      [0, 1],
    ],
    B: [
      [1, 0],
      [3, 1],
    ],
    note: 'Swapping multiplication order changes the resulting matrix entries.',
  },
];

function mul2(X: Mat2, Y: Mat2): Mat2 {
  return [
    [X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]],
    [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]],
  ];
}

function mat2Tex(M: Mat2): string {
  return String.raw`\begin{bmatrix} ${toLatexFraction(M[0][0])} & ${toLatexFraction(M[0][1])} \\ ${toLatexFraction(M[1][0])} & ${toLatexFraction(M[1][1])} \end{bmatrix}`;
}

export const MatrixInverseVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [presetIdx, setPresetIdx] = useState(0);
  const [A, setA] = useState<Mat2>(INV_PRESETS[0].A);
  const [B, setB] = useState<Mat2>(INV_PRESETS[0].B);

  const activePair = useMemo(() => {
    if (mode === 'hook') return { A: INV_PRESETS[0].A, B: INV_PRESETS[0].B };
    if (mode === 'discovery') return INV_PRESETS[presetIdx] ?? INV_PRESETS[0];
    if (mode === 'walkthrough') {
      return walkthroughStep === 0 ? INV_PRESETS[2] : INV_PRESETS[0];
    }
    if (mode === 'walkthrough2') {
      return walkthroughStep <= 1 ? INV_PRESETS[0] : INV_PRESETS[1];
    }
    return { A, B };
  }, [mode, presetIdx, walkthroughStep, A, B]);

  const detA = activePair.A[0][0] * activePair.A[1][1] - activePair.A[0][1] * activePair.A[1][0];
  const invertible = Math.abs(detA) > 1e-7;
  const invA: Mat2 | null = invertible
    ? [
        [activePair.A[1][1] / detA, -activePair.A[0][1] / detA],
        [-activePair.A[1][0] / detA, activePair.A[0][0] / detA],
      ]
    : null;
  const AB = mul2(activePair.A, activePair.B);
  const BA = mul2(activePair.B, activePair.A);
  const commutes =
    Math.abs(AB[0][0] - BA[0][0]) < 1e-6 &&
    Math.abs(AB[0][1] - BA[0][1]) < 1e-6 &&
    Math.abs(AB[1][0] - BA[1][0]) < 1e-6 &&
    Math.abs(AB[1][1] - BA[1][1]) < 1e-6;

  const telemetry: TelemetryItem[] = [
    { label: 'ad − bc', value: toFraction(detA), tone: invertible ? 'ok' : 'err' },
    { label: 'Inverse A⁻¹', value: invertible ? 'Exists' : 'Does Not Exist', tone: invertible ? 'ok' : 'err' },
    { label: 'Order', value: commutes ? 'AB = BA' : 'AB ≠ BA', tone: commutes ? 'tertiary' : 'secondary' },
  ];

  if (mode !== 'sandbox') {
    const activePreset = INV_PRESETS[presetIdx] ?? INV_PRESETS[0];
    const showOrderOnly = mode === 'discovery' && activePreset.id === 'noncommute';
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-medium" style={{ color: palette.textMuted }}>
            {mode === 'hook'
              ? '2 × 2 Matrix Inverse (ad − bc ≠ 0)'
              : mode === 'discovery'
              ? activePreset.label
              : `Step ${walkthroughStep + 1} · ${invertible ? 'Invertible (ad − bc ≠ 0)' : 'Singular (ad − bc = 0)'}`}
          </span>
          <span className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
            ad − bc = {toFraction(detA)}
          </span>
        </div>

        <div className="space-y-3.5 p-4 text-xs">
          {mode === 'hook' ? (
            <div className="overflow-x-auto py-1">
              <MathTex
                block
                tex={String.raw`A = ${mat2Tex(activePair.A)} \implies A^{-1} = \frac{1}{${toLatexFraction(detA)}}\begin{bmatrix} ${toLatexFraction(activePair.A[1][1])} & ${toLatexFraction(-activePair.A[0][1])} \\ ${toLatexFraction(-activePair.A[1][0])} & ${toLatexFraction(activePair.A[0][0])} \end{bmatrix} = ${mat2Tex(invA!)}`}
              />
            </div>
          ) : showOrderOnly ? (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                Order Check: AB vs. BA
              </div>
              <div className="overflow-x-auto">
                <MathTex block tex={String.raw`AB = ${mat2Tex(AB)}, \qquad BA = ${mat2Tex(BA)}`} />
              </div>
            </div>
          ) : (
            <div className={mode === 'discovery' ? 'space-y-2' : 'grid gap-4 sm:grid-cols-2'}>
              <div className="overflow-x-auto">
                <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                  2 × 2 Inverse Formula
                </div>
                <MathTex
                  block
                  tex={
                    invA
                      ? String.raw`A = ${mat2Tex(activePair.A)} \implies A^{-1} = \frac{1}{${toLatexFraction(detA)}}\begin{bmatrix} ${toLatexFraction(activePair.A[1][1])} & ${toLatexFraction(-activePair.A[0][1])} \\ ${toLatexFraction(-activePair.A[1][0])} & ${toLatexFraction(activePair.A[0][0])} \end{bmatrix} = ${mat2Tex(invA)}`
                      : String.raw`A = ${mat2Tex(activePair.A)}, \quad ad - bc = 0 \implies A^{-1}\text{ does not exist}`
                  }
                />
              </div>
              {mode !== 'discovery' && (
                <div className="overflow-x-auto sm:border-l sm:pl-4" style={{ borderColor: palette.border }}>
                  <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.secondary }}>
                    Order Check: AB vs. BA
                  </div>
                  <MathTex block tex={String.raw`AB = ${mat2Tex(AB)}, \qquad BA = ${mat2Tex(BA)}`} />
                </div>
              )}
            </div>
          )}

          {mode === 'discovery' && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: palette.border }}>
              <div className="flex flex-wrap gap-1.5">
                {INV_PRESETS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresetIdx(idx)}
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
                    {p.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px]" style={{ color: palette.textMuted }}>
                {activePreset.note}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar title="Inverses & Matrix Algebra Workbench" items={telemetry} />

      <div className="space-y-3.5 p-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div
            className="rounded-lg border p-3"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            <div
              className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.primary }}
            >
              2 × 2 Inverse Formula
            </div>
            <MathTex
              block
              tex={
                invA
                  ? String.raw`A = ${mat2Tex(activePair.A)} \implies A^{-1} = \frac{1}{${toLatexFraction(detA)}}\begin{bmatrix} ${toLatexFraction(activePair.A[1][1])} & ${toLatexFraction(-activePair.A[0][1])} \\ ${toLatexFraction(-activePair.A[1][0])} & ${toLatexFraction(activePair.A[0][0])} \end{bmatrix} = ${mat2Tex(invA)}`
                  : String.raw`A = ${mat2Tex(activePair.A)}, \quad ad - bc = 0 \implies A^{-1}\text{ does not exist}`
              }
            />
          </div>

          <div
            className="rounded-lg border p-3"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            <div
              className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.tertiary }}
            >
              Order Check: AB vs. BA
            </div>
            <MathTex
              block
              tex={String.raw`AB = ${mat2Tex(AB)}, \qquad BA = ${mat2Tex(BA)}`}
            />
          </div>
        </div>

        {mode === 'sandbox' && (
          <div
            className="space-y-3 border-t pt-3"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {INV_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setA([
                        [p.A[0][0], p.A[0][1]],
                        [p.A[1][0], p.A[1][1]],
                      ]);
                      setB([
                        [p.B[0][0], p.B[0][1]],
                        [p.B[1][0], p.B[1][1]],
                      ]);
                    }}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: palette.badgeBg,
                      borderColor: palette.borderStrong,
                      color: palette.text,
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setA(INV_PRESETS[0].A);
                  setB(INV_PRESETS[0].B);
                }}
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

            <div className="flex flex-wrap items-center gap-6">
              <BracketedMatrixInput
                label="A ="
                values={A}
                step={1}
                min={-6}
                max={6}
                cellWidthClass="w-14"
                onChange={(r, c, numVal) => {
                  const next: Mat2 = [
                    [A[0][0], A[0][1]],
                    [A[1][0], A[1][1]],
                  ];
                  next[r][c] = numVal;
                  setA(next);
                }}
              />
              <BracketedMatrixInput
                label="B ="
                values={B}
                step={1}
                min={-6}
                max={6}
                cellWidthClass="w-14"
                onChange={(r, c, numVal) => {
                  const next: Mat2 = [
                    [B[0][0], B[0][1]],
                    [B[1][0], B[1][1]],
                  ];
                  next[r][c] = numVal;
                  setB(next);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Lesson 1.5 — Elementary Matrices & [A | I] → [I | A⁻¹] Workbench
 * ========================================================================== */
interface ElemStep {
  title: string;
  opTex: string;
  elemTex: string;
  augTex: string;
}

const ELEM_STEPS: ElemStep[] = [
  {
    title: 'Initial Augmented Matrix [A | I]',
    opTex: String.raw`\text{Start with } [A \mid I_2]`,
    elemTex: String.raw`I_2 = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}`,
    augTex: String.raw`\left[\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 2 & 5 & 0 & 1 \end{array}\right]`,
  },
  {
    title: 'Eliminate Below Pivot 1: R₂ − 2R₁ → R₂',
    opTex: String.raw`E_1 A = \begin{bmatrix} 1 & 0 \\ -2 & 1 \end{bmatrix} A`,
    elemTex: String.raw`E_1 = \begin{bmatrix} 1 & 0 \\ -2 & 1 \end{bmatrix}`,
    augTex: String.raw`\left[\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 0 & 1 & -2 & 1 \end{array}\right]`,
  },
  {
    title: 'Clear Above Pivot 2: R₁ − 2R₂ → R₁',
    opTex: String.raw`E_2 E_1 A = I_2 \implies A^{-1} = E_2 E_1`,
    elemTex: String.raw`E_2 = \begin{bmatrix} 1 & -2 \\ 0 & 1 \end{bmatrix}`,
    augTex: String.raw`\left[\begin{array}{cc|cc} 1 & 0 & 5 & -2 \\ 0 & 1 & -2 & 1 \end{array}\right]`,
  },
];

const ELEM_CONCEPTS = [
  {
    id: 'scale',
    label: 'Row Scale (kRᵢ)',
    eTex: String.raw`E = \begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}`,
    invTex: String.raw`E^{-1} = \begin{bmatrix} \frac{1}{3} & 0 \\ 0 & 1 \end{bmatrix}`,
    note: 'Multiply Row 1 by 3; undone by scaling Row 1 by 1/3.',
  },
  {
    id: 'swap',
    label: 'Row Swap (R₁ ↔ R₂)',
    eTex: String.raw`E = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}`,
    invTex: String.raw`E^{-1} = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix} = E`,
    note: 'Swapping two rows is its own inverse.',
  },
  {
    id: 'add',
    label: 'Row Add (R₂ − 2R₁)',
    eTex: String.raw`E = \begin{bmatrix} 1 & 0 \\ -2 & 1 \end{bmatrix}`,
    invTex: String.raw`E^{-1} = \begin{bmatrix} 1 & 0 \\ 2 & 1 \end{bmatrix}`,
    note: 'Subtracting 2R₁ from R₂ is undone by adding +2R₁ back.',
  },
];

export const ElementaryMatricesVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [stepIdx, setStepIdx] = useState(0);
  const [conceptIdx, setConceptIdx] = useState(0);

  const displayedIdx =
    mode === 'hook'
      ? 0
      : mode === 'walkthrough' || mode === 'walkthrough2'
      ? Math.max(0, Math.min(ELEM_STEPS.length - 1, walkthroughStep))
      : stepIdx;

  const cur = ELEM_STEPS[displayedIdx] ?? ELEM_STEPS[0];

  const telemetry: TelemetryItem[] =
    mode === 'discovery'
      ? [
          { label: 'Operation', value: ELEM_CONCEPTS[conceptIdx].label, tone: 'primary' },
          { label: 'Property', value: 'Every E is invertible', tone: 'ok' },
        ]
      : [
          { label: 'Step', value: `${displayedIdx + 1} / ${ELEM_STEPS.length}`, tone: 'primary' },
          {
            label: 'Status',
            value: displayedIdx === ELEM_STEPS.length - 1 ? '[I | A⁻¹] Reached' : 'Reducing [A | I]',
            tone: displayedIdx === ELEM_STEPS.length - 1 ? 'ok' : 'secondary',
          },
        ];

  if (mode !== 'sandbox') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-medium" style={{ color: palette.textMuted }}>
            {mode === 'discovery'
              ? ELEM_CONCEPTS[conceptIdx].label
              : `Step ${displayedIdx + 1} of ${ELEM_STEPS.length} · ${cur.title}`}
          </span>
          <span className="text-[11px]" style={{ color: palette.textMuted }}>
            {mode === 'discovery' ? 'Every elementary matrix E is invertible' : '[A | I] → [I | A⁻¹]'}
          </span>
        </div>

        <div className="space-y-3.5 p-4 text-xs">
          {mode === 'discovery' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="overflow-x-auto">
                  <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                    Elementary Matrix E
                  </div>
                  <MathTex block tex={ELEM_CONCEPTS[conceptIdx].eTex} />
                </div>
                <div className="overflow-x-auto sm:border-l sm:pl-4" style={{ borderColor: palette.border }}>
                  <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.secondary }}>
                    Inverse Operation E⁻¹
                  </div>
                  <MathTex block tex={ELEM_CONCEPTS[conceptIdx].invTex} />
                </div>
              </div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                style={{ borderColor: palette.border }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {ELEM_CONCEPTS.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setConceptIdx(idx)}
                      className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                      style={
                        conceptIdx === idx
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
                      {c.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px]" style={{ color: palette.textMuted }}>
                  {ELEM_CONCEPTS[conceptIdx].note}
                </span>
              </div>
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="overflow-x-auto">
                <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                  Left Multiplier
                </div>
                <MathTex block tex={cur.elemTex} />
              </div>
              <div className="overflow-x-auto sm:border-l sm:pl-4" style={{ borderColor: palette.border }}>
                <div className="mb-1 text-[11px] font-semibold" style={{ color: palette.secondary }}>
                  Augmented Tableau
                </div>
                <MathTex block tex={cur.augTex} />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar title="Elementary Matrices & [A | I] Inversion" items={telemetry} />

      <div className="space-y-3.5 p-4 text-xs">
        <div className="font-semibold" style={{ color: palette.primary }}>
              Step {displayedIdx + 1}: {cur.title}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <div
                  className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: palette.tertiary }}
                >
                  Left Multiplier
                </div>
                <MathTex block tex={cur.elemTex} />
              </div>
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <div
                  className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: palette.secondary }}
                >
                  Augmented Tableau
                </div>
                <MathTex block tex={cur.augTex} />
              </div>
            </div>
            {mode === 'sandbox' && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {ELEM_STEPS.map((st, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                    style={
                      idx === displayedIdx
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
                    Step {idx + 1}: {st.title.split(':')[0]}
                  </button>
                ))}
              </div>
            )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. Lesson 1.6 — Special Matrices (Diagonal, Triangular, Symmetric)
 * ========================================================================== */
type SpecialKind = 'diagonal' | 'upper' | 'symmetric';

const SPECIAL_DATA: Record<
  SpecialKind,
  {
    label: string;
    m: number[][];
    formula: string;
    rule: string;
    det: string;
  }
> = {
  diagonal: {
    label: 'Diagonal',
    m: [
      [2, 0, 0],
      [0, -3, 0],
      [0, 0, 5],
    ],
    formula: String.raw`D^k = \begin{bmatrix} 2^k & 0 & 0 \\ 0 & (-3)^k & 0 \\ 0 & 0 & 5^k \end{bmatrix}, \quad D^{-1} = \operatorname{diag}\!\left(\tfrac{1}{2}, -\tfrac{1}{3}, \tfrac{1}{5}\right)`,
    rule: 'Only main diagonal entries can be nonzero; invertible iff every diagonal entry ≠ 0.',
    det: '-30',
  },
  upper: {
    label: 'Upper Triangular',
    m: [
      [2, 4, -1],
      [0, 3, 5],
      [0, 0, -2],
    ],
    formula: String.raw`a_{ij} = 0 \text{ whenever } i > j \implies \det(U) = 2 \cdot 3 \cdot (-2) = -12`,
    rule: 'All entries strictly below the main diagonal are zero; products & inverses stay upper triangular.',
    det: '-12',
  },
  symmetric: {
    label: 'Symmetric (Aᵀ = A)',
    m: [
      [1, 4, -2],
      [4, 3, 7],
      [-2, 7, 5],
    ],
    formula: String.raw`A^T = A \iff a_{ij} = a_{ji} \text{ across the main diagonal}`,
    rule: 'Entries mirror identically across the main diagonal (a₁₂ = a₂₁ = 4, a₁₃ = a₃₁ = -2, a₂₃ = a₃₂ = 7).',
    det: '-82',
  },
};

export const SpecialMatricesVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [kind, setKind] = useState<SpecialKind>('diagonal');

  const activeKind: SpecialKind =
    mode === 'hook'
      ? 'diagonal'
      : mode === 'walkthrough'
      ? walkthroughStep <= 0
        ? 'diagonal'
        : walkthroughStep === 1
        ? 'upper'
        : 'symmetric'
      : mode === 'walkthrough2'
      ? walkthroughStep <= 1
        ? 'upper'
        : 'symmetric'
      : kind;

  const info = SPECIAL_DATA[activeKind];

  const telemetry: TelemetryItem[] = [
    { label: 'Family', value: info.label, tone: 'primary' },
    { label: 'Invertible', value: 'Yes (det ≠ 0)', tone: 'ok' },
  ];

  if (mode !== 'sandbox') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-medium" style={{ color: palette.textMuted }}>
            {info.label} Matrix Structure
          </span>
          <span className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
            det(A) = {info.det}
          </span>
        </div>

        <div className="space-y-3.5 p-4 text-xs">
          <div className="flex flex-wrap items-center gap-6">
            <div className="inline-flex items-center gap-2 font-mono text-xs">
              <span className="font-semibold" style={{ color: palette.textMuted }}>
                A =
              </span>
              <div
                className="inline-grid grid-cols-3 gap-1.5 border-x-2 px-2 py-1"
                style={{ borderColor: palette.textMuted }}
              >
                {info.m.map((row, i) =>
                  row.map((val, j) => {
                    const isDiag = i === j;
                    const isMirror = activeKind === 'symmetric' && !isDiag;
                    const isUpperNonzero = activeKind === 'upper' && i < j;
                    const highlight = isDiag
                      ? { backgroundColor: palette.tertiaryFill, color: palette.tertiary }
                      : isMirror || isUpperNonzero
                      ? { backgroundColor: palette.secondaryFill, color: palette.secondary }
                      : { color: palette.textMuted };
                    return (
                      <span
                        key={`${i}-${j}`}
                        className="flex h-7 w-9 items-center justify-center rounded font-semibold"
                        style={highlight}
                      >
                        {val}
                      </span>
                    );
                  })
                )}
              </div>
            </div>

            <div className="min-w-[240px] flex-1 space-y-2 border-t pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0" style={{ borderColor: palette.border }}>
              <MathTex block tex={info.formula} />
              <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                {info.rule}
              </p>
            </div>
          </div>

          {mode === 'discovery' && (
            <div className="flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: palette.border }}>
              {(['diagonal', 'upper', 'symmetric'] as SpecialKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    activeKind === k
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
                  {SPECIAL_DATA[k].label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar title="Structured Matrix Inspector" items={telemetry} />

      <div className="space-y-3.5 p-4 text-xs">
        <div className="flex flex-wrap items-center gap-6">
          <BracketedMatrixInput
            label="A ="
            values={info.m}
            cellWidthClass="w-12 sm:w-14"
            highlightCell={(i, j) => {
              const isDiag = i === j;
              const isZeroZone =
                (activeKind === 'diagonal' && !isDiag) || (activeKind === 'upper' && i > j);
              const isMirror = activeKind === 'symmetric' && !isDiag;
              if (isDiag) {
                return { bg: palette.primaryFill, border: palette.primary, color: palette.primary };
              }
              if (isMirror) {
                return { bg: palette.tertiaryFill, border: palette.tertiary, color: palette.tertiary };
              }
              if (isZeroZone) {
                return { bg: palette.surface, border: palette.border, color: palette.textMuted, muted: true };
              }
              return { bg: palette.surface, border: palette.border, color: palette.text };
            }}
          />

          <div className="min-w-[240px] flex-1 space-y-2.5">
            <div
              className="rounded-lg border px-3 py-2.5"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex block tex={info.formula} />
            </div>
            <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
              {info.rule}
            </p>
          </div>
        </div>

        {mode === 'sandbox' && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(['diagonal', 'upper', 'symmetric'] as SpecialKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                style={
                  activeKind === k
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
                {SPECIAL_DATA[k].label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. Lesson 2.1 — Cofactor Expansion & Minor M_ij Checkerboard Workbench
 * ========================================================================== */
const COFACTOR_DEFAULT: number[][] = [
  [3, 1, 0],
  [-2, -4, 3],
  [5, 4, -2],
];

const COFACTOR_ZERO_SHORTCUT: number[][] = [
  [2, 0, -1],
  [4, 3, 5],
  [1, 0, 2],
];

const COFACTOR_TRIANGULAR: number[][] = [
  [3, 5, -2],
  [0, -4, 7],
  [0, 0, 2],
];

function minor2x2(M: number[][], skipR: number, skipC: number): [[number, number], [number, number]] {
  const rows = [0, 1, 2].filter((r) => r !== skipR);
  const cols = [0, 1, 2].filter((c) => c !== skipC);
  return [
    [M[rows[0]][cols[0]], M[rows[0]][cols[1]]],
    [M[rows[1]][cols[0]], M[rows[1]][cols[1]]],
  ];
}

function det3x3(M: number[][]): number {
  let total = 0;
  for (let j = 0; j < 3; j++) {
    const sub = minor2x2(M, 0, j);
    const sign = j % 2 === 0 ? 1 : -1;
    total += sign * M[0][j] * (sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0]);
  }
  return total;
}

export const CofactorExpansionVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [mat, setMat] = useState<number[][]>(COFACTOR_DEFAULT);
  const [selR, setSelR] = useState<number>(0);
  const [selC, setSelC] = useState<number>(0);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [conceptPreset, setConceptPreset] = useState<'row1' | 'col2zero' | 'triangular'>('row1');

  const activeMat = useMemo(() => {
    if (mode === 'hook') return COFACTOR_DEFAULT;
    if (mode === 'discovery') {
      if (conceptPreset === 'col2zero') return COFACTOR_ZERO_SHORTCUT;
      if (conceptPreset === 'triangular') return COFACTOR_TRIANGULAR;
      return COFACTOR_DEFAULT;
    }
    if (mode === 'walkthrough') return COFACTOR_DEFAULT;
    if (mode === 'walkthrough2') return COFACTOR_ZERO_SHORTCUT;
    return mat;
  }, [mode, conceptPreset, mat]);

  const baseR =
    mode === 'walkthrough'
      ? 0
      : mode === 'walkthrough2'
      ? Math.min(2, walkthroughStep)
      : selR;

  const baseC =
    mode === 'walkthrough'
      ? Math.min(2, walkthroughStep)
      : mode === 'walkthrough2'
      ? 1
      : selC;

  const activeR = hoverCell ? hoverCell[0] : baseR;
  const activeC = hoverCell ? hoverCell[1] : baseC;

  const sub = minor2x2(activeMat, activeR, activeC);
  const minorVal = sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0];
  const sign = (activeR + activeC) % 2 === 0 ? 1 : -1;
  const cofactor = sign * minorVal;
  const fullDet = det3x3(activeMat);
  const canPick = true;

  const telemetry: TelemetryItem[] = [
    { label: `Entry a₍${activeR + 1},${activeC + 1}₎`, value: toFraction(activeMat[activeR][activeC]), tone: 'primary' },
    { label: 'Sign', value: sign > 0 ? '+' : '−', tone: sign > 0 ? 'ok' : 'err' },
    { label: `Minor M₍${activeR + 1},${activeC + 1}₎`, value: toFraction(minorVal), tone: 'tertiary' },
    { label: `Cofactor C₍${activeR + 1},${activeC + 1}₎`, value: toFraction(cofactor), tone: 'secondary' },
    { label: 'det(A)', value: toFraction(fullDet), tone: 'ok' },
  ];

  if (mode !== 'sandbox') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-medium" style={{ color: palette.textMuted }}>
            Hover or click any entry to cross out Row {activeR + 1} &amp; Col {activeC + 1}
          </span>
          <span className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
            det(A) = {toFraction(fullDet)}
          </span>
        </div>

        <div className="space-y-4 p-4 text-xs">
          <div className="flex flex-wrap items-start justify-around gap-6">
            <div className="flex flex-col items-center gap-2">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: palette.secondary }}
              >
                Pivot a₍{activeR + 1},{activeC + 1}₎ &amp; Minor M₍{activeR + 1},{activeC + 1}₎
              </span>
              <BracketedMatrixInput
                label="A ="
                values={activeMat}
                cellWidthClass="w-12 sm:w-14"
                onCellHover={(i, j) => setHoverCell([i, j])}
                onCellLeave={() => setHoverCell(null)}
                onCellClick={(i, j) => {
                  setSelR(i);
                  setSelC(j);
                }}
                highlightCell={(i, j) => {
                  const isPivot = i === activeR && j === activeC;
                  const isCrossed = (i === activeR || j === activeC) && !isPivot;
                  if (isPivot) {
                    return { bg: palette.secondaryFill, border: palette.secondary, color: palette.secondary };
                  }
                  if (isCrossed) {
                    return {
                      bg: palette.surface,
                      border: palette.border,
                      color: palette.textMuted,
                      dimmed: true,
                      strikethrough: true,
                    };
                  }
                  return { bg: palette.tertiaryFill, border: palette.tertiary, color: palette.tertiary };
                }}
              />
            </div>

            <div className="flex flex-col items-center gap-2">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: palette.textMuted }}
              >
                Checkerboard Signs (−1)ⁱ⁺ʲ
              </span>
              <BracketedMatrixInput
                values={[
                  ['+', '−', '+'],
                  ['−', '+', '−'],
                  ['+', '−', '+'],
                ]}
                cellWidthClass="w-10"
                onCellHover={(i, j) => setHoverCell([i, j])}
                onCellLeave={() => setHoverCell(null)}
                onCellClick={(i, j) => {
                  setSelR(i);
                  setSelC(j);
                }}
                highlightCell={(i, j) => {
                  const isSel = i === activeR && j === activeC;
                  return isSel
                    ? {
                        bg: palette.secondaryFill,
                        border: palette.secondary,
                        color: palette.secondary,
                      }
                    : {
                        bg: palette.surface,
                        border: palette.border,
                        color: palette.textMuted,
                      };
                }}
              />
            </div>
          </div>

          <div className="border-t pt-3" style={{ borderColor: palette.border }}>
            <MathTex
              block
              tex={String.raw`M_{${activeR + 1}${activeC + 1}} = \begin{vmatrix} ${toLatexFraction(sub[0][0])} & ${toLatexFraction(sub[0][1])} \\ ${toLatexFraction(sub[1][0])} & ${toLatexFraction(sub[1][1])} \end{vmatrix} = ${toLatexFraction(minorVal)}, \qquad C_{${activeR + 1}${activeC + 1}} = (${sign > 0 ? '+1' : '-1'})(${toLatexFraction(minorVal)}) = ${toLatexFraction(cofactor)}`}
            />
          </div>

          {mode === 'discovery' && (
            <div className="flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: palette.border }}>
              {(
                [
                  { id: 'row1', label: 'Row 1 Expansion' },
                  { id: 'col2zero', label: 'Col 2 Zero Shortcut' },
                  { id: 'triangular', label: 'Triangular Diagonal' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setConceptPreset(p.id);
                    if (p.id === 'col2zero') {
                      setSelR(1);
                      setSelC(1);
                    } else {
                      setSelR(0);
                      setSelC(0);
                    }
                  }}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    conceptPreset === p.id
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
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar title="Cofactor Expansion & Minor Workbench" items={telemetry} />

      <div className="space-y-4 p-4 text-xs">
        <div className="flex flex-wrap items-start justify-around gap-6">
          {/* 3x3 Matrix with Row i & Col j Crossed Out */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-3">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: palette.primary }}
              >
                Cross Out Row {activeR + 1} &amp; Col {activeC + 1}
              </span>
              {canPick && (
                <span className="text-[10px]" style={{ color: palette.textMuted }}>
                  (Hover or click entry)
                </span>
              )}
            </div>

            <BracketedMatrixInput
              label="A ="
              values={activeMat}
              cellWidthClass="w-12 sm:w-14"
              onCellHover={(i, j) => setHoverCell([i, j])}
              onCellLeave={() => setHoverCell(null)}
              onCellClick={(i, j) => {
                setSelR(i);
                setSelC(j);
              }}
              highlightCell={(i, j) => {
                const isPivot = i === activeR && j === activeC;
                const isCrossed = (i === activeR || j === activeC) && !isPivot;
                if (isPivot) {
                  return { bg: palette.primaryFill, border: palette.primary, color: palette.primary };
                }
                if (isCrossed) {
                  return {
                    bg: palette.surface,
                    border: palette.border,
                    color: palette.textMuted,
                    dimmed: true,
                    strikethrough: true,
                  };
                }
                return { bg: palette.tertiaryFill, border: palette.tertiary, color: palette.tertiary };
              }}
            />
          </div>

          {/* Checkerboard Sign Matrix */}
          <div className="flex flex-col items-center gap-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.secondary }}
            >
              Checkerboard Signs (−1)ⁱ⁺ʲ
            </span>
            <BracketedMatrixInput
              values={[
                ['+', '−', '+'],
                ['−', '+', '−'],
                ['+', '−', '+'],
              ]}
              cellWidthClass="w-10"
              onCellHover={(i, j) => setHoverCell([i, j])}
              onCellLeave={() => setHoverCell(null)}
              onCellClick={(i, j) => {
                setSelR(i);
                setSelC(j);
              }}
              highlightCell={(i, j) => {
                const isPos = (i + j) % 2 === 0;
                const isSel = i === activeR && j === activeC;
                return isSel
                  ? {
                      bg: isPos ? palette.okFill : palette.errFill,
                      border: isPos ? palette.ok : palette.err,
                      color: isPos ? palette.ok : palette.err,
                    }
                  : {
                      bg: palette.surface,
                      border: palette.border,
                      color: palette.textMuted,
                    };
              }}
            />
          </div>
        </div>

        {/* Minor & Cofactor Equation */}
        <div
          className="rounded-lg border px-3.5 py-2.5"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
        >
          <MathTex
            block
            tex={String.raw`M_{${activeR + 1}${activeC + 1}} = \begin{vmatrix} ${toLatexFraction(sub[0][0])} & ${toLatexFraction(sub[0][1])} \\ ${toLatexFraction(sub[1][0])} & ${toLatexFraction(sub[1][1])} \end{vmatrix} = ${toLatexFraction(minorVal)}, \qquad C_{${activeR + 1}${activeC + 1}} = (${sign > 0 ? '+1' : '-1'})(${toLatexFraction(minorVal)}) = ${toLatexFraction(cofactor)}`}
          />
        </div>

        {/* Stage 5 Lab: Presets & Reset */}
        {mode === 'sandbox' && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMat(COFACTOR_DEFAULT);
                  setSelR(0);
                  setSelC(0);
                }}
                className="rounded-md border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.borderStrong,
                  color: palette.text,
                }}
              >
                General 3×3
              </button>
              <button
                type="button"
                onClick={() => {
                  setMat(COFACTOR_ZERO_SHORTCUT);
                  setSelR(1);
                  setSelC(1);
                }}
                className="rounded-md border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.borderStrong,
                  color: palette.text,
                }}
              >
                Zero-Rich Column 2
              </button>
              <button
                type="button"
                onClick={() => {
                  setMat(COFACTOR_TRIANGULAR);
                  setSelR(0);
                  setSelC(0);
                }}
                className="rounded-md border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.borderStrong,
                  color: palette.text,
                }}
              >
                Upper Triangular
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMat(COFACTOR_DEFAULT);
                setSelR(0);
                setSelC(0);
              }}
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
        )}
      </div>
    </div>
  );
};
