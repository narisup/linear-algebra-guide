import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawAngleSector,
  drawArrow,
  drawDraggableHandle,
  drawPillLabel,
  drawThemedGrid,
  formatNum,
  makeTightViewport,
  screenToWorld,
  setupHiDPICanvas,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

const GuidedPolarView: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 340);

  // Synced 1-to-1 with Lesson A.2 Example 1 & Example 2 (0..2 = Part A, 3 = Part B)
  const hudItems = useMemo<TelemetryItem[]>(() => {
    if (mode === 'hook') {
      return [
        { label: 'z', value: 'r∠45°', tone: 'tertiary' },
        { label: 'z²', value: 'r²∠90°', tone: 'ok' },
        { label: 'z³', value: 'r³∠135°', tone: 'secondary' },
      ];
    }
    if (mode === 'walkthrough') {
      const steps: TelemetryItem[][] = [
        [{ label: 'Target', value: 'w = −8 (r = 8, θ = π)', tone: 'err' }],
        [
          { label: 'Root Radius', value: '∛8 = 2', tone: 'ok' },
          { label: 'Spacing', value: '120°', tone: 'secondary' },
        ],
        [{ label: 'Principal k = 0', value: '2e^(iπ/3) = 1 + √3i', tone: 'ok' }],
        [{ label: 'Roots', value: '1 ± √3i, −2', tone: 'tertiary' }],
        [{ label: 'Geometry', value: 'Equilateral Δ on r = 2', tone: 'primary' }],
      ];
      return steps[Math.min(step, 4)];
    }
    if (step <= 2) {
      return [
        { label: 'Base', value: 'e^(i5π/6) (150°)', tone: 'tertiary' },
        {
          label: 'n = 107',
          value: step === 0 ? 'r = 1, θ = 5π/6' : '535 ≡ 7 (mod 12) → 7π/6',
          tone: 'secondary',
        },
        {
          label: 'Result',
          value: step >= 2 ? '−√3/2 − i/2' : 'QIII (210°)',
          tone: 'primary',
        },
      ];
    }
    return [
      { label: 'Solve', value: 'z³ = 27i (90°)', tone: 'err' },
      { label: 'Radius', value: '∛27 = 3', tone: 'ok' },
      { label: 'Angles', value: '30°, 150°, 270° (−3i)', tone: 'secondary' },
    ];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    if (mode === 'hook') {
      const vp = makeTightViewport(size.width, size.height, 2.5);
      drawThemedGrid(ctx, vp, palette, 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);

      [1, 1.4, 1.85].forEach((rr) => {
        ctx.save();
        ctx.strokeStyle = palette.grid;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, rr * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      drawAngleSector(ctx, ox, oy, 0, -Math.PI / 4, true, 42, palette.tertiary, 0.14, 'θ', palette);
      drawAngleSector(ctx, ox, oy, -Math.PI / 4, -(3 * Math.PI) / 4, true, 58, palette.secondary, 0.12, undefined, palette);
      const label3ThetaAng = -(114 * Math.PI) / 180;
      drawPillLabel(
        ctx,
        '3θ',
        ox + Math.cos(label3ThetaAng) * 76,
        oy + Math.sin(label3ThetaAng) * 76,
        palette.secondary,
        vp.width,
        vp.height,
        palette
      );

      const angs = [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];
      const cols = [palette.tertiary, palette.ok, palette.secondary];
      const labs = ['z (45°)', 'z² (90°)', 'z³ (135°)'];
      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      angs.forEach((a, i) => {
        const rad = 1.0 + i * 0.42;
        const [sx, sy] = worldToScreen(vp, rad * Math.cos(a), rad * Math.sin(a));
        drawArrow(ctx, ox, oy, sx, sy, cols[i], 3, undefined, false, false, palette);
        placer.addVectorLabel(labs[i], ox, oy, sx, sy, cols[i]);
      });
      placer.drawAll();
      return;
    }

    if (mode === 'walkthrough') {
      const vp = makeTightViewport(size.width, size.height, step === 0 ? 9.2 : 3.0);
      drawThemedGrid(ctx, vp, palette, step === 0 ? 2 : 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);

      const w0: [number, number] = [1, Math.sqrt(3)];
      const w1: [number, number] = [-2, 0];
      const w2: [number, number] = [1, -Math.sqrt(3)];

      if (step === 0) {
        const [wx, wy] = worldToScreen(vp, -8, 0);
        drawAngleSector(ctx, ox, oy, 0, -Math.PI, true, 46, palette.secondary, 0.15, 'θ = π', palette);
        drawArrow(ctx, ox, oy, wx, wy, palette.err, 3.4, undefined, false, false, palette);
        placer.addVectorLabel('w = −8 (r = 8)', ox, oy, wx, wy, palette.err);
      } else if (step === 1) {
        ctx.save();
        ctx.strokeStyle = palette.ok;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        placer.addPointLabel('Circle r = ∛8 = 2', ox, oy - 2 * vp.scale, palette.ok, 0, -14, 4);
      } else if (step === 2) {
        ctx.save();
        ctx.strokeStyle = palette.ok;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawAngleSector(ctx, ox, oy, 0, -Math.PI / 3, true, 42, palette.secondary, 0.16, 'π/3', palette);
        const [x0, y0] = worldToScreen(vp, w0[0], w0[1]);
        drawArrow(ctx, ox, oy, x0, y0, palette.ok, 3.4, undefined, false, false, palette);
        placer.addVectorLabel('k = 0: 1 + √3i', ox, oy, x0, y0, palette.ok);
      } else if (step === 3) {
        ctx.save();
        ctx.strokeStyle = palette.ok;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        const [x0, y0] = worldToScreen(vp, w0[0], w0[1]);
        const [x1, y1] = worldToScreen(vp, w1[0], w1[1]);
        const [x2, y2] = worldToScreen(vp, w2[0], w2[1]);
        drawArrow(ctx, ox, oy, x0, y0, palette.ok, 2.8, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, x1, y1, palette.secondary, 3.2, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, x2, y2, palette.tertiary, 3.2, undefined, false, false, palette);
        placer.addVectorLabel('1 + √3i', ox, oy, x0, y0, palette.ok);
        placer.addVectorLabel('−2 (180°)', ox, oy, x1, y1, palette.secondary);
        placer.addVectorLabel('1 − √3i', ox, oy, x2, y2, palette.tertiary);
      } else {
        const pts = [w0, w1, w2].map(([a, b]) => worldToScreen(vp, a, b));
        ctx.save();
        ctx.strokeStyle = palette.axes;
        ctx.beginPath();
        ctx.arc(ox, oy, 2 * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = palette.primaryFill;
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        pts.forEach(([sx, sy], i) => (i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawArrow(ctx, ox, oy, pts[0][0], pts[0][1], palette.ok, 2.8, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, pts[1][0], pts[1][1], palette.secondary, 2.8, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, pts[2][0], pts[2][1], palette.tertiary, 2.8, undefined, false, false, palette);
        placer.addVectorLabel('1 + √3i', ox, oy, pts[0][0], pts[0][1], palette.ok);
        placer.addVectorLabel('−2', ox, oy, pts[1][0], pts[1][1], palette.secondary);
        placer.addVectorLabel('1 − √3i', ox, oy, pts[2][0], pts[2][1], palette.tertiary);
      }
      placer.drawAll();
      return;
    }

    // walkthrough2: Steps 0..2 = Part A (-√3/2 + i/2)^107, Step 3 = Part B (z^3 = 27i)
    if (step <= 2) {
      const vp = makeTightViewport(size.width, size.height, 1.65);
      drawThemedGrid(ctx, vp, palette, 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      ctx.save();
      ctx.strokeStyle = palette.primary;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, 1 * vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const aBase = (5 * Math.PI) / 6;
      const aFin = (7 * Math.PI) / 6;
      drawAngleSector(ctx, ox, oy, 0, -aBase, true, 36, palette.tertiary, 0.14, '150°', palette);
      const [bx, by] = worldToScreen(vp, Math.cos(aBase), Math.sin(aBase));
      drawArrow(ctx, ox, oy, bx, by, palette.tertiary, 2.8, undefined, false, false, palette);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('z (5π/6)', ox, oy, bx, by, palette.tertiary);

      if (step >= 1) {
        const [fx, fy] = worldToScreen(vp, Math.cos(aFin), Math.sin(aFin));
        drawAngleSector(ctx, ox, oy, 0, -aFin, true, 52, palette.primary, 0.12, '210°', palette);
        drawArrow(ctx, ox, oy, fx, fy, palette.primary, 3.4, undefined, false, false, palette);
        placer.addVectorLabel(
          step === 2 ? '−√3/2 − i/2' : 'e^(i 7π/6)',
          ox,
          oy,
          fx,
          fy,
          palette.primary
        );
      }
      placer.drawAll();
    } else {
      const vp = makeTightViewport(size.width, size.height, 4.2);
      drawThemedGrid(ctx, vp, palette, 1, 'Re', 'Im');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const r3 = 3;
      ctx.save();
      ctx.strokeStyle = palette.ok;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(ox, oy, r3 * vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const angs = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
      const pts = angs.map((a) => worldToScreen(vp, r3 * Math.cos(a), r3 * Math.sin(a)));

      ctx.save();
      ctx.fillStyle = palette.primaryFill;
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach(([sx, sy], i) => (i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawArrow(ctx, ox, oy, pts[0][0], pts[0][1], palette.ok, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, pts[1][0], pts[1][1], palette.tertiary, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, pts[2][0], pts[2][1], palette.secondary, 3.2, undefined, false, false, palette);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('3e^(iπ/6)', ox, oy, pts[0][0], pts[0][1], palette.ok);
      placer.addVectorLabel('3e^(i5π/6) (QII)', ox, oy, pts[1][0], pts[1][1], palette.tertiary);
      placer.addVectorLabel('−3i (270°)', ox, oy, pts[2][0], pts[2][1], palette.secondary);
      placer.drawAll();
    }
  }, [size, mode, step, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={mode === 'hook' ? 'Polar Powers' : mode === 'walkthrough' ? 'Cube Roots of −8' : 'High Powers & Roots'}
        items={hudItems}
      />
      <div ref={containerRef} className="h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

export const PolarRootsVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [tab, setTab] = useState<'demoivre' | 'roots'>('demoivre');
  const [r, setR] = useState(1.1);
  const [thetaDeg, setThetaDeg] = useState(40);
  const [nPow, setNPow] = useState(5);
  const [unitPowerPreset, setUnitPowerPreset] = useState(false);

  const [w, setW] = useState<{ a: number; b: number }>({ a: -2, b: 0 });
  const [rootN, setRootN] = useState(4);
  const [dragging, setDragging] = useState(false);
  const [playingSpiral, setPlayingSpiral] = useState(false);
  const [spiralK, setSpiralK] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 350);

  const effectiveR = unitPowerPreset ? 1 : r;
  const effectiveThetaDeg = unitPowerPreset ? 60 : thetaDeg;
  const effectiveN = unitPowerPreset ? 60 : nPow;
  const maxAnimSteps = Math.min(effectiveN, 12);

  // Stop spiral playback if leaving sandbox/demoivre
  useEffect(() => {
    if (mode !== 'sandbox' || tab !== 'demoivre') {
      setPlayingSpiral(false);
      setSpiralK(null);
    }
  }, [mode, tab]);

  useEffect(() => {
    if (!playingSpiral) return;
    const targetEnd = Math.max(1, maxAnimSteps);
    if (targetEnd <= 1) {
      setPlayingSpiral(false);
      setSpiralK(null);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    // ~2.2 power steps per second (~450ms per step)
    const STEPS_PER_SEC = 2.2;
    let cur = spiralK !== null && spiralK < targetEnd - 0.01 ? spiralK : 1;
    setSpiralK(cur);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      cur = Math.min(targetEnd, cur + dt * STEPS_PER_SEC);
      setSpiralK(cur);
      if (cur >= targetEnd) {
        setPlayingSpiral(false);
        setSpiralK(null);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingSpiral, maxAnimSteps]);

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

  const vp = useMemo(() => {
    if (tab === 'demoivre') {
      const pts: Array<[number, number]> = [[0, 0], [powers.final.x, powers.final.y]];
      powers.trail.forEach((pt) => pts.push([pt.x, pt.y]));
      return makeTightViewport(size.width, size.height, pts, { minRange: 2.2, maxRange: 6.4, padFactor: 1.2, padAbs: 0.5 });
    }
    const pts: Array<[number, number]> = [[0, 0], [w.a, w.b]];
    rootsInfo.roots.forEach((rt) => pts.push([rt.x, rt.y]));
    return makeTightViewport(size.width, size.height, pts, { minRange: 2.4, maxRange: 5.2, padFactor: 1.2, padAbs: 0.6 });
  }, [size.width, size.height, tab, powers, w, rootsInfo]);

  useEffect(() => {
    if (mode !== 'sandbox' && mode !== 'discovery') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const maxHalf = vp.width / (2 * vp.scale);
    drawThemedGrid(ctx, vp, palette, maxHalf > 4.5 ? 2 : 1, 'Re', 'Im');
    const [ox, oy] = worldToScreen(vp, 0, 0);

    [1, 2, 3].forEach((ringR) => {
      if (ringR < maxHalf) {
        ctx.save();
        ctx.strokeStyle = palette.grid;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ox, oy, ringR * vp.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);

    if (tab === 'demoivre') {
      const thRad = (effectiveThetaDeg * Math.PI) / 180;
      const isAnimating = spiralK !== null;
      const animT = isAnimating ? Math.max(1, Math.min(maxAnimSteps, spiralK)) : maxAnimSteps;
      const wholeCount = Math.floor(animT);
      const frac = animT - wholeCount;

      if (thRad > 0.05) {
        drawAngleSector(
          ctx,
          ox,
          oy,
          0,
          -thRad,
          true,
          Math.min(44, effectiveR * vp.scale * 0.7),
          palette.tertiary,
          0.14,
          'θ',
          palette
        );
      }

      // Compute active tip for animation (smoothly follows spiral r^t ∠ tθ)
      const tipMag = isAnimating ? Math.pow(effectiveR, animT) : powers.final.mag;
      const tipAng = isAnimating ? animT * thRad : effectiveN * thRad;
      const tipX = isAnimating ? tipMag * Math.cos(tipAng) : powers.final.x;
      const tipY = isAnimating ? tipMag * Math.sin(tipAng) : powers.final.y;

      ctx.save();
      ctx.strokeStyle = palette.secondary;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const visiblePts = powers.trail.slice(0, wholeCount);
      visiblePts.forEach((pt, idx) => {
        const [sx, sy] = worldToScreen(vp, pt.x, pt.y);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      if (isAnimating && frac > 1e-3 && visiblePts.length > 0) {
        const [tx, ty] = worldToScreen(vp, tipX, tipY);
        ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.restore();

      visiblePts.forEach((pt) => {
        const [sx, sy] = worldToScreen(vp, pt.x, pt.y);
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fillStyle = palette.secondary;
        ctx.fill();
      });

      const z1 = powers.trail[0];
      if (z1) {
        const [sx1, sy1] = worldToScreen(vp, z1.x, z1.y);
        drawArrow(ctx, ox, oy, sx1, sy1, palette.tertiary, 2.8, undefined, false, false, palette);
        placer.addVectorLabel('z', ox, oy, sx1, sy1, palette.tertiary);
      }
      const [fx, fy] = worldToScreen(vp, tipX, tipY);
      drawArrow(ctx, ox, oy, fx, fy, palette.primary, 3.4, undefined, false, false, palette);
      const activePowerLabel = isAnimating ? Math.round(animT) : effectiveN;
      placer.addVectorLabel(`z^${activePowerLabel}`, ox, oy, fx, fy, palette.primary);
    } else {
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
          palette.primary,
          0.14,
          'θ/n',
          palette
        );
      }

      ctx.save();
      ctx.strokeStyle = palette.ok;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ox, oy, rootsInfo.rootMag * vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (rootsInfo.roots.length >= 2) {
        ctx.save();
        ctx.fillStyle = palette.primaryFill;
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.4;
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
      drawArrow(ctx, ox, oy, wx, wy, palette.err, 2.5, undefined, true, false, palette);
      if (mode === 'sandbox') {
        drawDraggableHandle(ctx, wx, wy, palette.err, dragging, palette);
      }
      placer.addVectorLabel('w', ox, oy, wx, wy, palette.err);

      rootsInfo.roots.forEach((rt) => {
        const [rx, ry] = worldToScreen(vp, rt.x, rt.y);
        drawArrow(ctx, ox, oy, rx, ry, palette.ok, 2.6, undefined, false, false, palette);
        placer.addVectorLabel(`z_${rt.k}`, ox, oy, rx, ry, palette.ok);
      });
    }
    placer.drawAll();
  }, [mode, vp, size, tab, effectiveThetaDeg, effectiveR, powers, effectiveN, spiralK, maxAnimSteps, rootsInfo, rootN, w, dragging, palette]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedPolarView mode={mode} step={walkthroughStep} />;
  }

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'sandbox' || tab !== 'roots') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    setW({
      a: Number(Math.max(-4, Math.min(4, wx)).toFixed(2)),
      b: Number(Math.max(-4, Math.min(4, wy)).toFixed(2)),
    });
  };

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={tab === 'demoivre' ? 'Powers (De Moivre)' : `${rootN}-Gon Complex Roots`}
        items={
          tab === 'demoivre'
            ? [
                { label: 'rⁿ', value: formatNum(powers.final.mag, 2), tone: 'primary' },
                { label: 'nθ', value: `${formatNum(powers.final.angDeg, 0)}°`, tone: 'secondary' },
                { label: 'n', value: String(effectiveN), tone: 'tertiary' },
              ]
            : [
                { label: '|w|', value: formatNum(rootsInfo.R, 2), tone: 'err' },
                { label: '|z_k|', value: formatNum(rootsInfo.rootMag, 2), tone: 'ok' },
                { label: 'Δθ', value: `${formatNum(360 / rootN, 1)}°`, tone: 'primary' },
              ]
        }
        rightSlot={
          <div className="flex gap-1">
            {(
              [
                { id: 'demoivre', label: 'Powers (De Moivre)' },
                { id: 'roots', label: 'n-th Roots Polygon' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="rounded border px-2 py-0.5 text-[10px] font-semibold transition"
                style={
                  tab === t.id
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
        <div
          className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div ref={containerRef} className="h-[350px] w-full" style={{ backgroundColor: palette.bg }}>
            <canvas
              ref={canvasRef}
              className={`block h-full w-full ${
                mode === 'sandbox' && tab === 'roots' ? 'cursor-grab touch-none active:cursor-grabbing' : ''
              }`}
              onPointerDown={(e) => {
                if (mode !== 'sandbox' || tab !== 'roots') return;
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
          </div>
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2 text-[11px]"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
          >
            <span>
              {tab === 'demoivre'
                ? 'Dashed circles = r = 1, 2, 3 · Multiplying scales r and adds angles.'
                : 'Drag target w (or choose a preset) · Regular n-gon vertices are the n-th roots.'}
            </span>
            {mode === 'sandbox' && tab === 'demoivre' && (
              <button
                type="button"
                onClick={() => {
                  if (playingSpiral) {
                    setPlayingSpiral(false);
                  } else {
                    if (!unitPowerPreset && nPow < 2) {
                      setNPow(6);
                    }
                    setSpiralK(1);
                    setPlayingSpiral(true);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                style={{
                  backgroundColor: palette.primaryFill,
                  borderColor: palette.primary,
                  color: palette.primary,
                }}
              >
                {playingSpiral ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playingSpiral
                  ? `Pause (z^${Math.round(spiralK ?? 1)})`
                  : 'Play'}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
          {tab === 'demoivre' ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setPlayingSpiral(false);
                  setSpiralK(null);
                  setUnitPowerPreset((v) => !v);
                }}
                className="w-full rounded-md border px-3 py-2 text-left text-[11px] font-semibold transition"
                style={
                  unitPowerPreset
                    ? {
                        backgroundColor: palette.secondaryFill,
                        borderColor: palette.secondary,
                        color: palette.secondary,
                      }
                    : {
                        backgroundColor: palette.badgeBg,
                        borderColor: palette.borderStrong,
                        color: palette.text,
                      }
                }
              >
                {unitPowerPreset
                  ? '✓ Preset Active: (1/2 + (√3/2)i)^60 → click to return to sliders'
                  : 'Load Preset: (1/2 + (√3/2)i)^60'}
              </button>

              {mode === 'sandbox' && (
                <>
                  <label className="block space-y-1">
                    <div className="flex justify-between" style={{ color: palette.textMuted }}>
                      <span>Modulus r = |z|</span>
                      <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                        {formatNum(effectiveR, 2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={1.4}
                      step={0.05}
                      disabled={unitPowerPreset}
                      value={effectiveR}
                      onChange={(e) => {
                        setPlayingSpiral(false);
                        setSpiralK(null);
                        setR(parseFloat(e.target.value));
                      }}
                      className="w-full"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between" style={{ color: palette.textMuted }}>
                      <span>Argument θ</span>
                      <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                        {effectiveThetaDeg}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      disabled={unitPowerPreset}
                      value={effectiveThetaDeg}
                      onChange={(e) => {
                        setPlayingSpiral(false);
                        setSpiralK(null);
                        setThetaDeg(parseInt(e.target.value, 10));
                      }}
                      className="w-full"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between" style={{ color: palette.textMuted }}>
                      <span>Power n</span>
                      <span className="font-mono font-semibold" style={{ color: palette.primary }}>
                        n = {effectiveN}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      step={1}
                      disabled={unitPowerPreset}
                      value={Math.min(12, effectiveN)}
                      onChange={(e) => {
                        setPlayingSpiral(false);
                        setSpiralK(null);
                        setNPow(parseInt(e.target.value, 10));
                      }}
                      className="w-full"
                    />
                  </label>
                </>
              )}

              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                {unitPowerPreset ? (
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
                  { label: 'w = −3.2', a: -3.2, b: 0 },
                  { label: 'w = −1', a: -1, b: 0 },
                  { label: 'w = 2i', a: 0, b: 2 },
                  { label: 'w = 1 + i', a: 1, b: 1 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setW({ a: p.a, b: p.b })}
                    className="rounded-md border px-2 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: palette.badgeBg,
                      borderColor: palette.borderStrong,
                      color: palette.text,
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>Root order n</span>
                  <span className="font-mono font-semibold" style={{ color: palette.primary }}>
                    n = {rootN}
                  </span>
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

              <div
                className="max-h-40 overflow-y-auto rounded-lg border p-3 text-[11px]"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <div className="mb-1">
                  <MathTex
                    tex={String.raw`|w| = ${formatNum(rootsInfo.R, 2)}, \quad |z_k| = ${formatNum(rootsInfo.rootMag, 2)}, \quad \Delta\theta = \frac{360^\circ}{${rootN}} = ${formatNum(360 / rootN, 1)}^\circ`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 font-mono" style={{ color: palette.ok }}>
                  {rootsInfo.roots.map((rt) => (
                    <div key={rt.k}>
                      z_{rt.k} = {formatNum(rt.x, 2)} {rt.y >= 0 ? '+' : '−'} {formatNum(Math.abs(rt.y), 2)}i
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
