import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MathTex } from '../components/MathTex';
import { DockedTelemetryBar } from '../components/CanvasHUD';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawAngleSector,
  drawArrow,
  drawDraggableHandle,
  drawRightAngleMarker,
  drawThemedGrid,
  formatNum,
  makeTightViewport,
  makeViewport,
  screenToWorld,
  setupHiDPICanvas,
  toFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

const GuidedDotCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 310);

  const headerInfo = useMemo(() => {
    if (mode === 'hook') {
      return { title: 'Dot Product Sign & Angle', right: 'u · v = ||u|| ||v|| cos θ' };
    }
    if (mode === 'walkthrough') {
      const labels = [
        'Step 1 of 5 · ||u|| = 1, ||v|| = 2√2',
        'Step 2 of 5 · u · v = +2 (Acute)',
        'Step 3 of 5 · cos θ = 1/√2, θ = 45°',
        'Step 4 of 5 · |u · v| = 2 ≤ 2√2',
        'Step 5 of 5 · d(u, v) = √5',
      ];
      return { title: labels[Math.max(0, Math.min(step, 4))], right: 'yz-plane' };
    }
    if (step <= 0) return { title: 'Step 1 of 4 · ||u|| = 2, ||v|| = 3, u · v = −2', right: 'Obtuse angle' };
    if (step === 1 || step === 2) return { title: `Step ${step + 1} of 4 · ||2u − v|| = √33`, right: 'Norm expansion' };
    return { title: 'Step 4 of 4 · Cube body diagonal (1, 1, 1)', right: 'θ ≈ 54.74°' };
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    if (mode === 'hook') {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, size.width, size.height);

      const third = size.width / 3;
      const cases = [
        {
          title: 'Acute (θ < 90°)',
          sub: 'u · v > 0',
          u: [1.5, 0],
          v: [1.1, 1.1],
          col: palette.secondary,
          ortho: false,
          ang: Math.PI / 4,
        },
        {
          title: 'Orthogonal (θ = 90°)',
          sub: 'u · v = 0',
          u: [1.5, 0],
          v: [0, 1.4],
          col: palette.secondary,
          ortho: true,
          ang: Math.PI / 2,
        },
        {
          title: 'Obtuse (θ > 90°)',
          sub: 'u · v < 0',
          u: [1.5, 0],
          v: [-1.1, 1.1],
          col: palette.secondary,
          ortho: false,
          ang: (3 * Math.PI) / 4,
        },
      ];
      const sc = Math.min(third / 3.6, size.height / 3.6);
      cases.forEach((c, idx) => {
        const cx = third * (idx + 0.5);
        const cy = size.height * 0.64;
        if (idx > 0) {
          ctx.strokeStyle = palette.border;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(third * idx, 18);
          ctx.lineTo(third * idx, size.height - 18);
          ctx.stroke();
        }
        const ux = cx + c.u[0] * sc;
        const uy = cy - c.u[1] * sc;
        const vx = cx + c.v[0] * sc;
        const vy = cy - c.v[1] * sc;

        drawAngleSector(ctx, cx, cy, 0, -c.ang, true, 34, c.col, 0.14, undefined, palette);
        if (c.ortho) {
          drawRightAngleMarker(ctx, cx, cy, ux - cx, uy - cy, vx - cx, vy - cy, 13, palette.secondary);
        }
        drawArrow(ctx, cx, cy, ux, uy, palette.tertiary, 2.8, 'u', false, false, palette);
        drawArrow(ctx, cx, cy, vx, vy, c.col, 2.8, 'v', false, false, palette);

        ctx.fillStyle = palette.text;
        ctx.font = '600 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.title, cx, 32);
        ctx.fillStyle = c.col;
        ctx.font = '700 12px ui-monospace, monospace';
        ctx.fillText(c.sub, cx, size.height - 20);
      });
      return;
    }

    if (mode === 'walkthrough') {
      const vp = makeViewport(size.width, size.height, 3.0);
      drawThemedGrid(ctx, vp, palette, 1, 'y', 'z');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const [ux, uy] = worldToScreen(vp, 0, 1);
      const [vx, vy] = worldToScreen(vp, 2, 2);

      if (step >= 4) {
        ctx.save();
        ctx.fillStyle = palette.secondaryFill;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ux, uy);
        ctx.lineTo(vx, vy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawArrow(ctx, vx, vy, ux, uy, palette.secondary, 2.8, 'u − v (d=√5)', true, false, palette);
      }

      if (step >= 2) {
        drawAngleSector(ctx, ox, oy, -Math.PI / 2, -Math.PI / 4, false, 44, palette.secondary, 0.16, '45°', palette);
      }

      drawArrow(ctx, ox, oy, vx, vy, palette.secondary, 3.0, 'v = (0, 2, 2)', false, false, palette);
      drawArrow(ctx, ox, oy, ux, uy, palette.tertiary, 3.0, 'u = (0, 0, 1)', false, false, palette);
      return;
    }

    // walkthrough2
    if (step <= 1) {
      const vp = makeViewport(size.width, size.height, 5.2);
      drawThemedGrid(ctx, vp, palette, 1);
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const uVec: [number, number] = [2, 0];
      const vVec: [number, number] = [-1, Math.sqrt(8)];
      const [ux, uy] = worldToScreen(vp, uVec[0], uVec[1]);
      const [vx, vy] = worldToScreen(vp, vVec[0], vVec[1]);
      const [twoUx, twoUy] = worldToScreen(vp, 4, 0);
      const [resX, resY] = worldToScreen(vp, 5, -Math.sqrt(8));

      drawAngleSector(ctx, ox, oy, 0, -Math.atan2(vVec[1], vVec[0]), true, 42, palette.secondary, 0.14, '109.5°', palette);
      drawArrow(ctx, ox, oy, twoUx, twoUy, palette.dashedRef, 2.2, '2u', true, false, palette);
      drawArrow(ctx, ox, oy, ux, uy, palette.tertiary, 3, 'u (||u||=2)', false, false, palette);
      drawArrow(ctx, ox, oy, vx, vy, palette.secondary, 3, 'v (||v||=3)', false, false, palette);
      if (step === 1) {
        drawArrow(ctx, ox, oy, resX, resY, palette.text, 3.2, '2u − v (√33)', false, false, palette);
      }
    } else {
      const vp = makeViewport(size.width, size.height, 2.2);
      drawThemedGrid(ctx, vp, palette, 1, 'x', 'z');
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
      ctx.strokeStyle = palette.axes;
      ctx.lineWidth = 1.4;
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
      drawArrow(ctx, ox, oy, ex, ey, palette.tertiary, 2.8, 'edge (1,0,0)', false, false, palette);
      drawArrow(ctx, ox, oy, dx, dy, palette.secondary, 3.2, 'd = (1,1,1) (54.7°)', false, false, palette);
    }
  }, [size, mode, step, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
        style={{ borderColor: palette.border }}
      >
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {headerInfo.title}
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            u
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            v
          </span>
          <span className="font-mono">{headerInfo.right}</span>
        </div>
      </div>
      <div ref={containerRef} className="h-[310px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

const DiscoveryDotCanvas: React.FC = () => {
  const palette = useCanvasPalette();
  const [angleDeg, setAngleDeg] = useState<number>(45);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 320);

  const uLen = 2.5;
  const vLen = 2.4;
  const rad = (angleDeg * Math.PI) / 180;
  const vx = vLen * Math.cos(rad);
  const vy = vLen * Math.sin(rad);
  const dot = uLen * vx;
  const isOrtho = Math.abs(angleDeg - 90) <= 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, 3.3);
    vp.cy = size.height * 0.64;
    drawThemedGrid(ctx, vp, palette, 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [ux, uy] = worldToScreen(vp, uLen, 0);
    const [vpx, vpy] = worldToScreen(vp, vx, vy);
    const [sx, sy] = worldToScreen(vp, vx, 0);

    const toneCol = palette.secondary;

    ctx.save();
    ctx.strokeStyle = palette.dashedRef;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(vpx, vpy);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.restore();

    if (!isOrtho && Math.abs(vx) > 0.12) {
      drawArrow(ctx, ox, oy, sx, sy, toneCol, 3.2, dot > 0 ? 'agrees (+)' : 'opposes (−)', true, false, palette);
    }

    drawAngleSector(ctx, ox, oy, 0, -rad, true, 42, toneCol, 0.16, `${angleDeg}°`, palette);
    if (isOrtho) {
      drawRightAngleMarker(ctx, ox, oy, ux - ox, uy - oy, vpx - ox, vpy - oy, 14, palette.secondary);
    }

    drawArrow(ctx, ox, oy, ux, uy, palette.tertiary, 3.0, 'u', false, false, palette);
    drawArrow(ctx, ox, oy, vpx, vpy, toneCol, 3.0, 'v', false, false, palette);
  }, [size, angleDeg, rad, vx, vy, dot, isOrtho, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
        style={{ borderColor: palette.border }}
      >
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            u
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            v
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px]" style={{ color: palette.textMuted }}>
          <span>θ = {angleDeg}°</span>
          <span style={{ color: palette.text }}>u · v = {isOrtho ? '0' : formatNum(dot, 2)}</span>
        </div>
      </div>
      <div ref={containerRef} className="h-[310px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs"
        style={{ borderColor: palette.border }}
      >
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: '45° Acute', deg: 45 },
            { label: '90° Orthogonal', deg: 90 },
            { label: '135° Obtuse', deg: 135 },
          ].map((p) => (
            <button
              key={p.deg}
              type="button"
              onClick={() => setAngleDeg(p.deg)}
              className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
              style={
                angleDeg === p.deg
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
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-[11px]" style={{ color: palette.textMuted }}>
          Sign of u · v flips exactly at θ = 90°.
        </span>
      </div>
    </div>
  );
};

export const DotProductVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [u, setU] = useState<{ x: number; y: number }>({ x: 2.0, y: 0.0 });
  const [v, setV] = useState<{ x: number; y: number }>({ x: -1.0, y: 2.83 });
  const [showCombo, setShowCombo] = useState(false);
  const [dragging, setDragging] = useState<'u' | 'v' | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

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

    const vp = makeTightViewport(
      size.width,
      size.height,
      [
        [0, 0],
        [u.x, u.y],
        [v.x, v.y],
        ...(showCombo ? [[stats.comboX, stats.comboY] as [number, number]] : []),
      ],
      { minRange: 3.4, maxRange: 6.2, padFactor: 1.18, padAbs: 0.6 }
    );
    drawThemedGrid(ctx, vp, palette, sandboxRange > 5 ? 2 : 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [ux, uy] = worldToScreen(vp, u.x, u.y);
    const [vx, vy] = worldToScreen(vp, v.x, v.y);

    if (stats.nu > 0.2 && stats.nv > 0.2) {
      const a1 = -Math.atan2(u.y, u.x);
      let diff = Math.atan2(v.y, v.x) - Math.atan2(u.y, u.x);
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;

      const arcCol = stats.isOrtho ? palette.secondary : stats.dot > 0 ? palette.ok : palette.err;
      drawAngleSector(ctx, ox, oy, a1, a1 - diff, diff > 0, 42, arcCol, 0.14, `${stats.thetaDeg.toFixed(0)}°`, palette);

      if (stats.isOrtho) {
        drawRightAngleMarker(ctx, ox, oy, ux - ox, uy - oy, vx - ox, vy - oy, 14, palette.secondary);
      }
    }

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 12);

    if (showCombo) {
      const [cx, cy] = worldToScreen(vp, stats.comboX, stats.comboY);
      drawArrow(ctx, ox, oy, cx, cy, palette.secondary, 2.6, undefined, true, false, palette);
      placer.addVectorLabel('2u − v', ox, oy, cx, cy, palette.secondary, { offset: 20 });
    }

    drawArrow(ctx, ox, oy, ux, uy, palette.primary, 3.0, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, vx, vy, palette.tertiary, 3.0, undefined, false, false, palette);
    drawDraggableHandle(ctx, ux, uy, palette.primary, dragging === 'u', palette);
    drawDraggableHandle(ctx, vx, vy, palette.tertiary, dragging === 'v', palette);

    placer.addVectorLabel('u', ox, oy, ux, uy, palette.primary, { offset: 20, normalSign: -1 });
    placer.addVectorLabel('v', ox, oy, vx, vy, palette.tertiary, { offset: 20, normalSign: 1 });
    placer.drawAll();
  }, [mode, size, sandboxRange, u, v, stats, showCombo, dragging, palette]);

  if (mode === 'discovery') {
    return <DiscoveryDotCanvas />;
  }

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
      x: Math.round(Math.max(-4, Math.min(4, wx)) * 4) / 4,
      y: Math.round(Math.max(-4, Math.min(4, wy)) * 4) / 4,
    };
    if (dragging === 'u') setU(clamped);
    else setV(clamped);
  };

  const csRatio = stats.prodNorms > 1e-6 ? Math.min(1, Math.abs(stats.dot) / stats.prodNorms) : 0;

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Dot Product & Cauchy–Schwarz Lab"
        badge={
          stats.isOrtho
            ? { text: 'ORTHOGONAL (90°)', tone: 'secondary' }
            : stats.dot > 0
            ? { text: 'ACUTE', tone: 'ok' }
            : { text: 'OBTUSE', tone: 'err' }
        }
        items={[
          { label: 'u·v', value: toFraction(stats.dot), tone: stats.dot >= 0 ? 'ok' : 'err' },
          { label: '||u||', value: formatNum(stats.nu, 2), tone: 'primary' },
          { label: '||v||', value: formatNum(stats.nv, 2), tone: 'tertiary' },
          { label: 'θ', value: `${stats.thetaDeg.toFixed(1)}°`, tone: 'secondary' },
        ]}
      />

      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-7" style={{ borderColor: palette.border }}>
          <div ref={containerRef} className="h-[360px] w-full" style={{ backgroundColor: palette.bg }}>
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
          </div>
          <div
            className="border-t px-3.5 py-1.5 text-[11px]"
            style={{
              backgroundColor: palette.badgeBg,
              borderColor: palette.border,
              color: palette.textMuted,
            }}
          >
            Drag tip of <strong style={{ color: palette.primary }}>u</strong> or{' '}
            <strong style={{ color: palette.tertiary }}>v</strong> directly on the grid (snaps to quarters).
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-3 border-t p-4 text-xs lg:col-span-5 lg:border-l lg:border-t-0"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
        >
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setU({ x: 2, y: 0 });
                setV({ x: -1, y: Number(Math.sqrt(8).toFixed(2)) });
                setShowCombo(true);
              }}
              className="w-full rounded-md border px-3 py-2 text-left font-medium transition"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.primary,
              }}
            >
              Load Preset: ||u|| = 2, ||v|| = 3, u·v = −2
            </button>

            <div
              className="rounded-lg border p-3"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              <MathTex
                block
                tex={String.raw`\mathbf{u}\cdot\mathbf{v} = (${toFraction(u.x)})(${toFraction(v.x)}) + (${toFraction(u.y)})(${toFraction(v.y)}) = ${toFraction(stats.dot)}`}
              />
            </div>

            <div
              className="space-y-1.5 rounded-lg border p-2.5"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              <div className="flex justify-between font-medium">
                <span>Cauchy–Schwarz Inequality</span>
                <span className="font-mono" style={{ color: palette.tertiary }}>
                  {formatNum(Math.abs(stats.dot), 2)} ≤ {formatNum(stats.prodNorms, 2)}
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: palette.grid }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(csRatio * 100).toFixed(1)}%`,
                    backgroundColor: palette.primary,
                  }}
                />
              </div>
              <p className="text-[11px]" style={{ color: palette.textMuted }}>
                Hits 100% equality iff <MathTex tex={String.raw`\mathbf{u}`} /> and{' '}
                <MathTex tex={String.raw`\mathbf{v}`} /> are parallel.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2 font-medium" style={{ color: palette.secondary }}>
              <input type="checkbox" checked={showCombo} onChange={(e) => setShowCombo(e.target.checked)} />
              Show <MathTex tex={String.raw`2\mathbf{u} - \mathbf{v}`} /> norm identity
            </label>
            {showCombo && (
              <div
                className="rounded-lg border p-2 text-[11px]"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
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
            className="rounded-md border px-3 py-1.5 font-medium transition"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.borderStrong,
              color: palette.text,
            }}
          >
            Snap Orthogonal (<MathTex tex={String.raw`\theta = 90^\circ`} />)
          </button>
        </div>
      </div>
    </div>
  );
};
