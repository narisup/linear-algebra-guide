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

const GuidedProjCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'u = w₁ + w₂', value: 'Unique split', tone: 'cyan' as const },
        { label: 'w₁ · w₂', value: '0 (90°)', tone: 'amber' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const steps = [
        [{ label: 'u', value: '(2,-1,3)', tone: 'cyan' as const }, { label: 'a', value: '(4,-1,2)', tone: 'amber' as const }],
        [{ label: 'Factor', value: '(u·a)/||a||² = 5/7', tone: 'emerald' as const }],
        [{ label: 'Shadow w₁', value: '(20/7, -5/7, 10/7)', tone: 'emerald' as const }],
        [{ label: 'Residual w₂', value: '(-6/7, -2/7, 11/7)', tone: 'rose' as const }],
        [{ label: 'Pythagoras', value: '75/7 + 23/7 = 14 ✓', tone: 'amber' as const }],
      ];
      return steps[Math.min(step, 4)];
    }
    return step <= 1
      ? [
          { label: 'Plane Dist', value: '|ax₀+by₀+cz₀+d|/||n||', tone: 'cyan' as const },
          { label: 'D', value: '6/7', tone: 'emerald' as const },
        ]
      : [
          { label: 'Test #2 Q15', value: 'Point to 3D Line', tone: 'cyan' as const },
          { label: '||w₂||', value: '√6 ≈ 2.45 ✓', tone: 'rose' as const },
        ];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const tilt = 0.28;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const rot = (x: number, y: number): [number, number] => [x * cosT - y * sinT, x * sinT + y * cosT];

    if (mode === 'walkthrough2' && step <= 1) {
      // Point P0 projected onto plane normal n
      const vp = makeViewport(size.width, size.height, 4.0);
      drawDarkGrid(ctx, vp, 1, 'plane', 'normal');
      const [lx1, ly1] = worldToScreen(vp, -4, -0.5);
      const [lx2, ly2] = worldToScreen(vp, 4, -0.5);
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx1, ly1);
      ctx.lineTo(lx2, ly2);
      ctx.stroke();
      ctx.restore();

      const [qx, qy] = worldToScreen(vp, -1.6, -0.5);
      const [fx, fy] = worldToScreen(vp, 1.4, -0.5);
      const [px, py] = worldToScreen(vp, 1.4, 2.2);

      // Shade right triangle
      ctx.save();
      ctx.fillStyle = 'rgba(52, 211, 153, 0.12)';
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(fx, fy);
      ctx.lineTo(px, py);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      drawRightAngleMarker(ctx, fx, fy, qx - fx, qy - fy, px - fx, py - fy, 14, '#fbbf24');
      drawArrow(ctx, qx, qy, px, py, '#22d3ee', 2.8, 'QP₀');
      drawArrow(ctx, fx, fy, px, py, '#fb7185', 3.2, 'D = ||proj_n(QP₀)||', true, true);
      return;
    }

    const aLen = Math.sqrt(21);
    const w1Len = 15 / aLen;
    const w2Len = Math.sqrt(23 / 7);

    const aPt = rot(aLen, 0);
    const w1Pt = rot(w1Len, 0);
    const uPt = rot(w1Len, w2Len);

    const vp = makeViewport(size.width, size.height, 4.0);
    vp.cx = size.width * 0.22;
    vp.cy = size.height * 0.72;

    drawDarkGrid(ctx, vp, 1, 'axis', '');
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [ax, ay] = worldToScreen(vp, aPt[0], aPt[1]);
    const [w1x, w1y] = worldToScreen(vp, w1Pt[0], w1Pt[1]);
    const [ux, uy] = worldToScreen(vp, uPt[0], uPt[1]);

    const [l1x, l1y] = worldToScreen(vp, -cosT * 6, -sinT * 6);
    const [l2x, l2y] = worldToScreen(vp, cosT * 8, sinT * 8);
    ctx.save();
    ctx.strokeStyle = 'rgba(251,191,36,0.32)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(l1x, l1y);
    ctx.lineTo(l2x, l2y);
    ctx.stroke();
    ctx.restore();

    if (mode === 'hook' || mode === 'walkthrough2' || step >= 2) {
      // Shade projection right triangle (0, w1, u)
      ctx.save();
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(w1x, w1y);
      ctx.lineTo(ux, uy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const uAng = Math.atan2(-(uy - oy), ux - ox);
      const aAng = Math.atan2(-(ay - oy), ax - ox);
      drawAngleSector(ctx, ox, oy, -aAng, -uAng, true, 42, '#22d3ee', 0.12, 'θ');
    }

    if (mode === 'hook' || mode === 'walkthrough2' || step >= 3) {
      drawRightAngleMarker(ctx, w1x, w1y, ox - w1x, oy - w1y, ux - w1x, uy - w1y, 14, '#fbbf24');
      drawArrow(
        ctx,
        w1x,
        w1y,
        ux,
        uy,
        '#fb7185',
        3,
        mode === 'walkthrough2' ? 'D = ||QP₀ - proj|| = √6' : mode === 'hook' ? 'w₂ (90° drop)' : 'w₂ = u - w₁',
        true,
        step === 3 || mode === 'walkthrough2'
      );
    }

    drawArrow(
      ctx,
      ox,
      oy,
      ax,
      ay,
      '#fbbf24',
      2.5,
      mode === 'walkthrough2' ? 'line dir d' : mode === 'hook' ? 'a (axis)' : 'a = (4,-1,2)'
    );

    if (mode === 'hook' || mode === 'walkthrough2' || step >= 2) {
      drawArrow(
        ctx,
        ox,
        oy,
        w1x,
        w1y,
        '#34d399',
        3.5,
        mode === 'walkthrough2' ? 'proj_d(QP₀)' : mode === 'hook' ? 'w₁ = proj_a(u)' : 'w₁ = (20/7,-5/7,10/7)',
        false,
        step === 2 || mode === 'hook'
      );
    }

    drawArrow(
      ctx,
      ox,
      oy,
      ux,
      uy,
      '#22d3ee',
      3.2,
      mode === 'walkthrough2' ? 'QP₀' : mode === 'hook' ? 'u' : 'u = (2,-1,3)'
    );
  }, [size, mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Projection Triangle' : mode === 'walkthrough' ? 'Anton §3.3 Ex. 5' : 'Test #2 Q15 Distance'}
        items={hudItems}
      />
    </div>
  );
};

export const ProjectionVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode: guidedMode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [mode, setMode] = useState<'proj' | 'dist'>('proj');

  const [u, setU] = useState<{ x: number; y: number }>({ x: 1.4, y: 2.9 });
  const [a, setA] = useState<{ x: number; y: number }>({ x: 3.1, y: 1.0 });
  const [draggingProj, setDraggingProj] = useState<'u' | 'a' | null>(null);

  const [lineA, setLineA] = useState(2);
  const [lineB, setLineB] = useState(1);
  const [lineC, setLineC] = useState(-3);
  const [p0, setP0] = useState<{ x: number; y: number }>({ x: 2.4, y: 2.2 });
  const [draggingP0, setDraggingP0] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 370);

  const projData = useMemo(() => {
    const aa = a.x * a.x + a.y * a.y || 1e-6;
    const ua = u.x * a.x + u.y * a.y;
    const coeff = ua / aa;
    const w1 = { x: coeff * a.x, y: coeff * a.y };
    const w2 = { x: u.x - w1.x, y: u.y - w1.y };
    const normU = Math.hypot(u.x, u.y) || 1;
    const normA = Math.sqrt(aa);
    const thetaDeg = (Math.acos(Math.max(-1, Math.min(1, ua / (normU * normA)))) * 180) / Math.PI;
    return { ua, aa, coeff, w1, w2, normW1: Math.hypot(w1.x, w1.y), normW2: Math.hypot(w2.x, w2.y), thetaDeg };
  }, [u, a]);

  const distData = useMemo(() => {
    const normN = Math.hypot(lineA, lineB) || 1;
    const signed = lineA * p0.x + lineB * p0.y + lineC;
    const dist = Math.abs(signed) / normN;
    const foot = {
      x: p0.x - (signed * lineA) / (normN * normN),
      y: p0.y - (signed * lineB) / (normN * normN),
    };
    return { normN, signed, dist, foot };
  }, [lineA, lineB, lineC, p0]);

  const sandboxRange = 4.2;

  useEffect(() => {
    if (guidedMode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, sandboxRange);
    drawDarkGrid(ctx, vp, 1);

    if (mode === 'proj') {
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const aNorm = Math.hypot(a.x, a.y) || 1;
      const dx = a.x / aNorm;
      const dy = a.y / aNorm;

      const [lx1, ly1] = worldToScreen(vp, -dx * 10, -dy * 10);
      const [lx2, ly2] = worldToScreen(vp, dx * 10, dy * 10);
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx1, ly1);
      ctx.lineTo(lx2, ly2);
      ctx.stroke();
      ctx.restore();

      const [ux, uy] = worldToScreen(vp, u.x, u.y);
      const [ax, ay] = worldToScreen(vp, a.x, a.y);
      const [w1x, w1y] = worldToScreen(vp, projData.w1.x, projData.w1.y);

      // Shade right triangle (0, w1, u)
      ctx.save();
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(w1x, w1y);
      ctx.lineTo(ux, uy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Smooth angle arc theta between u and a
      const angU = Math.atan2(u.y, u.x);
      const angA = Math.atan2(a.y, a.x);
      let dAng = angU - angA;
      while (dAng > Math.PI) dAng -= 2 * Math.PI;
      while (dAng < -Math.PI) dAng += 2 * Math.PI;
      drawAngleSector(ctx, ox, oy, -angA, -angA - dAng, dAng > 0, 38, '#22d3ee', 0.14, `${projData.thetaDeg.toFixed(0)}°`);

      drawRightAngleMarker(ctx, w1x, w1y, ox - w1x, oy - w1y, ux - w1x, uy - w1y, 13, '#fbbf24');
      drawArrow(ctx, w1x, w1y, ux, uy, '#fb7185', 2.8, 'w₂ = u - proj', true);
      drawArrow(ctx, ox, oy, ax, ay, '#fbbf24', 2.6, 'a');
      drawArrow(ctx, ox, oy, w1x, w1y, '#34d399', 3.5, 'w₁ = proj_a(u)', false, true);
      drawArrow(ctx, ox, oy, ux, uy, '#22d3ee', 3.1, 'u');

      drawDraggableHandle(ctx, ux, uy, '#22d3ee', draggingProj === 'u');
      drawDraggableHandle(ctx, ax, ay, '#fbbf24', draggingProj === 'a');
    } else {
      const pts: [number, number][] = [];
      if (Math.abs(lineB) > 1e-4) {
        pts.push([-8, (-lineC - lineA * -8) / lineB], [8, (-lineC - lineA * 8) / lineB]);
      } else {
        const xv = -lineC / (lineA || 1);
        pts.push([xv, -8], [xv, 8]);
      }
      const [x1, y1] = worldToScreen(vp, pts[0][0], pts[0][1]);
      const [x2, y2] = worldToScreen(vp, pts[1][0], pts[1][1]);
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      const [fx, fy] = worldToScreen(vp, distData.foot.x, distData.foot.y);
      const [px, py] = worldToScreen(vp, p0.x, p0.y);

      const nLen = Math.hypot(lineA, lineB) || 1;
      const [nx, ny] = worldToScreen(
        vp,
        distData.foot.x + (lineA / nLen) * 1.4,
        distData.foot.y + (lineB / nLen) * 1.4
      );
      drawArrow(ctx, fx, fy, nx, ny, '#34d399', 2.4, 'n̂');
      drawArrow(ctx, fx, fy, px, py, '#fb7185', 3, `D = ${formatNum(distData.dist, 2)}`, true, true);
      drawRightAngleMarker(ctx, fx, fy, x2 - x1, y2 - y1, px - fx, py - fy, 13, '#fbbf24');

      drawDraggableHandle(ctx, px, py, '#22d3ee', draggingP0);
      ctx.fillStyle = '#22d3ee';
      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillText('P₀', px + 12, py - 10);
    }
  }, [guidedMode, size, mode, u, a, projData, draggingProj, lineA, lineB, lineC, p0, distData, draggingP0]);

  if (guidedMode === 'hook' || guidedMode === 'walkthrough' || guidedMode === 'walkthrough2') {
    return <GuidedProjCanvas mode={guidedMode} step={walkthroughStep} />;
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const vp = makeViewport(size.width, size.height, sandboxRange);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (mode === 'proj') {
      const [ux, uy] = worldToScreen(vp, u.x, u.y);
      const [ax, ay] = worldToScreen(vp, a.x, a.y);
      setDraggingProj(Math.hypot(px - ux, py - uy) <= Math.hypot(px - ax, py - ay) ? 'u' : 'a');
    } else {
      setDraggingP0(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vp = makeViewport(size.width, size.height, sandboxRange);
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    const clamped = {
      x: Number(Math.max(-3.8, Math.min(3.8, wx)).toFixed(2)),
      y: Number(Math.max(-3.8, Math.min(3.8, wy)).toFixed(2)),
    };
    if (mode === 'proj' && draggingProj) {
      if (draggingProj === 'u') setU(clamped);
      else if (Math.hypot(clamped.x, clamped.y) > 0.3) setA(clamped);
    } else if (mode === 'dist' && draggingP0) {
      setP0(clamped);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Orthogonal Projection Splitter &amp; Distance Lab
          </span>
          <h3 className="text-base font-semibold text-white">
            Decompose <MathTex tex={String.raw`\mathbf{u} = \mathbf{w}_1 + \mathbf{w}_2`} /> or project onto a normal vector{' '}
            <MathTex tex={String.raw`\mathbf{n}`} />
          </h3>
        </div>
        <div className="flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('proj')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              mode === 'proj' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Projection Splitter
          </button>
          <button
            type="button"
            onClick={() => setMode('dist')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              mode === 'dist' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Point-to-Line/Plane Distance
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
            className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => {
              setDraggingProj(null);
              setDraggingP0(false);
              e.currentTarget.releasePointerCapture(e.pointerId);
            }}
          />
          <CanvasHUD
            title={mode === 'proj' ? 'Right Triangle Split' : 'Normal Projection'}
            items={
              mode === 'proj'
                ? [
                    { label: '||w₁||', value: formatNum(projData.normW1, 2), tone: 'emerald' },
                    { label: '||w₂||', value: formatNum(projData.normW2, 2), tone: 'rose' },
                    { label: 'w₁·w₂', value: '0', tone: 'amber' },
                  ]
                : [
                    { label: 'P₀', value: `(${formatNum(p0.x, 1)}, ${formatNum(p0.y, 1)})`, tone: 'cyan' },
                    { label: 'Dist D', value: formatNum(distData.dist, 3), tone: 'rose' },
                  ]
            }
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            {mode === 'proj'
              ? 'Drag u (cyan) or axis a (amber)'
              : 'Drag point P₀ (cyan) relative to the line'}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          {mode === 'proj' ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                <MathTex
                  block
                  tex={String.raw`\mathbf{w}_1 = \operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a} = \frac{${formatNum(projData.ua, 2)}}{${formatNum(projData.aa, 2)}}\mathbf{a} = \begin{bmatrix}${formatNum(projData.w1.x, 2)}\\${formatNum(projData.w1.y, 2)}\end{bmatrix}`}
                />
                <MathTex
                  block
                  tex={String.raw`\mathbf{w}_2 = \mathbf{u} - \mathbf{w}_1 = \begin{bmatrix}${formatNum(projData.w2.x, 2)}\\${formatNum(projData.w2.y, 2)}\end{bmatrix}`}
                />
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-200">
                <div>
                  Orthogonality check:{' '}
                  <MathTex
                    tex={String.raw`\mathbf{w}_1 \cdot \mathbf{w}_2 = ${formatNum(projData.w1.x * projData.w2.x + projData.w1.y * projData.w2.y, 3)} = 0`}
                  />
                </div>
                <div className="mt-1 text-[11px]">
                  Pythagoras:{' '}
                  <MathTex
                    tex={String.raw`\|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2 = ${formatNum(u.x * u.x + u.y * u.y, 2)} = \|\mathbf{u}\|^2`}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Notice: Scaling <MathTex tex={String.raw`\mathbf{a}`} /> longer or shorter does NOT change{' '}
                <MathTex tex={String.raw`\operatorname{proj}_{\mathbf{a}}(\mathbf{u})`} /> because the length cancels out!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-slate-400">a = {lineA}</span>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={1}
                    value={lineA}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (val !== 0 || lineB !== 0) setLineA(val);
                    }}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">b = {lineB}</span>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={1}
                    value={lineB}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (val !== 0 || lineA !== 0) setLineB(val);
                    }}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">c = {lineC}</span>
                  <input
                    type="range"
                    min={-5}
                    max={5}
                    step={1}
                    value={lineC}
                    onChange={(e) => setLineC(parseInt(e.target.value, 10))}
                    className="w-full"
                  />
                </label>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                <MathTex
                  block
                  tex={String.raw`D = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}} = \frac{|${formatNum(distData.signed, 2)}|}{\sqrt{${lineA * lineA + lineB * lineB}}} = ${formatNum(distData.dist, 3)}`}
                />
              </div>
              <p className="text-[11px] text-slate-300">
                In <MathTex tex={String.raw`\mathbb{R}^3`} />, the distance from{' '}
                <MathTex tex={String.raw`P_0(x_0, y_0, z_0)`} /> to plane{' '}
                <MathTex tex={String.raw`ax + by + cz + d = 0`} /> is the exact same normal projection:{' '}
                <MathTex tex={String.raw`D = \frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}`} />.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
