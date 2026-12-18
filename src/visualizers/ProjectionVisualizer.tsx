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
  toLatexFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

const GuidedProjCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 310);

  const headerTitle = useMemo(() => {
    if (mode === 'hook') return 'Orthogonal Projection · u = w₁ + w₂';
    if (mode === 'walkthrough') {
      const titles = [
        'Step 1 of 5 · u = (2, −1, 3), a = (4, −1, 2)',
        'Step 2 of 5 · (u · a) / ||a||² = 5/7',
        'Step 3 of 5 · w₁ = (20/7, −5/7, 10/7)',
        'Step 4 of 5 · w₂ = (−6/7, −2/7, 11/7)',
        'Step 5 of 5 · ||w₁||² + ||w₂||² = ||u||²',
      ];
      return titles[Math.max(0, Math.min(step, 4))];
    }
    if (step <= 0) return 'Step 1 of 4 · Point-to-plane distance D = 6/7';
    if (step === 1) return 'Step 2 of 4 · Parallel planes distance';
    if (step === 2) return 'Step 3 of 4 · Project QP₀ onto line direction d';
    return 'Step 4 of 4 · Perpendicular drop ||w₂|| = √6';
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
      const vp = makeViewport(size.width, size.height, 4.0);
      drawThemedGrid(ctx, vp, palette, 1, 'plane', 'normal');
      const [lx1, ly1] = worldToScreen(vp, -4, -0.5);
      const [lx2, ly2] = worldToScreen(vp, 4, -0.5);
      ctx.save();
      ctx.strokeStyle = palette.tertiary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx1, ly1);
      ctx.lineTo(lx2, ly2);
      ctx.stroke();
      ctx.restore();

      const [qx, qy] = worldToScreen(vp, -1.6, -0.5);
      const [fx, fy] = worldToScreen(vp, 1.4, -0.5);
      const [px, py] = worldToScreen(vp, 1.4, 2.2);

      ctx.save();
      ctx.fillStyle = palette.tertiaryFill;
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(fx, fy);
      ctx.lineTo(px, py);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      drawRightAngleMarker(ctx, fx, fy, qx - fx, qy - fy, px - fx, py - fy, 14, palette.secondary);
      drawArrow(ctx, qx, qy, px, py, palette.text, 2.8, 'QP₀', false, false, palette);
      drawArrow(ctx, fx, fy, px, py, palette.secondary, 3.0, 'D = ||proj_n(QP₀)||', true, false, palette);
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

    drawThemedGrid(ctx, vp, palette, 1, 'axis', '');
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [ax, ay] = worldToScreen(vp, aPt[0], aPt[1]);
    const [w1x, w1y] = worldToScreen(vp, w1Pt[0], w1Pt[1]);
    const [ux, uy] = worldToScreen(vp, uPt[0], uPt[1]);

    const [l1x, l1y] = worldToScreen(vp, -cosT * 6, -sinT * 6);
    const [l2x, l2y] = worldToScreen(vp, cosT * 8, sinT * 8);
    ctx.save();
    ctx.strokeStyle = palette.dashedRef;
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(l1x, l1y);
    ctx.lineTo(l2x, l2y);
    ctx.stroke();
    ctx.restore();

    // Angle theta revealed starting Step 2 (index 1) or in hook/walkthrough2
    if (mode === 'hook' || mode === 'walkthrough2' || step >= 1) {
      const uAng = Math.atan2(-(uy - oy), ux - ox);
      const aAng = Math.atan2(-(ay - oy), ax - ox);
      drawAngleSector(ctx, ox, oy, -aAng, -uAng, true, 40, palette.tertiary, 0.14, 'θ', palette);
    }

    // Shaded triangle revealed at Step 5 (index 4) or hook
    if (mode === 'hook' || (mode === 'walkthrough' && step >= 4) || (mode === 'walkthrough2' && step >= 3)) {
      ctx.save();
      ctx.fillStyle = palette.tertiaryFill;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(w1x, w1y);
      ctx.lineTo(ux, uy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Orthogonal residual w2 revealed at Step 4 (index 3) or hook or walkthrough2 Step 4 (index 3)
    if (mode === 'hook' || (mode === 'walkthrough' && step >= 3) || (mode === 'walkthrough2' && step >= 3)) {
      drawRightAngleMarker(ctx, w1x, w1y, ox - w1x, oy - w1y, ux - w1x, uy - w1y, 14, palette.secondary);
      drawArrow(
        ctx,
        w1x,
        w1y,
        ux,
        uy,
        palette.secondary,
        2.8,
        mode === 'walkthrough2' ? 'D = ||w₂|| = √6' : mode === 'hook' ? 'w₂ (90° drop)' : 'w₂ = u − w₁',
        true,
        false,
        palette
      );
    }

    drawArrow(
      ctx,
      ox,
      oy,
      ax,
      ay,
      palette.textMuted,
      2.6,
      mode === 'walkthrough2' ? 'line dir d' : mode === 'hook' ? 'a (axis)' : 'a = (4,−1,2)',
      false,
      false,
      palette
    );

    // Parallel shadow w1 revealed at Step 3 (index 2) or hook or walkthrough2 Step 3+ (index 2+)
    if (mode === 'hook' || step >= 2) {
      drawArrow(
        ctx,
        ox,
        oy,
        w1x,
        w1y,
        palette.tertiary,
        3.2,
        mode === 'walkthrough2' ? 'proj_d(QP₀)' : mode === 'hook' ? 'w₁ = proj_a(u)' : 'w₁ = (20/7,−5/7,10/7)',
        false,
        false,
        palette
      );
    }

    drawArrow(
      ctx,
      ox,
      oy,
      ux,
      uy,
      palette.text,
      3.0,
      mode === 'walkthrough2' ? 'QP₀' : mode === 'hook' ? 'u' : 'u = (2,−1,3)',
      false,
      false,
      palette
    );
  }, [size, mode, step, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
        style={{ borderColor: palette.border }}
      >
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {headerTitle}
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            w₁ (parallel)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            w₂ (90° drop)
          </span>
        </div>
      </div>
      <div ref={containerRef} className="h-[310px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

const DiscoveryProjCanvas: React.FC = () => {
  const palette = useCanvasPalette();
  const [preset, setPreset] = useState<'acute' | 'ortho' | 'obtuse'>('acute');
  const [scaleA, setScaleA] = useState<number>(1);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 320);

  const u = useMemo(
    () =>
      preset === 'acute'
        ? { x: 1.5, y: 2.8 }
        : preset === 'ortho'
        ? { x: -0.9, y: 2.7 }
        : { x: -2.4, y: 1.8 },
    [preset]
  );
  const a = useMemo(() => ({ x: 2.1 * scaleA, y: 0.7 * scaleA }), [scaleA]);

  const data = useMemo(() => {
    const aa = a.x * a.x + a.y * a.y || 1e-6;
    const ua = u.x * a.x + u.y * a.y;
    const coeff = ua / aa;
    const w1 = { x: coeff * a.x, y: coeff * a.y };
    const w2 = { x: u.x - w1.x, y: u.y - w1.y };
    return { w1, w2, normW1: Math.hypot(w1.x, w1.y), normW2: Math.hypot(w2.x, w2.y) };
  }, [u, a]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, 4.2);
    drawThemedGrid(ctx, vp, palette, 1);
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const aNorm = Math.hypot(a.x, a.y) || 1;
    const dx = a.x / aNorm;
    const dy = a.y / aNorm;

    const [lx1, ly1] = worldToScreen(vp, -dx * 10, -dy * 10);
    const [lx2, ly2] = worldToScreen(vp, dx * 10, dy * 10);
    ctx.save();
    ctx.strokeStyle = palette.dashedRef;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx1, ly1);
    ctx.lineTo(lx2, ly2);
    ctx.stroke();
    ctx.restore();

    const [ux, uy] = worldToScreen(vp, u.x, u.y);
    const [ax, ay] = worldToScreen(vp, a.x, a.y);
    const [w1x, w1y] = worldToScreen(vp, data.w1.x, data.w1.y);

    if (data.normW1 > 0.05) {
      ctx.save();
      ctx.fillStyle = palette.tertiaryFill;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(w1x, w1y);
      ctx.lineTo(ux, uy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (data.normW2 > 0.08) {
      drawRightAngleMarker(
        ctx,
        w1x,
        w1y,
        ox - w1x || dx * 20,
        oy - w1y || -dy * 20,
        ux - w1x,
        uy - w1y,
        13,
        palette.secondary
      );
    }
    drawArrow(ctx, w1x, w1y, ux, uy, palette.secondary, 2.8, 'w₂ (90° drop)', true, false, palette);
    drawArrow(ctx, ox, oy, ax, ay, palette.textMuted, 2.5, 'a', false, false, palette);
    if (data.normW1 > 0.05) {
      drawArrow(ctx, ox, oy, w1x, w1y, palette.tertiary, 3.2, 'w₁ (shadow)', false, false, palette);
    }
    drawArrow(ctx, ox, oy, ux, uy, palette.text, 3.0, 'u', false, false, palette);
  }, [size, u, a, data, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
        style={{ borderColor: palette.border }}
      >
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            w₁ (shadow)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            w₂ (90° drop)
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px]" style={{ color: palette.textMuted }}>
          <span>||w₁|| = {formatNum(data.normW1, 2)}</span>
          <span>||w₂|| = {formatNum(data.normW2, 2)}</span>
          <span>w₁ · w₂ = 0</span>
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
          {(
            [
              { id: 'acute', label: 'Acute Shadow' },
              { id: 'ortho', label: '90° (Zero Shadow)' },
              { id: 'obtuse', label: 'Obtuse (Flipped)' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
              style={
                preset === p.id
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
        <button
          type="button"
          onClick={() => setScaleA((s) => (s > 1.2 ? 0.7 : 1.55))}
          className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.borderStrong,
            color: palette.secondary,
          }}
        >
          Stretch / Shrink a (Watch w₁ stay fixed)
        </button>
      </div>
    </div>
  );
};

export const ProjectionVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode: guidedMode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [mode, setMode] = useState<'proj' | 'dist'>('proj');

  const [u, setU] = useState<{ x: number; y: number }>({ x: 1.5, y: 3.0 });
  const [a, setA] = useState<{ x: number; y: number }>({ x: 3.0, y: 1.0 });
  const [draggingProj, setDraggingProj] = useState<'u' | 'a' | null>(null);

  const [lineA, setLineA] = useState(2);
  const [lineB, setLineB] = useState(1);
  const [lineC, setLineC] = useState(-3);
  const [p0, setP0] = useState<{ x: number; y: number }>({ x: 2.5, y: 2.0 });
  const [draggingP0, setDraggingP0] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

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

    const vp = makeTightViewport(
      size.width,
      size.height,
      mode === 'proj'
        ? [
            [0, 0],
            [u.x, u.y],
            [a.x, a.y],
            [projData.w1.x, projData.w1.y],
          ]
        : [
            [0, 0],
            [p0.x, p0.y],
            [distData.foot.x, distData.foot.y],
          ],
      { minRange: 3.4, maxRange: 4.8, padFactor: 1.16, padAbs: 0.6 }
    );
    drawThemedGrid(ctx, vp, palette, 1);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);

    if (mode === 'proj') {
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const aNorm = Math.hypot(a.x, a.y) || 1;
      const dx = a.x / aNorm;
      const dy = a.y / aNorm;

      const [lx1, ly1] = worldToScreen(vp, -dx * 10, -dy * 10);
      const [lx2, ly2] = worldToScreen(vp, dx * 10, dy * 10);
      ctx.save();
      ctx.strokeStyle = palette.dashedRef;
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

      ctx.save();
      ctx.fillStyle = palette.okFill;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(w1x, w1y);
      ctx.lineTo(ux, uy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const angU = Math.atan2(u.y, u.x);
      const angA = Math.atan2(a.y, a.x);
      let dAng = angU - angA;
      while (dAng > Math.PI) dAng -= 2 * Math.PI;
      while (dAng < -Math.PI) dAng += 2 * Math.PI;
      drawAngleSector(ctx, ox, oy, -angA, -angA - dAng, dAng > 0, 38, palette.tertiary, 0.14, `${projData.thetaDeg.toFixed(0)}°`, palette);

      drawRightAngleMarker(ctx, w1x, w1y, ox - w1x, oy - w1y, ux - w1x, uy - w1y, 13, palette.secondary);
      drawArrow(ctx, w1x, w1y, ux, uy, palette.primary, 2.8, undefined, true, false, palette);
      drawArrow(ctx, ox, oy, ax, ay, palette.secondary, 2.6, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, w1x, w1y, palette.ok, 3.2, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, ux, uy, palette.tertiary, 3.0, undefined, false, false, palette);

      drawDraggableHandle(ctx, ux, uy, palette.tertiary, draggingProj === 'u', palette);
      drawDraggableHandle(ctx, ax, ay, palette.secondary, draggingProj === 'a', palette);

      placer.addObstacle(ox, oy, 12);
      placer.addVectorLabel('u', ox, oy, ux, uy, palette.tertiary, { offset: 20 });
      placer.addVectorLabel('a', ox, oy, ax, ay, palette.secondary, { offset: 20, normalSign: 1 });
      placer.addVectorLabel('w₁ = proj_a(u)', ox, oy, w1x, w1y, palette.ok, { offset: 22, normalSign: -1 });
      placer.addPointLabel('w₂ = u − proj', (w1x + ux) / 2, (w1y + uy) / 2, palette.primary, 24, 0, 6);
      placer.drawAll();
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
      ctx.strokeStyle = palette.secondary;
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
      drawArrow(ctx, fx, fy, nx, ny, palette.ok, 2.4, undefined, false, false, palette);
      drawArrow(ctx, fx, fy, px, py, palette.primary, 2.8, undefined, true, false, palette);
      drawRightAngleMarker(ctx, fx, fy, x2 - x1, y2 - y1, px - fx, py - fy, 13, palette.secondary);

      drawDraggableHandle(ctx, px, py, palette.tertiary, draggingP0, palette);
      placer.addVectorLabel('n̂', fx, fy, nx, ny, palette.ok, { offset: 18 });
      placer.addPointLabel(`D = ${formatNum(distData.dist, 2)}`, (fx + px) / 2, (fy + py) / 2, palette.primary, 26, 0, 6);
      placer.addPointLabel('P₀', px, py, palette.tertiary, 18, -14, 14);
      placer.drawAll();
    }
  }, [guidedMode, size, mode, u, a, projData, draggingProj, lineA, lineB, lineC, p0, distData, draggingP0, palette]);

  if (guidedMode === 'discovery') {
    return <DiscoveryProjCanvas />;
  }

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
      x: Math.round(Math.max(-3.8, Math.min(3.8, wx)) * 4) / 4,
      y: Math.round(Math.max(-3.8, Math.min(3.8, wy)) * 4) / 4,
    };
    if (mode === 'proj' && draggingProj) {
      if (draggingProj === 'u') setU(clamped);
      else if (Math.hypot(clamped.x, clamped.y) > 0.3) setA(clamped);
    } else if (mode === 'dist' && draggingP0) {
      setP0(clamped);
    }
  };

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={mode === 'proj' ? 'Projection Splitter Lab' : 'Point-to-Line/Plane Distance Lab'}
        items={
          mode === 'proj'
            ? [
                { label: '||w₁||', value: formatNum(projData.normW1, 2), tone: 'ok' },
                { label: '||w₂||', value: formatNum(projData.normW2, 2), tone: 'primary' },
                { label: 'w₁·w₂', value: '0', tone: 'secondary' },
              ]
            : [
                { label: 'P₀', value: `(${toFraction(p0.x)}, ${toFraction(p0.y)})`, tone: 'tertiary' },
                { label: 'Dist D', value: formatNum(distData.dist, 3), tone: 'primary' },
              ]
        }
        rightSlot={
          <div className="flex gap-1">
            {(
              [
                { id: 'proj', label: 'Projection' },
                { id: 'dist', label: 'Distance' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id)}
                className="rounded border px-2 py-0.5 text-[10px] font-semibold transition"
                style={
                  mode === t.id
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
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div ref={containerRef} className="h-[360px] w-full" style={{ backgroundColor: palette.bg }}>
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
          </div>
          <div
            className="border-t px-3.5 py-1.5 text-[11px]"
            style={{
              backgroundColor: palette.badgeBg,
              borderColor: palette.border,
              color: palette.textMuted,
            }}
          >
            {mode === 'proj'
              ? 'Drag u or axis a directly on the coordinate plane.'
              : 'Drag point P₀ relative to the line.'}
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-3 border-t p-4 text-xs lg:col-span-5 lg:border-l lg:border-t-0"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
        >
          {mode === 'proj' ? (
            <div className="space-y-3">
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <MathTex
                  block
                  tex={String.raw`\mathbf{w}_1 = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a} = \frac{${toLatexFraction(projData.ua)}}{${toLatexFraction(projData.aa)}}\mathbf{a} = \begin{bmatrix}${toLatexFraction(projData.w1.x)}\\${toLatexFraction(projData.w1.y)}\end{bmatrix}`}
                />
                <MathTex
                  block
                  tex={String.raw`\mathbf{w}_2 = \mathbf{u} - \mathbf{w}_1 = \begin{bmatrix}${toLatexFraction(projData.w2.x)}\\${toLatexFraction(projData.w2.y)}\end{bmatrix}`}
                />
              </div>
              <div
                className="rounded-lg border p-2.5"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <div>
                  Orthogonality check:{' '}
                  <MathTex
                    tex={String.raw`\mathbf{w}_1 \cdot \mathbf{w}_2 = ${formatNum(projData.w1.x * projData.w2.x + projData.w1.y * projData.w2.y, 3)} = 0`}
                  />
                </div>
                <div className="mt-1 text-[11px]" style={{ color: palette.textMuted }}>
                  Pythagoras:{' '}
                  <MathTex
                    tex={String.raw`\|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2 = ${toLatexFraction(u.x * u.x + u.y * u.y)} = \|\mathbf{u}\|^2`}
                  />
                </div>
              </div>
              <p className="text-[11px]" style={{ color: palette.textMuted }}>
                Scaling <MathTex tex={String.raw`\mathbf{a}`} /> longer or shorter does not change{' '}
                <MathTex tex={String.raw`\operatorname{proj}_{\mathbf{a}}(\mathbf{u})`} /> because its length cancels out.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span style={{ color: palette.textMuted }}>a = {lineA}</span>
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
                  <span style={{ color: palette.textMuted }}>b = {lineB}</span>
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
                  <span style={{ color: palette.textMuted }}>c = {lineC}</span>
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
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <MathTex
                  block
                  tex={String.raw`D = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}} = \frac{|${toLatexFraction(distData.signed)}|}{\sqrt{${lineA * lineA + lineB * lineB}}} = ${formatNum(distData.dist, 3)}`}
                />
              </div>
              <p className="text-[11px]" style={{ color: palette.textMuted }}>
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
