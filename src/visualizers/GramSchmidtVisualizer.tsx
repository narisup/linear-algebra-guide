import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawArrow,
  drawDraggableHandle,
  drawRightAngleMarker,
  drawThemedGrid,
  formatNum,
  makeTightViewport,
  screenToWorld,
  setupHiDPICanvas,
  toFraction,
  toLatexFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

const GS_PRESETS: { id: string; label: string; u1: [number, number]; u2: [number, number] }[] = [
  { id: 'acute', label: 'Acute Pair', u1: [2.5, 1.0], u2: [1.0, 2.8] },
  { id: 'near', label: 'Nearly Collinear', u1: [2.5, 1.0], u2: [2.2, 1.5] },
  { id: 'ortho', label: 'Already Orthogonal', u1: [2.0, 1.0], u2: [-1.0, 2.0] },
];

export const GramSchmidtVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(wrapRef, 340);

  const [u1, setU1] = useState<[number, number]>([2.5, 1.0]);
  const [u2, setU2] = useState<[number, number]>([1.0, 2.8]);
  const [normalize, setNormalize] = useState<boolean>(false);
  const [discoveryIdx, setDiscoveryIdx] = useState<number>(0);
  const [dragTarget, setDragTarget] = useState<'u1' | 'u2' | null>(null);
  const [hoverTarget, setHoverTarget] = useState<'u1' | 'u2' | null>(null);

  const effective = useMemo(() => {
    if (mode === 'hook') {
      return {
        v1Src: [3, 1] as [number, number],
        v2Src: [2, 3] as [number, number],
        showNorm: normalize,
      };
    }
    if (mode === 'discovery') {
      const p = GS_PRESETS[discoveryIdx] ?? GS_PRESETS[0];
      return { v1Src: p.u1, v2Src: p.u2, showNorm: normalize };
    }
    if (mode === 'walkthrough') {
      return {
        v1Src: [2, 1] as [number, number],
        v2Src: [1, 2] as [number, number],
        showNorm: walkthroughStep >= 3,
      };
    }
    if (mode === 'walkthrough2') {
      return {
        v1Src: [3, 0] as [number, number],
        v2Src: [1.5, 2.5] as [number, number],
        showNorm: walkthroughStep >= 3,
      };
    }
    return {
      v1Src: u1,
      v2Src: u2,
      showNorm: normalize,
    };
  }, [mode, discoveryIdx, walkthroughStep, u1, u2, normalize]);

  const v1 = effective.v1Src;
  const v1NormSq = v1[0] * v1[0] + v1[1] * v1[1];
  const v1Norm = Math.sqrt(v1NormSq);
  const dot = effective.v2Src[0] * v1[0] + effective.v2Src[1] * v1[1];
  const coeff = v1NormSq > 1e-6 ? dot / v1NormSq : 0;
  const proj: [number, number] = [coeff * v1[0], coeff * v1[1]];
  const v2: [number, number] = [effective.v2Src[0] - proj[0], effective.v2Src[1] - proj[1]];
  const v2Norm = Math.hypot(v2[0], v2[1]);
  const isDegenerate = v1Norm < 0.1 || v2Norm < 0.08;
  const checkDot = v1[0] * v2[0] + v1[1] * v2[1];

  const q1: [number, number] = v1Norm > 1e-6 ? [v1[0] / v1Norm, v1[1] / v1Norm] : [0, 0];
  const q2: [number, number] = v2Norm > 1e-6 ? [v2[0] / v2Norm, v2[1] / v2Norm] : [0, 0];

  const canDrag = mode === 'sandbox';

  const vp = useMemo(
    () =>
      makeTightViewport(
        size.width,
        size.height,
        [[0, 0], v1, effective.v2Src, v2, proj],
        { minRange: 3.3, maxRange: 4.8, padFactor: 1.15, padAbs: 0.65 }
      ),
    [size.width, size.height, v1, effective.v2Src, v2, proj]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, 1, 'x', 'y');

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [u1x, u1y] = worldToScreen(vp, v1[0], v1[1]);
    const [u2x, u2y] = worldToScreen(vp, effective.v2Src[0], effective.v2Src[1]);
    const [px, py] = worldToScreen(vp, proj[0], proj[1]);
    const [v2x, v2y] = worldToScreen(vp, v2[0], v2[1]);

    if (effective.showNorm) {
      ctx.save();
      ctx.strokeStyle = palette.primary;
      ctx.globalAlpha = 0.38;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ox, oy, vp.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = palette.dashedRef;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(u2x, u2y);
    ctx.lineTo(px, py);
    ctx.moveTo(v2x, v2y);
    ctx.lineTo(u2x, u2y);
    ctx.stroke();
    ctx.restore();

    if (!isDegenerate) {
      drawRightAngleMarker(ctx, ox, oy, u1x - ox, u1y - oy, v2x - ox, v2y - oy, 13, palette.secondary);
      drawRightAngleMarker(ctx, px, py, ox - px, oy - py, u2x - px, u2y - py, 10, palette.axes);
    }

    drawArrow(ctx, ox, oy, u1x, u1y, palette.tertiary, 3.0, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, u2x, u2y, palette.primary, 2.4, undefined, true, false, palette);
    drawArrow(ctx, ox, oy, px, py, palette.secondary, 2.4, undefined, false, false, palette);
    if (!isDegenerate) {
      drawArrow(ctx, ox, oy, v2x, v2y, palette.ok, 3.2, undefined, false, false, palette);
    }

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 12);
    placer.addVectorLabel(
      `v₁ = u₁ (${toFraction(v1[0])}, ${toFraction(v1[1])})`,
      ox,
      oy,
      u1x,
      u1y,
      palette.tertiary,
      { offset: 22 }
    );
    placer.addVectorLabel(
      `u₂ (${toFraction(effective.v2Src[0])}, ${toFraction(effective.v2Src[1])})`,
      ox,
      oy,
      u2x,
      u2y,
      palette.primary,
      { offset: 22 }
    );
    if (Math.hypot(px - ox, py - oy) > 18) {
      placer.addPointLabel('proj_v₁(u₂)', px, py, palette.secondary, 0, 20, 10);
    }
    if (!isDegenerate) {
      placer.addVectorLabel(
        `v₂ (${toFraction(v2[0])}, ${toFraction(v2[1])})`,
        ox,
        oy,
        v2x,
        v2y,
        palette.ok,
        { offset: 22 }
      );
    }

    if (effective.showNorm && !isDegenerate) {
      const [q1x, q1y] = worldToScreen(vp, q1[0], q1[1]);
      const [q2x, q2y] = worldToScreen(vp, q2[0], q2[1]);
      drawArrow(ctx, ox, oy, q1x, q1y, palette.primary, 3.0, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, q2x, q2y, palette.secondary, 3.0, undefined, false, false, palette);
      placer.addVectorLabel('q₁', ox, oy, q1x, q1y, palette.primary, { offset: 18 });
      placer.addVectorLabel('q₂', ox, oy, q2x, q2y, palette.secondary, { offset: 18 });
    }

    if (canDrag) {
      drawDraggableHandle(ctx, u1x, u1y, palette.tertiary, dragTarget === 'u1' || hoverTarget === 'u1', palette);
      drawDraggableHandle(ctx, u2x, u2y, palette.primary, dragTarget === 'u2' || hoverTarget === 'u2', palette);
    }

    placer.drawAll();
  }, [vp, size, v1, effective, proj, v2, isDegenerate, q1, q2, canDrag, dragTarget, hoverTarget, palette]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const [u1x, u1y] = worldToScreen(vp, u1[0], u1[1]);
    const [u2x, u2y] = worldToScreen(vp, u2[0], u2[1]);
    const d1 = Math.hypot(sx - u1x, sy - u1y);
    const d2 = Math.hypot(sx - u2x, sy - u2y);
    if (d1 < 22 || d2 < 22) {
      setDragTarget(d1 <= d2 ? 'u1' : 'u2');
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    if (dragTarget) {
      const [wx, wy] = screenToWorld(vp, sx, sy);
      const sxSnap = Math.max(-3.5, Math.min(3.5, Math.round(wx * 4) / 4));
      const sySnap = Math.max(-3.5, Math.min(3.5, Math.round(wy * 4) / 4));
      if (dragTarget === 'u1') setU1([sxSnap, sySnap]);
      else setU2([sxSnap, sySnap]);
      return;
    }
    const [u1x, u1y] = worldToScreen(vp, u1[0], u1[1]);
    const [u2x, u2y] = worldToScreen(vp, u2[0], u2[1]);
    if (Math.hypot(sx - u1x, sy - u1y) < 20) setHoverTarget('u1');
    else if (Math.hypot(sx - u2x, sy - u2y) < 20) setHoverTarget('u2');
    else setHoverTarget(null);
  };

  const hudItems: TelemetryItem[] = [
    { label: 'v₁ · v₂', value: isDegenerate ? '0 (v₂ = 0)' : formatNum(checkDot, 3), tone: isDegenerate ? 'err' : 'ok' },
    { label: '⟨u₂,v₁⟩/‖v₁‖²', value: toFraction(coeff), tone: 'secondary' },
    { label: '‖v₂‖', value: formatNum(v2Norm, 2), tone: isDegenerate ? 'err' : 'tertiary' },
  ];

  const isTwoColumn = mode === 'discovery' || mode === 'sandbox';

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Gram–Schmidt Projection Subtractor"
        badge={{
          text: isDegenerate ? 'DEPENDENT (v₂ = 0)' : 'v₁ ⊥ v₂ (90°)',
          tone: isDegenerate ? 'err' : 'ok',
        }}
        items={hudItems}
        rightSlot={
          mode === 'hook' ? (
            <button
              type="button"
              onClick={() => setNormalize((n) => !n)}
              className="rounded border px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: normalize ? palette.primaryFill : palette.surface,
                borderColor: normalize ? palette.primary : palette.borderStrong,
                color: normalize ? palette.primary : palette.textMuted,
              }}
            >
              {normalize ? 'Hide {q₁, q₂}' : 'Normalize to {q₁, q₂}'}
            </button>
          ) : undefined
        }
      />

      <div className={isTwoColumn ? 'grid lg:grid-cols-12' : ''}>
        <div
          ref={wrapRef}
          className={`${
            isTwoColumn
              ? 'h-[350px] border-b lg:col-span-7 lg:border-b-0 lg:border-r'
              : 'h-[340px]'
          } w-full`}
          style={{ backgroundColor: palette.bg, borderColor: palette.border }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragTarget(null)}
            onPointerCancel={() => setDragTarget(null)}
            className={`block h-full w-full touch-none ${
              canDrag ? (hoverTarget || dragTarget ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
          />
        </div>

        {mode === 'discovery' && (
          <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
            <div className="space-y-3">
              <div
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: palette.textMuted }}
              >
                Presets
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GS_PRESETS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDiscoveryIdx(idx)}
                    className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                    style={
                      discoveryIdx === idx
                        ? {
                            backgroundColor: palette.primaryFill,
                            borderColor: palette.primary,
                            color: palette.primary,
                          }
                        : {
                            backgroundColor: palette.badgeBg,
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
                onClick={() => setNormalize((n) => !n)}
                className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                style={
                  normalize
                    ? {
                        backgroundColor: palette.primaryFill,
                        borderColor: palette.primary,
                        color: palette.primary,
                      }
                    : {
                        backgroundColor: palette.badgeBg,
                        borderColor: palette.borderStrong,
                        color: palette.text,
                      }
                }
              >
                {normalize ? 'Hide Unit Circle {q₁, q₂}' : 'Normalize to Orthonormal {q₁, q₂}'}
              </button>
            </div>
            <div
              className="rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex
                tex={String.raw`\mathbf{v}_2 = \mathbf{u}_2 - \frac{\mathbf{u}_2\cdot\mathbf{v}_1}{\|\mathbf{v}_1\|^2}\mathbf{v}_1 = \begin{bmatrix}${toLatexFraction(v2[0])}\\${toLatexFraction(v2[1])}\end{bmatrix}`}
                block
              />
            </div>
          </div>
        )}

        {mode === 'sandbox' && (
          <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px]" style={{ color: palette.textMuted }}>
                  Drag u₁ or u₂ on the grid.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setU1([2.5, 1.0]);
                    setU2([1.0, 2.8]);
                    setNormalize(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px]"
                  style={{
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.border,
                    color: palette.textMuted,
                  }}
                >
                  <RefreshCw className="h-3 w-3" /> Reset
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setNormalize((n) => !n)}
                  className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                  style={
                    normalize
                      ? {
                          backgroundColor: palette.primaryFill,
                          borderColor: palette.primary,
                          color: palette.primary,
                        }
                      : {
                          backgroundColor: palette.badgeBg,
                          borderColor: palette.borderStrong,
                          color: palette.text,
                        }
                  }
                >
                  {normalize ? 'Hide Unit Circle {q₁, q₂}' : 'Normalize to Unit {q₁, q₂}'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setU1([2, 1]);
                    setU2([4, 2]);
                  }}
                  className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                  style={{
                    backgroundColor: palette.secondaryFill,
                    borderColor: palette.secondary,
                    color: palette.secondary,
                  }}
                >
                  Linearly Dependent Trap (v₂ = 0)
                </button>
              </div>
            </div>

            <div
              className="rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex
                tex={String.raw`\mathbf{v}_2 = \mathbf{u}_2 - (${toLatexFraction(coeff)})\mathbf{v}_1 = \begin{bmatrix}${toLatexFraction(v2[0])}\\${toLatexFraction(v2[1])}\end{bmatrix}`}
                block
              />
            </div>
          </div>
        )}
      </div>

      {!isTwoColumn && (
        <div
          className="border-t px-4 py-2.5 text-xs"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
        >
          <MathTex
            tex={String.raw`\mathbf{v}_2 = \mathbf{u}_2 - \frac{\mathbf{u}_2\cdot\mathbf{v}_1}{\|\mathbf{v}_1\|^2}\mathbf{v}_1 = (${toLatexFraction(effective.v2Src[0])}, ${toLatexFraction(effective.v2Src[1])}) - (${toLatexFraction(coeff)})(${toLatexFraction(v1[0])}, ${toLatexFraction(v1[1])}) = (${toLatexFraction(v2[0])}, ${toLatexFraction(v2[1])})`}
            block
          />
        </div>
      )}
    </div>
  );
};
