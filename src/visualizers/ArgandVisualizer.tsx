import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawAngleSector,
  drawArrow,
  drawDraggableHandle,
  drawThemedGrid,
  formatNum,
  makeTightViewport,
  screenToWorld,
  setupHiDPICanvas,
  toFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

function drawConcentricRings(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  radii: number[],
  gridColor: string,
  highlightColor: string,
  highlightRadius?: number
) {
  ctx.save();
  radii.forEach((r) => {
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(ox, oy, r * scale, 0, Math.PI * 2);
    ctx.stroke();
  });
  if (highlightRadius && highlightRadius > 0.15) {
    ctx.strokeStyle = highlightColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(ox, oy, highlightRadius * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

const GuidedArgandView: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 340);

  const hudItems = useMemo<TelemetryItem[]>(() => {
    if (mode === 'hook') {
      return [
        { label: 'z', value: '2.5 + 1.5i', tone: 'tertiary' },
        { label: 'z̄', value: '2.5 − 1.5i', tone: 'ok' },
        { label: 'iz', value: '−1.5 + 2.5i', tone: 'secondary' },
        { label: '|z|', value: '2.92', tone: 'primary' },
      ];
    }
    if (mode === 'walkthrough') {
      const steps: TelemetryItem[][] = [
        [
          { label: 'z₁', value: '3 + 4i (|z₁|=5)', tone: 'tertiary' },
          { label: 'z₂', value: '1 − 2i (|z₂|=√5)', tone: 'err' },
        ],
        [
          { label: 'z̄₂', value: '1 + 2i', tone: 'ok' },
          { label: 'Action', value: 'Mirror across Re', tone: 'slate' },
        ],
        [{ label: 'z₂z̄₂', value: '5 (Real)', tone: 'secondary' }],
        [{ label: 'z₁z̄₂', value: '−5 + 10i', tone: 'secondary' }],
        [
          { label: 'z₁/z₂', value: '−1 + 2i', tone: 'primary' },
          { label: '|z₁/z₂|', value: '√5', tone: 'ok' },
        ],
      ];
      return steps[Math.min(step, 4)];
    }
    const steps2: TelemetryItem[][] = [
      [
        { label: 'Part A', value: '(3+2i)/(2+i) = 8/5 + (1/5)i', tone: 'primary' },
        { label: 'Im(z)', value: '1/5 (Real, no i)', tone: 'secondary' },
      ],
      [
        { label: 'Term 1', value: '−1/5 − (2/5)i', tone: 'tertiary' },
        { label: 'Term 2', value: '1/5 − (2/5)i', tone: 'ok' },
      ],
      [{ label: 'Part B Diff', value: '−2/5 (Pure Real)', tone: 'secondary' }],
      [
        { label: 'z̄', value: '−3/25 + (4/25)i', tone: 'ok' },
        { label: 'z', value: '−3/25 − (4/25)i', tone: 'primary' },
      ],
    ];
    return steps2[Math.min(step, 3)];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    if (mode === 'hook') {
      const vp = makeTightViewport(size.width, size.height, 3.6);
      drawThemedGrid(ctx, vp, palette, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const a = 2.5;
      const b = 1.5;
      const mod = Math.hypot(a, b);
      drawConcentricRings(ctx, ox, oy, vp.scale, [1, 2, 3], palette.axes, palette.primary, mod);

      const [zx, zy] = worldToScreen(vp, a, b);
      const [czx, czy] = worldToScreen(vp, a, -b);
      const [izx, izy] = worldToScreen(vp, -b, a);

      ctx.save();
      ctx.strokeStyle = palette.ok;
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(zx, zy);
      ctx.lineTo(czx, czy);
      ctx.stroke();
      ctx.restore();

      const a0 = -Math.atan2(b, a);
      drawAngleSector(ctx, ox, oy, 0, a0, true, 44, palette.primary, 0.14, 'θ', palette);
      drawAngleSector(ctx, ox, oy, a0, a0 - Math.PI / 2, true, 64, palette.secondary, 0.12, '+90°', palette);

      drawArrow(ctx, ox, oy, czx, czy, palette.ok, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, izx, izy, palette.secondary, 2.8, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, zx, zy, palette.tertiary, 3.2, undefined, false, false, palette);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('z̄ = a − bi', ox, oy, czx, czy, palette.ok);
      placer.addVectorLabel('iz = −b + ai', ox, oy, izx, izy, palette.secondary);
      placer.addVectorLabel('z = a + bi', ox, oy, zx, zy, palette.tertiary);
      placer.drawAll();
      return;
    }

    if (mode === 'walkthrough') {
      const range = step === 2 ? 5.6 : step === 3 ? 5.8 : 4.8;
      const vp = makeTightViewport(size.width, size.height, range);
      drawThemedGrid(ctx, vp, palette, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      drawConcentricRings(
        ctx,
        ox,
        oy,
        vp.scale,
        [1, 2, 3, 4],
        palette.axes,
        palette.primary,
        step === 4 ? Math.sqrt(5) : undefined
      );

      const [z1x, z1y] = worldToScreen(vp, 3, 4);
      const [z2x, z2y] = worldToScreen(vp, 1, -2);
      const [cz2x, cz2y] = worldToScreen(vp, 1, 2);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);

      if (step === 0) {
        drawArrow(ctx, ox, oy, z1x, z1y, palette.tertiary, 3, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, z2x, z2y, palette.err, 3, undefined, false, false, palette);
        placer.addVectorLabel('z₁ = 3 + 4i', ox, oy, z1x, z1y, palette.tertiary);
        placer.addVectorLabel('z₂ = 1 − 2i', ox, oy, z2x, z2y, palette.err);
      } else if (step === 1) {
        ctx.save();
        ctx.strokeStyle = palette.ok;
        ctx.globalAlpha = 0.5;
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(z2x, z2y);
        ctx.lineTo(cz2x, cz2y);
        ctx.stroke();
        ctx.restore();
        drawArrow(ctx, ox, oy, z2x, z2y, palette.err, 2.5, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, cz2x, cz2y, palette.ok, 3.2, undefined, false, false, palette);
        placer.addVectorLabel('z₂ = 1 − 2i', ox, oy, z2x, z2y, palette.err);
        placer.addVectorLabel('z̄₂ = 1 + 2i', ox, oy, cz2x, cz2y, palette.ok);
      } else if (step === 2) {
        const [d5x, d5y] = worldToScreen(vp, 5, 0);
        drawArrow(ctx, ox, oy, z2x, z2y, palette.err, 2, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, cz2x, cz2y, palette.ok, 2, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, d5x, d5y, palette.secondary, 3.4, undefined, false, false, palette);
        placer.addVectorLabel('z₂', ox, oy, z2x, z2y, palette.err);
        placer.addVectorLabel('z̄₂', ox, oy, cz2x, cz2y, palette.ok);
        placer.addVectorLabel('z₂z̄₂ = 5 (Real)', ox, oy, d5x, d5y, palette.secondary);
      } else if (step === 3) {
        const [nx, ny] = worldToScreen(vp, -2.5, 5);
        drawArrow(ctx, ox, oy, z1x, z1y, palette.tertiary, 2, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, cz2x, cz2y, palette.ok, 2, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, nx, ny, palette.secondary, 3.2, undefined, false, false, palette);
        placer.addVectorLabel('z₁', ox, oy, z1x, z1y, palette.tertiary);
        placer.addVectorLabel('z̄₂', ox, oy, cz2x, cz2y, palette.ok);
        placer.addVectorLabel('½(−5 + 10i)', ox, oy, nx, ny, palette.secondary);
      } else {
        const [qx, qy] = worldToScreen(vp, -1, 2);
        drawAngleSector(ctx, ox, oy, 0, -Math.atan2(2, -1), true, 36, palette.primary, 0.14, undefined, palette);
        drawArrow(ctx, ox, oy, z1x, z1y, palette.tertiary, 2, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, z2x, z2y, palette.err, 2, undefined, true, false, palette);
        drawArrow(ctx, ox, oy, qx, qy, palette.primary, 3.4, undefined, false, false, palette);
        placer.addVectorLabel('z₁', ox, oy, z1x, z1y, palette.tertiary);
        placer.addVectorLabel('z₂', ox, oy, z2x, z2y, palette.err);
        placer.addVectorLabel('z₁/z₂ = −1 + 2i', ox, oy, qx, qy, palette.primary);
      }
      placer.drawAll();
      return;
    }

    // walkthrough2 (1-to-1 synced with Lesson A.1 Example 2)
    if (step === 0) {
      const vp = makeTightViewport(size.width, size.height, 3.6);
      drawThemedGrid(ctx, vp, palette, 1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const [z1x, z1y] = worldToScreen(vp, 3, 2);
      const [z2x, z2y] = worldToScreen(vp, 2, 1);
      const [qx, qy] = worldToScreen(vp, 1.6, 0.2);
      const [imx, imy] = worldToScreen(vp, 0, 0.2);

      ctx.save();
      ctx.strokeStyle = palette.secondary;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(imx, imy);
      ctx.stroke();
      ctx.restore();

      drawArrow(ctx, ox, oy, z1x, z1y, palette.tertiary, 2, undefined, true, false, palette);
      drawArrow(ctx, ox, oy, z2x, z2y, palette.ok, 2, undefined, true, false, palette);
      drawArrow(ctx, ox, oy, qx, qy, palette.primary, 3.2, undefined, false, false, palette);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('3 + 2i', ox, oy, z1x, z1y, palette.tertiary);
      placer.addVectorLabel('2 + i', ox, oy, z2x, z2y, palette.ok);
      placer.addVectorLabel('z = 8/5 + (1/5)i', ox, oy, qx, qy, palette.primary);
      placer.drawAll();
    } else if (step === 1 || step === 2) {
      const vp = makeTightViewport(size.width, size.height, 1.2);
      drawThemedGrid(ctx, vp, palette, 0.5, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const [t1x, t1y] = worldToScreen(vp, -0.2, -0.4);
      const [t2x, t2y] = worldToScreen(vp, 0.2, -0.4);
      const [dx, dy] = worldToScreen(vp, -0.4, 0);

      drawArrow(ctx, ox, oy, t1x, t1y, palette.tertiary, 2.6, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, t2x, t2y, palette.ok, 2.6, undefined, false, false, palette);
      if (step === 2) {
        drawArrow(ctx, ox, oy, dx, dy, palette.secondary, 3.2, undefined, false, false, palette);
      }

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('−1/5 − (2/5)i', ox, oy, t1x, t1y, palette.tertiary);
      placer.addVectorLabel('1/5 − (2/5)i', ox, oy, t2x, t2y, palette.ok);
      if (step === 2) {
        placer.addVectorLabel('Diff = −2/5', ox, oy, dx, dy, palette.secondary);
      }
      placer.drawAll();
    } else {
      const vp = makeTightViewport(size.width, size.height, 0.45);
      drawThemedGrid(ctx, vp, palette, 0.1, 'Re(z)', 'Im(z)');
      const [ox, oy] = worldToScreen(vp, 0, 0);
      const [zbarx, zbary] = worldToScreen(vp, -0.12, 0.16);
      const [zx, zy] = worldToScreen(vp, -0.12, -0.16);

      ctx.save();
      ctx.strokeStyle = palette.ok;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(zbarx, zbary);
      ctx.lineTo(zx, zy);
      ctx.stroke();
      ctx.restore();

      drawArrow(ctx, ox, oy, zbarx, zbary, palette.ok, 2.8, undefined, true, false, palette);
      drawArrow(ctx, ox, oy, zx, zy, palette.primary, 3.2, undefined, false, false, palette);

      const placer = new CanvasLabelPlacer(ctx, vp, palette);
      placer.addObstacle(ox, oy, 10);
      placer.addVectorLabel('z̄ = −3/25 + (4/25)i', ox, oy, zbarx, zbary, palette.ok);
      placer.addVectorLabel('z = −3/25 − (4/25)i', ox, oy, zx, zy, palette.primary);
      placer.drawAll();
    }
  }, [size, mode, step, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={
          mode === 'hook'
            ? 'Argand Plane Operations'
            : mode === 'walkthrough'
            ? 'Conjugate Division'
            : 'Complex Fractions & Conjugate Equations'
        }
        items={hudItems}
      />
      <div ref={containerRef} className="h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

export const ArgandVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [z, setZ] = useState<{ a: number; b: number }>({ a: 2.2, b: 1.4 });
  const [showConj, setShowConj] = useState(true);
  const [showIz, setShowIz] = useState(true);
  const [showSum, setShowSum] = useState(mode === 'sandbox');
  const [showDiff, setShowDiff] = useState(mode === 'sandbox');
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 350);

  const mod = Math.hypot(z.a, z.b);
  const argRad = Math.atan2(z.b, z.a);
  const argDeg = (argRad * 180) / Math.PI;

  const vp = useMemo(() => {
    const pts: Array<[number, number]> = [[0, 0], [z.a, z.b]];
    if (showConj) pts.push([z.a, -z.b]);
    if (showIz) pts.push([-z.b, z.a]);
    if (showSum) pts.push([2 * z.a, 0]);
    if (showDiff) pts.push([0, 2 * z.b]);
    return makeTightViewport(size.width, size.height, pts, {
      minRange: 3.4,
      maxRange: 6.2,
      padFactor: 1.15,
      padAbs: 0.65,
    });
  }, [size.width, size.height, z, showConj, showIz, showSum, showDiff]);

  useEffect(() => {
    if (mode !== 'sandbox' && mode !== 'discovery') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const maxHalf = vp.width / (2 * vp.scale);
    drawThemedGrid(ctx, vp, palette, maxHalf > 5 ? 2 : 1, 'Re(z)', 'Im(z)');
    const [ox, oy] = worldToScreen(vp, 0, 0);
    drawConcentricRings(ctx, ox, oy, vp.scale, [1, 2, 3, 4], palette.axes, palette.primary, mod);

    const [zx, zy] = worldToScreen(vp, z.a, z.b);
    const [czx, czy] = worldToScreen(vp, z.a, -z.b);
    const [izx, izy] = worldToScreen(vp, -z.b, z.a);

    if (mod > 0.25) {
      drawAngleSector(
        ctx,
        ox,
        oy,
        0,
        -argRad,
        argRad >= 0,
        Math.min(mod * vp.scale * 0.45, 48),
        palette.primary,
        0.14,
        'θ',
        palette
      );
    }

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);

    if (showConj) {
      ctx.save();
      ctx.strokeStyle = palette.ok;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(zx, zy);
      ctx.lineTo(czx, czy);
      ctx.stroke();
      ctx.restore();
      drawArrow(ctx, ox, oy, czx, czy, palette.ok, 2.8, undefined, false, false, palette);
      placer.addVectorLabel('z̄', ox, oy, czx, czy, palette.ok);
    }

    if (showIz) {
      if (mod > 0.3) {
        const a0 = -argRad;
        ctx.save();
        ctx.strokeStyle = palette.secondary;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ox, oy, Math.min(mod * vp.scale, 60), a0, a0 - Math.PI / 2, true);
        ctx.stroke();
        ctx.restore();
      }
      drawArrow(ctx, ox, oy, izx, izy, palette.secondary, 2.8, undefined, false, false, palette);
      placer.addVectorLabel('iz (90°)', ox, oy, izx, izy, palette.secondary);
    }

    if (showSum) {
      const [sx, sy] = worldToScreen(vp, 2 * z.a, 0);
      drawArrow(ctx, ox, oy, sx, sy, palette.primary, 2.6, undefined, true, false, palette);
      placer.addVectorLabel('z + z̄ = 2Re', ox, oy, sx, sy, palette.primary);
    }

    if (showDiff) {
      const [dx, dy] = worldToScreen(vp, 0, 2 * z.b);
      drawArrow(ctx, ox, oy, dx, dy, palette.err, 2.6, undefined, true, false, palette);
      placer.addVectorLabel('z − z̄ = 2iIm', ox, oy, dx, dy, palette.err);
    }

    drawArrow(ctx, ox, oy, zx, zy, palette.tertiary, 3.2, undefined, false, false, palette);
    if (mode === 'sandbox') {
      drawDraggableHandle(ctx, zx, zy, palette.tertiary, dragging, palette);
    }
    placer.addVectorLabel('z', ox, oy, zx, zy, palette.tertiary);
    placer.drawAll();
  }, [mode, vp, size, z, mod, argRad, showConj, showIz, showSum, showDiff, dragging, palette]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedArgandView mode={mode} step={walkthroughStep} />;
  }

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const [wx, wy] = screenToWorld(vp, e.clientX - rect.left, e.clientY - rect.top);
    setZ({
      a: Number(Math.max(-3.6, Math.min(3.6, wx)).toFixed(2)),
      b: Number(Math.max(-3.6, Math.min(3.6, wy)).toFixed(2)),
    });
  };

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Argand Plane Explorer"
        items={[
          {
            label: 'z',
            value: `${formatNum(z.a, 2)} ${z.b >= 0 ? '+' : '−'} ${formatNum(Math.abs(z.b), 2)}i`,
            tone: 'tertiary',
          },
          { label: '|z|', value: formatNum(mod, 2), tone: 'primary' },
          { label: 'Arg', value: `${argDeg.toFixed(1)}°`, tone: 'secondary' },
        ]}
      />

      <div className="grid lg:grid-cols-12">
        <div
          className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div ref={containerRef} className="h-[350px] w-full" style={{ backgroundColor: palette.bg }}>
            <canvas
              ref={canvasRef}
              className={`block h-full w-full touch-none ${
                mode === 'sandbox' ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
              }`}
              onPointerDown={(e) => {
                if (mode !== 'sandbox') return;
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
            className="border-t px-3.5 py-2 text-[11px]"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
          >
            {mode === 'sandbox'
              ? 'Drag tip of z · Dashed rings mark constant modulus |z|.'
              : 'Toggle geometric operations to compare conjugate reflection and 90° rotation.'}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
          <div className="space-y-3">
            {mode === 'sandbox' && (
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Real part a</span>
                    <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                      {toFraction(z.a)}
                    </span>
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
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Imag part b</span>
                    <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                      {toFraction(z.b)}
                    </span>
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
            )}

            <div
              className="space-y-1.5 rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex
                block
                tex={String.raw`z = ${formatNum(z.a, 2)} ${z.b >= 0 ? '+' : '-'} ${formatNum(Math.abs(z.b), 2)}i, \quad \bar{z} = ${formatNum(z.a, 2)} ${-z.b >= 0 ? '+' : '-'} ${formatNum(Math.abs(z.b), 2)}i`}
              />
              <div className="space-y-1 border-t pt-1.5 text-[11px]" style={{ borderColor: palette.border }}>
                <div style={{ color: palette.secondary }}>
                  <MathTex
                    tex={String.raw`iz = ${formatNum(-z.b, 2)} ${z.a >= 0 ? '+' : '-'} ${formatNum(Math.abs(z.a), 2)}i \implies \operatorname{Re}(iz) = -\operatorname{Im}(z) = ${formatNum(-z.b, 2)}`}
                  />
                </div>
                <div style={{ color: palette.primary }}>
                  <MathTex tex={String.raw`z + \bar{z} = 2\operatorname{Re}(z) = ${formatNum(2 * z.a, 2)}`} />
                </div>
                <div style={{ color: palette.err }}>
                  <MathTex tex={String.raw`z - \bar{z} = 2i\operatorname{Im}(z) = ${formatNum(2 * z.b, 2)}i`} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.ok }}>
                <input type="checkbox" checked={showConj} onChange={(e) => setShowConj(e.target.checked)} />
                Mirror <MathTex tex={String.raw`\bar{z}`} />
              </label>
              <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.secondary }}>
                <input type="checkbox" checked={showIz} onChange={(e) => setShowIz(e.target.checked)} />
                Rotate <MathTex tex={String.raw`iz`} /> (90°)
              </label>
              <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.primary }}>
                <input type="checkbox" checked={showSum} onChange={(e) => setShowSum(e.target.checked)} />
                <MathTex tex={String.raw`z + \bar{z}`} />
              </label>
              <label className="flex cursor-pointer items-center gap-1.5" style={{ color: palette.err }}>
                <input type="checkbox" checked={showDiff} onChange={(e) => setShowDiff(e.target.checked)} />
                <MathTex tex={String.raw`z - \bar{z}`} />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
