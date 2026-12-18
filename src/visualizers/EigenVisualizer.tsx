import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RefreshCw } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  chooseNiceTickStep,
  drawArrow,
  drawDraggableHandle,
  drawThemedGrid,
  drawWarpedGrid,
  formatNum,
  makeTightViewport,
  screenToWorld,
  setupHiDPICanvas,
  toFraction,
  toLatexFraction,
  useCanvasSize,
  useInterpolatedValues,
  Viewport,
  worldToScreen,
} from './canvasUtils';

function formatCharPolyLatex(trace: number, det: number): string {
  let out = String.raw`p(\lambda) = \lambda^2`;
  if (Math.abs(trace) > 1e-9) {
    const sign = trace > 0 ? '-' : '+';
    const mag = Math.abs(trace);
    const coeff = Math.abs(mag - 1) < 1e-9 ? '' : toLatexFraction(mag);
    out += ` ${sign} ${coeff}\\lambda`;
  }
  if (Math.abs(det) > 1e-9) {
    const sign = det > 0 ? '+' : '-';
    out += ` ${sign} ${toLatexFraction(Math.abs(det))}`;
  }
  return out;
}

interface Matrix2x2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

interface Preset {
  id: string;
  label: string;
  shortLabel: string;
  matrix: Matrix2x2;
  note: string;
}

const PRESETS: Preset[] = [
  {
    id: 'ex6',
    label: 'Two Real Eigenlines [−1 3; 2 0]',
    shortLabel: 'Two Eigenlines [−1 3; 2 0]',
    matrix: { a: -1, b: 3, c: 2, d: 0 },
    note: 'λ₁ = 2 along (1, 1) and λ₂ = −3 along (−3/2, 1).',
  },
  {
    id: 'sym',
    label: 'Symmetric Stretch [2 1; 1 2]',
    shortLabel: 'Symmetric [2 1; 1 2]',
    matrix: { a: 2, b: 1, c: 1, d: 2 },
    note: 'Orthogonal eigenlines: λ₁ = 3 along (1, 1) and λ₂ = 1 along (−1, 1).',
  },
  {
    id: 'upper',
    label: 'Upper Triangular [2 1; 0 3]',
    shortLabel: 'Upper Tri [2 1; 0 3]',
    matrix: { a: 2, b: 1, c: 0, d: 3 },
    note: 'Eigenvalues sit on the diagonal (2 and 3), yet eigenvectors are not perpendicular.',
  },
  {
    id: 'shear',
    label: 'Pure Shear [1 1; 0 1] (Defective)',
    shortLabel: 'Shear [1 1; 0 1]',
    matrix: { a: 1, b: 1, c: 0, d: 1 },
    note: 'Repeated λ = 1 with only one eigenline (the x-axis).',
  },
  {
    id: 'rot',
    label: '90° Rotation [0 −1; 1 0] (No Real λ)',
    shortLabel: 'Rotation [0 −1; 1 0]',
    matrix: { a: 0, b: -1, c: 1, d: 0 },
    note: 'Every nonzero vector rotates 90°: zero real eigenvectors.',
  },
];

interface EigenResult {
  disc: number;
  realEigenvalues: number[];
  eigenvectors: { lambda: number; vx: number; vy: number }[];
}

function solve2x2Eigen(m: Matrix2x2): EigenResult {
  const tr = m.a + m.d;
  const det = m.a * m.d - m.b * m.c;
  const disc = tr * tr - 4 * det;
  if (disc < -1e-7) {
    return { disc, realEigenvalues: [], eigenvectors: [] };
  }
  const s = Math.sqrt(Math.max(0, disc));
  const l1 = (tr + s) / 2;
  const l2 = (tr - s) / 2;
  const lambdas = Math.abs(l1 - l2) < 1e-6 ? [l1] : [l1, l2];

  const vecs: { lambda: number; vx: number; vy: number }[] = [];
  for (const lam of lambdas) {
    const r1x = m.a - lam;
    const r1y = m.b;
    const r2x = m.c;
    const r2y = m.d - lam;
    let vx = 1;
    let vy = 0;
    if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y)) {
      if (Math.hypot(r1x, r1y) > 1e-7) {
        vx = -r1y;
        vy = r1x;
      }
    } else if (Math.hypot(r2x, r2y) > 1e-7) {
      vx = -r2y;
      vy = r2x;
    }
    const norm = Math.hypot(vx, vy) || 1;
    vecs.push({ lambda: lam, vx: vx / norm, vy: vy / norm });
  }
  return { disc, realEigenvalues: lambdas, eigenvectors: vecs };
}

function computeRref2x2(m: Matrix2x2): Matrix2x2 {
  const rows = [
    [m.a, m.b],
    [m.c, m.d],
  ];
  if (Math.abs(rows[0][0]) < 1e-8 && Math.abs(rows[1][0]) > 1e-8) {
    [rows[0], rows[1]] = [rows[1], rows[0]];
  }
  if (Math.abs(rows[0][0]) > 1e-8) {
    const p = rows[0][0];
    rows[0][0] /= p;
    rows[0][1] /= p;
    const f = rows[1][0];
    rows[1][0] -= f * rows[0][0];
    rows[1][1] -= f * rows[0][1];
  }
  if (Math.abs(rows[1][1]) > 1e-8) {
    const p = rows[1][1];
    rows[1][0] /= p;
    rows[1][1] /= p;
    const f = rows[0][1];
    rows[0][0] -= f * rows[1][0];
    rows[0][1] -= f * rows[1][1];
  }
  return { a: rows[0][0], b: rows[0][1], c: rows[1][0], d: rows[1][1] };
}

function drawHighlightRing(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  color: string,
  pulse = 0
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(sx, sy, 13, 0, Math.PI * 2);
  ctx.stroke();
  if (pulse > 0.01) {
    // Subtle expanding editorial pulse ring on eigenline lock
    const p = 1 - pulse; // 0 -> 1
    ctx.globalAlpha = Math.max(0, pulse * 0.55);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sx, sy, 13 + p * 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

const GuidedEigenView: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, mode === 'hook' ? 320 : 340);

  // Smoothly interpolate walkthrough step geometry (viewport, warped grid, and active vectors)
  const wtTarget = useMemo(() => {
    const vpRange = step >= 3 ? 4.8 : 3.8;
    const gMat = step === 0 ? [1, 0, 0, 1] : [-1, 3, 2, 0];
    const prim =
      step === 0
        ? [2, 0, -2, 3.3]
        : step <= 2
        ? [1, 1, 2, 2]
        : [-1.5, 1, 4.5, -3];
    return [vpRange, ...gMat, ...prim];
  }, [step]);
  const [mRange, mgA, mgB, mgC, mgD, mvX, mvY, mAvX, mAvY] = useInterpolatedValues(wtTarget, {
    durationMs: 450,
    immediate: mode !== 'walkthrough',
  });

  useEffect(() => {
    if (mode === 'walkthrough2') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const drawLine = (
      vp: ReturnType<typeof makeTightViewport>,
      vx: number,
      vy: number,
      color: string,
      dashed: boolean,
      width = 2
    ) => {
      const span = Math.hypot(vp.width, vp.height) / vp.scale;
      const len = Math.hypot(vx, vy) || 1;
      const ux = (vx / len) * span;
      const uy = (vy / len) * span;
      const [x1, y1] = worldToScreen(vp, -ux, -uy);
      const [x2, y2] = worldToScreen(vp, ux, uy);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    if (mode === 'hook') {
      const vp = makeTightViewport(size.width, size.height, 3.8);
      drawThemedGrid(ctx, vp, palette, 1);
      drawWarpedGrid(ctx, vp, [[2, 1], [1, 2]], palette.warpedGrid, 6);
      const [ox, oy] = worldToScreen(vp, 0, 0);

      drawLine(vp, 1, 1, palette.axes, true, 1.6);
      drawLine(vp, -1, 1, palette.axes, true, 1.6);

      // Off-axis pair: (1, 0) -> (2, 1)
      const [vx, vy] = worldToScreen(vp, 1, 0);
      const [avx, avy] = worldToScreen(vp, 2, 1);
      drawArrow(ctx, ox, oy, vx, vy, palette.tertiary, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, avx, avy, palette.secondary, 2.8, undefined, true, false, palette);

      // Eigenvector pair: (1, 1) -> (3, 3) = 3(1, 1)
      const [ex, ey] = worldToScreen(vp, 1, 1);
      const [aex, aey] = worldToScreen(vp, 3, 3);
      drawArrow(ctx, ox, oy, aex, aey, palette.secondary, 3.2, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, ex, ey, palette.tertiary, 3, undefined, false, false, palette);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('(1, 0)', ox, oy, vx, vy, palette.tertiary);
      placer.addVectorLabel('A(1, 0) = (2, 1)', ox, oy, avx, avy, palette.secondary);
      placer.addVectorLabel('(1, 1)', ox, oy, ex, ey, palette.tertiary);
      placer.addVectorLabel('A(1, 1) = (3, 3)', ox, oy, aex, aey, palette.secondary);
      placer.drawAll();
      return;
    }

    // walkthrough (Example 1: A = [-1 3; 2 0])
    const vp = makeTightViewport(size.width, size.height, mRange);
    drawThemedGrid(ctx, vp, palette, 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);

    if (step === 0) {
      const [sx, sy] = worldToScreen(vp, mvX, mvY);
      const [sax, say] = worldToScreen(vp, mAvX, mAvY);
      drawArrow(ctx, ox, oy, sx, sy, palette.tertiary, 3, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, sax, say, palette.secondary, 3, undefined, true, false, palette);
      placer.addVectorLabel('v = (2, 0)', ox, oy, sx, sy, palette.tertiary);
      placer.addVectorLabel('Av swings off line', ox, oy, sax, say, palette.secondary);
    } else if (step === 1) {
      drawWarpedGrid(ctx, vp, [[mgA, mgB], [mgC, mgD]], palette.warpedGrid, 6);
      drawLine(vp, 1, 1, palette.tertiary, true, 2);
      drawLine(vp, -1.5, 1, palette.secondary, true, 2);
      placer.addLineLabel('E₂ (λ = 2)', 1, -1, 0, palette.tertiary, 1);
      placer.addLineLabel('E₋₃ (λ = −3)', 1, 1.5, 0, palette.secondary, -1);
    } else if (step === 2) {
      drawLine(vp, 1, 1, palette.secondary, false, 2.4);
      const [x1, y1] = worldToScreen(vp, mvX, mvY);
      const [ax1, ay1] = worldToScreen(vp, mAvX, mAvY);
      drawHighlightRing(ctx, ax1, ay1, palette.secondary);
      drawArrow(ctx, ox, oy, ax1, ay1, palette.secondary, 3.2, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, x1, y1, palette.tertiary, 3, undefined, false, false, palette);
      placer.addVectorLabel('Ax₁ = (2, 2) = 2x₁', ox, oy, ax1, ay1, palette.secondary);
      placer.addVectorLabel('x₁ = (1, 1)', ox, oy, x1, y1, palette.tertiary);
    } else if (step === 3) {
      drawLine(vp, 1, 1, palette.dashedRef, true, 1.5);
      drawLine(vp, -1.5, 1, palette.secondary, false, 2.4);
      const [x2, y2] = worldToScreen(vp, mvX, mvY);
      const [ax2, ay2] = worldToScreen(vp, mAvX, mAvY);
      drawHighlightRing(ctx, ax2, ay2, palette.secondary);
      drawArrow(ctx, ox, oy, ax2, ay2, palette.secondary, 3.2, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, x2, y2, palette.tertiary, 3, undefined, false, false, palette);
      placer.addVectorLabel('Ax₂ = −3x₂', ox, oy, ax2, ay2, palette.secondary);
      placer.addVectorLabel('x₂ = (−3/2, 1)', ox, oy, x2, y2, palette.tertiary);
    } else {
      drawLine(vp, 1, 1, palette.tertiary, false, 2.2);
      drawLine(vp, -1.5, 1, palette.secondary, false, 2.2);
      const [x1, y1] = worldToScreen(vp, 1, 1);
      const [ax1, ay1] = worldToScreen(vp, 2, 2);
      const [x2, y2] = worldToScreen(vp, -1.5, 1);
      const [ax2, ay2] = worldToScreen(vp, 4.5, -3);
      drawArrow(ctx, ox, oy, ax1, ay1, palette.secondary, 3, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, x1, y1, palette.tertiary, 2.6, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, ax2, ay2, palette.secondary, 3, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, x2, y2, palette.tertiary, 2.6, undefined, false, false, palette);
      placer.addVectorLabel('2x₁', ox, oy, ax1, ay1, palette.secondary);
      placer.addVectorLabel('x₁', ox, oy, x1, y1, palette.tertiary);
      placer.addVectorLabel('−3x₂', ox, oy, ax2, ay2, palette.secondary);
      placer.addVectorLabel('x₂', ox, oy, x2, y2, palette.tertiary);
    }
    placer.drawAll();
  }, [size, mode, step, palette, mRange, mgA, mgB, mgC, mgD, mvX, mvY, mAvX, mAvY]);

  // Exact 1-to-1 Walkthrough 2 (Lesson 6.1 Example 2: 3I - A & Hidden-Row Problem)
  if (mode === 'walkthrough2') {
    const s = Math.min(3, Math.max(0, step));
    const cards = [
      {
        title: 'Part A · Form (3I − A) Directly for λ = 3',
        tex: String.raw`3I - A = \begin{bmatrix} 6 & -12 & 6 \\ 2 & -4 & 2 \\ 0 & 0 & 0 \end{bmatrix}`,
        note: 'Because λ = 3 is given, form 3I − A directly without expanding a 3×3 determinant.',
      },
      {
        title: 'Part A · Row-Reduce (3I − A) → 1 Pivot, 2 Free Variables',
        tex: String.raw`\operatorname{RREF}(3I - A) = \begin{bmatrix} 1 & -2 & 1 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix} \implies x_1 - 2x_2 + x_3 = 0`,
        note: 'rank = 1, nullity = 3 − 1 = 2: E₃ is a 2D plane through the origin.',
      },
      {
        title: 'Part A · Parametrize x₂ = s, x₃ = t → Basis of E₃',
        tex: String.raw`\mathbf{x} = s\begin{bmatrix}2\\1\\0\end{bmatrix} + t\begin{bmatrix}-1\\0\\1\end{bmatrix} \implies \text{Basis}(E_3) = \left\{\begin{bmatrix}2\\1\\0\end{bmatrix},\; \begin{bmatrix}-1\\0\\1\end{bmatrix}\right\}`,
        note: 'A 2D eigenspace requires two linearly independent eigenvectors.',
      },
      {
        title: 'Part B · Hidden-Row Eigenvalue Extraction (Row 2 Only)',
        tex: String.raw`(B\mathbf{v})_2 = (-2)(-1) + (1)(-2) + (4)(1) = 4 = \lambda(-2) \implies \lambda = -2`,
        note: 'Bv = λv holds row by row: Row 2 of B alone determines λ = −2.',
      },
    ];
    const cur = cards[s];
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="space-y-3 p-4 text-xs">
          <div className="font-semibold" style={{ color: palette.primary }}>
            Step {s + 1} / 4 · {cur.title}
          </div>
          <MathTex tex={cur.tex} block />
          <p className="text-[11px]" style={{ color: palette.textMuted }}>
            {cur.note}
          </p>
        </div>
      </div>
    );
  }

  if (mode === 'hook') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-2 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            Generic vectors rotate off their line; eigenvectors stay on it
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              Input x
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              Output Ax
            </span>
          </div>
        </div>
        <div ref={containerRef} className="h-[320px] w-full" style={{ backgroundColor: palette.bg }}>
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>
      </div>
    );
  }

  const stepCaption = [
    'Test vector v = (2, 0) swings off its line under A',
    'Characteristic roots λ = 2, −3 define two invariant eigenspaces',
    'Along E₂, Ax₁ = 2x₁ stays on the same line',
    'Along E₋₃, Ax₂ = −3x₂ flips and scales on the same line',
    'Both eigen-directions scale without rotating',
  ][Math.min(step, 4)];

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-2 text-xs">
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {stepCaption}
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            Input x
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            Output Ax
          </span>
        </div>
      </div>
      <div ref={containerRef} className="h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

const DiscoveryEigenView: React.FC = () => {
  const palette = useCanvasPalette();
  const [discoveryIdx, setDiscoveryIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 300);

  const preset = PRESETS[discoveryIdx] ?? PRESETS[0];
  const m = preset.matrix;
  const eigen = useMemo(() => solve2x2Eigen(m), [m]);
  const [ma, mb, mc, md] = useInterpolatedValues([m.a, m.b, m.c, m.d], { durationMs: 420 });

  const morphMatrix = useMemo<Matrix2x2>(() => ({ a: ma, b: mb, c: mc, d: md }), [ma, mb, mc, md]);
  const morphEigen = useMemo(() => solve2x2Eigen(morphMatrix), [morphMatrix]);

  const vx = 1.6;
  const vy = 0.8;
  const ax = m.a * vx + m.b * vy;
  const ay = m.c * vx + m.d * vy;
  const mAx = ma * vx + mb * vy;
  const mAy = mc * vx + md * vy;

  const vp = useMemo(
    () =>
      makeTightViewport(size.width, size.height, [[0, 0], [vx, vy], [mAx, mAy]], {
        minRange: 2.6,
        maxRange: 10,
        padFactor: 1.2,
        padAbs: 0.65,
      }),
    [size.width, size.height, mAx, mAy]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, chooseNiceTickStep(vp));
    drawWarpedGrid(ctx, vp, [[ma, mb], [mc, md]], palette.warpedGrid);

    const lineSpan = Math.hypot(vp.width, vp.height) / vp.scale;
    morphEigen.eigenvectors.forEach((ev) => {
      const [x1, y1] = worldToScreen(vp, -ev.vx * lineSpan, -ev.vy * lineSpan);
      const [x2, y2] = worldToScreen(vp, ev.vx * lineSpan, ev.vy * lineSpan);
      ctx.save();
      ctx.strokeStyle = palette.axes;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    });

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [sx, sy] = worldToScreen(vp, vx, vy);
    const [sax, say] = worldToScreen(vp, mAx, mAy);

    drawArrow(ctx, ox, oy, sax, say, palette.secondary, 3, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, sx, sy, palette.tertiary, 3, undefined, false, false, palette);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);
    placer.addVectorLabel('Ax', ox, oy, sax, say, palette.secondary);
    placer.addVectorLabel('x', ox, oy, sx, sy, palette.tertiary);
    placer.drawAll();
  }, [size, vp, ma, mb, mc, md, mAx, mAy, morphEigen, palette]);

  const trace = m.a + m.d;
  const det = m.a * m.d - m.b * m.c;

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-2 text-xs">
        <span className="font-medium" style={{ color: palette.textMuted }}>
          Compare matrices with two, one, or zero real eigenlines
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            Input x
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            Output Ax
          </span>
        </div>
      </div>

      <div className="grid border-t lg:grid-cols-12" style={{ borderColor: palette.border }}>
        <div
          className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div ref={containerRef} className="h-[300px] w-full" style={{ backgroundColor: palette.bg }}>
            <canvas ref={canvasRef} className="block h-full w-full" />
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-3 p-5 text-xs lg:col-span-5">
          <div className="overflow-x-auto">
            <MathTex
              block
              tex={String.raw`A = \begin{bmatrix} ${m.a} & ${m.b} \\ ${m.c} & ${m.d} \end{bmatrix}, \quad A\mathbf{x} = \begin{bmatrix} ${formatNum(ax, 1)} \\ ${formatNum(ay, 1)} \end{bmatrix}`}
            />
          </div>
          <div className="border-t pt-3" style={{ borderColor: palette.border }}>
            <MathTex tex={formatCharPolyLatex(trace, det)} />
          </div>
          <div className="font-medium" style={{ color: palette.secondary }}>
            {eigen.realEigenvalues.length === 0 ? (
              <span>No real eigenvalues (complex roots ±i).</span>
            ) : (
              <span>
                Real eigenvalues:{' '}
                {eigen.realEigenvalues.map((l, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && ', '}
                    <MathTex tex={String.raw`\lambda_${idx + 1} = ${formatNum(l, 2)}`} />
                  </React.Fragment>
                ))}
              </span>
            )}
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
            {preset.note}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-t px-5 py-3" style={{ borderColor: palette.border }}>
        {PRESETS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setDiscoveryIdx(idx)}
            className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
            style={
              discoveryIdx === idx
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
    </div>
  );
};

export const EigenVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [matrix, setMatrix] = useState<Matrix2x2>({ a: -1, b: 3, c: 2, d: 0 });
  const [vec, setVec] = useState<{ x: number; y: number }>({ x: 2.0, y: 0.65 });
  const [discoveryIdx, setDiscoveryIdx] = useState(0);
  const [showEigenspaces, setShowEigenspaces] = useState(true);
  const [showRrefTrap, setShowRrefTrap] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [sliderScrubbing, setSliderScrubbing] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [alignPulse, setAlignPulse] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 350);

  const activeMatrix = mode === 'discovery' ? (PRESETS[discoveryIdx] ?? PRESETS[0]).matrix : matrix;
  const activeVec = mode === 'discovery' ? { x: 1.8, y: 0.9 } : vec;

  const eigen = useMemo(() => solve2x2Eigen(activeMatrix), [activeMatrix]);

  // Smoothly morph matrix transitions (presets & manual edits) and non-drag vector transitions (Snap λ / Reset)
  const [ma, mb, mc, md] = useInterpolatedValues(
    [activeMatrix.a, activeMatrix.b, activeMatrix.c, activeMatrix.d],
    { durationMs: 450 }
  );
  const [mx, my] = useInterpolatedValues([activeVec.x, activeVec.y], {
    durationMs: 450,
    immediate: dragging || sweeping || sliderScrubbing,
  });

  const morphMatrix = useMemo<Matrix2x2>(
    () => ({ a: ma, b: mb, c: mc, d: md }),
    [ma, mb, mc, md]
  );
  const morphEigen = useMemo(() => solve2x2Eigen(morphMatrix), [morphMatrix]);
  const morphRref = useMemo(() => computeRref2x2(morphMatrix), [morphMatrix]);

  const ax = activeMatrix.a * activeVec.x + activeMatrix.b * activeVec.y;
  const ay = activeMatrix.c * activeVec.x + activeMatrix.d * activeVec.y;
  const mAx = ma * mx + mb * my;
  const mAy = mc * mx + md * my;
  const mRx = morphRref.a * mx + morphRref.b * my;
  const mRy = morphRref.c * mx + morphRref.d * my;

  const normX = Math.hypot(activeVec.x, activeVec.y);
  const normAx = Math.hypot(ax, ay);

  const matchedEigen = useMemo(() => {
    if (normX < 0.05) return null;
    const ux = activeVec.x / normX;
    const uy = activeVec.y / normX;
    for (const ev of eigen.eigenvectors) {
      const dot = ux * ev.vx + uy * ev.vy;
      if (Math.abs(Math.abs(dot) - 1) < 0.005) return ev;
    }
    return null;
  }, [activeVec.x, activeVec.y, normX, eigen.eigenvectors]);

  const angleDeg = useMemo(() => {
    if (normX < 1e-5 || normAx < 1e-5) return 0;
    const cosT = Math.max(-1, Math.min(1, (activeVec.x * ax + activeVec.y * ay) / (normX * normAx)));
    return (Math.acos(cosT) * 180) / Math.PI;
  }, [activeVec.x, activeVec.y, ax, ay, normX, normAx]);

  // Smooth 360° auto-sweep in 6.1 Lab with brief visual pause + pulse on eigenline alignment
  const sweepStateRef = useRef<{
    angle: number;
    radius: number;
    pauseRemaining: number;
    cooldownKey: string | null;
    cooldownTime: number;
  }>({
    angle: Math.atan2(vec.y, vec.x),
    radius: Math.max(1.3, Math.min(2.2, Math.hypot(vec.x, vec.y))),
    pauseRemaining: 0,
    cooldownKey: null,
    cooldownTime: 0,
  });
  const eigenVecsRef = useRef(eigen.eigenvectors);
  eigenVecsRef.current = eigen.eigenvectors;

  useEffect(() => {
    if (!sweeping || mode !== 'sandbox' || dragging) {
      setAlignPulse(0);
      return;
    }
    const r0 = Math.hypot(vec.x, vec.y);
    sweepStateRef.current = {
      angle: Math.atan2(vec.y, vec.x),
      radius: Math.max(1.3, Math.min(2.2, r0 > 0.2 ? r0 : 1.8)),
      pauseRemaining: 0,
      cooldownKey: null,
      cooldownTime: 0,
    };

    let rafId = 0;
    let lastTime = performance.now();
    const PAUSE_DUR = 0.55; // seconds
    const OMEGA = 0.78; // rad/s (~8s per full 360° sweep)

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const st = sweepStateRef.current;

      if (st.cooldownTime > 0) {
        st.cooldownTime = Math.max(0, st.cooldownTime - dt);
        if (st.cooldownTime === 0) st.cooldownKey = null;
      }

      if (st.pauseRemaining > 0) {
        st.pauseRemaining = Math.max(0, st.pauseRemaining - dt);
        setAlignPulse(st.pauseRemaining / PAUSE_DUR);
        rafId = requestAnimationFrame(tick);
        return;
      }

      setAlignPulse(0);
      const prevAngle = st.angle;
      let nextAngle = prevAngle + OMEGA * dt;

      // Check if we crossed or hit any real eigenline direction (both +v and -v)
      const evs = eigenVecsRef.current;
      let hitEigen = false;
      for (let idx = 0; idx < evs.length; idx++) {
        const ev = evs[idx];
        for (const sign of [1, -1]) {
          const key = `${idx}:${sign}`;
          if (st.cooldownKey === key) continue;
          const targetAng = Math.atan2(sign * ev.vy, sign * ev.vx);
          // Shortest forward angular distance from prevAngle to targetAng in [0, 2π)
          let diff = (targetAng - prevAngle) % (Math.PI * 2);
          if (diff < 0) diff += Math.PI * 2;
          if (diff <= OMEGA * dt + 0.015) {
            nextAngle = targetAng;
            st.pauseRemaining = PAUSE_DUR;
            st.cooldownKey = key;
            st.cooldownTime = 1.1;
            hitEigen = true;
            setAlignPulse(1);
            break;
          }
        }
        if (hitEigen) break;
      }

      st.angle = nextAngle;
      setVec({
        x: Number((st.radius * Math.cos(nextAngle)).toFixed(4)),
        y: Number((st.radius * Math.sin(nextAngle)).toFixed(4)),
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      setAlignPulse(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sweeping, mode, dragging]);

  const dragVpRef = useRef<Viewport | null>(null);
  const [dragVp, setDragVp] = useState<Viewport | null>(null);
  const pointerPosRef = useRef<{ sx: number; sy: number } | null>(null);

  const autoVp = useMemo(
    () =>
      makeTightViewport(size.width, size.height, [[0, 0], [mx, my], [mAx, mAy]], {
        minRange: 2.2,
        maxRange: 64,
        padFactor: 1.18,
        padAbs: 0.65,
      }),
    [size.width, size.height, mx, my, mAx, mAy]
  );

  const vp = dragging && dragVp ? dragVp : autoVp;

  const applySnapping = (rawX: number, rawY: number): { x: number; y: number } => {
    const r = Math.hypot(rawX, rawY);
    if (!snapEnabled || r < 0.25) return { x: rawX, y: rawY };
    const ux = rawX / r;
    const uy = rawY / r;
    for (const ev of eigen.eigenvectors) {
      const cross = Math.abs(ux * ev.vy - uy * ev.vx);
      if (cross < 0.055) {
        const sign = ux * ev.vx + uy * ev.vy >= 0 ? 1 : -1;
        return {
          x: Number((sign * r * ev.vx).toFixed(3)),
          y: Number((sign * r * ev.vy).toFixed(3)),
        };
      }
    }
    return { x: Number(rawX.toFixed(2)), y: Number(rawY.toFixed(2)) };
  };

  const applySnappingRef = useRef(applySnapping);
  applySnappingRef.current = applySnapping;

  const updateVectorFromScreen = (activeVp: Viewport, sx: number, sy: number) => {
    const PAD = 18;
    const clampedSx = Math.max(PAD, Math.min(activeVp.width - PAD, sx));
    const clampedSy = Math.max(PAD, Math.min(activeVp.height - PAD, sy));
    const [wx, wy] = screenToWorld(activeVp, clampedSx, clampedSy);
    const clampedX = Math.max(-32, Math.min(32, wx));
    const clampedY = Math.max(-32, Math.min(32, wy));
    setVec(applySnappingRef.current(clampedX, clampedY));
  };

  useEffect(() => {
    if (!dragging || mode !== 'sandbox') return;
    let rafId = 0;
    let lastTime = performance.now();

    const stepEdgeZoom = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const curVp = dragVpRef.current;
      const pos = pointerPosRef.current;

      if (curVp && pos) {
        const borderX = curVp.width * 0.1;
        const borderY = curVp.height * 0.1;
        const inOuterBorder =
          pos.sx <= borderX ||
          pos.sx >= curVp.width - borderX ||
          pos.sy <= borderY ||
          pos.sy >= curVp.height - borderY;

        if (inOuterBorder) {
          const minScale = Math.min(curVp.width, curVp.height) / (2 * 32);
          if (curVp.scale > minScale + 1e-4) {
            const nextScale = Math.max(minScale, curVp.scale / Math.exp(0.55 * dt));
            const nextVp: Viewport = { ...curVp, scale: nextScale };
            dragVpRef.current = nextVp;
            setDragVp(nextVp);
            updateVectorFromScreen(nextVp, pos.sx, pos.sy);
          }
        }
      }
      rafId = requestAnimationFrame(stepEdgeZoom);
    };

    rafId = requestAnimationFrame(stepEdgeZoom);
    return () => cancelAnimationFrame(rafId);
  }, [dragging, mode]);

  useEffect(() => {
    if (mode !== 'sandbox' && mode !== 'discovery') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, chooseNiceTickStep(vp));
    drawWarpedGrid(
      ctx,
      vp,
      [
        [ma, mb],
        [mc, md],
      ],
      palette.warpedGrid
    );

    if (showEigenspaces) {
      const lineSpan = Math.hypot(vp.width, vp.height) / vp.scale;
      morphEigen.eigenvectors.forEach((ev, idx) => {
        const isLocked = matchedEigen && Math.abs(matchedEigen.lambda - ev.lambda) < 1e-2;
        const [x1, y1] = worldToScreen(vp, -ev.vx * lineSpan, -ev.vy * lineSpan);
        const [x2, y2] = worldToScreen(vp, ev.vx * lineSpan, ev.vy * lineSpan);
        ctx.save();
        ctx.strokeStyle = isLocked ? palette.secondary : idx === 0 ? palette.secondary : palette.primary;
        ctx.globalAlpha = isLocked ? 1 : 0.45;
        ctx.lineWidth = isLocked ? 2.6 : 1.7;
        ctx.setLineDash(isLocked ? [] : [6, 5]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      });
    }

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [sx, sy] = worldToScreen(vp, mx, my);
    const [sax, say] = worldToScreen(vp, mAx, mAy);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);

    if (showRrefTrap && mode === 'sandbox') {
      const [srx, sry] = worldToScreen(vp, mRx, mRy);
      drawArrow(ctx, ox, oy, srx, sry, palette.err, 2.4, undefined, true, false, palette);
      placer.addVectorLabel('RREF(A)x', ox, oy, srx, sry, palette.err);
    }

    if (matchedEigen) {
      drawHighlightRing(ctx, sax, say, palette.secondary, alignPulse);
      drawHighlightRing(ctx, sx, sy, palette.secondary, alignPulse);
    }

    drawArrow(
      ctx,
      ox,
      oy,
      sax,
      say,
      matchedEigen ? palette.secondary : palette.ok,
      3.1,
      undefined,
      false,
      false,
      palette
    );
    drawArrow(ctx, ox, oy, sx, sy, palette.tertiary, 3, undefined, false, false, palette);
    if (mode === 'sandbox') {
      drawDraggableHandle(ctx, sx, sy, palette.tertiary, dragging, palette);
    }

    placer.addVectorLabel('Ax', ox, oy, sax, say, matchedEigen ? palette.secondary : palette.ok);
    placer.addVectorLabel('x', ox, oy, sx, sy, palette.tertiary);
    placer.drawAll();
  }, [
    mode,
    vp,
    size,
    ma,
    mb,
    mc,
    md,
    mx,
    my,
    mAx,
    mAy,
    mRx,
    mRy,
    showEigenspaces,
    showRrefTrap,
    morphEigen,
    matchedEigen,
    alignPulse,
    dragging,
    palette,
  ]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedEigenView mode={mode} step={walkthroughStep} />;
  }
  if (mode === 'discovery') {
    return <DiscoveryEigenView />;
  }

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>, activeVp: Viewport) => {
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    pointerPosRef.current = { sx, sy };
    updateVectorFromScreen(activeVp, sx, sy);
  };

  const trace = activeMatrix.a + activeMatrix.d;
  const det = activeMatrix.a * activeMatrix.d - activeMatrix.b * activeMatrix.c;
  const currentAngleRad = Math.atan2(activeVec.y, activeVec.x);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="2D Eigenvalues & Eigenspaces"
        badge={
          matchedEigen
            ? { text: `LOCKED λ = ${toFraction(matchedEigen.lambda)}`, tone: 'secondary' }
            : { text: `∠ ${angleDeg.toFixed(1)}°`, tone: 'slate' }
        }
        items={[
          { label: 'x', value: `(${formatNum(activeVec.x, 2)}, ${formatNum(activeVec.y, 2)})`, tone: 'tertiary' },
          { label: 'Ax', value: `(${formatNum(ax, 2)}, ${formatNum(ay, 2)})`, tone: matchedEigen ? 'secondary' : 'ok' },
          { label: '‖Ax‖/‖x‖', value: normX > 0.05 ? formatNum(normAx / normX, 2) : '—', tone: 'primary' },
        ]}
        rightSlot={
          mode === 'sandbox' ? (
            <button
              type="button"
              onClick={() => setSweeping((s) => !s)}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold transition"
              style={
                sweeping
                  ? {
                      backgroundColor: palette.primaryFill,
                      borderColor: palette.primary,
                      color: palette.primary,
                    }
                  : {
                      backgroundColor: palette.surface,
                      borderColor: palette.borderStrong,
                      color: palette.tertiary,
                    }
              }
            >
              {sweeping ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {sweeping ? 'Pause' : 'Sweep'}
            </button>
          ) : undefined
        }
      />

      <div className="grid lg:grid-cols-12">
        <div
          className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div ref={containerRef} className="h-[350px] w-full" style={{ backgroundColor: palette.bg }}>
            <canvas
              ref={canvasRef}
              className={`block h-full w-full touch-none ${
                mode === 'sandbox' ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
              }`}
              onPointerDown={(e) => {
                if (mode !== 'sandbox') return;
                setSweeping(false);
                e.currentTarget.setPointerCapture(e.pointerId);
                dragVpRef.current = vp;
                setDragVp(vp);
                setDragging(true);
                handlePointer(e, vp);
              }}
              onPointerMove={(e) => {
                if (dragging) handlePointer(e, dragVpRef.current ?? vp);
              }}
              onPointerUp={(e) => {
                dragVpRef.current = null;
                pointerPosRef.current = null;
                setDragVp(null);
                setDragging(false);
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={(e) => {
                dragVpRef.current = null;
                pointerPosRef.current = null;
                setDragVp(null);
                setDragging(false);
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
            />
          </div>
          <div
            className="border-t px-3.5 py-2 text-[11px]"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
          >
            {mode === 'sandbox'
              ? 'Drag tip of x until Ax aligns with an eigenline · Warped grid = A-space.'
              : PRESETS[discoveryIdx]?.note}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setDiscoveryIdx(idx);
                    setMatrix(p.matrix);
                  }}
                  className="rounded-md border px-2 py-1 text-[11px] font-semibold transition"
                  style={
                    JSON.stringify(matrix) === JSON.stringify(p.matrix)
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

            <div
              className="space-y-2 rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <BracketedMatrixInput
                label="A ="
                values={[
                  [activeMatrix.a, activeMatrix.b],
                  [activeMatrix.c, activeMatrix.d],
                ]}
                step={0.5}
                min={-16}
                max={16}
                cellWidthClass="w-13 sm:w-14"
                onChange={
                  mode === 'sandbox'
                    ? (r, c, val) =>
                        setMatrix((prev) => ({
                          ...prev,
                          [r === 0 && c === 0 ? 'a' : r === 0 && c === 1 ? 'b' : r === 1 && c === 0 ? 'c' : 'd']: val,
                        }))
                    : undefined
                }
              />
              <div className="border-t pt-2" style={{ borderColor: palette.border }}>
                <MathTex tex={formatCharPolyLatex(trace, det)} />
              </div>
              <div className="font-semibold" style={{ color: palette.secondary }}>
                {eigen.realEigenvalues.length === 0 ? (
                  <span>No real eigenvalues (complex pair).</span>
                ) : (
                  <span>
                    Real eigenvalues:{' '}
                    {eigen.realEigenvalues.map((l, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && ', '}
                        <MathTex tex={String.raw`\lambda_${idx + 1} = ${formatNum(l, 2)}`} />
                      </React.Fragment>
                    ))}
                  </span>
                )}
              </div>
            </div>

            {mode === 'sandbox' && (
              <>
                <label className="block space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Rotate test vector x</span>
                    <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                      {(((currentAngleRad * 180) / Math.PI + 360) % 360).toFixed(0)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={Math.round((currentAngleRad * 180) / Math.PI)}
                    onPointerDown={() => {
                      setSweeping(false);
                      setSliderScrubbing(true);
                    }}
                    onPointerUp={() => setSliderScrubbing(false)}
                    onBlur={() => setSliderScrubbing(false)}
                    onChange={(e) => {
                      setSweeping(false);
                      const deg = parseFloat(e.target.value);
                      const rad = (deg * Math.PI) / 180;
                      const r = Math.max(1.2, normX);
                      setVec(applySnapping(r * Math.cos(rad), r * Math.sin(rad)));
                    }}
                    className="w-full"
                  />
                </label>

                <div className="space-y-2 border-t pt-2.5" style={{ borderColor: palette.border }}>
                  <div className="flex flex-wrap gap-3">
                    <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.text }}>
                      <input
                        type="checkbox"
                        checked={showEigenspaces}
                        onChange={(e) => setShowEigenspaces(e.target.checked)}
                      />
                      Show Eigenspaces
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.text }}>
                      <input
                        type="checkbox"
                        checked={snapEnabled}
                        onChange={(e) => setSnapEnabled(e.target.checked)}
                      />
                      Snap near eigenvectors
                    </label>
                  </div>
                  <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.err }}>
                    <input
                      type="checkbox"
                      checked={showRrefTrap}
                      onChange={(e) => setShowRrefTrap(e.target.checked)}
                    />
                    Trap Check: Overlay RREF(A)x (row ops break λ)
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {eigen.eigenvectors.map((ev, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setSweeping(false);
                            setVec({ x: Number((2.0 * ev.vx).toFixed(2)), y: Number((2.0 * ev.vy).toFixed(2)) });
                          }}
                          className="rounded border px-2 py-1 text-[11px] font-semibold"
                          style={{
                            backgroundColor: palette.secondaryFill,
                            borderColor: palette.secondary,
                            color: palette.secondary,
                          }}
                        >
                          Snap λ = {formatNum(ev.lambda, 2)}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSweeping(false);
                        setMatrix({ a: -1, b: 3, c: 2, d: 0 });
                        setVec({ x: 2.0, y: 0.65 });
                        setShowRrefTrap(false);
                      }}
                      className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px]"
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
