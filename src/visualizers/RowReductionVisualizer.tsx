import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawDraggableHandle,
  drawThemedGrid,
  makeTightViewport,
  setupHiDPICanvas,
  toFraction,
  toLatexFraction,
  useCanvasSize,
  useInterpolatedValues,
  worldToScreen,
} from './canvasUtils';

type SystemStatus = 'unique' | 'infinite' | 'inconsistent';

interface SystemPreset {
  id: string;
  label: string;
  shortLabel: string;
  r1: [number, number, number];
  r2: [number, number, number];
  note: string;
}

const PRESETS: SystemPreset[] = [
  {
    id: 'unique',
    label: 'Unique (2 Pivots)',
    shortLabel: 'Unique',
    r1: [1, -1, 1],
    r2: [2, 1, 6],
    note: 'RREF yields 2 pivots and 0 free variables: unique intersection at (7/3, 4/3).',
  },
  {
    id: 'inconsistent',
    label: 'Parallel (Inconsistent)',
    shortLabel: 'Parallel',
    r1: [1, 1, 4],
    r2: [3, 3, 6],
    note: 'R₂ − 3R₁ produces [0 0 | −6], a contradiction with 0 solutions.',
  },
  {
    id: 'infinite',
    label: 'Coincident (Free Var)',
    shortLabel: 'Coincident',
    r1: [4, -2, 1],
    r2: [-2, 1, -0.5],
    note: 'R₂ + ½R₁ produces [0 0 | 0]: 1 pivot and 1 free variable t.',
  },
  {
    id: 'homog-nontrivial',
    label: 'Homogeneous Free Var',
    shortLabel: 'Homogeneous',
    r1: [1, -2, 0],
    r2: [-2, 4, 0],
    note: 'Both lines pass through (0, 0) and coincide: infinitely many nontrivial solutions.',
  },
];

interface RrefStep {
  label: string;
  m: [[number, number, number], [number, number, number]];
}

function solve2x2System(
  r1: [number, number, number],
  r2: [number, number, number]
): {
  status: SystemStatus;
  pivots: number;
  freeVars: number;
  solution?: [number, number];
  steps: RrefStep[];
  rref: [[number, number, number], [number, number, number]];
} {
  const steps: RrefStep[] = [
    {
      label: 'Initial Augmented Matrix [A | b]',
      m: [
        [r1[0], r1[1], r1[2]],
        [r2[0], r2[1], r2[2]],
      ],
    },
  ];

  let row1: [number, number, number] = [...r1];
  let row2: [number, number, number] = [...r2];
  const eps = 1e-7;

  if (Math.abs(row1[0]) < eps && Math.abs(row2[0]) >= eps) {
    [row1, row2] = [row2, row1];
    steps.push({ label: 'Swap R₁ ↔ R₂', m: [[...row1], [...row2]] });
  }

  let pivots = 0;
  let pivot1Col = -1;

  if (Math.abs(row1[0]) >= eps) {
    pivot1Col = 0;
    pivots++;
    const inv = 1 / row1[0];
    if (Math.abs(row1[0] - 1) >= eps) {
      row1 = [1, row1[1] * inv, row1[2] * inv];
      steps.push({ label: `Scale R₁ by ${toFraction(inv)}`, m: [[...row1], [...row2]] });
    }
    if (Math.abs(row2[0]) >= eps) {
      const f = row2[0];
      row2 = [0, row2[1] - f * row1[1], row2[2] - f * row1[2]];
      steps.push({
        label: `R₂ − (${toFraction(f)})R₁ → R₂`,
        m: [[...row1], [...row2]],
      });
    }
  } else if (Math.abs(row1[1]) >= eps) {
    pivot1Col = 1;
    pivots++;
    const inv = 1 / row1[1];
    if (Math.abs(row1[1] - 1) >= eps) {
      row1 = [0, 1, row1[2] * inv];
      steps.push({ label: `Scale R₁ by ${toFraction(inv)}`, m: [[...row1], [...row2]] });
    }
    if (Math.abs(row2[1]) >= eps) {
      const f = row2[1];
      row2 = [0, 0, row2[2] - f * row1[2]];
      steps.push({ label: `R₂ − (${toFraction(f)})R₁ → R₂`, m: [[...row1], [...row2]] });
    }
  }

  let status: SystemStatus = 'unique';
  if (pivot1Col === 0 && Math.abs(row2[1]) >= eps) {
    pivots++;
    const inv = 1 / row2[1];
    if (Math.abs(row2[1] - 1) >= eps) {
      row2 = [0, 1, row2[2] * inv];
      steps.push({ label: `Scale R₂ by ${toFraction(inv)}`, m: [[...row1], [...row2]] });
    }
    if (Math.abs(row1[1]) >= eps) {
      const f = row1[1];
      row1 = [1, 0, row1[2] - f * row2[2]];
      steps.push({
        label: `Backward Phase: R₁ − (${toFraction(f)})R₂ → R₁`,
        m: [[...row1], [...row2]],
      });
    }
    status = 'unique';
    return {
      status,
      pivots,
      freeVars: 2 - pivots,
      solution: [row1[2], row2[2]],
      steps,
      rref: [row1, row2],
    };
  }

  const row2ZeroCoeffs = Math.abs(row2[0]) < eps && Math.abs(row2[1]) < eps;
  const row1ZeroCoeffs = Math.abs(row1[0]) < eps && Math.abs(row1[1]) < eps;
  if ((row2ZeroCoeffs && Math.abs(row2[2]) >= eps) || (row1ZeroCoeffs && Math.abs(row1[2]) >= eps)) {
    status = 'inconsistent';
  } else {
    status = pivots < 2 ? 'infinite' : 'unique';
  }

  return {
    status,
    pivots,
    freeVars: 2 - pivots,
    steps,
    rref: [row1, row2],
  };
}

/* 1-to-1 Walkthrough Visualizers for Lesson 1.2 Example 1 (3x3 RREF) & Example 2 (Parameter k) */
const WALKTHROUGH1_STEPS = [
  {
    phase: 'Initial Augmented Matrix',
    status: '3 × 4 Setup',
    tex: String.raw`\left[\begin{array}{ccc|c} 1 & 1 & 2 & 9 \\ 2 & 4 & -3 & 1 \\ 3 & 6 & -5 & 0 \end{array}\right]`,
    note: 'Pivot 1 is already 1 in Row 1, Column 1.',
  },
  {
    phase: 'Forward Phase · Clear Col 1 & Scale R₂',
    status: '2 Pivots Built',
    tex: String.raw`\left[\begin{array}{ccc|c} 1 & 1 & 2 & 9 \\ 0 & 1 & -\frac{7}{2} & -\frac{17}{2} \\ 0 & 3 & -11 & -27 \end{array}\right]`,
    note: 'Applied R₂ − 2R₁, R₃ − 3R₁, then scaled R₂ by 1/2.',
  },
  {
    phase: 'REF Reached · Clear Below Pivot 2 & Scale R₃',
    status: 'REF Complete',
    tex: String.raw`\left[\begin{array}{ccc|c} 1 & 1 & 2 & 9 \\ 0 & 1 & -\frac{7}{2} & -\frac{17}{2} \\ 0 & 0 & 1 & 3 \end{array}\right]`,
    note: 'Staircase of three leading 1s: z = 3 is now isolated.',
  },
  {
    phase: 'Backward Phase · Unique RREF',
    status: 'Unique (1, 2, 3)',
    tex: String.raw`\left[\begin{array}{ccc|c} 1 & 0 & 0 & 1 \\ 0 & 1 & 0 & 2 \\ 0 & 0 & 1 & 3 \end{array}\right]`,
    note: 'Cleared above every pivot: x = 1, y = 2, z = 3.',
  },
];

const WALKTHROUGH2_STEPS = [
  {
    phase: 'Step 1 · Forward Elimination',
    status: 'No Division by k',
    tex: String.raw`\left[\begin{array}{ccc|c} 1 & 1 & -1 & 2 \\ 0 & 1 & 2 & 1 \\ 0 & 0 & k^2 - 4 & k - 2 \end{array}\right]`,
    note: 'Subtracted R₁ from R₂ and R₃ to isolate Row 3 cleanly.',
  },
  {
    phase: 'Step 2 · Factor Pivot Candidate',
    status: 'Critical Roots: ±2',
    tex: String.raw`\left[\begin{array}{ccc|c} 1 & 1 & -1 & 2 \\ 0 & 1 & 2 & 1 \\ 0 & 0 & (k-2)(k+2) & k - 2 \end{array}\right]`,
    note: 'Factor before dividing so k = 2 and k = −2 are never hidden.',
  },
  {
    phase: 'Step 3 · Classify All 3 Regimes',
    status: 'k = −2 | k = 2 | k ≠ ±2',
    tex: String.raw`\begin{aligned}
k = -2 &\implies \left[\begin{array}{ccc|c} 0 & 0 & 0 & -4 \end{array}\right] \text{ (No solution)} \\
k = 2 &\implies \left[\begin{array}{ccc|c} 0 & 0 & 0 & 0 \end{array}\right] \text{ (}\infty\text{ solutions)} \\
k \neq \pm 2 &\implies 3\text{ pivots (Unique solution)}
\end{aligned}`,
    note: 'Every real value of k maps to exactly one consistency regime.',
  },
];

export const RowReductionVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const size = useCanvasSize(wrapRef, 330);

  const [r1, setR1] = useState<[number, number, number]>([1, -1, 1]);
  const [r2, setR2] = useState<[number, number, number]>([2, 1, 6]);
  // Default to Step 1 (index 0) so there are zero spoilers on load
  const [manualStep, setManualStep] = useState<number>(0);
  const [discoveryPreset, setDiscoveryPreset] = useState<number>(0);

  const activeRows = useMemo<{
    r1: [number, number, number];
    r2: [number, number, number];
  }>(() => {
    if (mode === 'hook') {
      return { r1: [1, -1, 1], r2: [2, 1, 6] };
    }
    if (mode === 'discovery') {
      const p = PRESETS[discoveryPreset] ?? PRESETS[0];
      return { r1: p.r1, r2: p.r2 };
    }
    return { r1, r2 };
  }, [mode, discoveryPreset, r1, r2]);

  const solved = useMemo(
    () => solve2x2System(activeRows.r1, activeRows.r2),
    [activeRows.r1, activeRows.r2]
  );

  // Stage 1 (hook) always shows Step 1 (initial setup, zero spoiler)
  const displayedStepIdx =
    mode === 'hook' ? 0 : Math.min(solved.steps.length - 1, Math.max(0, manualStep));
  const currentMatrix = solved.steps[displayedStepIdx]?.m ?? solved.steps[0].m;
  const isAtFinalStep = displayedStepIdx === solved.steps.length - 1;

  // Smoothly morph the two displayed linear equations when switching presets or stepping through RREF
  const [m1a, m1b, m1c, m2a, m2b, m2c, mIx, mIy] = useInterpolatedValues(
    [
      currentMatrix[0][0],
      currentMatrix[0][1],
      currentMatrix[0][2],
      currentMatrix[1][0],
      currentMatrix[1][1],
      currentMatrix[1][2],
      solved.status === 'unique' && solved.solution ? solved.solution[0] : 0,
      solved.status === 'unique' && solved.solution ? solved.solution[1] : 0,
    ],
    { durationMs: 450 }
  );

  const vp = useMemo(() => {
    const pts: Array<[number, number]> = [[0, 0]];
    if (solved.status === 'unique' && solved.solution) {
      pts.push([Math.min(5, Math.abs(mIx)), Math.min(5, Math.abs(mIy))]);
    }
    return makeTightViewport(size.width, size.height, pts, {
      minRange: 3.6,
      maxRange: 4.8,
      padFactor: 1.22,
      padAbs: 0.85,
    });
  }, [size.width, size.height, solved.status, solved.solution, mIx, mIy]);

  useEffect(() => {
    if (mode === 'walkthrough' || mode === 'walkthrough2') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, 1, 'x₁', 'x₂');

    const drawLineOnly = (
      row: [number, number, number],
      color: string,
      offsetPx = 0,
      opts?: { dashed?: boolean; alpha?: number; lineWidth?: number }
    ) => {
      const [a, b, c] = row;
      const norm = Math.hypot(a, b);
      if (norm < 1e-4) return;
      let p1: [number, number];
      let p2: [number, number];
      if (Math.abs(b) >= Math.abs(a)) {
        p1 = [-10, (c - a * -10) / b];
        p2 = [10, (c - a * 10) / b];
      } else {
        p1 = [(c - b * -10) / a, -10];
        p2 = [(c - b * 10) / a, 10];
      }
      const [sx1, sy1] = worldToScreen(vp, p1[0], p1[1]);
      const [sx2, sy2] = worldToScreen(vp, p2[0], p2[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = (opts?.alpha ?? 1) * Math.min(1, norm * 4);
      ctx.lineWidth = opts?.lineWidth ?? 2.6;
      if (opts?.dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1 + offsetPx);
      ctx.lineTo(sx2, sy2 + offsetPx);
      ctx.stroke();
      ctx.restore();
    };

    const row1Color = mode === 'sandbox' ? palette.primary : palette.tertiary;
    const row2Color = mode === 'sandbox' ? palette.tertiary : palette.secondary;
    const ptColor = mode === 'sandbox' ? palette.secondary : palette.text;

    // Keep faint dashed reference of original lines once row operations begin
    if (displayedStepIdx > 0) {
      drawLineOnly(activeRows.r1, row1Color, 0, { dashed: true, alpha: 0.25, lineWidth: 1.5 });
      drawLineOnly(activeRows.r2, row2Color, 0, { dashed: true, alpha: 0.25, lineWidth: 1.5 });
    }

    const row1Morph: [number, number, number] = [m1a, m1b, m1c];
    const row2Morph: [number, number, number] = [m2a, m2b, m2c];
    drawLineOnly(row1Morph, row1Color, 0);
    drawLineOnly(row2Morph, row2Color, solved.status === 'infinite' && displayedStepIdx === 0 ? 3 : 0);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(vp.cx, vp.cy, 10);

    if (solved.status === 'unique' && solved.solution) {
      const [ix, iy] = worldToScreen(vp, mIx, mIy);
      drawDraggableHandle(ctx, ix, iy, ptColor, true, palette);
      if (mode !== 'hook' || isAtFinalStep) {
        placer.addPointLabel(
          `(${toFraction(solved.solution[0])}, ${toFraction(solved.solution[1])})`,
          ix,
          iy,
          ptColor,
          0,
          -22,
          14
        );
      } else {
        placer.addObstacle(ix, iy, 14);
      }
    }

    if (Math.hypot(m1a, m1b) >= 0.08) {
      placer.addLineLabel('Row 1', m1a, m1b, m1c, row1Color, 1);
    }
    if (Math.hypot(m2a, m2b) >= 0.08) {
      placer.addLineLabel('Row 2', m2a, m2b, m2c, row2Color, -1);
    }
    placer.drawAll();
  }, [
    mode,
    vp,
    size,
    activeRows,
    displayedStepIdx,
    m1a,
    m1b,
    m1c,
    m2a,
    m2b,
    m2c,
    mIx,
    mIy,
    solved,
    palette,
    isAtFinalStep,
  ]);

  // 1-to-1 synced algebraic views for Lesson 1.2 Walkthrough 1 & 2
  if (mode === 'walkthrough') {
    const idx = Math.max(0, Math.min(WALKTHROUGH1_STEPS.length - 1, walkthroughStep));
    const cur = WALKTHROUGH1_STEPS[idx];
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex items-center justify-between border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-semibold" style={{ color: palette.tertiary }}>
            {cur.phase}
          </span>
          <span className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
            Step {idx + 1} of {WALKTHROUGH1_STEPS.length}
          </span>
        </div>
        <div className="space-y-3 p-4 text-xs">
          <div className="overflow-x-auto">
            <MathTex tex={cur.tex} block />
          </div>
          <p className="border-t pt-2.5 text-[11px]" style={{ borderColor: palette.border, color: palette.textMuted }}>
            {cur.note}
          </p>
        </div>
      </div>
    );
  }

  if (mode === 'walkthrough2') {
    const idx = Math.max(0, Math.min(WALKTHROUGH2_STEPS.length - 1, walkthroughStep));
    const cur = WALKTHROUGH2_STEPS[idx];
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex items-center justify-between border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span className="font-semibold" style={{ color: palette.tertiary }}>
            {cur.phase}
          </span>
          <span className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
            Step {idx + 1} of {WALKTHROUGH2_STEPS.length}
          </span>
        </div>
        <div className="space-y-3 p-4 text-xs">
          <div className="overflow-x-auto">
            <MathTex tex={cur.tex} block />
          </div>
          <p className="border-t pt-2.5 text-[11px]" style={{ borderColor: palette.border, color: palette.textMuted }}>
            {cur.note}
          </p>
        </div>
      </div>
    );
  }

  const badgeTone =
    solved.status === 'unique' ? 'ok' : solved.status === 'infinite' ? 'secondary' : 'err';
  const hudItems: TelemetryItem[] =
    mode === 'hook'
      ? [
          { label: 'Step', value: `1 / ${solved.steps.length} (Initial)`, tone: 'primary' },
          { label: 'Goal', value: 'Row-reduce [A | b] → RREF', tone: 'secondary' },
        ]
      : [
          { label: 'Pivots (r)', value: String(solved.pivots), tone: 'tertiary' },
          { label: 'Free Vars', value: String(solved.freeVars), tone: 'secondary' },
          {
            label: 'System',
            value:
              solved.status === 'unique'
                ? 'Consistent (Unique)'
                : solved.status === 'infinite'
                ? 'Consistent (∞)'
                : 'Inconsistent',
            tone: badgeTone,
          },
        ];

  const matTex = String.raw`\left[\begin{array}{cc|c} ${toLatexFraction(currentMatrix[0][0])} & ${toLatexFraction(currentMatrix[0][1])} & ${toLatexFraction(currentMatrix[0][2])} \\ ${toLatexFraction(currentMatrix[1][0])} & ${toLatexFraction(currentMatrix[1][1])} & ${toLatexFraction(currentMatrix[1][2])} \end{array}\right]`;

  const isTwoColumn = mode === 'discovery' || mode === 'sandbox';

  if (mode !== 'sandbox') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
          style={{ borderColor: palette.border }}
        >
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              Row 1
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              Row 2
            </span>
          </div>
          <span className="text-[11px]" style={{ color: palette.textMuted }}>
            {mode === 'hook'
              ? 'Initial augmented matrix [A | b]'
              : `Step ${displayedStepIdx + 1} of ${solved.steps.length}: ${solved.steps[displayedStepIdx]?.label ?? 'Initial Matrix'}`}
          </span>
        </div>

        <div className={isTwoColumn ? 'grid lg:grid-cols-12' : ''}>
          <div
            ref={wrapRef}
            className={`${
              isTwoColumn
                ? 'h-[330px] border-b lg:col-span-7 lg:border-b-0 lg:border-r'
                : 'h-[300px]'
            } w-full`}
            style={{ backgroundColor: palette.bg, borderColor: palette.border }}
          >
            <canvas ref={canvasRef} className="block h-full w-full" />
          </div>

          {mode === 'discovery' && (
            <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.slice(0, 3).map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setDiscoveryPreset(idx);
                        setManualStep(0);
                      }}
                      className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                      style={
                        discoveryPreset === idx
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
                      {p.shortLabel}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                  {PRESETS[discoveryPreset]?.note}
                </p>
              </div>

              <div className="space-y-2 border-t pt-3" style={{ borderColor: palette.border }}>
                <MathTex tex={matTex} block />
                {solved.steps.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {solved.steps.map((_st, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => setManualStep(sIdx)}
                        className="rounded-md border px-2 py-1 text-[11px] font-semibold transition"
                        style={
                          sIdx === displayedStepIdx
                            ? {
                                backgroundColor: palette.primaryFill,
                                borderColor: palette.primary,
                                color: palette.primary,
                              }
                            : {
                                backgroundColor: palette.surface,
                                borderColor: palette.border,
                                color: palette.textMuted,
                              }
                        }
                      >
                        Step {sIdx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {mode === 'hook' && (
          <div className="border-t px-4 py-2.5 text-xs" style={{ borderColor: palette.border }}>
            <MathTex tex={matTex} block />
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="RREF & Intersection"
        badge={{
          text:
            solved.status === 'unique'
              ? 'UNIQUE'
              : solved.status === 'infinite'
              ? 'FREE VARIABLE'
              : 'INCONSISTENT',
          tone: badgeTone,
        }}
        items={hudItems}
      />

      <div className={isTwoColumn ? 'grid lg:grid-cols-12' : ''}>
        <div
          ref={wrapRef}
          className={`${
            isTwoColumn
              ? 'h-[350px] border-b lg:col-span-7 lg:border-b-0 lg:border-r'
              : 'h-[330px]'
          } w-full`}
          style={{ backgroundColor: palette.bg, borderColor: palette.border }}
        >
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>

        {mode === 'sandbox' && (
          <div className="space-y-3 p-4 text-xs lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setR1([...p.r1]);
                      setR2([...p.r2]);
                      setManualStep(0);
                    }}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-medium transition"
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
                  setR1([1, -1, 1]);
                  setR2([2, 1, 6]);
                  setManualStep(0);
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

            <div
              className="rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <BracketedMatrixInput
                label="[A | b] ="
                augmented
                step={0.5}
                min={-6}
                max={6}
                values={[r1, r2]}
                onChange={(r, c, numVal) => {
                  if (r === 0) {
                    const next: [number, number, number] = [...r1];
                    next[c] = numVal;
                    setR1(next);
                  } else {
                    const next: [number, number, number] = [...r2];
                    next[c] = numVal;
                    setR2(next);
                  }
                  setManualStep(0);
                }}
              />
            </div>

            <div
              className="space-y-2 rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold" style={{ color: palette.primary }}>
                  Step {displayedStepIdx + 1}/{solved.steps.length}:{' '}
                  {solved.steps[displayedStepIdx]?.label ?? 'Initial Matrix'}
                </span>
                <span
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold"
                  style={{ color: solved.status === 'inconsistent' ? palette.err : palette.ok }}
                >
                  {solved.status === 'inconsistent' ? (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> [0 0 | c ≠ 0]
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> {solved.pivots} pivots
                    </>
                  )}
                </span>
              </div>
              <MathTex tex={matTex} block />
              {solved.steps.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {solved.steps.map((_st, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => setManualStep(sIdx)}
                      className="rounded-md border px-2 py-1 text-[11px] font-semibold transition"
                      style={
                        sIdx === displayedStepIdx
                          ? {
                              backgroundColor: palette.primaryFill,
                              borderColor: palette.primary,
                              color: palette.primary,
                            }
                          : {
                              backgroundColor: palette.surface,
                              borderColor: palette.border,
                              color: palette.textMuted,
                            }
                      }
                    >
                      Step {sIdx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
