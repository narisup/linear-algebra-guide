import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  drawArrow,
  drawDarkGrid,
  drawWarpedGrid,
  formatNum,
  makeViewport,
  setupHiDPICanvas,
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
    label: 'Anton Ex. 17 [0 3; 2 -1]',
    p1: [3, 2],
    p2: [1, -1],
    d1: 2,
    d2: -3,
    summary: 'Anton §5.2 Ex. 17: λ₁ = 2 along (3,2), λ₂ = -3 along (1,-1). Used to compute A¹⁰ effortlessly!',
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
    summary: 'λ₂ = 0! Matrix is NOT invertible (det = 0), yet IS completely diagonalizable!',
  },
  {
    id: 'reflect',
    label: 'Reflection [0 1; 1 0]',
    p1: [1, 1],
    p2: [-1, 1],
    d1: 1,
    d2: -1,
    summary: 'A² = I since D² = diag(1, 1) = I.',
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
  { id: 1, label: '1. P⁻¹x (To Eigenbasis)', desc: 'Rewrite x in eigenvector coordinates so stretching aligns with axes.' },
  { id: 2, label: '2. D^k(P⁻¹x) (Stretch)', desc: 'Scale eigenvalues to power k: just multiply diagonal entries!' },
  { id: 3, label: '3. P(D^k P⁻¹x) = A^k x', desc: 'Map back to standard basis: equals A^k x directly!' },
];

const GuidedDiagCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

  useEffect(() => {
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

    const drawPoly = (vp: ReturnType<typeof makeViewport>, mat: Mat2, fill: string, stroke: string) => {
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

    const drawEigenAxes = (vp: ReturnType<typeof makeViewport>, bright: boolean) => {
      [
        { v: [3, 2] as [number, number], col: bright ? '#fbbf24' : 'rgba(251,191,36,0.32)' },
        { v: [1, -1] as [number, number], col: bright ? '#a78bfa' : 'rgba(167,139,250,0.32)' },
      ].forEach((ax) => {
        const [x1, y1] = worldToScreen(vp, -ax.v[0] * 4, -ax.v[1] * 4);
        const [x2, y2] = worldToScreen(vp, ax.v[0] * 4, ax.v[1] * 4);
        ctx.save();
        ctx.strokeStyle = ax.col;
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = bright ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      });
    };

    if (mode === 'hook') {
      const vp = makeViewport(size.width, size.height, 4.2);
      drawDarkGrid(ctx, vp, 1);
      drawWarpedGrid(ctx, vp, A, 'rgba(52, 211, 153, 0.14)', 5);
      drawEigenAxes(vp, true);
      const [ox, oy] = worldToScreen(vp, 0, 0);
      drawPoly(vp, [[1, 0], [0, 1]], 'rgba(34,211,238,0.12)', 'rgba(34,211,238,0.55)');
      drawPoly(vp, A, 'rgba(52,211,153,0.18)', '#34d399');
      const [p1x, p1y] = worldToScreen(vp, 3, 2);
      const [p2x, p2y] = worldToScreen(vp, 1, -1);
      drawArrow(ctx, ox, oy, p1x, p1y, '#fbbf24', 2.8, 'p₁ (×2)', false, true);
      drawArrow(ctx, ox, oy, p2x, p2y, '#a78bfa', 2.8, 'p₂ (×-3)', false, true);
      return;
    }

    if (mode === 'walkthrough') {
      const vp = makeViewport(size.width, size.height, step === 4 ? 5.2 : 4.4);
      drawDarkGrid(ctx, vp, 1);
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const testX: [number, number] = [2, 1];
      const [sx, sy] = worldToScreen(vp, testX[0], testX[1]);

      if (step === 0) {
        drawWarpedGrid(ctx, vp, A, 'rgba(52, 211, 153, 0.13)', 5);
        drawPoly(vp, [[1, 0], [0, 1]], 'rgba(34,211,238,0.12)', 'rgba(34,211,238,0.5)');
        drawPoly(vp, A, 'rgba(52,211,153,0.18)', '#34d399');
        const ax = apply2(A, testX);
        const [tx, ty] = worldToScreen(vp, ax[0], ax[1]);
        drawArrow(ctx, ox, oy, sx, sy, '#22d3ee', 2.8, 'x = (2, 1)');
        drawArrow(ctx, ox, oy, tx, ty, '#34d399', 3, 'Ax = (3, 3)');
      } else if (step === 1) {
        drawEigenAxes(vp, true);
        const [p1x, p1y] = worldToScreen(vp, 3, 2);
        const [p2x, p2y] = worldToScreen(vp, 1, -1);
        drawArrow(ctx, ox, oy, p1x, p1y, '#fbbf24', 3.2, 'p₁ = (3,2) [λ₁=2]', false, true);
        drawArrow(ctx, ox, oy, p2x, p2y, '#a78bfa', 3.2, 'p₂ = (1,-1) [λ₂=-3]', false, true);
      } else if (step === 2) {
        drawWarpedGrid(ctx, vp, PInv, 'rgba(34, 211, 238, 0.14)', 5);
        drawEigenAxes(vp, false);
        drawPoly(vp, PInv, 'rgba(34,211,238,0.2)', '#22d3ee');
        const pinvX = apply2(PInv, testX);
        const [tx, ty] = worldToScreen(vp, pinvX[0] * 3, pinvX[1] * 3);
        drawArrow(ctx, ox, oy, sx, sy, 'rgba(148,163,184,0.55)', 2, 'x', true);
        drawArrow(ctx, ox, oy, tx, ty, '#22d3ee', 3, 'P⁻¹x = (3/5, 1/5)', false, true);
      } else if (step === 3) {
        const dPinv = mul2(D2, PInv);
        drawWarpedGrid(ctx, vp, dPinv, 'rgba(251, 191, 36, 0.15)', 4);
        drawPoly(vp, dPinv, 'rgba(251,191,36,0.18)', '#fbbf24');
        const v = apply2(dPinv, testX);
        const [tx, ty] = worldToScreen(vp, v[0], v[1]);
        drawArrow(ctx, ox, oy, tx, ty, '#fbbf24', 3.2, 'D²(P⁻¹x) = (12/5, 9/5)', false, true);
      } else {
        drawEigenAxes(vp, false);
        const A2 = mul2(A, A);
        drawWarpedGrid(ctx, vp, [[1.5, -0.7], [-0.5, 1.75]], 'rgba(52, 211, 153, 0.13)', 4);
        const a2x = apply2(A2, testX);
        const [tx, ty] = worldToScreen(vp, a2x[0] * 0.48, a2x[1] * 0.48);
        drawArrow(ctx, ox, oy, sx, sy, '#22d3ee', 2.4, 'x = (2, 1)', true);
        drawArrow(ctx, ox, oy, tx, ty, '#34d399', 3.4, 'P D² P⁻¹x = (9, 3)', false, true);
      }
      return;
    }

    // walkthrough2 (Stage 4: Same p(λ) = (λ-2)^2 -> Uniform Diagonal B = 2I vs Defective Shear A = [2 1; 0 2])
    const isUniform = step === 0 || step === 1;
    const mat: Mat2 = isUniform
      ? [
          [2, 0],
          [0, 2],
        ]
      : [
          [2, 1],
          [0, 2],
        ];
    const vp = makeViewport(size.width, size.height, 4.0);
    drawDarkGrid(ctx, vp, 1);
    drawWarpedGrid(ctx, vp, mat, isUniform ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 113, 133, 0.15)', 5);
    const [ox, oy] = worldToScreen(vp, 0, 0);

    drawPoly(vp, [[1, 0], [0, 1]], 'rgba(34,211,238,0.12)', 'rgba(34,211,238,0.5)');
    drawPoly(vp, mat, isUniform ? 'rgba(52,211,153,0.18)' : 'rgba(251,113,133,0.18)', isUniform ? '#34d399' : '#fb7185');

    const [e1x, e1y] = worldToScreen(vp, 1, 0);
    const [ae1x, ae1y] = worldToScreen(vp, mat[0][0], mat[1][0]);
    const [e2x, e2y] = worldToScreen(vp, 0, 1);
    const [ae2x, ae2y] = worldToScreen(vp, mat[0][1], mat[1][1]);

    drawArrow(ctx, ox, oy, ae1x, ae1y, '#34d399', 2.8, 'Ae₁ = 2e₁ ✓');
    drawArrow(ctx, ox, oy, e1x, e1y, '#22d3ee', 2.4, 'e₁');
    drawArrow(
      ctx,
      ox,
      oy,
      ae2x,
      ae2y,
      isUniform ? '#34d399' : '#fb7185',
      2.8,
      isUniform ? 'Ae₂ = 2e₂ ✓' : 'Ae₂ = (1, 2) SHEARED!'
    );
    drawArrow(ctx, ox, oy, e2x, e2y, '#a78bfa', 2.4, 'e₂');
  }, [size, mode, step]);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'P₁', value: '(3, 2)', tone: 'amber' as const },
        { label: 'P₂', value: '(1, -1)', tone: 'violet' as const },
        { label: 'D', value: 'diag(2, -3)', tone: 'emerald' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const list = [
        [{ label: 'A', value: '[0 3; 2 -1]', tone: 'emerald' as const }, { label: 'x', value: '(2, 1)', tone: 'cyan' as const }],
        [{ label: 'λ₁, λ₂', value: '2, -3', tone: 'amber' as const }, { label: 'P', value: '[3 1; 2 -1]', tone: 'violet' as const }],
        [{ label: 'Step 1', value: 'P⁻¹x = (3/5, 1/5)', tone: 'cyan' as const }],
        [{ label: 'Step 2', value: 'D²(P⁻¹x) = (12/5, 9/5)', tone: 'amber' as const }],
        [{ label: 'Result', value: 'P D² P⁻¹x = (9, 3)', tone: 'emerald' as const }],
      ];
      return list[Math.min(step, 4)];
    }
    return step <= 1
      ? [
          { label: 'B = 2I', value: 'Diagonalizable ✓', tone: 'emerald' as const },
          { label: 'dim(E₂)', value: '2', tone: 'cyan' as const },
        ]
      : [
          { label: 'A = [2 1; 0 2]', value: 'Defective ✗', tone: 'rose' as const },
          { label: 'dim(E₂)', value: '1 (only e₁)', tone: 'amber' as const },
        ];
  }, [mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'walkthrough2' ? 'Diagonalizable vs Defective' : 'P D P⁻¹ Pipeline'}
        items={hudItems}
      />
    </div>
  );
};

export const DiagonalizationVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [preset, setPreset] = useState<DiagPreset>(DIAG_PRESETS[0]);
  const [kPow, setKPow] = useState(2);
  const [stage, setStage] = useState(3);
  const [swapTrap, setSwapTrap] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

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
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    // Fit viewport dynamically to active stage vectors & corners (~65% canvas fill)
    const activePts: [number, number][] = [
      [1.4, 0.6],
      testOut,
      apply2(currentTransform, [1, 0]),
      apply2(currentTransform, [0, 1]),
      apply2(currentTransform, [1, 1]),
    ];
    const peak = activePts.reduce((acc, pt) => Math.max(acc, Math.abs(pt[0]), Math.abs(pt[1])), 2.6);
    const maxCoord = Math.max(3.4, Math.min(28, peak * 1.35));
    const gridStep = maxCoord > 12 ? 4 : maxCoord > 6 ? 2 : 1;

    const vp = makeViewport(size.width, size.height, maxCoord);
    drawDarkGrid(ctx, vp, gridStep);
    drawWarpedGrid(ctx, vp, currentTransform, 'rgba(34, 211, 238, 0.14)', 5);

    [preset.p1, preset.p2].forEach((ev, idx) => {
      const [x1, y1] = worldToScreen(vp, -ev[0] * 12, -ev[1] * 12);
      const [x2, y2] = worldToScreen(vp, ev[0] * 12, ev[1] * 12);
      ctx.save();
      ctx.strokeStyle = idx === 0 ? 'rgba(251, 191, 36, 0.3)' : 'rgba(167, 139, 250, 0.3)';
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
    ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [sx, sy] = worldToScreen(vp, 1.4, 0.6);
    const [tx, ty] = worldToScreen(vp, testOut[0], testOut[1]);

    drawArrow(ctx, ox, oy, sx, sy, 'rgba(148, 163, 184, 0.65)', 2.2, 'x', true);
    drawArrow(ctx, ox, oy, tx, ty, '#34d399', 3.2, stage === 0 ? 'x' : `Stage ${stage}`, false, true);
  }, [mode, size, preset, currentTransform, testOut, stage]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedDiagCanvas mode={mode} step={walkthroughStep} />;
  }

  const runStepper = () => {
    setStage(0);
    setTimeout(() => setStage(1), 600);
    setTimeout(() => setStage(2), 1300);
    setTimeout(() => setStage(3), 2000);
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Diagonalization Pipeline &amp; Fast Matrix Powers
          </span>
          <h3 className="text-base font-semibold text-white">
            Watch <MathTex tex={String.raw`A^k = P D^k P^{-1}`} /> work in 3 geometric steps
          </h3>
        </div>
        <button
          type="button"
          onClick={runStepper}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
        >
          <Play className="h-3.5 w-3.5" /> Animate 3 Steps
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {DIAG_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPreset(p)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              preset.id === p.id
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-6">
          <div
            ref={containerRef}
            className="relative h-[360px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]"
          >
            <canvas ref={canvasRef} className="block h-full w-full" />
            <CanvasHUD
              title={`Pipeline Stage ${stage}`}
              items={[
                { label: 'out', value: `(${formatNum(testOut[0], 2)}, ${formatNum(testOut[1], 2)})`, tone: 'emerald' },
                { label: 'k', value: String(kPow), tone: 'amber' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStage(s.id)}
                className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                  stage === s.id
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 lg:col-span-6">
          <div className="space-y-3">
            <p className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
              {preset.summary}
            </p>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">
                  Exponent <MathTex tex={String.raw`k`} />
                </span>
                <span className="font-mono font-bold text-amber-300">k = {kPow}</span>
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

            <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-900/80 p-3 text-xs">
              <MathTex
                block
                tex={String.raw`A^{${kPow}} = \underbrace{\begin{bmatrix}${formatNum(P[0][0], 2)} & ${formatNum(P[0][1], 2)}\\${formatNum(P[1][0], 2)} & ${formatNum(P[1][1], 2)}\end{bmatrix}}_{P} \underbrace{\begin{bmatrix}${formatNum(Dk[0][0], 1)} & 0\\0 & ${formatNum(Dk[1][1], 1)}\end{bmatrix}}_{D^{${kPow}}} \underbrace{\begin{bmatrix}${formatNum(PInv[0][0], 2)} & ${formatNum(PInv[0][1], 2)}\\${formatNum(PInv[1][0], 2)} & ${formatNum(PInv[1][1], 2)}\end{bmatrix}}_{P^{-1}} = \begin{bmatrix}${formatNum(Ak[0][0], 1)} & ${formatNum(Ak[0][1], 1)}\\${formatNum(Ak[1][0], 1)} & ${formatNum(Ak[1][1], 1)}\end{bmatrix}`}
              />
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-rose-300">
                <input
                  type="checkbox"
                  checked={swapTrap}
                  onChange={(e) => setSwapTrap(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-800 text-rose-400"
                />
                Trap Check: Swap columns of <MathTex tex={String.raw`P`} /> while keeping{' '}
                <MathTex tex={String.raw`D`} /> fixed
              </label>
              {swapTrap && (
                <div className="mt-2 text-xs text-rose-200">
                  <MathTex
                    block
                    tex={String.raw`P_{\text{swap}} D P_{\text{swap}}^{-1} = \begin{bmatrix}${formatNum(swappedResult[0][0], 2)} & ${formatNum(swappedResult[0][1], 2)}\\${formatNum(swappedResult[1][0], 2)} & ${formatNum(swappedResult[1][1], 2)}\end{bmatrix} \neq A = \begin{bmatrix}${formatNum(A[0][0], 2)} & ${formatNum(A[0][1], 2)}\\${formatNum(A[1][0], 2)} & ${formatNum(A[1][1], 2)}\end{bmatrix}`}
                  />
                  <p className="text-[11px] text-rose-300/90">
                    Column <MathTex tex={String.raw`j`} /> of <MathTex tex={String.raw`P`} /> MUST match eigenvalue{' '}
                    <MathTex tex={String.raw`\lambda_j`} /> in <MathTex tex={String.raw`D`} />!
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-[11px] text-slate-400">
            <span>Stage: {STAGES[stage].desc}</span>
            <button
              type="button"
              onClick={() => {
                setStage(3);
                setKPow(2);
                setSwapTrap(false);
              }}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
