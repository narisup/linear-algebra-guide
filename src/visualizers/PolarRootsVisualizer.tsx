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

const GuidedPolarCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'z', value: 'r∠45°', tone: 'cyan' as const },
        { label: 'z²', value: 'r²∠90°', tone: 'emerald' as const },
        { label: 'z³', value: 'r³∠135°', tone: 'amber' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const steps = [
        [{ label: 'Target', value: 'w = -8 (r=8, θ=π)', tone: 'rose' as const }],
        [{ label: 'Root Radius', value: '∛8 = 2', tone: 'emerald' as const }, { label: 'Spacing', value: '120°', tone: 'amber' as const }],
        [{ label: 'Principal k=0', value: '2e^(iπ/3) = 1+√3i', tone: 'emerald' as const }],
        [{ label: 'Roots', value: '1±√3i, -2', tone: 'cyan' as const }],
        [{ label: 'Geometry', value: 'Equilateral Δ on r=2', tone: 'violet' as const }],
      ];
      return steps[Math.min(step, 4)];
    }
    if (step <= 1) {
      return [
        { label: 'Base', value: 'e^(i5π/6) (150°)', tone: 'cyan' as const },
        { label: 'n = 107', value: '107 ≡ 5 (mod 12)', tone: 'amber' as const },
        { label: 'Final', value: '-√3/2 - i/2', tone: 'violet' as const },
      ];
    }
    return [
      { label: 'Solve', value: 'z³ = 27i (90°)', tone: 'rose' as const },
      { label: 'Radius', value: '∛27 = 3', tone: 'emerald' as const },
      { label: 'Angles', value: '30°, 150°, 270° (-3i)', tone: 'amber' as const },
    ];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    if (mode === 'hook') {
      const vp = makeViewport(size.width, size.height, 2.5);
      drawDarkGrid(ctx, vp, 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);

      // Concentric modulus rings
      [1, 1.4, 1.85].forEach((rr) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(148,163,184,0.16)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, rr * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      drawAngleSector(ctx, ox, oy, 0, -Math.PI / 4, true, 42, '#22d3ee', 0.14, 'θ');
      drawAngleSector(ctx, ox, oy, -Math.PI / 4, -(3 * Math.PI) / 4, true, 58, '#fbbf24', 0.1, '3θ');

      const angs = [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];
      const cols = ['#22d3ee', '#34d399', '#fbbf24'];
      const labs = ['z (45°)', 'z² (90°)', 'z³ (135°)'];
      angs.forEach((a, i) => {
        const rad = 1.0 + i * 0.42;
        const [sx, sy] = worldToScreen(vp, rad * Math.cos(a), rad * Math.sin(a));
        drawArrow(ctx, ox, oy, sx, sy, cols[i], 3, labs[i], false, i === 2);
      });
      return;
    }

    if (mode === 'walkthrough') {
      const vp = makeViewport(size.width, size.height, step === 0 ? 9.5 : 3.0);
      drawDarkGrid(ctx, vp, step === 0 ? 2 : 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);

      const w0: [number, number] = [1, Math.sqrt(3)];
      const w1: [number, number] = [-2, 0];
      const w2: [number, number] = [1, -Math.sqrt(3)];

      if (step === 0) {
        const [wx, wy] = worldToScreen(vp, -8, 0);
        drawAngleSector(ctx, ox, oy, 0, -Math.PI, true, 46, '#fbbf24', 0.15, 'θ = π');
        drawArrow(ctx, ox, oy, wx, wy, '#fb7185', 3.4, 'w = -8 (r=8)', false, true);
      } else if (step === 1) {
        ctx.save();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 10;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (step === 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(52,211,153,0.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawAngleSector(ctx, ox, oy, 0, -Math.PI / 3, true, 42, '#fbbf24', 0.16, 'π/3');
        const [x0, y0] = worldToScreen(vp, w0[0], w0[1]);
        drawArrow(ctx, ox, oy, x0, y0, '#34d399', 3.4, 'k=0: 1 + √3i', false, true);
      } else if (step === 3) {
        ctx.save();
        ctx.strokeStyle = 'rgba(52,211,153,0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        const [x0, y0] = worldToScreen(vp, w0[0], w0[1]);
        const [x1, y1] = worldToScreen(vp, w1[0], w1[1]);
        const [x2, y2] = worldToScreen(vp, w2[0], w2[1]);
        drawArrow(ctx, ox, oy, x0, y0, '#34d399', 2.8, '1 + √3i');
        drawArrow(ctx, ox, oy, x1, y1, '#fbbf24', 3.2, '-2 (180°)', false, true);
        drawArrow(ctx, ox, oy, x2, y2, '#22d3ee', 3.2, '1 - √3i', false, true);
      } else {
        const pts = [w0, w1, w2].map(([a, b]) => worldToScreen(vp, a, b));
        ctx.save();
        ctx.strokeStyle = 'rgba(167,139,250,0.4)';
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(167,139,250,0.16)';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#a78bfa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        pts.forEach(([sx, sy], i) => (i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawArrow(ctx, ox, oy, pts[0][0], pts[0][1], '#34d399', 2.8, '1+√3i');
        drawArrow(ctx, ox, oy, pts[1][0], pts[1][1], '#fbbf24', 2.8, '-2');
        drawArrow(ctx, ox, oy, pts[2][0], pts[2][1], '#22d3ee', 2.8, '1-√3i');
      }
      return;
    }

    // walkthrough2 (Stage 4: Test #2 Q10 unit circle power & Q2 z^3 = 27i)
    if (step <= 1) {
      const vp = makeViewport(size.width, size.height, 1.7);
      drawDarkGrid(ctx, vp, 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, 1 * vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const aBase = (5 * Math.PI) / 6;
      const aFin = (7 * Math.PI) / 6;
      drawAngleSector(ctx, ox, oy, 0, -aBase, true, 36, '#22d3ee', 0.14);
      const [bx, by] = worldToScreen(vp, Math.cos(aBase), Math.sin(aBase));
      drawArrow(ctx, ox, oy, bx, by, '#22d3ee', 2.8, 'z (150°)');
      if (step === 1) {
        const [fx, fy] = worldToScreen(vp, Math.cos(aFin), Math.sin(aFin));
        drawAngleSector(ctx, ox, oy, 0, -aFin, true, 52, '#a78bfa', 0.12, '210°');
        drawArrow(ctx, ox, oy, fx, fy, '#a78bfa', 3.4, 'z¹⁰⁷ = z⁵ (-√3/2 - i/2)', false, true);
      }
    } else {
      const vp = makeViewport(size.width, size.height, 4.4);
      drawDarkGrid(ctx, vp, 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const r3 = 3;
      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(ox, oy, r3 * vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const angs = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
      const pts = angs.map((a) => worldToScreen(vp, r3 * Math.cos(a), r3 * Math.sin(a)));
      if (step === 3) {
        ctx.save();
        ctx.fillStyle = 'rgba(167, 139, 250, 0.16)';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#a78bfa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        pts.forEach(([sx, sy], i) => (i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      drawArrow(ctx, ox, oy, pts[0][0], pts[0][1], '#34d399', 2.8, '3e^(iπ/6)');
      drawArrow(ctx, ox, oy, pts[1][0], pts[1][1], '#22d3ee', 2.8, '3e^(i5π/6)');
      drawArrow(ctx, ox, oy, pts[2][0], pts[2][1], '#fbbf24', 3.2, '-3i ✓', false, true);
    }
  }, [size, mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Polar Powers' : mode === 'walkthrough' ? 'Cube Roots of -8' : 'Test #2 Q10 & Q2'}
        items={hudItems}
      />
    </div>
  );
};

export const PolarRootsVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [tab, setTab] = useState<'demoivre' | 'roots'>('demoivre');
  const [r, setR] = useState(1.1);
  const [thetaDeg, setThetaDeg] = useState(40);
  const [nPow, setNPow] = useState(5);
  const [examQ4Mode, setExamQ4Mode] = useState(false);

  const [w, setW] = useState<{ a: number; b: number }>({ a: -2, b: 0 });
  const [rootN, setRootN] = useState(4);
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 370);

  const effectiveR = examQ4Mode ? 1 : r;
  const effectiveThetaDeg = examQ4Mode ? 60 : thetaDeg;
  const effectiveN = examQ4Mode ? 60 : nPow;

  const powers = useMemo(() => {
    const thetaRad = (effectiveThetaDeg * Math.PI) / 180;
    const list: { k: number; x: number; y: number; mag: number; angDeg: number }[] = [];
    const maxDraw = Math.min(effectiveN, 12);
    for (let k = 1; k <= maxDraw; k++) {
      const mag = Math.pow(effectiveR, k);
      const ang = k * thetaRad;
      list.push({
        k,
        x: mag * Math.cos(ang),
        y: mag * Math.sin(ang),
        mag,
        angDeg: ((k * effectiveThetaDeg) % 360 + 360) % 360,
      });
    }
    const finalMag = Math.pow(effectiveR, effectiveN);
    const finalAng = effectiveN * thetaRad;
    return {
      trail: list,
      final: {
        x: finalMag * Math.cos(finalAng),
        y: finalMag * Math.sin(finalAng),
        mag: finalMag,
        angDeg: ((effectiveN * effectiveThetaDeg) % 360 + 360) % 360,
      },
    };
  }, [effectiveR, effectiveThetaDeg, effectiveN]);

  const rootsInfo = useMemo(() => {
    const R = Math.hypot(w.a, w.b);
    const phi = Math.atan2(w.b, w.a);
    const rootMag = Math.pow(Math.max(R, 1e-6), 1 / rootN);
    const roots = [];
    for (let k = 0; k < rootN; k++) {
      const ang = (phi + 2 * Math.PI * k) / rootN;
      roots.push({
        k,
        x: rootMag * Math.cos(ang),
        y: rootMag * Math.sin(ang),
        angDeg: ((ang * 180) / Math.PI + 360) % 360,
      });
    }
    return { R, phi, phiDeg: ((phi * 180) / Math.PI + 360) % 360, rootMag, roots };
  }, [w, rootN]);

  const maxRange =
    tab === 'demoivre'
      ? Math.max(2.2, Math.min(6.5, powers.final.mag * 1.35))
      : Math.max(2.4, Math.min(5.2, Math.max(rootsInfo.R * 1.25, rootsInfo.rootMag * 1.55)));

  useEffect(() => {
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, maxRange);
    drawDarkGrid(ctx, vp, maxRange > 4.5 ? 2 : 1, 'Re', 'Im');
    const [ox, oy] = worldToScreen(vp, 0, 0);

    // Concentric rings
    [1, 2, 3].forEach((ringR) => {
      if (ringR < maxRange) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, ringR * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    if (tab === 'demoivre') {
      const thRad = (effectiveThetaDeg * Math.PI) / 180;
      if (thRad > 0.05) {
        drawAngleSector(ctx, ox, oy, 0, -thRad, true, Math.min(44, effectiveR * vp.scale * 0.7), '#22d3ee', 0.14, 'θ');
      }

      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      powers.trail.forEach((pt, idx) => {
        const [sx, sy] = worldToScreen(vp, pt.x, pt.y);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.restore();

      powers.trail.forEach((pt) => {
        const [sx, sy] = worldToScreen(vp, pt.x, pt.y);
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
      });

      const z1 = powers.trail[0];
      if (z1) {
        const [sx1, sy1] = worldToScreen(vp, z1.x, z1.y);
        drawArrow(ctx, ox, oy, sx1, sy1, '#22d3ee', 2.8, 'z');
      }
      const [fx, fy] = worldToScreen(vp, powers.final.x, powers.final.y);
      drawArrow(ctx, ox, oy, fx, fy, '#a78bfa', 3.4, `z^${effectiveN}`, false, true);
    } else {
      // Shaded angle sector for principal root angle phi/n
      const principalAng = rootsInfo.phi / rootN;
      if (Math.abs(principalAng) > 0.04) {
        drawAngleSector(
          ctx,
          ox,
          oy,
          0,
          -principalAng,
          principalAng >= 0,
          Math.min(42, rootsInfo.rootMag * vp.scale * 0.65),
          '#a78bfa',
          0.14,
          'θ/n'
        );
      }

      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ox, oy, rootsInfo.rootMag * vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (rootsInfo.roots.length >= 2) {
        ctx.save();
        ctx.fillStyle = 'rgba(167, 139, 250, 0.14)';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#a78bfa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        rootsInfo.roots.forEach((rt, idx) => {
          const [sx, sy] = worldToScreen(vp, rt.x, rt.y);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      const [wx, wy] = worldToScreen(vp, w.a, w.b);
      drawArrow(ctx, ox, oy, wx, wy, '#fb7185', 2.5, 'w', true);
      drawDraggableHandle(ctx, wx, wy, '#fb7185', dragging);

      rootsInfo.roots.forEach((rt) => {
        const [rx, ry] = worldToScreen(vp, rt.x, rt.y);
        drawArrow(ctx, ox, oy, rx, ry, '#34d399', 2.6, `z_${rt.k}`);
      });
    }
  }, [mode, size, tab, maxRange, effectiveThetaDeg, effectiveR, powers, effectiveN, rootsInfo, rootN, w, dragging]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedPolarCanvas mode={mode} step={walkthroughStep} />;
  }

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tab !== 'roots') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vp = makeViewport(size.width, size.height, maxRange);
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    setW({
      a: Number(Math.max(-4, Math.min(4, wx)).toFixed(2)),
      b: Number(Math.max(-4, Math.min(4, wy)).toFixed(2)),
    });
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Polar Explorer: De Moivre &amp; Regular Polygon Roots
          </span>
          <h3 className="text-base font-semibold text-white">
            Powers <MathTex tex={String.raw`z^n = r^n e^{in\theta}`} /> vs. <MathTex tex={String.raw`n`} />-th Roots{' '}
            <MathTex tex={String.raw`z^n = w`} />
          </h3>
        </div>
        <div className="flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('demoivre')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              tab === 'demoivre' ? 'bg-violet-500/20 text-violet-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Powers (De Moivre)
          </button>
          <button
            type="button"
            onClick={() => setTab('roots')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              tab === 'roots' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            n-th Roots Polygon
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div
          ref={containerRef}
          className="relative h-[370px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14] lg:col-span-7"
        >
          <canvas
            ref={canvasRef}
            className={`block h-full w-full ${tab === 'roots' ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`}
            onPointerDown={(e) => {
              if (tab !== 'roots') return;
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
            title={tab === 'demoivre' ? 'De Moivre Spin' : `${rootN}-Gon Roots`}
            items={
              tab === 'demoivre'
                ? [
                    { label: 'rⁿ', value: formatNum(powers.final.mag, 2), tone: 'violet' },
                    { label: 'nθ', value: `${formatNum(powers.final.angDeg, 0)}°`, tone: 'amber' },
                    { label: 'n', value: String(effectiveN), tone: 'cyan' },
                  ]
                : [
                    { label: '|w|', value: formatNum(rootsInfo.R, 2), tone: 'rose' },
                    { label: '|z_k|', value: formatNum(rootsInfo.rootMag, 2), tone: 'emerald' },
                    { label: 'Δθ', value: `${formatNum(360 / rootN, 1)}°`, tone: 'violet' },
                  ]
            }
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            {tab === 'demoivre'
              ? 'Dashed circles = r = 1, 2, 3'
              : 'Drag rose target w! Glowing polygon vertices = n-th roots'}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          {tab === 'demoivre' ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setExamQ4Mode((v) => !v)}
                className={`w-full rounded-lg border px-3 py-2 text-left font-medium transition ${
                  examQ4Mode
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                }`}
              >
                {examQ4Mode
                  ? '✓ Exam Q4 Active: (1/2 + (√3/2)i)^60 → click to return to sliders'
                  : 'Load Exam Q4 Preset: Evaluate (1/2 + (√3/2)i)^60'}
              </button>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Modulus r = |z|</span>
                  <span className="font-mono text-cyan-300">{formatNum(effectiveR, 2)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.4}
                  step={0.05}
                  disabled={examQ4Mode}
                  value={effectiveR}
                  onChange={(e) => setR(parseFloat(e.target.value))}
                  className="w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Argument θ</span>
                  <span className="font-mono text-cyan-300">{effectiveThetaDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  disabled={examQ4Mode}
                  value={effectiveThetaDeg}
                  onChange={(e) => setThetaDeg(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Power n</span>
                  <span className="font-mono text-violet-300">n = {effectiveN}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  disabled={examQ4Mode}
                  value={Math.min(12, effectiveN)}
                  onChange={(e) => setNPow(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </label>

              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                {examQ4Mode ? (
                  <MathTex
                    block
                    tex={String.raw`\left(\frac{1}{2} + \frac{\sqrt{3}}{2}i\right)^{60} = \left(e^{i\pi/3}\right)^{60} = e^{i20\pi} = 1`}
                  />
                ) : (
                  <MathTex
                    block
                    tex={String.raw`z^{${effectiveN}} = ${formatNum(powers.final.mag, 2)}\, e^{i(${formatNum(powers.final.angDeg, 0)}^\circ)} \approx ${formatNum(powers.final.x, 2)} ${powers.final.y >= 0 ? '+' : '-'} ${formatNum(Math.abs(powers.final.y), 2)}i`}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'w = -3.2', a: -3.2, b: 0 },
                  { label: 'w = -1', a: -1, b: 0 },
                  { label: 'w = 2i', a: 0, b: 2 },
                  { label: 'w = 1 + i', a: 1, b: 1 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setW({ a: p.a, b: p.b })}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-violet-400"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Root order n</span>
                  <span className="font-mono text-violet-300">n = {rootN}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={8}
                  step={1}
                  value={rootN}
                  onChange={(e) => setRootN(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </label>

              <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-900/80 p-3 text-[11px]">
                <div className="mb-1 text-slate-300">
                  <MathTex
                    tex={String.raw`|w| = ${formatNum(rootsInfo.R, 2)}, \quad |z_k| = ${formatNum(rootsInfo.rootMag, 2)}, \quad \Delta\theta = \frac{360^\circ}{${rootN}} = ${formatNum(360 / rootN, 1)}^\circ`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 font-mono text-emerald-300">
                  {rootsInfo.roots.map((rt) => (
                    <div key={rt.k}>
                      z_{rt.k} = {formatNum(rt.x, 2)} {rt.y >= 0 ? '+' : '-'} {formatNum(Math.abs(rt.y), 2)}i
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
            <strong>MATLAB Exam Trap:</strong> <code>abs(z)</code> = modulus <MathTex tex={String.raw`|z|`} /> ·{' '}
            <code>A&apos;</code> = <em>conjugate</em> transpose vs. <code>A.&apos;</code> = plain transpose!
          </div>
        </div>
      </div>
    </div>
  );
};
