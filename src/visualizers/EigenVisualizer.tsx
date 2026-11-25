import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  drawArrow,
  drawDarkGrid,
  drawDraggableHandle,
  drawWarpedGrid,
  formatNum,
  makeViewport,
  screenToWorld,
  setupHiDPICanvas,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

interface Matrix2x2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

interface Preset {
  id: string;
  label: string;
  matrix: Matrix2x2;
  note: string;
}

const PRESETS: Preset[] = [
  {
    id: 'ex6',
    label: 'Anton Ex. 6 [-1 3; 2 0]',
    matrix: { a: -1, b: 3, c: 2, d: 0 },
    note: 'Anton §5.1 Ex. 6: λ₁ = 2 along (1,1) and λ₂ = -3 along (-3/2, 1).',
  },
  {
    id: 'sym',
    label: 'Symmetric [2 1; 1 2]',
    matrix: { a: 2, b: 1, c: 1, d: 2 },
    note: 'Two orthogonal eigenlines: λ₁ = 3 along (1,1) and λ₂ = 1 along (-1,1).',
  },
  {
    id: 'diag',
    label: 'Diagonal [2 0; 0 -1]',
    matrix: { a: 2, b: 0, c: 0, d: -1 },
    note: 'Axis-aligned stretch/flip: λ₁ = 2 (x-axis) and λ₂ = -1 (y-axis).',
  },
  {
    id: 'upper',
    label: 'Upper Tri [2 1; 0 3]',
    matrix: { a: 2, b: 1, c: 0, d: 3 },
    note: 'Eigenvalues sit right on the diagonal (2 and 3), yet eigenvectors are NOT perpendicular.',
  },
  {
    id: 'shear',
    label: 'Defective Shear [1 1; 0 1]',
    matrix: { a: 1, b: 1, c: 0, d: 1 },
    note: 'Repeated λ = 1 with only ONE eigenline (the x-axis). Not diagonalizable!',
  },
  {
    id: 'rot',
    label: '90° Rotation [0 -1; 1 0]',
    matrix: { a: 0, b: -1, c: 1, d: 0 },
    note: 'Every nonzero vector rotates 90°. Zero real eigenvectors (eigenvalues ±i are complex!).',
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
  color = '#fbbf24'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(sx, sy, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

const GuidedEigenCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);
  const [hookPlaying, setHookPlaying] = useState(true);
  const [hookAngle, setHookAngle] = useState(0.42);

  useEffect(() => {
    if (mode !== 'hook' || !hookPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setHookAngle((prev) => (prev + dt * 0.52) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, hookPlaying]);

  const hookVec = useMemo(() => {
    const rx = 1.25 * Math.cos(hookAngle);
    const ry = 1.25 * Math.sin(hookAngle);
    const ax = 2 * rx + ry;
    const ay = rx + 2 * ry;
    const cosT = (rx * ax + ry * ay) / (Math.hypot(rx, ry) * Math.hypot(ax, ay) || 1);
    const angDeg = (Math.acos(Math.max(-1, Math.min(1, cosT))) * 180) / Math.PI;
    const aligned = angDeg < 4.5;
    return { rx, ry, ax, ay, angDeg, aligned };
  }, [hookAngle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const drawLine = (
      vp: ReturnType<typeof makeViewport>,
      vx: number,
      vy: number,
      color: string,
      dashed: boolean,
      width = 2
    ) => {
      const [x1, y1] = worldToScreen(vp, -vx * 8, -vy * 8);
      const [x2, y2] = worldToScreen(vp, vx * 8, vy * 8);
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
      const vp = makeViewport(size.width, size.height, 4.1);
      drawDarkGrid(ctx, vp, 1);
      drawWarpedGrid(
        ctx,
        vp,
        [
          [2, 1],
          [1, 2],
        ],
        'rgba(52, 211, 153, 0.14)',
        6
      );
      const [ox, oy] = worldToScreen(vp, 0, 0);

      drawLine(vp, 1, 1, 'rgba(251, 191, 36, 0.45)', true, 1.8);
      drawLine(vp, -1, 1, 'rgba(167, 139, 250, 0.45)', true, 1.8);

      const { rx, ry, ax, ay, aligned } = hookVec;
      const [sx, sy] = worldToScreen(vp, rx, ry);
      const [sax, say] = worldToScreen(vp, ax, ay);

      if (aligned) {
        drawHighlightRing(ctx, sx, sy, '#fbbf24');
        drawHighlightRing(ctx, sax, say, '#fbbf24');
      }
      drawArrow(ctx, ox, oy, sax, say, aligned ? '#fbbf24' : '#34d399', 3.2, 'Ax', false, aligned);
      drawArrow(ctx, ox, oy, sx, sy, '#22d3ee', 3, 'x', false, aligned);
      return;
    }

    if (mode === 'walkthrough') {
      // Anton §5.1 Example 6: A = [-1 3; 2 0]
      const vp = makeViewport(size.width, size.height, step === 3 || step === 4 ? 4.8 : 3.8);
      drawDarkGrid(ctx, vp, 1);
      const [ox, oy] = worldToScreen(vp, 0, 0);

      if (step === 0) {
        const [sx, sy] = worldToScreen(vp, 2, 0);
        const [sax, say] = worldToScreen(vp, -2, 3.3);
        drawArrow(ctx, ox, oy, sx, sy, '#22d3ee', 3, 'v = (2, 0)');
        drawArrow(ctx, ox, oy, sax, say, '#fb7185', 3, 'Av swings off line!', true);
      } else if (step === 1) {
        drawWarpedGrid(
          ctx,
          vp,
          [
            [-1, 3],
            [2, 0],
          ],
          'rgba(56, 189, 248, 0.13)',
          6
        );
        drawLine(vp, 1, 1, 'rgba(251, 191, 36, 0.5)', true, 2);
        drawLine(vp, -1.5, 1, 'rgba(251, 113, 133, 0.5)', true, 2);
      } else if (step === 2) {
        drawLine(vp, 1, 1, '#fbbf24', false, 2.5);
        const [x1, y1] = worldToScreen(vp, 1, 1);
        const [ax1, ay1] = worldToScreen(vp, 2, 2);
        drawHighlightRing(ctx, ax1, ay1, '#fbbf24');
        drawArrow(ctx, ox, oy, ax1, ay1, '#fbbf24', 3.2, 'Ax₁ = (2,2) = 2x₁', false, true);
        drawArrow(ctx, ox, oy, x1, y1, '#22d3ee', 3, 'x₁ = (1,1)');
      } else if (step === 3) {
        drawLine(vp, 1, 1, 'rgba(251, 191, 36, 0.25)', true, 1.5);
        drawLine(vp, -1.5, 1, '#fb7185', false, 2.5);
        const [x2, y2] = worldToScreen(vp, -1.5, 1);
        const [ax2, ay2] = worldToScreen(vp, 4.5, -3);
        drawHighlightRing(ctx, ax2, ay2, '#fb7185');
        drawArrow(ctx, ox, oy, ax2, ay2, '#fb7185', 3.2, 'Ax₂ = (4.5,-3) = -3x₂', false, true);
        drawArrow(ctx, ox, oy, x2, y2, '#22d3ee', 3, 'x₂ = (-3/2, 1)');
      } else {
        drawLine(vp, 1, 1, '#fbbf24', false, 2.2);
        drawLine(vp, -1.5, 1, '#fb7185', false, 2.2);
        const [x1, y1] = worldToScreen(vp, 1, 1);
        const [ax1, ay1] = worldToScreen(vp, 2, 2);
        drawArrow(ctx, ox, oy, ax1, ay1, '#fbbf24', 3, '2x₁', false, true);
        drawArrow(ctx, ox, oy, x1, y1, '#22d3ee', 2.6, 'x₁');

        const [x2, y2] = worldToScreen(vp, -1.5, 1);
        const [ax2, ay2] = worldToScreen(vp, 4.5, -3);
        drawArrow(ctx, ox, oy, ax2, ay2, '#fb7185', 3, '-3x₂', false, true);
        drawArrow(ctx, ox, oy, x2, y2, '#34d399', 2.6, 'x₂');
      }
      return;
    }

    // walkthrough2 (Stage 4: Repeated λ = 3 2D plane eigenspace & Test #2 Q6/Q8)
    const vp = makeViewport(size.width, size.height, 4.0);
    drawDarkGrid(ctx, vp, 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);

    // Draw shaded 2D eigenspace region inside E_3 where EVERY vector scales x3!
    ctx.save();
    ctx.fillStyle = step >= 1 ? 'rgba(34, 211, 238, 0.10)' : 'rgba(148, 163, 184, 0.06)';
    ctx.beginPath();
    const cPts = [
      worldToScreen(vp, -3.2, -2.2),
      worldToScreen(vp, 3.2, -2.2),
      worldToScreen(vp, 3.2, 2.2),
      worldToScreen(vp, -3.2, 2.2),
    ];
    cPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (step === 0) {
      drawLine(vp, 1, 1, '#34d399', true, 1.8);
      drawLine(vp, -1, 0.5, '#a78bfa', true, 1.8);
      const [lx, ly] = worldToScreen(vp, 1, 1);
      drawArrow(ctx, ox, oy, lx, ly, '#22d3ee', 2.8, 'λ₁ = λ₂ = 3 subspace');
    } else if (step === 1) {
      drawLine(vp, 1, 0, 'rgba(34,211,238,0.4)', true, 1.6);
      drawLine(vp, 0, 1, 'rgba(52,211,153,0.4)', true, 1.6);
      const [u1x, u1y] = worldToScreen(vp, 1.1, 0);
      const [au1x, au1y] = worldToScreen(vp, 3.3, 0);
      const [u2x, u2y] = worldToScreen(vp, 0, 1.1);
      const [au2x, au2y] = worldToScreen(vp, 0, 3.3);
      drawArrow(ctx, ox, oy, au1x, au1y, '#fbbf24', 2.6, '3v₁', true);
      drawArrow(ctx, ox, oy, u1x, u1y, '#22d3ee', 3, 'v₁ = (1,0,-1)');
      drawArrow(ctx, ox, oy, au2x, au2y, '#fbbf24', 2.6, '3v₂', true);
      drawArrow(ctx, ox, oy, u2x, u2y, '#34d399', 3, 'v₂ = (1,1,0)');
    } else if (step === 2) {
      // Linear combo stays inside E_3 plane!
      const [sx, sy] = worldToScreen(vp, 1.2, 1.2);
      const [s3x, s3y] = worldToScreen(vp, 3.6, 3.6);
      drawHighlightRing(ctx, s3x, s3y, '#fbbf24');
      drawArrow(ctx, ox, oy, s3x, s3y, '#fbbf24', 3.2, 'Ax = 3x', false, true);
      drawArrow(ctx, ox, oy, sx, sy, '#22d3ee', 3, 'x ∈ E₃ (x₁+x₂+x₃ = 0)');
    } else {
      // Hidden-row Test #2 Q8 vs Q6 check
      const [qx, qy] = worldToScreen(vp, 1.1, -0.8);
      const [aqx, aqy] = worldToScreen(vp, 3.3, -2.4);
      drawHighlightRing(ctx, aqx, aqy, '#34d399');
      drawArrow(ctx, ox, oy, aqx, aqy, '#34d399', 3.2, 'Ax = (6,-3,-9) = 3x ✓', false, true);
      drawArrow(ctx, ox, oy, qx, qy, '#22d3ee', 3, 'x = (2,-1,-3)');
    }
  }, [size, mode, step, hookVec]);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'x', value: `(${formatNum(hookVec.rx, 2)}, ${formatNum(hookVec.ry, 2)})`, tone: 'cyan' as const },
        { label: 'Ax', value: `(${formatNum(hookVec.ax, 2)}, ${formatNum(hookVec.ay, 2)})`, tone: 'emerald' as const },
        { label: '∠', value: `${hookVec.angDeg.toFixed(1)}°`, tone: hookVec.aligned ? ('amber' as const) : ('slate' as const) },
      ];
    }
    if (mode === 'walkthrough') {
      const labels = [
        [{ label: 'v', value: '(2, 0)', tone: 'cyan' as const }, { label: 'Av', value: '(-2, 4)', tone: 'rose' as const }],
        [{ label: 'det(λI-A)', value: '(λ-2)(λ+3)', tone: 'amber' as const }, { label: 'Roots', value: '2, -3', tone: 'emerald' as const }],
        [{ label: 'E₂ basis', value: '(1, 1)', tone: 'cyan' as const }, { label: 'Ax₁', value: '2x₁', tone: 'amber' as const }],
        [{ label: 'E₋₃ basis', value: '(-3/2, 1)', tone: 'cyan' as const }, { label: 'Ax₂', value: '-3x₂', tone: 'rose' as const }],
        [{ label: 'λ₁', value: '2 along (1,1)', tone: 'amber' as const }, { label: 'λ₂', value: '-3 along (-3/2,1)', tone: 'rose' as const }],
      ];
      return labels[Math.min(step, 4)];
    }
    const labels2 = [
      [{ label: 'p(λ)', value: '(λ-3)²(λ+2)', tone: 'amber' as const }, { label: 'dim(E₃)', value: '2 (Plane)', tone: 'cyan' as const }],
      [{ label: 'Basis', value: '(1,0,-1), (1,1,0)', tone: 'emerald' as const }],
      [{ label: 'Rule', value: 'x₁ - x₂ + x₃ = 0', tone: 'cyan' as const }],
      [{ label: 'Check', value: 'A(2,-1,-3) = 3x ✓', tone: 'emerald' as const }],
    ];
    return labels2[Math.min(step, 3)];
  }, [mode, step, hookVec]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Matrix Sweep' : mode === 'walkthrough' ? 'Anton Ex. 6' : 'Repeated λ = 3'}
        badge={
          mode === 'hook' && hookVec.aligned
            ? { text: '★ ALIGNED (Ax = λx)', tone: 'amber' }
            : undefined
        }
        items={hudItems}
      />
      {mode === 'hook' && (
        <button
          type="button"
          onClick={() => setHookPlaying((p) => !p)}
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 backdrop-blur hover:border-cyan-400"
        >
          {hookPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {hookPlaying ? 'Pause Sweep' : 'Play Sweep'}
        </button>
      )}
    </div>
  );
};

export const EigenVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [matrix, setMatrix] = useState<Matrix2x2>({ a: -1, b: 3, c: 2, d: 0 });
  const [vec, setVec] = useState<{ x: number; y: number }>({ x: 2.0, y: 0.65 });
  const [showEigenspaces, setShowEigenspaces] = useState(true);
  const [showRrefTrap, setShowRrefTrap] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 370);

  const eigen = useMemo(() => solve2x2Eigen(matrix), [matrix]);
  const rref = useMemo(() => computeRref2x2(matrix), [matrix]);

  const ax = matrix.a * vec.x + matrix.b * vec.y;
  const ay = matrix.c * vec.x + matrix.d * vec.y;
  const rx = rref.a * vec.x + rref.b * vec.y;
  const ry = rref.c * vec.x + rref.d * vec.y;

  const normX = Math.hypot(vec.x, vec.y);
  const normAx = Math.hypot(ax, ay);

  const matchedEigen = useMemo(() => {
    if (normX < 0.05) return null;
    const ux = vec.x / normX;
    const uy = vec.y / normX;
    for (const ev of eigen.eigenvectors) {
      const dot = ux * ev.vx + uy * ev.vy;
      if (Math.abs(Math.abs(dot) - 1) < 0.005) {
        return ev;
      }
    }
    return null;
  }, [vec.x, vec.y, normX, eigen.eigenvectors]);

  const angleDeg = useMemo(() => {
    if (normX < 1e-5 || normAx < 1e-5) return 0;
    const cosT = Math.max(-1, Math.min(1, (vec.x * ax + vec.y * ay) / (normX * normAx)));
    return (Math.acos(cosT) * 180) / Math.PI;
  }, [vec.x, vec.y, ax, ay, normX, normAx]);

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

  useEffect(() => {
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, 4.0);
    drawDarkGrid(ctx, vp, 1);
    drawWarpedGrid(
      ctx,
      vp,
      [
        [matrix.a, matrix.b],
        [matrix.c, matrix.d],
      ],
      'rgba(34, 211, 238, 0.14)',
      6
    );

    if (showEigenspaces) {
      eigen.eigenvectors.forEach((ev, idx) => {
        const isLocked = matchedEigen && Math.abs(matchedEigen.lambda - ev.lambda) < 1e-5;
        const [x1, y1] = worldToScreen(vp, -ev.vx * 8, -ev.vy * 8);
        const [x2, y2] = worldToScreen(vp, ev.vx * 8, ev.vy * 8);
        ctx.save();
        ctx.strokeStyle = isLocked
          ? '#fbbf24'
          : idx === 0
          ? 'rgba(251, 191, 36, 0.42)'
          : 'rgba(167, 139, 250, 0.42)';
        ctx.lineWidth = isLocked ? 2.6 : 1.7;
        ctx.setLineDash(isLocked ? [] : [6, 5]);
        if (isLocked) {
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      });
    }

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [sx, sy] = worldToScreen(vp, vec.x, vec.y);
    const [sax, say] = worldToScreen(vp, ax, ay);

    if (showRrefTrap) {
      const [srx, sry] = worldToScreen(vp, rx, ry);
      drawArrow(ctx, ox, oy, srx, sry, '#fb7185', 2.4, 'RREF(A)x', true);
    }

    if (matchedEigen) {
      drawHighlightRing(ctx, sax, say, '#fbbf24');
      drawHighlightRing(ctx, sx, sy, '#fbbf24');
    }

    drawArrow(
      ctx,
      ox,
      oy,
      sax,
      say,
      matchedEigen ? '#fbbf24' : '#34d399',
      3.1,
      'Ax',
      false,
      !!matchedEigen
    );
    drawArrow(ctx, ox, oy, sx, sy, '#22d3ee', 3, 'x', false, !!matchedEigen);
    drawDraggableHandle(ctx, sx, sy, '#22d3ee', dragging);
  }, [mode, size, matrix, vec, ax, ay, rx, ry, showEigenspaces, showRrefTrap, eigen, matchedEigen, dragging]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedEigenCanvas mode={mode} step={walkthroughStep} />;
  }

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vp = makeViewport(size.width, size.height, 4.0);
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    const clampedX = Math.max(-3.6, Math.min(3.6, wx));
    const clampedY = Math.max(-3.6, Math.min(3.6, wy));
    setVec(applySnapping(clampedX, clampedY));
  };

  const trace = matrix.a + matrix.d;
  const det = matrix.a * matrix.d - matrix.b * matrix.c;
  const currentAngleRad = Math.atan2(vec.y, vec.x);

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Interactive 2D Transformation Lab
          </span>
          <h3 className="text-base font-semibold text-white">
            Drag cyan <MathTex tex={String.raw`\mathbf{x}`} /> until it snaps onto an eigenspace line where{' '}
            <MathTex tex={String.raw`A\mathbf{x} = \lambda\mathbf{x}`} />
          </h3>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setMatrix(p.matrix)}
            className="rounded-lg border border-slate-800 bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div
          ref={containerRef}
          className="relative h-[370px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14] lg:col-span-7"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              handlePointer(e);
            }}
            onPointerMove={(e) => {
              if (dragging) handlePointer(e);
            }}
            onPointerUp={(e) => {
              setDragging(false);
              e.currentTarget.releasePointerCapture(e.pointerId);
            }}
          />
          <CanvasHUD
            title="Live Telemetry"
            badge={
              matchedEigen
                ? { text: `LOCKED λ = ${formatNum(matchedEigen.lambda, 2)}`, tone: 'amber' }
                : { text: `∠ ${angleDeg.toFixed(1)}°`, tone: 'slate' }
            }
            items={[
              { label: 'x', value: `(${formatNum(vec.x, 2)}, ${formatNum(vec.y, 2)})`, tone: 'cyan' },
              { label: 'Ax', value: `(${formatNum(ax, 2)}, ${formatNum(ay, 2)})`, tone: matchedEigen ? 'amber' : 'emerald' },
              { label: '||Ax||/||x||', value: normX > 0.05 ? formatNum(normAx / normX, 2) : '—', tone: 'slate' },
            ]}
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            Drag tip of <span className="font-semibold text-cyan-300">x</span> · Warped grid = A-space
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 lg:col-span-5">
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3 text-sm">
              <MathTex
                block
                tex={String.raw`A = \begin{bmatrix} ${formatNum(matrix.a, 1)} & ${formatNum(matrix.b, 1)} \\ ${formatNum(matrix.c, 1)} & ${formatNum(matrix.d, 1)} \end{bmatrix}, \quad \mathbf{x} = \begin{bmatrix} ${formatNum(vec.x, 2)} \\ ${formatNum(vec.y, 2)} \end{bmatrix}, \quad A\mathbf{x} = \begin{bmatrix} ${formatNum(ax, 2)} \\ ${formatNum(ay, 2)} \end{bmatrix}`}
              />
              <div className="mt-1.5 border-t border-slate-800 pt-1.5 text-xs text-slate-300">
                <MathTex
                  tex={String.raw`p(\lambda) = \det(\lambda I - A) = \lambda^2 ${trace >= 0 ? '-' : '+'} ${formatNum(Math.abs(trace), 1)}\lambda ${det >= 0 ? '+' : '-'} ${formatNum(Math.abs(det), 1)}`}
                />
              </div>
              <div className="mt-1 text-xs text-amber-300">
                {eigen.realEigenvalues.length === 0 ? (
                  <span>No real eigenvalues (complex pair)!</span>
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

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {(['a', 'b', 'c', 'd'] as const).map((k) => (
                <label key={k} className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span className="font-mono">A_{k}</span>
                    <span className="font-mono text-cyan-300">{formatNum(matrix[k], 1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={0.5}
                    value={matrix[k]}
                    onChange={(e) => setMatrix((prev) => ({ ...prev, [k]: parseFloat(e.target.value) }))}
                    className="w-full"
                  />
                </label>
              ))}
            </div>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Rotate test vector x</span>
                <span className="font-mono text-cyan-300">
                  {(((currentAngleRad * 180) / Math.PI + 360) % 360).toFixed(0)}°
                </span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={Math.round((currentAngleRad * 180) / Math.PI)}
                onChange={(e) => {
                  const deg = parseFloat(e.target.value);
                  const rad = (deg * Math.PI) / 180;
                  const r = Math.max(1.2, normX);
                  setVec(applySnapping(r * Math.cos(rad), r * Math.sin(rad)));
                }}
                className="w-full"
              />
            </label>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-2.5 text-xs">
            <div className="flex flex-wrap gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 text-slate-300">
                <input
                  type="checkbox"
                  checked={showEigenspaces}
                  onChange={(e) => setShowEigenspaces(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-800 text-amber-400"
                />
                Show Eigenspaces
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-slate-300">
                <input
                  type="checkbox"
                  checked={snapEnabled}
                  onChange={(e) => setSnapEnabled(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-800 text-cyan-400"
                />
                Snap near eigenvectors
              </label>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 text-rose-300">
              <input
                type="checkbox"
                checked={showRrefTrap}
                onChange={(e) => setShowRrefTrap(e.target.checked)}
                className="rounded border-slate-600 bg-slate-800 text-rose-400"
              />
              Scantron Trap: Overlay <MathTex tex={String.raw`\operatorname{RREF}(A)\mathbf{x}`} /> (row ops break{' '}
              <MathTex tex={String.raw`\lambda`} />!)
            </label>
            {eigen.eigenvectors.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {eigen.eigenvectors.map((ev, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setVec({ x: Number((2.0 * ev.vx).toFixed(2)), y: Number((2.0 * ev.vy).toFixed(2)) })}
                    className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20"
                  >
                    Snap to <MathTex tex={String.raw`\lambda=${formatNum(ev.lambda, 2)}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
