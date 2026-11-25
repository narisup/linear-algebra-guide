import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  drawAngleSector,
  drawArrow,
  drawDarkGrid,
  drawDraggableHandle,
  drawRightAngleMarker,
  formatNum,
  makeViewport,
  screenToWorld,
  setupHiDPICanvas,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

const GuidedDotCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'Acute', value: 'u·v > 0', tone: 'emerald' as const },
        { label: 'Ortho', value: 'u·v = 0 (90°)', tone: 'amber' as const },
        { label: 'Obtuse', value: 'u·v < 0', tone: 'rose' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const steps = [
        [{ label: '||u||', value: '1', tone: 'cyan' as const }, { label: '||v||', value: '2√2', tone: 'emerald' as const }],
        [{ label: 'u·v', value: '+2 (Acute!)', tone: 'emerald' as const }],
        [{ label: 'cos θ', value: '1/√2', tone: 'amber' as const }, { label: 'θ', value: '45°', tone: 'amber' as const }],
        [{ label: '|u·v| ≤ ||u||||v||', value: '2 ≤ 2.83 ✓', tone: 'emerald' as const }],
        [{ label: 'd(u, v)', value: '√5 ≈ 2.24', tone: 'rose' as const }],
      ];
      return steps[Math.min(step, 4)];
    }
    return step <= 1
      ? [
          { label: '||u||, ||v||', value: '2, 3', tone: 'cyan' as const },
          { label: 'u·v', value: '-2', tone: 'rose' as const },
          { label: '||2u - v||', value: '√33 ≈ 5.74', tone: 'amber' as const },
        ]
      : [
          { label: 'Diagonal', value: '(1, 1, 1)', tone: 'emerald' as const },
          { label: 'cos θ', value: '1/√3', tone: 'amber' as const },
          { label: 'θ', value: '54.74°', tone: 'cyan' as const },
        ];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    if (mode === 'hook') {
      ctx.fillStyle = '#090d14';
      ctx.fillRect(0, 0, size.width, size.height);

      const third = size.width / 3;
      const cases = [
        { title: 'Acute (θ < 90°)', sub: 'u · v > 0', u: [1.5, 0], v: [1.1, 1.1], col: '#34d399', ortho: false, ang: Math.PI / 4 },
        { title: 'Orthogonal (θ = 90°)', sub: 'u · v = 0', u: [1.5, 0], v: [0, 1.4], col: '#fbbf24', ortho: true, ang: Math.PI / 2 },
        { title: 'Obtuse (θ > 90°)', sub: 'u · v < 0', u: [1.5, 0], v: [-1.1, 1.1], col: '#fb7185', ortho: false, ang: (3 * Math.PI) / 4 },
      ];
      const sc = Math.min(third / 3.6, size.height / 3.8);
      cases.forEach((c, idx) => {
        const cx = third * (idx + 0.5);
        const cy = size.height * 0.66;
        if (idx > 0) {
          ctx.strokeStyle = 'rgba(148,163,184,0.14)';
          ctx.beginPath();
          ctx.moveTo(third * idx, 54);
          ctx.lineTo(third * idx, size.height - 20);
          ctx.stroke();
        }
        const ux = cx + c.u[0] * sc;
        const uy = cy - c.u[1] * sc;
        const vx = cx + c.v[0] * sc;
        const vy = cy - c.v[1] * sc;

        drawAngleSector(ctx, cx, cy, 0, -c.ang, true, 34, c.col, 0.14);
        if (c.ortho) {
          drawRightAngleMarker(ctx, cx, cy, ux - cx, uy - cy, vx - cx, vy - cy, 13, '#fbbf24');
        }
        drawArrow(ctx, cx, cy, ux, uy, '#22d3ee', 2.8, 'u');
        drawArrow(ctx, cx, cy, vx, vy, c.col, 2.8, 'v', false, c.ortho);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.title, cx, 70);
        ctx.fillStyle = c.col;
        ctx.font = '700 12px ui-monospace, monospace';
        ctx.fillText(c.sub, cx, size.height - 24);
      });
      return;
    }

    if (mode === 'walkthrough') {
      const vp = makeViewport(size.width, size.height, 3.0);
      drawDarkGrid(ctx, vp, 1, 'y', 'z');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const [ux, uy] = worldToScreen(vp, 0, 1);
      const [vx, vy] = worldToScreen(vp, 2, 2);

      if (step === 4) {
        ctx.save();
        ctx.fillStyle = 'rgba(52, 211, 153, 0.12)';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ux, uy);
        ctx.lineTo(vx, vy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawArrow(ctx, vx, vy, ux, uy, '#fb7185', 2.8, 'u - v (d=√5)', true, true);
      }

      if (step >= 2) {
        drawAngleSector(ctx, ox, oy, -Math.PI / 2, -Math.PI / 4, false, 44, '#fbbf24', 0.16, '45°');
      }

      drawArrow(ctx, ox, oy, vx, vy, '#34d399', 3.2, 'v = (0, 2, 2)', false, step >= 1);
      drawArrow(ctx, ox, oy, ux, uy, '#22d3ee', 3.2, 'u = (0, 0, 1)', false, step >= 1);
      return;
    }

    // walkthrough2 (Stage 4: ||2u - v|| = sqrt(33) & Cube body diagonal cos θ = 1/sqrt(3))
    if (step <= 1) {
      const vp = makeViewport(size.width, size.height, 5.2);
      drawDarkGrid(ctx, vp, 1);
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const uVec: [number, number] = [2, 0];
      const vVec: [number, number] = [-1, Math.sqrt(8)];
      const [ux, uy] = worldToScreen(vp, uVec[0], uVec[1]);
      const [vx, vy] = worldToScreen(vp, vVec[0], vVec[1]);
      const [twoUx, twoUy] = worldToScreen(vp, 4, 0);
      const [resX, resY] = worldToScreen(vp, 5, -Math.sqrt(8));

      drawAngleSector(ctx, ox, oy, 0, -Math.atan2(vVec[1], vVec[0]), true, 42, '#fb7185', 0.14, '109.5°');
      drawArrow(ctx, ox, oy, twoUx, twoUy, 'rgba(34,211,238,0.45)', 2.4, '2u', true);
      drawArrow(ctx, ox, oy, ux, uy, '#22d3ee', 3, 'u (||u||=2)');
      drawArrow(ctx, ox, oy, vx, vy, '#34d399', 3, 'v (||v||=3)');
      if (step === 1) {
        drawArrow(ctx, ox, oy, resX, resY, '#fbbf24', 3.4, '2u - v (||·||=√33)', false, true);
      }
    } else {
      // Cube wireframe projection showing body diagonal (1,1,1) vs edge (1,0,0)
      const vp = makeViewport(size.width, size.height, 2.2);
      drawDarkGrid(ctx, vp, 1, 'x', 'z');
      const [ox, oy] = worldToScreen(vp, -0.5, -0.5);
      const proj = (x: number, y: number, z: number): [number, number] => [
        ox + (x + y * 0.45) * vp.scale * 1.1,
        oy - (z + y * 0.35) * vp.scale * 1.1,
      ];
      const edges: [[number, number, number], [number, number, number]][] = [
        [[0, 0, 0], [1, 0, 0]], [[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 0]],
        [[0, 0, 1], [1, 0, 1]], [[1, 0, 1], [1, 1, 1]], [[1, 1, 1], [0, 1, 1]], [[0, 1, 1], [0, 0, 1]],
        [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[1, 1, 0], [1, 1, 1]], [[0, 1, 0], [0, 1, 1]],
      ];
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 1.5;
      edges.forEach(([a, b]) => {
        const [x1, y1] = proj(a[0], a[1], a[2]);
        const [x2, y2] = proj(b[0], b[1], b[2]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
      ctx.restore();
      const [ex, ey] = proj(1, 0, 0);
      const [dx, dy] = proj(1, 1, 1);
      drawArrow(ctx, ox, oy, ex, ey, '#22d3ee', 3, 'edge (1,0,0)');
      drawArrow(ctx, ox, oy, dx, dy, '#34d399', 3.4, 'd = (1,1,1) (θ ≈ 54.7°)', false, true);
    }
  }, [size, mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Dot Sign Classification' : mode === 'walkthrough' ? 'Anton Ex. 5–6' : 'Exam Q7 & Cube Angle'}
        items={hudItems}
      />
    </div>
  );
};

export const DotProductVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [u, setU] = useState<{ x: number; y: number }>({ x: 2.0, y: 0.0 });
  const [v, setV] = useState<{ x: number; y: number }>({ x: -1.0, y: 2.83 });
  const [showCombo, setShowCombo] = useState(false);
  const [dragging, setDragging] = useState<'u' | 'v' | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 370);

  const stats = useMemo(() => {
    const nu = Math.hypot(u.x, u.y);
    const nv = Math.hypot(v.x, v.y);
    const dot = u.x * v.x + u.y * v.y;
    const prodNorms = nu * nv;
    const cosT = prodNorms > 1e-6 ? Math.max(-1, Math.min(1, dot / prodNorms)) : 1;
    const thetaDeg = (Math.acos(cosT) * 180) / Math.PI;
    const isOrtho = prodNorms > 0.05 && Math.abs(dot) < 0.08;
    const comboX = 2 * u.x - v.x;
    const comboY = 2 * u.y - v.y;
    const comboNorm = Math.hypot(comboX, comboY);
    return { nu, nv, dot, prodNorms, thetaDeg, isOrtho, comboX, comboY, comboNorm };
  }, [u, v]);

  const sandboxRange = useMemo(() => {
    const peak = Math.max(
      2.6,
      Math.abs(u.x),
      Math.abs(u.y),
      Math.abs(v.x),
      Math.abs(v.y),
      showCombo ? Math.max(Math.abs(stats.comboX), Math.abs(stats.comboY)) : 0
    );
    return Math.min(7.2, peak * 1.32);
  }, [u, v, showCombo, stats]);

  useEffect(() => {
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, sandboxRange);
    drawDarkGrid(ctx, vp, sandboxRange > 5 ? 2 : 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [ux, uy] = worldToScreen(vp, u.x, u.y);
    const [vx, vy] = worldToScreen(vp, v.x, v.y);

    if (stats.nu > 0.2 && stats.nv > 0.2) {
      const a1 = -Math.atan2(u.y, u.x);
      let diff = Math.atan2(v.y, v.x) - Math.atan2(u.y, u.x);
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;

      const arcCol = stats.isOrtho ? '#fbbf24' : stats.dot > 0 ? '#34d399' : '#fb7185';
      drawAngleSector(ctx, ox, oy, a1, a1 - diff, diff > 0, 42, arcCol, 0.14, `${stats.thetaDeg.toFixed(0)}°`);

      if (stats.isOrtho) {
        drawRightAngleMarker(ctx, ox, oy, ux - ox, uy - oy, vx - ox, vy - oy, 14, '#fbbf24');
      }
    }

    if (showCombo) {
      const [cx, cy] = worldToScreen(vp, stats.comboX, stats.comboY);
      drawArrow(ctx, ox, oy, cx, cy, '#fbbf24', 2.8, '2u - v', true);
    }

    drawArrow(ctx, ox, oy, ux, uy, '#22d3ee', 3.1, 'u');
    drawArrow(ctx, ox, oy, vx, vy, '#34d399', 3.1, 'v');
    drawDraggableHandle(ctx, ux, uy, '#22d3ee', dragging === 'u');
    drawDraggableHandle(ctx, vx, vy, '#34d399', dragging === 'v');
  }, [mode, size, sandboxRange, u, v, stats, showCombo, dragging]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedDotCanvas mode={mode} step={walkthroughStep} />;
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const vp = makeViewport(size.width, size.height, sandboxRange);
    const [ux, uy] = worldToScreen(vp, u.x, u.y);
    const [vx, vy] = worldToScreen(vp, v.x, v.y);
    const target = Math.hypot(px - ux, py - uy) <= Math.hypot(px - vx, py - vy) ? 'u' : 'v';
    setDragging(target);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vp = makeViewport(size.width, size.height, sandboxRange);
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    const clamped = {
      x: Number(Math.max(-4, Math.min(4, wx)).toFixed(2)),
      y: Number(Math.max(-4, Math.min(4, wy)).toFixed(2)),
    };
    if (dragging === 'u') setU(clamped);
    else setV(clamped);
  };

  const csRatio = stats.prodNorms > 1e-6 ? Math.min(1, Math.abs(stats.dot) / stats.prodNorms) : 0;

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Dot Product, Angle &amp; Cauchy-Schwarz Explorer
          </span>
          <h3 className="text-base font-semibold text-white">
            Drag both <MathTex tex={String.raw`\mathbf{u}`} /> and <MathTex tex={String.raw`\mathbf{v}`} /> to test{' '}
            <MathTex tex={String.raw`\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta`} />
          </h3>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div
          ref={containerRef}
          className="relative h-[370px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14] lg:col-span-7"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => {
              setDragging(null);
              e.currentTarget.releasePointerCapture(e.pointerId);
            }}
          />
          <CanvasHUD
            title="Live Telemetry"
            badge={
              stats.isOrtho
                ? { text: 'ORTHOGONAL (90°)', tone: 'amber' }
                : stats.dot > 0
                ? { text: 'ACUTE', tone: 'emerald' }
                : { text: 'OBTUSE', tone: 'rose' }
            }
            items={[
              { label: 'u·v', value: formatNum(stats.dot, 2), tone: stats.dot >= 0 ? 'emerald' : 'rose' },
              { label: '||u||', value: formatNum(stats.nu, 2), tone: 'cyan' },
              { label: '||v||', value: formatNum(stats.nv, 2), tone: 'emerald' },
              { label: 'θ', value: `${stats.thetaDeg.toFixed(1)}°`, tone: 'amber' },
            ]}
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            Drag tip of <span className="text-cyan-300">u</span> or <span className="text-emerald-300">v</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setU({ x: 2, y: 0 });
                setV({ x: -1, y: Number(Math.sqrt(8).toFixed(2)) });
                setShowCombo(true);
              }}
              className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-left font-medium text-emerald-300 hover:bg-emerald-500/20"
            >
              Load Term Test #2 Q7 Geometry: ||u|| = 2, ||v|| = 3, u·v = -2
            </button>

            <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
              <MathTex
                block
                tex={String.raw`\mathbf{u}\cdot\mathbf{v} = (${formatNum(u.x, 2)})(${formatNum(v.x, 2)}) + (${formatNum(u.y, 2)})(${formatNum(v.y, 2)}) = ${formatNum(stats.dot, 2)}`}
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>
                  <MathTex tex={String.raw`\|\mathbf{u}\| = ${formatNum(stats.nu, 2)}`} />
                </span>
                <span>
                  <MathTex tex={String.raw`\|\mathbf{v}\| = ${formatNum(stats.nv, 2)}`} />
                </span>
                <span>
                  <MathTex tex={String.raw`\theta = ${stats.thetaDeg.toFixed(1)}^\circ`} />
                </span>
              </div>
            </div>

            <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="flex justify-between font-medium">
                <span className="text-slate-300">Cauchy-Schwarz Inequality</span>
                <span className="font-mono text-cyan-300">
                  {formatNum(Math.abs(stats.dot), 2)} ≤ {formatNum(stats.prodNorms, 2)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${(csRatio * 100).toFixed(1)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Hits 100% equality iff <MathTex tex={String.raw`\mathbf{u}`} /> and{' '}
                <MathTex tex={String.raw`\mathbf{v}`} /> are parallel!
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-amber-300">
              <input type="checkbox" checked={showCombo} onChange={(e) => setShowCombo(e.target.checked)} />
              Show <MathTex tex={String.raw`2\mathbf{u} - \mathbf{v}`} /> norm identity
            </label>
            {showCombo && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                <MathTex
                  block
                  tex={String.raw`\|2\mathbf{u}-\mathbf{v}\|^2 = 4\|\mathbf{u}\|^2 - 4(\mathbf{u}\cdot\mathbf{v}) + \|\mathbf{v}\|^2 \implies \|2\mathbf{u}-\mathbf{v}\| = ${formatNum(stats.comboNorm, 2)}`}
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setU({ x: 3, y: 0 });
              setV({ x: 0, y: 2.5 });
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300 hover:border-emerald-400"
          >
            Snap Orthogonal (<MathTex tex={String.raw`\theta = 90^\circ`} />)
          </button>
        </div>
      </div>
    </div>
  );
};
