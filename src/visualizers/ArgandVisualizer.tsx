import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  drawAngleSector,
  drawArrow,
  drawDarkGrid,
  drawDraggableHandle,
  formatNum,
  makeViewport,
  screenToWorld,
  setupHiDPICanvas,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

function drawConcentricRings(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  radii: number[],
  highlightRadius?: number
) {
  ctx.save();
  radii.forEach((r) => {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(ox, oy, r * scale, 0, Math.PI * 2);
    ctx.stroke();
  });
  if (highlightRadius && highlightRadius > 0.15) {
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(ox, oy, highlightRadius * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

const GuidedArgandCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'z', value: '2.5 + 1.5i', tone: 'cyan' as const },
        { label: 'z̄', value: '2.5 - 1.5i', tone: 'emerald' as const },
        { label: 'iz', value: '-1.5 + 2.5i', tone: 'amber' as const },
        { label: '|z|', value: '2.92', tone: 'violet' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const steps = [
        [{ label: 'z₁', value: '3 + 4i (|5|)', tone: 'cyan' as const }, { label: 'z₂', value: '1 - 2i (|√5|)', tone: 'rose' as const }],
        [{ label: 'z̄₂', value: '1 + 2i', tone: 'emerald' as const }, { label: 'Action', value: 'Mirror across Re', tone: 'slate' as const }],
        [{ label: 'z₂z̄₂', value: '5 (Real!)', tone: 'amber' as const }],
        [{ label: 'z₁z̄₂', value: '-5 + 10i', tone: 'amber' as const }],
        [{ label: 'z₁/z₂', value: '-1 + 2i', tone: 'violet' as const }, { label: '|z₁/z₂|', value: '√5', tone: 'emerald' as const }],
      ];
      return steps[Math.min(step, 4)];
    }
    const steps2 = [
      [{ label: 'Frac', value: '(3+2i)/(2+i)', tone: 'cyan' as const }, { label: 'Conj', value: '2 - i', tone: 'emerald' as const }],
      [{ label: 'Result', value: '8/5 + (1/5)i', tone: 'violet' as const }, { label: 'Im(z)', value: '1/5 (NO i!)', tone: 'amber' as const }],
      [{ label: 'z - z̄', value: '2i·Im(z)', tone: 'rose' as const }, { label: 'Re(iz)', value: '-Im(z)', tone: 'amber' as const }],
      [{ label: 'Locus', value: '|z - (2-3i)| = 4', tone: 'violet' as const }],
    ];
    return steps2[Math.min(step, 3)];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    if (mode === 'hook') {
      const vp = makeViewport(size.width, size.height, 3.8);
      drawDarkGrid(ctx, vp, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const a = 2.5;
      const b = 1.5;
      const mod = Math.hypot(a, b);
      drawConcentricRings(ctx, ox, oy, vp.scale, [1, 2, 3], mod);

      const [zx, zy] = worldToScreen(vp, a, b);
      const [czx, czy] = worldToScreen(vp, a, -b);
      const [izx, izy] = worldToScreen(vp, -b, a);

      // Reflection dashed bridge
      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(zx, zy);
      ctx.lineTo(czx, czy);
      ctx.stroke();
      ctx.restore();

      const a0 = -Math.atan2(b, a);
      drawAngleSector(ctx, ox, oy, 0, a0, true, 44, '#a78bfa', 0.14, 'θ');
      drawAngleSector(ctx, ox, oy, a0, a0 - Math.PI / 2, true, 64, '#fbbf24', 0.12, '+90°');

      drawArrow(ctx, ox, oy, czx, czy, '#34d399', 2.8, 'z̄ = a - bi');
      drawArrow(ctx, ox, oy, izx, izy, '#fbbf24', 2.8, 'iz = -b + ai');
      drawArrow(ctx, ox, oy, zx, zy, '#22d3ee', 3.2, 'z = a + bi', false, true);
      return;
    }

    if (mode === 'walkthrough') {
      const range = step === 2 ? 5.6 : step === 3 ? 5.8 : 4.8;
      const vp = makeViewport(size.width, size.height, range);
      drawDarkGrid(ctx, vp, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      drawConcentricRings(ctx, ox, oy, vp.scale, [1, 2, 3, 4], step === 4 ? Math.sqrt(5) : undefined);

      const [z1x, z1y] = worldToScreen(vp, 3, 4);
      const [z2x, z2y] = worldToScreen(vp, 1, -2);
      const [cz2x, cz2y] = worldToScreen(vp, 1, 2);

      if (step === 0) {
        drawArrow(ctx, ox, oy, z1x, z1y, '#22d3ee', 3, 'z₁ = 3 + 4i');
        drawArrow(ctx, ox, oy, z2x, z2y, '#fb7185', 3, 'z₂ = 1 - 2i');
      } else if (step === 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(52,211,153,0.5)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(z2x, z2y);
        ctx.lineTo(cz2x, cz2y);
        ctx.stroke();
        ctx.restore();
        drawArrow(ctx, ox, oy, z2x, z2y, '#fb7185', 2.5, 'z₂ = 1 - 2i', true);
        drawArrow(ctx, ox, oy, cz2x, cz2y, '#34d399', 3.2, 'z̄₂ = 1 + 2i', false, true);
      } else if (step === 2) {
        const [d5x, d5y] = worldToScreen(vp, 5, 0);
        drawArrow(ctx, ox, oy, z2x, z2y, 'rgba(251,113,133,0.45)', 2, 'z₂', true);
        drawArrow(ctx, ox, oy, cz2x, cz2y, 'rgba(52,211,153,0.45)', 2, 'z̄₂', true);
        drawArrow(ctx, ox, oy, d5x, d5y, '#fbbf24', 3.4, 'z₂z̄₂ = 5 (Real!)', false, true);
      } else if (step === 3) {
        const [nx, ny] = worldToScreen(vp, -2.5, 5);
        drawArrow(ctx, ox, oy, z1x, z1y, 'rgba(34,211,238,0.45)', 2, 'z₁', true);
        drawArrow(ctx, ox, oy, cz2x, cz2y, 'rgba(52,211,153,0.45)', 2, 'z̄₂', true);
        drawArrow(ctx, ox, oy, nx, ny, '#fbbf24', 3.2, '½(-5 + 10i)', false, true);
      } else {
        const [qx, qy] = worldToScreen(vp, -1, 2);
        drawAngleSector(ctx, ox, oy, 0, -Math.atan2(2, -1), true, 36, '#a78bfa', 0.14);
        drawArrow(ctx, ox, oy, z1x, z1y, 'rgba(34,211,238,0.35)', 2, 'z₁', true);
        drawArrow(ctx, ox, oy, z2x, z2y, 'rgba(251,113,133,0.35)', 2, 'z₂', true);
        drawArrow(ctx, ox, oy, qx, qy, '#a78bfa', 3.5, 'z₁/z₂ = -1 + 2i', false, true);
      }
      return;
    }

    // walkthrough2 (Stage 4: Test #2 Q17 + Im(z) + Circle Locus)
    if (step <= 1) {
      const vp = makeViewport(size.width, size.height, 3.8);
      drawDarkGrid(ctx, vp, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      drawConcentricRings(ctx, ox, oy, vp.scale, [1, 2, 3]);
      const [z1x, z1y] = worldToScreen(vp, 3, 2);
      const [z2x, z2y] = worldToScreen(vp, 2, 1);
      const [qx, qy] = worldToScreen(vp, 1.6, 0.2);
      drawArrow(ctx, ox, oy, z1x, z1y, 'rgba(34,211,238,0.45)', 2, '3 + 2i', true);
      drawArrow(ctx, ox, oy, z2x, z2y, 'rgba(52,211,153,0.45)', 2, '2 + i', true);
      drawArrow(ctx, ox, oy, qx, qy, '#a78bfa', 3.4, step === 1 ? 'z = 8/5 + (1/5)i' : 'Quotient z', false, true);
      if (step === 1) {
        const [imx, imy] = worldToScreen(vp, 0, 0.2);
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(qx, qy);
        ctx.lineTo(imx, imy);
        ctx.stroke();
        ctx.restore();
      }
    } else if (step === 2) {
      const vp = makeViewport(size.width, size.height, 3.8);
      drawDarkGrid(ctx, vp, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const [zx, zy] = worldToScreen(vp, 1, 1.6);
      const [czx, czy] = worldToScreen(vp, 1, -1.6);
      const [dx, dy] = worldToScreen(vp, 0, 3.2);
      drawArrow(ctx, ox, oy, zx, zy, '#22d3ee', 2.8, 'z');
      drawArrow(ctx, ox, oy, czx, czy, '#34d399', 2.8, 'z̄');
      drawArrow(ctx, ox, oy, dx, dy, '#fb7185', 3.2, 'z - z̄ = 2i Im(z)', false, true);
    } else {
      const vp = makeViewport(size.width, size.height, 7.6);
      drawDarkGrid(ctx, vp, 2, 'Re(z)', 'Im(z)');
      const [cx, cy] = worldToScreen(vp, 2, -3);
      ctx.save();
      ctx.fillStyle = 'rgba(167, 139, 250, 0.14)';
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 4 * vp.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.restore();
      const [px, py] = worldToScreen(vp, 2 + 4 * Math.cos(0.7), -3 + 4 * Math.sin(0.7));
      drawArrow(ctx, cx, cy, px, py, '#fbbf24', 2.6, 'r = 4');
    }
  }, [size, mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Argand Operations' : mode === 'walkthrough' ? 'Conjugate Division' : 'Exam Q17 & Locus'}
        items={hudItems}
      />
    </div>
  );
};

export const ArgandVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [z, setZ] = useState<{ a: number; b: number }>({ a: 2.2, b: 1.4 });
  const [showConj, setShowConj] = useState(true);
  const [showIz, setShowIz] = useState(true);
  const [showSum, setShowSum] = useState(true);
  const [showDiff, setShowDiff] = useState(true);
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 370);

  const mod = Math.hypot(z.a, z.b);
  const argRad = Math.atan2(z.b, z.a);
  const argDeg = (argRad * 180) / Math.PI;

  const sandboxRange = Math.max(3.8, Math.min(6.4, Math.max(Math.abs(2 * z.a), Math.abs(2 * z.b), mod) * 1.25));

  useEffect(() => {
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, sandboxRange);
    drawDarkGrid(ctx, vp, sandboxRange > 5 ? 2 : 1, 'Re(z)', 'Im(z)');
    const [ox, oy] = worldToScreen(vp, 0, 0);

    drawConcentricRings(ctx, ox, oy, vp.scale, [1, 2, 3, 4], mod);

    const [zx, zy] = worldToScreen(vp, z.a, z.b);
    const [czx, czy] = worldToScreen(vp, z.a, -z.b);
    const [izx, izy] = worldToScreen(vp, -z.b, z.a);

    if (mod > 0.25) {
      drawAngleSector(ctx, ox, oy, 0, -argRad, argRad >= 0, Math.min(mod * vp.scale * 0.45, 48), '#a78bfa', 0.14, 'θ');
    }

    if (showConj) {
      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(zx, zy);
      ctx.lineTo(czx, czy);
      ctx.stroke();
      ctx.restore();
      drawArrow(ctx, ox, oy, czx, czy, '#34d399', 2.8, 'z̄');
    }

    if (showIz) {
      if (mod > 0.3) {
        const a0 = -argRad;
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ox, oy, Math.min(mod * vp.scale, 60), a0, a0 - Math.PI / 2, true);
        ctx.stroke();
        ctx.restore();
      }
      drawArrow(ctx, ox, oy, izx, izy, '#fbbf24', 2.8, 'iz (90°)');
    }

    if (showSum) {
      const [sx, sy] = worldToScreen(vp, 2 * z.a, 0);
      drawArrow(ctx, ox, oy, sx, sy, '#a78bfa', 2.6, 'z+z̄ = 2Re', true);
    }

    if (showDiff) {
      const [dx, dy] = worldToScreen(vp, 0, 2 * z.b);
      drawArrow(ctx, ox, oy, dx, dy, '#fb7185', 2.6, 'z-z̄ = 2iIm', true);
    }

    drawArrow(ctx, ox, oy, zx, zy, '#22d3ee', 3.2, 'z', false, true);
    drawDraggableHandle(ctx, zx, zy, '#22d3ee', dragging);
  }, [mode, size, sandboxRange, z, mod, argRad, showConj, showIz, showSum, showDiff, dragging]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedArgandCanvas mode={mode} step={walkthroughStep} />;
  }

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vp = makeViewport(size.width, size.height, sandboxRange);
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    setZ({
      a: Number(Math.max(-3.6, Math.min(3.6, wx)).toFixed(2)),
      b: Number(Math.max(-3.6, Math.min(3.6, wy)).toFixed(2)),
    });
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Interactive Argand Plane Explorer
          </span>
          <h3 className="text-base font-semibold text-white">
            Drag <MathTex tex={String.raw`z = a + bi`} /> to see reflection, <MathTex tex={String.raw`90^\circ`} />{' '}
            rotation, and conjugate identities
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
            items={[
              { label: 'z', value: `${formatNum(z.a, 2)}${z.b >= 0 ? '+' : '-'}${formatNum(Math.abs(z.b), 2)}i`, tone: 'cyan' },
              { label: '|z|', value: formatNum(mod, 2), tone: 'violet' },
              { label: 'Arg', value: `${argDeg.toFixed(1)}°`, tone: 'amber' },
            ]}
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            Drag tip of <span className="font-semibold text-cyan-300">z</span> · Dashed rings = |z|
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Real part a</span>
                  <span className="font-mono text-cyan-300">{formatNum(z.a, 2)}</span>
                </div>
                <input
                  type="range"
                  min={-3.5}
                  max={3.5}
                  step={0.25}
                  value={z.a}
                  onChange={(e) => setZ((p) => ({ ...p, a: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Imag part b</span>
                  <span className="font-mono text-cyan-300">{formatNum(z.b, 2)}</span>
                </div>
                <input
                  type="range"
                  min={-3.5}
                  max={3.5}
                  step={0.25}
                  value={z.b}
                  onChange={(e) => setZ((p) => ({ ...p, b: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </label>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
              <MathTex
                block
                tex={String.raw`z = ${formatNum(z.a, 2)} ${z.b >= 0 ? '+' : '-'} ${formatNum(Math.abs(z.b), 2)}i, \quad \bar{z} = ${formatNum(z.a, 2)} ${-z.b >= 0 ? '+' : '-'} ${formatNum(Math.abs(z.b), 2)}i`}
              />
              <div className="grid gap-1 border-t border-slate-800 pt-1.5 text-[11px]">
                <div className="text-amber-300">
                  <MathTex
                    tex={String.raw`iz = ${formatNum(-z.b, 2)} ${z.a >= 0 ? '+' : '-'} ${formatNum(Math.abs(z.a), 2)}i \implies \operatorname{Re}(iz) = -\operatorname{Im}(z) = ${formatNum(-z.b, 2)}`}
                  />
                </div>
                <div className="text-violet-300">
                  <MathTex tex={String.raw`z + \bar{z} = 2\operatorname{Re}(z) = ${formatNum(2 * z.a, 2)}`} />
                </div>
                <div className="text-rose-300">
                  <MathTex tex={String.raw`z - \bar{z} = 2i\operatorname{Im}(z) = ${formatNum(2 * z.b, 2)}i`} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-emerald-300">
                <input type="checkbox" checked={showConj} onChange={(e) => setShowConj(e.target.checked)} />
                Conjugate <MathTex tex={String.raw`\bar{z}`} />
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-amber-300">
                <input type="checkbox" checked={showIz} onChange={(e) => setShowIz(e.target.checked)} />
                Rotate <MathTex tex={String.raw`iz`} /> (90° CCW)
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-violet-300">
                <input type="checkbox" checked={showSum} onChange={(e) => setShowSum(e.target.checked)} />
                <MathTex tex={String.raw`z + \bar{z}`} />
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-rose-300">
                <input type="checkbox" checked={showDiff} onChange={(e) => setShowDiff(e.target.checked)} />
                <MathTex tex={String.raw`z - \bar{z}`} />
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-2 font-mono text-[11px] text-slate-300">
            <span className="text-violet-400">&gt;&gt;</span> z = {formatNum(z.a, 2)} + {formatNum(z.b, 2)}i;{' '}
            <span className="text-emerald-300">abs(z)</span> = {formatNum(mod, 3)} |{' '}
            <span className="text-amber-300">conj(z)</span> = {formatNum(z.a, 2)}
            {-z.b >= 0 ? '+' : '-'}
            {formatNum(Math.abs(z.b), 2)}i
          </div>
        </div>
      </div>
    </div>
  );
};
