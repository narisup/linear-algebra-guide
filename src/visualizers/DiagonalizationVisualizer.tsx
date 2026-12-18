import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { DockedTelemetryBar } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawArrow,
  drawThemedGrid,
  drawWarpedGrid,
  makeTightViewport,
  setupHiDPICanvas,
  toFraction,
  toLatexFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

interface DiagPreset {
  id: string;
  label: string;
  p1: [number, number];
  p2: [number, number];
  d1: number;
  d2: number;
  summary: string;
}

const DIAG_PRESETS: DiagPreset[] = [
  {
    id: 'ex17',
    label: 'Reflection-Stretch [0 3; 2 −1]',
    p1: [3, 2],
    p2: [1, -1],
    d1: 2,
    d2: -3,
    summary: 'λ₁ = 2 along (3, 2) and λ₂ = −3 along (1, −1): enables fast powers A^k = P D^k P⁻¹.',
  },
  {
    id: 'sym',
    label: 'Symmetric [2 1; 1 2]',
    p1: [1, 1],
    p2: [-1, 1],
    d1: 3,
    d2: 1,
    summary: 'Distinct eigenvalues λ₁ = 3, λ₂ = 1 guarantee diagonalizability.',
  },
  {
    id: 'singular',
    label: 'Singular yet Diag [1 1; 1 1]',
    p1: [1, 1],
    p2: [-1, 1],
    d1: 2,
    d2: 0,
    summary: 'λ₂ = 0: matrix is NOT invertible (det = 0), yet IS diagonalizable.',
  },
  {
    id: 'reflect',
    label: 'Reflection [0 1; 1 0]',
    p1: [1, 1],
    p2: [-1, 1],
    d1: 1,
    d2: -1,
    summary: 'A² = I because D² = diag(1, 1) = I.',
  },
];

type Mat2 = [[number, number], [number, number]];

function mul2(A: Mat2, B: Mat2): Mat2 {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
  ];
}

function inv2(M: Mat2): Mat2 {
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  return [
    [M[1][1] / det, -M[0][1] / det],
    [-M[1][0] / det, M[0][0] / det],
  ];
}

function apply2(M: Mat2, v: [number, number]): [number, number] {
  return [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
}

const STAGES = [
  { id: 0, label: '0. Original x', desc: 'Vector x and unit square in standard coordinates.' },
  { id: 1, label: '1. P⁻¹x (To Eigenbasis)', desc: 'Rewrite x in eigenvector coordinates.' },
  { id: 2, label: '2. D^k(P⁻¹x) (Stretch)', desc: 'Scale diagonal eigenvalues to power k.' },
  { id: 3, label: '3. P D^k P⁻¹x = A^k x', desc: 'Map back to standard basis: equals A^k x.' },
];

const GuidedDiagView: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, mode === 'hook' ? 320 : 340);

  useEffect(() => {
    if (mode === 'walkthrough2') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const P: Mat2 = [
      [3, 1],
      [2, -1],
    ];
    const PInv = inv2(P);
    const A: Mat2 = [
      [0, 3],
      [2, -1],
    ];
    const D2: Mat2 = [
      [4, 0],
      [0, 9],
    ];

    const drawPoly = (vp: ReturnType<typeof makeTightViewport>, mat: Mat2, fill: string, stroke: string) => {
      const sq: [number, number][] = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ];
      ctx.save();
      ctx.beginPath();
      sq.forEach((pt, idx) => {
        const t = apply2(mat, pt);
        const [sx, sy] = worldToScreen(vp, t[0], t[1]);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawEigenAxes = (vp: ReturnType<typeof makeTightViewport>, bright: boolean) => {
      [
        { v: [3, 2] as [number, number], col: palette.secondary },
        { v: [1, -1] as [number, number], col: palette.primary },
      ].forEach((ax) => {
        const [x1, y1] = worldToScreen(vp, -ax.v[0] * 4, -ax.v[1] * 4);
        const [x2, y2] = worldToScreen(vp, ax.v[0] * 4, ax.v[1] * 4);
        ctx.save();
        ctx.strokeStyle = ax.col;
        ctx.globalAlpha = bright ? 0.9 : 0.35;
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = bright ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      });
    };

    const vp = makeTightViewport(size.width, size.height, mode === 'walkthrough' && step >= 4 ? 5.0 : 4.2);
    drawThemedGrid(ctx, vp, palette, 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);

    if (mode === 'hook') {
      drawWarpedGrid(ctx, vp, A, palette.warpedGrid, 5);
      [
        { v: [3, 2] as [number, number] },
        { v: [1, -1] as [number, number] },
      ].forEach((ax) => {
        const [x1, y1] = worldToScreen(vp, -ax.v[0] * 4, -ax.v[1] * 4);
        const [x2, y2] = worldToScreen(vp, ax.v[0] * 4, ax.v[1] * 4);
        ctx.save();
        ctx.strokeStyle = palette.axes;
        ctx.globalAlpha = 0.7;
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      });
      drawPoly(vp, [[1, 0], [0, 1]], palette.tertiaryFill, palette.tertiary);
      drawPoly(vp, A, palette.secondaryFill, palette.secondary);
      const [p1x, p1y] = worldToScreen(vp, 3, 2);
      const [p2x, p2y] = worldToScreen(vp, 1, -1);
      drawArrow(ctx, ox, oy, p1x, p1y, palette.tertiary, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, p2x, p2y, palette.secondary, 2.8, undefined, false, false, palette);
      placer.addVectorLabel('E₂ (×2)', ox, oy, p1x, p1y, palette.tertiary);
      placer.addVectorLabel('E₋₃ (×−3)', ox, oy, p2x, p2y, palette.secondary);
      placer.drawAll();
      return;
    }

    const testX: [number, number] = [2, 1];
    const [sx, sy] = worldToScreen(vp, testX[0], testX[1]);

    if (step === 0) {
      drawWarpedGrid(ctx, vp, A, palette.warpedGrid, 5);
      drawPoly(vp, [[1, 0], [0, 1]], palette.tertiaryFill, palette.tertiary);
      drawPoly(vp, A, palette.secondaryFill, palette.secondary);
      const ax = apply2(A, testX);
      const [tx, ty] = worldToScreen(vp, ax[0], ax[1]);
      drawArrow(ctx, ox, oy, sx, sy, palette.tertiary, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, tx, ty, palette.secondary, 3, undefined, false, false, palette);
      placer.addVectorLabel('x = (2, 1)', ox, oy, sx, sy, palette.tertiary);
      placer.addVectorLabel('Ax = (3, 3)', ox, oy, tx, ty, palette.secondary);
    } else if (step === 1) {
      drawEigenAxes(vp, true);
      const [p1x, p1y] = worldToScreen(vp, 3, 2);
      const [p2x, p2y] = worldToScreen(vp, 1, -1);
      drawArrow(ctx, ox, oy, p1x, p1y, palette.tertiary, 3.2, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, p2x, p2y, palette.secondary, 3.2, undefined, false, false, palette);
      placer.addVectorLabel('p₁ = (3, 2) [λ₁ = 2]', ox, oy, p1x, p1y, palette.tertiary);
      placer.addVectorLabel('p₂ = (1, −1) [λ₂ = −3]', ox, oy, p2x, p2y, palette.secondary);
    } else if (step === 2) {
      drawWarpedGrid(ctx, vp, PInv, palette.warpedGrid, 5);
      drawEigenAxes(vp, false);
      drawPoly(vp, PInv, palette.tertiaryFill, palette.tertiary);
      const pinvX = apply2(PInv, testX);
      const [tx, ty] = worldToScreen(vp, pinvX[0] * 3, pinvX[1] * 3);
      drawArrow(ctx, ox, oy, sx, sy, palette.dashedRef, 2, undefined, true, false, palette);
      drawArrow(ctx, ox, oy, tx, ty, palette.tertiary, 3, undefined, false, false, palette);
      placer.addVectorLabel('x', ox, oy, sx, sy, palette.textMuted);
      placer.addVectorLabel('P⁻¹x = (3/5, 1/5)', ox, oy, tx, ty, palette.tertiary);
    } else if (step === 3) {
      const dPinv = mul2(D2, PInv);
      drawWarpedGrid(ctx, vp, dPinv, palette.warpedGrid, 4);
      drawPoly(vp, dPinv, palette.secondaryFill, palette.secondary);
      const v = apply2(dPinv, testX);
      const [tx, ty] = worldToScreen(vp, v[0], v[1]);
      drawArrow(ctx, ox, oy, tx, ty, palette.secondary, 3.2, undefined, false, false, palette);
      placer.addVectorLabel('D²(P⁻¹x) = (12/5, 9/5)', ox, oy, tx, ty, palette.secondary);
    } else {
      drawEigenAxes(vp, false);
      const A2 = mul2(A, A);
      const a2x = apply2(A2, testX);
      const [tx, ty] = worldToScreen(vp, a2x[0] * 0.48, a2x[1] * 0.48);
      drawArrow(ctx, ox, oy, sx, sy, palette.tertiary, 2.4, undefined, true, false, palette);
      drawArrow(ctx, ox, oy, tx, ty, palette.secondary, 3.4, undefined, false, false, palette);
      placer.addVectorLabel('x = (2, 1)', ox, oy, sx, sy, palette.tertiary);
      placer.addVectorLabel('P D² P⁻¹x = (9, 3)', ox, oy, tx, ty, palette.secondary);
    }
    placer.drawAll();
  }, [size, mode, step, palette]);

  // Exact 1-to-1 Walkthrough 2 (Lesson 6.2 Example 2: p(λ) = (λ-1)(λ-2)^2 -> A1 vs A2 & A1^13)
  if (mode === 'walkthrough2') {
    const s = Math.min(3, Math.max(0, step));
    const cards = [
      {
        title: 'Step 1 · Compare A₁ vs A₂ Sharing p(λ) = (λ − 1)(λ − 2)²',
        tex: String.raw`\text{AM}(1) = 1,\; \text{AM}(2) = 2 \implies \text{Diagonalizable} \iff \operatorname{rank}(2I - A) = 1`,
        note: 'Simple root λ = 1 always has GM = 1; diagonalizability hinges on whether dim(E₂) = 2.',
      },
      {
        title: 'Step 2 · Test A₁: rank(2I − A₁) = 1 ⇒ dim(E₂) = 2',
        tex: String.raw`2I - A_1 \xrightarrow{\text{RREF}} \begin{bmatrix}1&0&1\\0&0&0\\0&0&0\end{bmatrix} \implies \operatorname{nullity}(2I - A_1) = 3 - 1 = 2 = \text{AM}(2)`,
        note: 'A₁ has 2 + 1 = 3 independent eigenvectors, so it is diagonalizable.',
      },
      {
        title: 'Step 3 · Test A₂: rank(2I − A₂) = 2 ⇒ dim(E₂) = 1 < 2',
        tex: String.raw`2I - A_2 \xrightarrow{\text{RREF}} \begin{bmatrix}1&0&0\\0&1&0\\0&0&0\end{bmatrix} \implies \operatorname{nullity}(2I - A_2) = 3 - 2 = 1 < 2`,
        note: 'Even though det(A₂) = 4 ≠ 0 (invertible), A₂ is defective and not diagonalizable.',
      },
      {
        title: 'Step 4 · Fast Matrix Power A₁¹³ = P D¹³ P⁻¹',
        tex: String.raw`A_1^{13} = P \operatorname{diag}(2^{13},\; 2^{13},\; 1) P^{-1} = P \begin{bmatrix}8192&0&0\\0&8192&0\\0&0&1\end{bmatrix} P^{-1}`,
        note: 'Diagonalization turns a 13th matrix power into raising diagonal scalars to power 13.',
      },
    ];
    const cur = cards[s];
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="space-y-3 p-4 text-xs">
          <div className="font-semibold" style={{ color: palette.primary }}>
            {cur.title}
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
            Along eigenvector axes p₁ and p₂, A acts as pure diagonal scaling
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              Unit square
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              Image under A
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
    'Standard action: A transforms the unit square and vector x',
    'Eigenvector basis P = [p₁ p₂] defines natural scaling axes',
    'Step 1: P⁻¹x converts x into eigenbasis coordinates',
    'Step 2: D² scales eigenbasis coordinates along each axis',
    'Step 3: P converts back to P D² P⁻¹x = (9, 3)',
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
            Input / E₂
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            Transformed / E₋₃
          </span>
        </div>
      </div>
      <div ref={containerRef} className="h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

interface DiagDiscoveryCase {
  id: string;
  label: string;
  A: Mat2;
  eigenLines: [number, number][];
  diagonalizable: boolean;
  tex: string;
  note: string;
}

const DIAG_DISCOVERY_CASES: DiagDiscoveryCase[] = [
  {
    id: 'distinct',
    label: 'Distinct λ [0 3; 2 −1]',
    A: [
      [0, 3],
      [2, -1],
    ],
    eigenLines: [
      [3, 2],
      [1, -1],
    ],
    diagonalizable: true,
    tex: String.raw`A = \begin{bmatrix}0&3\\2&-1\end{bmatrix} = \begin{bmatrix}3&1\\2&-1\end{bmatrix}\begin{bmatrix}2&0\\0&-3\end{bmatrix}\begin{bmatrix}3&1\\2&-1\end{bmatrix}^{-1}`,
    note: 'Two distinct eigenvalues (2 and −3) guarantee two independent eigenvector axes.',
  },
  {
    id: 'singular',
    label: 'Singular yet Diag [1 1; 1 1]',
    A: [
      [1, 1],
      [1, 1],
    ],
    eigenLines: [
      [1, 1],
      [-1, 1],
    ],
    diagonalizable: true,
    tex: String.raw`A = \begin{bmatrix}1&1\\1&1\end{bmatrix}, \quad D = \begin{bmatrix}2&0\\0&0\end{bmatrix}, \quad \det(A) = 0`,
    note: 'Even with λ₂ = 0 (not invertible), two independent eigenlines still diagonalize A.',
  },
  {
    id: 'reflect',
    label: 'Reflection [0 1; 1 0]',
    A: [
      [0, 1],
      [1, 0],
    ],
    eigenLines: [
      [1, 1],
      [-1, 1],
    ],
    diagonalizable: true,
    tex: String.raw`A = \begin{bmatrix}0&1\\1&0\end{bmatrix}, \quad D = \begin{bmatrix}1&0\\0&-1\end{bmatrix}, \quad A^2 = P D^2 P^{-1} = I_2`,
    note: 'Stretches by 1 along y = x and flips by −1 along y = −x, so squaring returns I₂.',
  },
  {
    id: 'shear',
    label: 'Defective Shear [1 1; 0 1]',
    A: [
      [1, 1],
      [0, 1],
    ],
    eigenLines: [[1, 0]],
    diagonalizable: false,
    tex: String.raw`S = \begin{bmatrix}1&1\\0&1\end{bmatrix}, \quad p(\lambda) = (\lambda - 1)^2, \quad \dim(E_1) = 1 < 2`,
    note: 'Repeated λ = 1 yields only one eigenline (the x-axis), so no invertible P exists.',
  },
];

const DiscoveryDiagView: React.FC = () => {
  const palette = useCanvasPalette();
  const [idx, setIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 300);

  const cur = DIAG_DISCOVERY_CASES[idx] ?? DIAG_DISCOVERY_CASES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const corners: [number, number][] = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    const warpedCorners = corners.map((c) => apply2(cur.A, c));
    const vp = makeTightViewport(size.width, size.height, [...corners, ...warpedCorners], {
      minRange: 3.0,
      maxRange: 6.0,
      padFactor: 1.25,
      padAbs: 0.7,
    });

    drawThemedGrid(ctx, vp, palette, 1);
    drawWarpedGrid(ctx, vp, cur.A, palette.warpedGrid, 5);

    cur.eigenLines.forEach((ev) => {
      const [x1, y1] = worldToScreen(vp, -ev[0] * 10, -ev[1] * 10);
      const [x2, y2] = worldToScreen(vp, ev[0] * 10, ev[1] * 10);
      ctx.save();
      ctx.strokeStyle = palette.axes;
      ctx.globalAlpha = 0.75;
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    });

    const drawQuad = (pts: [number, number][], fill: string, stroke: string) => {
      ctx.save();
      ctx.beginPath();
      pts.forEach((pt, i) => {
        const [sx, sy] = worldToScreen(vp, pt[0], pt[1]);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawQuad(corners, palette.tertiaryFill, palette.tertiary);
    drawQuad(warpedCorners, palette.secondaryFill, palette.secondary);
  }, [size, cur, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-2 text-xs">
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {cur.diagonalizable
            ? 'Diagonalizable: two independent eigenlines span the plane'
            : 'Not diagonalizable: missing a second independent eigenline'}
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            Unit square
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            Image under A
          </span>
        </div>
      </div>

      <div className="grid border-t lg:grid-cols-12" style={{ borderColor: palette.border }}>
        <div
          className="border-b lg:col-span-6 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div ref={containerRef} className="h-[300px] w-full" style={{ backgroundColor: palette.bg }}>
            <canvas ref={canvasRef} className="block h-full w-full" />
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-3 p-5 text-xs lg:col-span-6">
          <div className="overflow-x-auto">
            <MathTex block tex={cur.tex} />
          </div>
          <p className="border-t pt-3 text-[11px] leading-relaxed" style={{ borderColor: palette.border, color: palette.textMuted }}>
            {cur.note}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-t px-5 py-3" style={{ borderColor: palette.border }}>
        {DIAG_DISCOVERY_CASES.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setIdx(i)}
            className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
            style={
              idx === i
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
    </div>
  );
};

export const DiagonalizationVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [preset, setPreset] = useState<DiagPreset>(DIAG_PRESETS[0]);
  const [kPow, setKPow] = useState(2);
  const [stage, setStage] = useState(3);
  const [swapTrap, setSwapTrap] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 350);

  const { A, P, PInv, Dk, Ak, swappedResult } = useMemo(() => {
    const Pmat: Mat2 = [
      [preset.p1[0], preset.p2[0]],
      [preset.p1[1], preset.p2[1]],
    ];
    const PinvMat = inv2(Pmat);
    const D1: Mat2 = [
      [preset.d1, 0],
      [0, preset.d2],
    ];
    const DkMat: Mat2 = [
      [Math.pow(preset.d1, kPow), 0],
      [0, Math.pow(preset.d2, kPow)],
    ];
    const Amat = mul2(mul2(Pmat, D1), PinvMat);
    const AkMat = mul2(mul2(Pmat, DkMat), PinvMat);

    const Pswap: Mat2 = [
      [preset.p2[0], preset.p1[0]],
      [preset.p2[1], preset.p1[1]],
    ];
    const swapRes = mul2(mul2(Pswap, D1), inv2(Pswap));
    return { A: Amat, P: Pmat, PInv: PinvMat, Dk: DkMat, Ak: AkMat, swappedResult: swapRes };
  }, [preset, kPow]);

  const currentTransform: Mat2 = useMemo(() => {
    if (stage === 0)
      return [
        [1, 0],
        [0, 1],
      ];
    if (stage === 1) return PInv;
    if (stage === 2) return mul2(Dk, PInv);
    return Ak;
  }, [stage, PInv, Dk, Ak]);

  const testOut = useMemo(() => apply2(currentTransform, [1.4, 0.6]), [currentTransform]);

  useEffect(() => {
    if (mode !== 'sandbox' && mode !== 'discovery') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const activePts: [number, number][] = [
      [1.4, 0.6],
      testOut,
      apply2(currentTransform, [1, 0]),
      apply2(currentTransform, [0, 1]),
      apply2(currentTransform, [1, 1]),
    ];
    const vp = makeTightViewport(size.width, size.height, activePts, {
      minRange: 3.4,
      maxRange: 24,
      padFactor: 1.25,
      padAbs: 0.7,
    });
    const maxCoord = vp.width / (2 * vp.scale);
    const gridStep = maxCoord > 12 ? 4 : maxCoord > 6 ? 2 : 1;

    drawThemedGrid(ctx, vp, palette, gridStep);
    drawWarpedGrid(ctx, vp, currentTransform, palette.warpedGrid, 5);

    [preset.p1, preset.p2].forEach((ev, idx) => {
      const [x1, y1] = worldToScreen(vp, -ev[0] * 12, -ev[1] * 12);
      const [x2, y2] = worldToScreen(vp, ev[0] * 12, ev[1] * 12);
      ctx.save();
      ctx.strokeStyle = idx === 0 ? palette.secondary : palette.primary;
      ctx.globalAlpha = 0.4;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    });

    const corners: [number, number][] = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    const tCorners = corners.map((c) => apply2(currentTransform, c));
    ctx.save();
    ctx.beginPath();
    tCorners.forEach((pt, idx) => {
      const [sx, sy] = worldToScreen(vp, pt[0], pt[1]);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.fillStyle = palette.tertiaryFill;
    ctx.strokeStyle = palette.tertiary;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [sx, sy] = worldToScreen(vp, 1.4, 0.6);
    const [tx, ty] = worldToScreen(vp, testOut[0], testOut[1]);

    drawArrow(ctx, ox, oy, sx, sy, palette.dashedRef, 2.2, undefined, true, false, palette);
    drawArrow(ctx, ox, oy, tx, ty, palette.ok, 3.2, undefined, false, false, palette);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);
    placer.addVectorLabel('x', ox, oy, sx, sy, palette.textMuted);
    placer.addVectorLabel(stage === 0 ? 'x' : `Stage ${stage}`, ox, oy, tx, ty, palette.ok);
    placer.drawAll();
  }, [mode, size, preset, currentTransform, testOut, stage, palette]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedDiagView mode={mode} step={walkthroughStep} />;
  }
  if (mode === 'discovery') {
    return <DiscoveryDiagView />;
  }

  const runStepper = () => {
    setStage(0);
    setTimeout(() => setStage(1), 600);
    setTimeout(() => setStage(2), 1300);
    setTimeout(() => setStage(3), 2000);
  };

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={`Diagonalization Pipeline · Stage ${stage}`}
        items={[
          { label: 'out', value: `(${toFraction(testOut[0])}, ${toFraction(testOut[1])})`, tone: 'ok' },
          { label: 'Power k', value: String(kPow), tone: 'secondary' },
        ]}
        rightSlot={
          <button
            type="button"
            onClick={runStepper}
            className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: palette.primaryFill,
              borderColor: palette.primary,
              color: palette.primary,
            }}
          >
            <Play className="h-3 w-3" /> Animate 3 Steps
          </button>
        }
      />

      <div className="grid lg:grid-cols-12">
        <div
          className="border-b lg:col-span-6 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div ref={containerRef} className="h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
            <canvas ref={canvasRef} className="block h-full w-full" />
          </div>
          <div
            className="grid grid-cols-2 gap-1.5 border-t p-2.5 sm:grid-cols-4"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            {STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStage(s.id)}
                className="rounded-md border px-2 py-1.5 text-left text-[11px] font-semibold transition"
                style={
                  stage === s.id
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
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {DIAG_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p)}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    preset.id === p.id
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

            <p
              className="rounded-lg border px-3 py-2 text-[11px]"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
            >
              {preset.summary}
            </p>

            {mode === 'sandbox' && (
              <label className="block space-y-1">
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>
                    Exponent <MathTex tex={String.raw`k`} />
                  </span>
                  <span className="font-mono font-bold" style={{ color: palette.secondary }}>
                    k = {kPow}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={kPow}
                  onChange={(e) => setKPow(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </label>
            )}

            <div
              className="overflow-x-auto rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex
                block
                tex={String.raw`A^{${kPow}} = \underbrace{\begin{bmatrix}${toLatexFraction(P[0][0])} & ${toLatexFraction(P[0][1])}\\${toLatexFraction(P[1][0])} & ${toLatexFraction(P[1][1])}\end{bmatrix}}_{P} \underbrace{\begin{bmatrix}${toLatexFraction(Dk[0][0])} & 0\\0 & ${toLatexFraction(Dk[1][1])}\end{bmatrix}}_{D^{${kPow}}} \underbrace{\begin{bmatrix}${toLatexFraction(PInv[0][0])} & ${toLatexFraction(PInv[0][1])}\\${toLatexFraction(PInv[1][0])} & ${toLatexFraction(PInv[1][1])}\end{bmatrix}}_{P^{-1}} = \begin{bmatrix}${toLatexFraction(Ak[0][0])} & ${toLatexFraction(Ak[0][1])}\\${toLatexFraction(Ak[1][0])} & ${toLatexFraction(Ak[1][1])}\end{bmatrix}`}
              />
            </div>

            {mode === 'sandbox' && (
              <div
                className="rounded-lg border p-2.5"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <label className="flex cursor-pointer items-center gap-2 font-medium" style={{ color: palette.err }}>
                  <input
                    type="checkbox"
                    checked={swapTrap}
                    onChange={(e) => setSwapTrap(e.target.checked)}
                  />
                  Trap Check: Swap columns of <MathTex tex={String.raw`P`} /> while keeping{' '}
                  <MathTex tex={String.raw`D`} /> fixed
                </label>
                {swapTrap && (
                  <div className="mt-2" style={{ color: palette.err }}>
                    <MathTex
                      block
                      tex={String.raw`P_{\text{swap}} D P_{\text{swap}}^{-1} = \begin{bmatrix}${toLatexFraction(swappedResult[0][0])} & ${toLatexFraction(swappedResult[0][1])}\\${toLatexFraction(swappedResult[1][0])} & ${toLatexFraction(swappedResult[1][1])}\end{bmatrix} \neq A = \begin{bmatrix}${toLatexFraction(A[0][0])} & ${toLatexFraction(A[0][1])}\\${toLatexFraction(A[1][0])} & ${toLatexFraction(A[1][1])}\end{bmatrix}`}
                    />
                    <p className="text-[11px]" style={{ color: palette.textMuted }}>
                      Column <MathTex tex={String.raw`j`} /> of <MathTex tex={String.raw`P`} /> must match eigenvalue{' '}
                      <MathTex tex={String.raw`\lambda_j`} /> in <MathTex tex={String.raw`D`} />.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            className="flex items-center justify-between border-t pt-2 text-[11px]"
            style={{ borderColor: palette.border, color: palette.textMuted }}
          >
            <span>Stage: {STAGES[stage].desc}</span>
            <button
              type="button"
              onClick={() => {
                setStage(3);
                setKPow(2);
                setSwapTrap(false);
              }}
              className="inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
