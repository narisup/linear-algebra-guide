import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { Scene3DFallback } from '../components/Scene3DFallback';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import { PRESETS_3D, System3DPresetId } from './linearSystems3DData';

const LinearSystems3DScene = lazy(() =>
  import('./LinearSystems3DScene').then((m) => ({ default: m.LinearSystems3DScene }))
);
import {
  CanvasLabelPlacer,
  drawDraggableHandle,
  drawThemedGrid,
  makeTightViewport,
  setupHiDPICanvas,
  toFraction,
  toLatexFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

type SystemKind = 'unique' | 'parallel' | 'coincident';

interface LinearSystemPreset {
  id: string;
  label: string;
  shortLabel: string;
  r1: [number, number, number];
  r2: [number, number, number];
  summary: string;
}

const PRESETS: LinearSystemPreset[] = [
  {
    id: 'unique',
    label: 'Unique Intersection',
    shortLabel: 'Unique',
    r1: [1, -1, 1],
    r2: [2, 1, 6],
    summary: 'Distinct slopes: the two lines cross at a single exact point (7/3, 4/3).',
  },
  {
    id: 'parallel',
    label: 'Parallel (0 Solutions)',
    shortLabel: 'Parallel',
    r1: [1, 1, 4],
    r2: [3, 3, 6],
    summary: 'Proportional coefficients with mismatched constants: parallel lines never meet.',
  },
  {
    id: 'coincident',
    label: 'Coincident (∞ Solutions)',
    shortLabel: 'Coincident',
    r1: [4, -2, 1],
    r2: [-2, 1, -0.5],
    summary: 'One equation is a scalar multiple of the other: both describe the exact same line.',
  },
];

function formatLinearEqTex(row: [number, number, number]): string {
  const [a, b, c] = row;
  const parts: string[] = [];
  if (Math.abs(a) > 1e-9) {
    if (Math.abs(a - 1) < 1e-9) parts.push('x_1');
    else if (Math.abs(a + 1) < 1e-9) parts.push('-x_1');
    else parts.push(`${toLatexFraction(a)}x_1`);
  }
  if (Math.abs(b) > 1e-9) {
    const sign = b > 0 ? (parts.length > 0 ? ' + ' : '') : parts.length > 0 ? ' - ' : '-';
    const absB = Math.abs(b);
    const coeff = Math.abs(absB - 1) < 1e-9 ? '' : toLatexFraction(absB);
    parts.push(`${sign}${coeff}x_2`);
  }
  if (parts.length === 0) parts.push('0');
  return `${parts.join('')} = ${toLatexFraction(c)}`;
}

function formatLinearEq3DTex(coeffs: [number, number, number, number]): string {
  const [a, b, c, d] = coeffs;
  const vars = ['x', 'y', 'z'];
  const vals = [a, b, c];
  const parts: string[] = [];
  vals.forEach((v, idx) => {
    if (Math.abs(v) < 1e-9) return;
    const sign = v > 0 ? (parts.length > 0 ? ' + ' : '') : parts.length > 0 ? ' - ' : '-';
    const absV = Math.abs(v);
    const coeff = Math.abs(absV - 1) < 1e-9 ? '' : toLatexFraction(absV);
    parts.push(`${sign}${coeff}${vars[idx]}`);
  });
  if (parts.length === 0) parts.push('0');
  return `${parts.join('')} = ${toLatexFraction(d)}`;
}

function classify2x2(
  r1: [number, number, number],
  r2: [number, number, number]
): { kind: SystemKind; point?: [number, number] } {
  const [a1, b1, c1] = r1;
  const [a2, b2, c2] = r2;
  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) > 1e-7) {
    const x = (c1 * b2 - c2 * b1) / det;
    const y = (a1 * c2 - a2 * c1) / det;
    return { kind: 'unique', point: [x, y] };
  }
  const cross1 = a1 * c2 - a2 * c1;
  const cross2 = b1 * c2 - b2 * c1;
  if (Math.abs(cross1) < 1e-7 && Math.abs(cross2) < 1e-7) {
    return { kind: 'coincident' };
  }
  return { kind: 'parallel' };
}

/* Stage 3 Example 1: Algebraic workbench for classifying equations & building [A | b] */
const Example1MatrixBuilder: React.FC<{ step: number }> = ({ step }) => {
  const palette = useCanvasPalette();
  const s = Math.max(0, Math.min(2, step));

  const headerText =
    s === 0
      ? 'Step 1 of 3 · Linearity Check'
      : s === 1
      ? 'Step 2 of 3 · Aligning Columns & Zero Placeholders'
      : 'Step 3 of 3 · Coefficient Matrix A & Augmented Matrix [A | b]';

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div
        className="flex items-center justify-between border-b px-4 py-2.5 text-xs"
        style={{ borderColor: palette.border }}
      >
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {headerText}
        </span>
      </div>
      <div className="p-4">
        {s === 0 && (
          <div className="divide-y text-xs" style={{ borderColor: palette.border }}>
            {[
              {
                label: '(i)',
                tex: String.raw`\tfrac{1}{2}x - y + \sqrt{2}\,z = -1`,
                status: 'Linear',
                ok: true,
                note: 'Constants 1/2 and √2 multiply first-power variables.',
              },
              {
                label: '(ii)',
                tex: String.raw`xy + 2z = 3`,
                status: 'Nonlinear',
                ok: false,
                note: 'Product xy of two unknowns violates linearity.',
              },
              {
                label: '(iii)',
                tex: String.raw`e^2 x - y = 0`,
                status: 'Linear',
                ok: true,
                note: 'e² is a fixed real constant, not a variable power.',
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                style={{ borderColor: palette.border }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-semibold" style={{ color: palette.textMuted }}>
                    {row.label}
                  </span>
                  <MathTex tex={row.tex} />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px]" style={{ color: palette.textMuted }}>
                    {row.note}
                  </span>
                  <span
                    className="font-mono text-[11px] font-semibold"
                    style={{ color: row.ok ? palette.tertiary : palette.secondary }}
                  >
                    {row.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {s === 1 && (
          <div className="space-y-3 text-xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-xs">
                <thead>
                  <tr style={{ color: palette.textMuted }}>
                    <th className="pb-2 text-left font-sans text-[11px]">Equation</th>
                    <th className="pb-2">x</th>
                    <th className="pb-2">y</th>
                    <th className="pb-2">z</th>
                    <th className="border-l pb-2" style={{ borderColor: palette.borderStrong }}>
                      b
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { eq: 'Eq 1', vals: ['1', '0', '2'], b: '9', zeroCol: 1 },
                    { eq: 'Eq 2', vals: ['2', '4', '-3'], b: '1', zeroCol: -1 },
                    { eq: 'Eq 3', vals: ['0', '-1', '5'], b: '0', zeroCol: 0 },
                  ].map((r) => (
                    <tr
                      key={r.eq}
                      className="border-t"
                      style={{ borderColor: palette.border }}
                    >
                      <td
                        className="py-2 text-left font-sans text-[11px] font-semibold"
                        style={{ color: palette.textMuted }}
                      >
                        {r.eq}
                      </td>
                      {r.vals.map((v, cIdx) => (
                        <td key={cIdx} className="py-2">
                          <span
                            className="inline-block min-w-[2rem] rounded px-1.5 py-0.5 font-semibold"
                            style={
                              cIdx === r.zeroCol
                                ? {
                                    backgroundColor: palette.secondaryFill,
                                    color: palette.secondary,
                                  }
                                : { color: palette.text }
                            }
                          >
                            {v}
                          </span>
                        </td>
                      ))}
                      <td
                        className="border-l py-2 font-semibold"
                        style={{ borderColor: palette.borderStrong, color: palette.tertiary }}
                      >
                        {r.b}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px]" style={{ color: palette.textMuted }}>
              Highlighted zeros preserve column alignment when a variable does not appear in an equation.
            </p>
          </div>
        )}

        {s === 2 && (
          <div className="grid gap-4 text-xs sm:grid-cols-2">
            <div>
              <div
                className="mb-1.5 text-[11px] font-semibold"
                style={{ color: palette.tertiary }}
              >
                Coefficient Matrix A (3 × 3)
              </div>
              <MathTex
                block
                tex={String.raw`A = \begin{bmatrix} 1 & 0 & 2 \\ 2 & 4 & -3 \\ 0 & -1 & 5 \end{bmatrix}`}
              />
            </div>
            <div
              className="sm:border-l sm:pl-4"
              style={{ borderColor: palette.border }}
            >
              <div
                className="mb-1.5 text-[11px] font-semibold"
                style={{ color: palette.secondary }}
              >
                Augmented Matrix [A | b] (3 × 4)
              </div>
              <MathTex
                block
                tex={String.raw`[A \mid \mathbf{b}] = \left[\begin{array}{ccc|c} 1 & 0 & 2 & 9 \\ 2 & 4 & -3 & 1 \\ 0 & -1 & 5 & 0 \end{array}\right]`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const LinearSystemsVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const size = useCanvasSize(wrapRef, 320);

  const [dimMode, setDimMode] = useState<'2d' | '3d'>('2d');
  const [preset3DId, setPreset3DId] = useState<System3DPresetId>('unique');
  const [reset3DSignal, setReset3DSignal] = useState<number>(0);

  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [r1, setR1] = useState<[number, number, number]>([1, -1, 1]);
  const [r2, setR2] = useState<[number, number, number]>([2, 1, 6]);

  const activeRows = useMemo<{
    r1: [number, number, number];
    r2: [number, number, number];
  }>(() => {
    if (mode === 'hook') {
      return { r1: [1, -1, 1], r2: [2, 1, 6] };
    }
    if (mode === 'discovery') {
      const p = PRESETS[presetIdx] ?? PRESETS[0];
      return { r1: p.r1, r2: p.r2 };
    }
    if (mode === 'walkthrough2') {
      const idx = Math.max(0, Math.min(2, walkthroughStep));
      const p = PRESETS[idx];
      return { r1: p.r1, r2: p.r2 };
    }
    return { r1, r2 };
  }, [mode, presetIdx, walkthroughStep, r1, r2]);

  const result = useMemo(
    () => classify2x2(activeRows.r1, activeRows.r2),
    [activeRows.r1, activeRows.r2]
  );

  const vp = useMemo(() => {
    const pts: Array<[number, number]> = [[0, 0]];
    if (result.kind === 'unique' && result.point) {
      pts.push([Math.min(5, Math.abs(result.point[0])), Math.min(5, Math.abs(result.point[1]))]);
    }
    return makeTightViewport(size.width, size.height, pts, {
      minRange: 3.6,
      maxRange: 4.8,
      padFactor: 1.22,
      padAbs: 0.85,
    });
  }, [size.width, size.height, result]);

  useEffect(() => {
    if (mode === 'walkthrough' || dimMode === '3d') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, 1, 'x₁', 'x₂');

    const drawLineOnly = (row: [number, number, number], color: string, offsetPx = 0) => {
      const [a, b, c] = row;
      if (Math.hypot(a, b) < 1e-7) return;
      let p1: [number, number];
      let p2: [number, number];
      if (Math.abs(b) >= Math.abs(a)) {
        p1 = [-8, (c - a * -8) / b];
        p2 = [8, (c - a * 8) / b];
      } else {
        p1 = [(c - b * -8) / a, -8];
        p2 = [(c - b * 8) / a, 8];
      }
      const [sx1, sy1] = worldToScreen(vp, p1[0], p1[1]);
      const [sx2, sy2] = worldToScreen(vp, p2[0], p2[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1 + offsetPx);
      ctx.lineTo(sx2, sy2 + offsetPx);
      ctx.stroke();
      ctx.restore();
    };

    const eq1Color = mode === 'sandbox' ? palette.primary : palette.tertiary;
    const eq2Color = mode === 'sandbox' ? palette.tertiary : palette.secondary;
    const ptColor = mode === 'sandbox' ? palette.secondary : palette.text;

    drawLineOnly(activeRows.r1, eq1Color, 0);
    drawLineOnly(activeRows.r2, eq2Color, result.kind === 'coincident' ? 3 : 0);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(vp.cx, vp.cy, 10);

    if (result.kind === 'unique' && result.point) {
      const [ix, iy] = worldToScreen(vp, result.point[0], result.point[1]);
      drawDraggableHandle(ctx, ix, iy, ptColor, true, palette);
      placer.addPointLabel(
        `(${toFraction(result.point[0])}, ${toFraction(result.point[1])})`,
        ix,
        iy,
        ptColor,
        0,
        -22,
        14
      );
    }

    placer.addLineLabel('Eq 1', activeRows.r1[0], activeRows.r1[1], activeRows.r1[2], eq1Color, 1);
    placer.addLineLabel('Eq 2', activeRows.r2[0], activeRows.r2[1], activeRows.r2[2], eq2Color, -1);
    placer.drawAll();
  }, [mode, dimMode, vp, size, activeRows, result, palette]);

  if (mode === 'walkthrough') {
    return <Example1MatrixBuilder step={walkthroughStep} />;
  }

  const dimToggle = (
    <div
      className="inline-flex rounded-md border p-0.5"
      style={{ backgroundColor: palette.surface, borderColor: palette.borderStrong }}
      role="group"
      aria-label="Dimension mode"
    >
      {(
        [
          { id: '2d', label: '2D Lines' },
          { id: '3d', label: '3D Planes' },
        ] as const
      ).map((opt) => {
        const active = dimMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setDimMode(opt.id)}
            className="rounded px-2.5 py-0.5 text-[10px] font-semibold transition"
            style={
              active
                ? {
                    backgroundColor: palette.primaryFill,
                    color: palette.primary,
                  }
                : {
                    color: palette.textMuted,
                  }
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  if (dimMode === '3d') {
    const active3D = PRESETS_3D.find((p) => p.id === preset3DId) ?? PRESETS_3D[0];
    const planePaletteColors = [palette.primary, palette.tertiary, palette.secondary];
    const aug3DTex = String.raw`[A \mid \mathbf{b}] = \left[\begin{array}{ccc|c} ${active3D.planes
      .map((pl) => pl.coeffs.map((v) => toLatexFraction(v)).join(' & '))
      .join(String.raw` \\ `)} \end{array}\right]`;

    const telemetry3D: TelemetryItem[] = [
      {
        label: 'Geometry',
        value: active3D.geometryDesc,
        tone: active3D.badgeTone,
      },
      {
        label: 'Drag',
        value: 'Orbit · Scroll to zoom',
        tone: 'tertiary',
      },
    ];

    if (mode !== 'sandbox') {
      return (
        <div style={{ backgroundColor: palette.surface, color: palette.text }}>
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
            style={{ borderColor: palette.border }}
          >
            <div className="flex items-center gap-3 text-[11px]" style={{ color: palette.textMuted }}>
              <span>{active3D.geometryDesc}</span>
              <span className="hidden sm:inline">· Drag to orbit</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setReset3DSignal((n) => n + 1)}
                className="inline-flex items-center gap-1 text-[11px] hover:underline"
                style={{ color: palette.textMuted }}
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              {dimToggle}
            </div>
          </div>

          <div className={mode === 'discovery' ? 'grid lg:grid-cols-12' : ''}>
            <div
              className={
                mode === 'discovery'
                  ? 'border-b lg:col-span-7 lg:border-b-0 lg:border-r'
                  : 'w-full'
              }
              style={{ borderColor: palette.border }}
            >
              <Suspense fallback={<Scene3DFallback height={mode === 'discovery' ? 330 : 310} />}>
                <LinearSystems3DScene
                  preset={active3D}
                  height={mode === 'discovery' ? 330 : 310}
                  resetSignal={reset3DSignal}
                />
              </Suspense>
            </div>

            {mode === 'discovery' && (
              <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {PRESETS_3D.map((p) => {
                      const active = p.id === active3D.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPreset3DId(p.id)}
                          className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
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
                          {p.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                    {active3D.summary}
                  </p>
                </div>

                <div className="space-y-2 border-t pt-3" style={{ borderColor: palette.border }}>
                  <div className="space-y-1">
                    {active3D.planes.map((pl) => (
                      <div key={pl.label} className="flex items-center gap-2">
                        <span className="w-12 shrink-0 text-[10px] font-semibold" style={{ color: palette.textMuted }}>
                          {pl.label}
                        </span>
                        <MathTex tex={formatLinearEq3DTex(pl.coeffs)} />
                      </div>
                    ))}
                  </div>
                  <div className="overflow-x-auto border-t pt-2" style={{ borderColor: palette.border }}>
                    <MathTex tex={aug3DTex} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {mode !== 'discovery' && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 text-xs"
              style={{ borderColor: palette.border }}
            >
              <MathTex tex={active3D.solutionTex} />
              <div className="overflow-x-auto">
                <MathTex tex={aug3DTex} />
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <DockedTelemetryBar
          title="3D Planes System (3 × 3)"
          badge={{ text: active3D.badgeText, tone: active3D.badgeTone }}
          items={telemetry3D}
          rightSlot={dimToggle}
        />

        <div className="grid lg:grid-cols-12">
          <div
            className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
            style={{ borderColor: palette.border }}
          >
            <Suspense fallback={<Scene3DFallback height={350} />}>
              <LinearSystems3DScene
                preset={active3D}
                height={350}
                resetSignal={reset3DSignal}
              />
            </Suspense>
          </div>

          {/* Docked controls, equations, matrix, and legend outside 3D viewport */}
          <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: palette.textMuted }}
                >
                  3D System Presets
                </span>
                <button
                  type="button"
                  onClick={() => setReset3DSignal((n) => n + 1)}
                  className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition"
                  style={{
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.border,
                    color: palette.textMuted,
                  }}
                >
                  <RotateCcw className="h-3 w-3" /> Reset View
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PRESETS_3D.map((p) => {
                  const active = p.id === active3D.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPreset3DId(p.id)}
                      className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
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
                      {p.shortLabel}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                {active3D.summary}
              </p>
            </div>

            <div
              className="space-y-2 rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <div
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: palette.textMuted }}
              >
                Planes &amp; Equations
              </div>
              <div className="space-y-1">
                {active3D.planes.map((pl, idx) => (
                  <div key={pl.label} className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: planePaletteColors[idx] }}
                    />
                    <span
                      className="w-12 shrink-0 text-[10px] font-semibold"
                      style={{ color: palette.textMuted }}
                    >
                      {pl.label}
                    </span>
                    <MathTex tex={formatLinearEq3DTex(pl.coeffs)} />
                  </div>
                ))}
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
                style={{ borderColor: palette.border }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        active3D.id === 'none' ? palette.err : palette.ok,
                    }}
                  />
                  <span className="text-[10px] font-semibold" style={{ color: palette.textMuted }}>
                    {active3D.id === 'unique'
                      ? 'Intersection Point'
                      : active3D.id === 'line'
                      ? 'Intersection Line'
                      : 'Pairwise Prism Edges'}
                  </span>
                </div>
                <MathTex tex={active3D.solutionTex} />
              </div>

              <div className="overflow-x-auto border-t pt-2" style={{ borderColor: palette.border }}>
                <MathTex tex={aug3DTex} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const badge =
    result.kind === 'unique'
      ? { text: '1 UNIQUE SOLUTION', tone: 'ok' as const }
      : result.kind === 'parallel'
      ? { text: '0 SOLUTIONS (PARALLEL)', tone: 'err' as const }
      : { text: '∞ SOLUTIONS (COINCIDENT)', tone: 'secondary' as const };

  const telemetryItems: TelemetryItem[] =
    result.kind === 'unique' && result.point
      ? [
          {
            label: 'Intersection',
            value: `(${toFraction(result.point[0])}, ${toFraction(result.point[1])})`,
            tone: 'secondary',
          },
          { label: 'Geometry', value: 'Lines cross once', tone: 'ok' },
        ]
      : result.kind === 'parallel'
      ? [{ label: 'Geometry', value: 'Parallel lines (inconsistent)', tone: 'err' }]
      : [{ label: 'Geometry', value: 'Same line (parametric family)', tone: 'secondary' }];

  const eq1Tex = formatLinearEqTex(activeRows.r1);
  const eq2Tex = formatLinearEqTex(activeRows.r2);
  const coeffTex = String.raw`A = \begin{bmatrix} ${toLatexFraction(activeRows.r1[0])} & ${toLatexFraction(activeRows.r1[1])} \\ ${toLatexFraction(activeRows.r2[0])} & ${toLatexFraction(activeRows.r2[1])} \end{bmatrix}`;
  const augTex = String.raw`[A \mid \mathbf{b}] = \left[\begin{array}{cc|c} ${toLatexFraction(activeRows.r1[0])} & ${toLatexFraction(activeRows.r1[1])} & ${toLatexFraction(activeRows.r1[2])} \\ ${toLatexFraction(activeRows.r2[0])} & ${toLatexFraction(activeRows.r2[1])} & ${toLatexFraction(activeRows.r2[2])} \end{array}\right]`;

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
              Eq 1
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              Eq 2
            </span>
            {result.kind === 'unique' && result.point && (
              <span className="font-mono font-medium" style={{ color: palette.text }}>
                ({toFraction(result.point[0])}, {toFraction(result.point[1])})
              </span>
            )}
          </div>
          {dimToggle}
        </div>

        <div className={isTwoColumn ? 'grid lg:grid-cols-12' : ''}>
          <div
            ref={wrapRef}
            className={`${
              isTwoColumn
                ? 'h-[330px] border-b lg:col-span-7 lg:border-b-0 lg:border-r'
                : 'h-[310px]'
            } w-full`}
            style={{ backgroundColor: palette.bg, borderColor: palette.border }}
          >
            <canvas ref={canvasRef} className="block h-full w-full" />
          </div>

          {mode === 'discovery' && (
            <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((p, idx) => {
                    const active = idx === presetIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPresetIdx(idx)}
                        className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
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
                        {p.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                  {PRESETS[presetIdx]?.summary}
                </p>
              </div>
              <div className="space-y-2 border-t pt-3" style={{ borderColor: palette.border }}>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
                  <MathTex tex={eq1Tex} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
                  <MathTex tex={eq2Tex} />
                </div>
                <div className="border-t pt-2" style={{ borderColor: palette.border }}>
                  <MathTex tex={augTex} />
                </div>
              </div>
            </div>
          )}
        </div>

        {!isTwoColumn && (
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-2.5 text-xs"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
                <MathTex tex={eq1Tex} />
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
                <MathTex tex={eq2Tex} />
              </div>
            </div>
            <div className="overflow-x-auto">
              <MathTex tex={augTex} />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Linear System & Matrix"
        badge={badge}
        items={telemetryItems}
        rightSlot={dimToggle}
      />

      <div className={isTwoColumn ? 'grid lg:grid-cols-12' : ''}>
        <div
          ref={wrapRef}
          className={`${
            isTwoColumn
              ? 'h-[350px] border-b lg:col-span-7 lg:border-b-0 lg:border-r'
              : 'h-[320px]'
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
                }}
              />
            </div>

            <div
              className="space-y-1.5 rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <div
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: palette.textMuted }}
              >
                Active System
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.primary }} />
                <MathTex tex={eq1Tex} />
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
                <MathTex tex={eq2Tex} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Paired Linear Equations + Coefficient & Augmented Matrix (hook & walkthrough2) */}
      {!isTwoColumn && (
        <div
          className="grid gap-3 border-t p-3.5 text-xs sm:grid-cols-2"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
        >
          <div
            className="rounded-lg border px-3 py-2.5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div
              className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.textMuted }}
            >
              Linear Equations
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: palette.primary }}
                />
                <MathTex tex={eq1Tex} />
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: palette.tertiary }}
                />
                <MathTex tex={eq2Tex} />
              </div>
            </div>
          </div>

          <div
            className="rounded-lg border px-3 py-2.5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div
              className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.textMuted }}
            >
              Coefficient &amp; Augmented Matrix
            </div>
            <div className="flex flex-wrap items-center gap-3 overflow-x-auto">
              <MathTex tex={coeffTex} />
              <MathTex tex={augTex} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
