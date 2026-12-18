import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawArrow,
  drawDraggableHandle,
  drawThemedGrid,
  drawWarpedGrid,
  formatNum,
  makeTightViewport,
  screenToWorld,
  setupHiDPICanvas,
  toFraction,
  toLatexFraction,
  useCanvasSize,
  useInterpolatedValues,
  worldToScreen,
} from './canvasUtils';

interface BasisPreset {
  id: string;
  label: string;
  shortLabel: string;
  v1: [number, number];
  v2: [number, number];
  x: [number, number];
  note: string;
}

const PRESETS: BasisPreset[] = [
  {
    id: 'skewed',
    label: 'Skewed Basis {(2,1), (−1,1)}',
    shortLabel: 'Skewed {(2,1), (−1,1)}',
    v1: [2, 1],
    v2: [-1, 1],
    x: [3, 3], // (x)_B = (2, 1) -> visibly flips to (1, 2) when swapped
    note: 'x = (3, 3) needs 2 steps along v₁ and 1 step along v₂: (x)_B = (2, 1).',
  },
  {
    id: 'standard',
    label: 'Standard {e₁, e₂}',
    shortLabel: 'Standard {e₁, e₂}',
    v1: [1, 0],
    v2: [0, 1],
    x: [2, 1.5],
    note: 'In the standard basis {e₁, e₂}, coordinate vector (x)_B equals x itself.',
  },
  {
    id: 'ortho',
    label: 'Rotated Orthogonal {(3/2,1), (−1,3/2)}',
    shortLabel: 'Rotated Orthogonal',
    v1: [1.5, 1],
    v2: [-1, 1.5],
    x: [0.5, 2.5],
    note: 'Orthogonal basis axes are perpendicular (90°), yet rotated and scaled.',
  },
  {
    id: 'collinear',
    label: 'Trap: Collinear (Not a Basis)',
    shortLabel: 'Collinear Trap',
    v1: [2, 1],
    v2: [-1, -0.5],
    x: [1, 2],
    note: 'det = 0: v₁ and v₂ collapse onto one line, so off-line vectors have no coordinates.',
  },
];

export const BasisCoordinatesVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
  lectureId,
}) => {
  const palette = useCanvasPalette();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(wrapRef, 340);

  const [v1, setV1] = useState<[number, number]>([2, 1]);
  const [v2, setV2] = useState<[number, number]>([-1, 1]);
  const [xVec, setXVec] = useState<[number, number]>([3, 3]);
  const [discoveryIdx, setDiscoveryIdx] = useState<number>(0);
  const [dragTarget, setDragTarget] = useState<'x' | 'v1' | 'v2' | null>(null);
  const [hoverTarget, setHoverTarget] = useState<'x' | 'v1' | 'v2' | null>(null);

  const isLesson52 = lectureId === 'lec-post-5';

  // Lesson 5.1 & 5.2 algebraic walkthrough cards when 3D/polynomial systems are active
  const algebraicCard = useMemo(() => {
    if (mode !== 'walkthrough' && mode !== 'walkthrough2') return null;
    if (isLesson52 && mode === 'walkthrough') {
      const steps = [
        {
          title: 'Step 1 · Homogeneous System (2 × 3)',
          tex: String.raw`\begin{bmatrix} 1 & 3 & -2 \\ 2 & 6 & -4 \end{bmatrix} \mathbf{x} = \mathbf{0}`,
          note: '2 equations in 3 unknowns — solve for the solution subspace W.',
        },
        {
          title: 'Step 2 · RREF Reveals 1 Pivot & 2 Free Variables',
          tex: String.raw`\text{RREF} = \begin{bmatrix} 1 & 3 & -2 \\ 0 & 0 & 0 \end{bmatrix} \implies x_1 = -3x_2 + 2x_3`,
          note: 'Set x₂ = s and x₃ = t as free parameters.',
        },
        {
          title: 'Step 3 · Parametric Vector Decomposition',
          tex: String.raw`\mathbf{x} = s\begin{bmatrix}-3\\1\\0\end{bmatrix} + t\begin{bmatrix}2\\0\\1\end{bmatrix}`,
          note: 'Every solution splits uniquely into s·v₁ + t·v₂.',
        },
        {
          title: 'Step 4 · Basis & Dimension of W',
          tex: String.raw`\text{Basis } B = \{(-3, 1, 0),\; (2, 0, 1)\}, \qquad \dim(W) = 2`,
          note: 'Two independent vectors span a 2D plane through the origin in ℝ³.',
        },
      ];
      return steps[Math.min(walkthroughStep, steps.length - 1)];
    }
    if (isLesson52 && mode === 'walkthrough2') {
      const steps = [
        {
          title: 'Step 1 · Shrink: Remove Dependent Vector',
          tex: String.raw`\text{RREF}([\mathbf{v}_1\;\mathbf{v}_2\;\mathbf{v}_3]) = \begin{bmatrix}1&0&1\\0&1&2\\0&0&0\end{bmatrix} \implies \mathbf{v}_3 = \mathbf{v}_1 + 2\mathbf{v}_2`,
          note: 'Drop v₃ (no pivot in col 3); keep pivot columns {v₁, v₂}.',
        },
        {
          title: 'Step 2 · Extend: Append Standard Basis [v₁ v₂ | e₁ e₂ e₃]',
          tex: String.raw`\begin{bmatrix} 1 & 2 & 1 & 0 & 0 \\ 1 & 0 & 0 & 1 & 0 \\ 2 & 1 & 0 & 0 & 1 \end{bmatrix}`,
          note: 'Row-reduce from left to right; keep all columns that get leading 1s.',
        },
        {
          title: 'Step 3 · Extended Basis of ℝ³ (dim = 3)',
          tex: String.raw`\text{Pivots in cols } 1, 2, 3 \implies B_{\text{ext}} = \{\mathbf{v}_1,\; \mathbf{v}_2,\; \mathbf{e}_1\}`,
          note: 'v₁, v₂ plus e₁ form a complete 3-vector basis of ℝ³.',
        },
      ];
      return steps[Math.min(walkthroughStep, steps.length - 1)];
    }
    return null;
  }, [mode, isLesson52, walkthroughStep]);

  const eff = useMemo(() => {
    if (mode === 'hook') {
      return { b1: [2, 1] as [number, number], b2: [-1, 1] as [number, number], x: [3, 3] as [number, number] };
    }
    if (mode === 'discovery') {
      const p = PRESETS[discoveryIdx] ?? PRESETS[0];
      return { b1: p.v1, b2: p.v2, x: p.x };
    }
    if (mode === 'walkthrough') {
      // Lesson 5.1 Ex 1 2D coordinate analogy
      return {
        b1: [2, 1] as [number, number],
        b2: [-1, 1] as [number, number],
        x: walkthroughStep >= 1 ? [3, 3] as [number, number] : [1, 2] as [number, number],
      };
    }
    if (mode === 'walkthrough2') {
      // Lesson 5.1 Ex 2: {1+x, 1-x, x^2} -> {1-x, 1+x, x^2} swaps (2,1) -> (1,2)
      return walkthroughStep >= 2
        ? { b1: [-1, 1] as [number, number], b2: [1, 1] as [number, number], x: [3, 1] as [number, number] }
        : { b1: [1, 1] as [number, number], b2: [-1, 1] as [number, number], x: [3, 1] as [number, number] };
    }
    return { b1: v1, b2: v2, x: xVec };
  }, [mode, discoveryIdx, walkthroughStep, v1, v2, xVec]);

  const det = eff.b1[0] * eff.b2[1] - eff.b2[0] * eff.b1[1];
  const isBasis = Math.abs(det) > 0.05;
  const coords: [number, number] | null = isBasis
    ? [
        (eff.x[0] * eff.b2[1] - eff.b2[0] * eff.x[1]) / det,
        (eff.b1[0] * eff.x[1] - eff.x[0] * eff.b1[1]) / det,
      ]
    : null;

  const canDrag = mode === 'sandbox';

  const [mb1x, mb1y, mb2x, mb2y, mxx, mxy] = useInterpolatedValues(
    [eff.b1[0], eff.b1[1], eff.b2[0], eff.b2[1], eff.x[0], eff.x[1]],
    { durationMs: 450, immediate: dragTarget !== null }
  );
  const morphDet = mb1x * mb2y - mb2x * mb1y;
  const morphIsBasis = Math.abs(morphDet) > 0.08;
  const morphCoords: [number, number] | null =
    Math.abs(morphDet) > 0.14
      ? [
          (mxx * mb2y - mb2x * mxy) / morphDet,
          (mb1x * mxy - mxx * mb1y) / morphDet,
        ]
      : null;
  const isMorphing =
    Math.abs(mb1x - eff.b1[0]) > 1e-3 ||
    Math.abs(mb1y - eff.b1[1]) > 1e-3 ||
    Math.abs(mb2x - eff.b2[0]) > 1e-3 ||
    Math.abs(mb2y - eff.b2[1]) > 1e-3 ||
    Math.abs(mxx - eff.x[0]) > 1e-3 ||
    Math.abs(mxy - eff.x[1]) > 1e-3;

  const vp = useMemo(() => {
    const pts: Array<[number, number]> = [
      [0, 0],
      [mb1x, mb1y],
      [mb2x, mb2y],
      [mxx, mxy],
    ];
    if (
      morphCoords &&
      Math.abs(morphCoords[0]) <= 8 &&
      Math.abs(morphCoords[1]) <= 8
    ) {
      pts.push([morphCoords[0] * mb1x, morphCoords[0] * mb1y]);
      pts.push([morphCoords[1] * mb2x, morphCoords[1] * mb2y]);
    } else if (coords) {
      pts.push([coords[0] * eff.b1[0], coords[0] * eff.b1[1]]);
      pts.push([coords[1] * eff.b2[0], coords[1] * eff.b2[1]]);
    }
    return makeTightViewport(size.width, size.height, pts, {
      minRange: 3.6,
      maxRange: 5.5,
      padFactor: 1.15,
      padAbs: 0.65,
    });
  }, [size.width, size.height, mb1x, mb1y, mb2x, mb2y, mxx, mxy, morphCoords, coords, eff]);

  useEffect(() => {
    if (algebraicCard) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, 1, 'x', 'y');
    if (morphIsBasis) {
      drawWarpedGrid(
        ctx,
        vp,
        [
          [mb1x, mb2x],
          [mb1y, mb2y],
        ],
        palette.warpedGridFlip,
        6
      );
    }

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [b1x, b1y] = worldToScreen(vp, mb1x, mb1y);
    const [b2x, b2y] = worldToScreen(vp, mb2x, mb2y);
    const [xx, xy] = worldToScreen(vp, mxx, mxy);

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 12);

    const fmtCoord = (v: number) => (isMorphing ? formatNum(v, 1) : toFraction(v));

    if (
      morphCoords &&
      Math.abs(morphCoords[0]) <= 10 &&
      Math.abs(morphCoords[1]) <= 10
    ) {
      const p1: [number, number] = [morphCoords[0] * mb1x, morphCoords[0] * mb1y];
      const [p1sx, p1sy] = worldToScreen(vp, p1[0], p1[1]);
      const p2: [number, number] = [morphCoords[1] * mb2x, morphCoords[1] * mb2y];
      const [p2sx, p2sy] = worldToScreen(vp, p2[0], p2[1]);

      ctx.save();
      ctx.strokeStyle = palette.dashedRef;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p1sx, p1sy);
      ctx.lineTo(xx, xy);
      ctx.moveTo(p2sx, p2sy);
      ctx.lineTo(xx, xy);
      ctx.stroke();
      ctx.restore();

      if (Math.abs(morphCoords[0] - 1) > 0.08 && Math.abs(morphCoords[0]) > 0.08) {
        drawArrow(ctx, ox, oy, p1sx, p1sy, palette.tertiary, 1.8, undefined, true, false, palette);
        placer.addPointLabel(`${fmtCoord(morphCoords[0])}v₁`, p1sx, p1sy, palette.tertiary, 0, -18, 10);
      }
      if (Math.abs(morphCoords[1] - 1) > 0.08 && Math.abs(morphCoords[1]) > 0.08) {
        drawArrow(ctx, ox, oy, p2sx, p2sy, palette.secondary, 1.8, undefined, true, false, palette);
        placer.addPointLabel(`${fmtCoord(morphCoords[1])}v₂`, p2sx, p2sy, palette.secondary, 0, -18, 10);
      }
    }

    drawArrow(ctx, ox, oy, b1x, b1y, palette.tertiary, 3, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, b2x, b2y, palette.secondary, 3, undefined, false, false, palette);
    drawArrow(
      ctx,
      ox,
      oy,
      xx,
      xy,
      mode !== 'sandbox' ? palette.text : palette.ok,
      3.4,
      undefined,
      false,
      false,
      palette
    );

    if (canDrag) {
      drawDraggableHandle(ctx, b1x, b1y, palette.tertiary, dragTarget === 'v1' || hoverTarget === 'v1', palette);
      drawDraggableHandle(ctx, b2x, b2y, palette.secondary, dragTarget === 'v2' || hoverTarget === 'v2', palette);
      drawDraggableHandle(ctx, xx, xy, palette.ok, dragTarget === 'x' || hoverTarget === 'x', palette);
    }

    placer.addVectorLabel(
      `v₁ (${fmtCoord(mb1x)}, ${fmtCoord(mb1y)})`,
      ox,
      oy,
      b1x,
      b1y,
      palette.tertiary,
      { offset: 22, normalSign: -1 }
    );
    placer.addVectorLabel(
      `v₂ (${fmtCoord(mb2x)}, ${fmtCoord(mb2y)})`,
      ox,
      oy,
      b2x,
      b2y,
      palette.secondary,
      { offset: 22, normalSign: 1 }
    );
    placer.addVectorLabel(
      `x (${fmtCoord(mxx)}, ${fmtCoord(mxy)})`,
      ox,
      oy,
      xx,
      xy,
      mode !== 'sandbox' ? palette.text : palette.ok,
      { offset: 22 }
    );
    placer.drawAll();
  }, [
    mode,
    algebraicCard,
    vp,
    size,
    mb1x,
    mb1y,
    mb2x,
    mb2y,
    mxx,
    mxy,
    morphIsBasis,
    morphCoords,
    isMorphing,
    canDrag,
    dragTarget,
    hoverTarget,
    palette,
  ]);

  if (algebraicCard) {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="space-y-3 p-4 text-xs">
          <div className="font-semibold" style={{ color: palette.primary }}>
            Step {walkthroughStep + 1} · {algebraicCard.title}
          </div>
          <MathTex tex={algebraicCard.tex} block />
          <p className="text-[11px]" style={{ color: palette.textMuted }}>
            {algebraicCard.note}
          </p>
        </div>
      </div>
    );
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const [xx, xy] = worldToScreen(vp, xVec[0], xVec[1]);
    const [b1x, b1y] = worldToScreen(vp, v1[0], v1[1]);
    const [b2x, b2y] = worldToScreen(vp, v2[0], v2[1]);
    const dists: { id: 'x' | 'v1' | 'v2'; d: number }[] = [
      { id: 'x', d: Math.hypot(sx - xx, sy - xy) },
      { id: 'v1', d: Math.hypot(sx - b1x, sy - b1y) },
      { id: 'v2', d: Math.hypot(sx - b2x, sy - b2y) },
    ];
    dists.sort((p, q) => p.d - q.d);
    if (dists[0].d < 22) {
      setDragTarget(dists[0].id);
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
      if (dragTarget === 'x') setXVec([sxSnap, sySnap]);
      else if (dragTarget === 'v1') setV1([sxSnap, sySnap]);
      else setV2([sxSnap, sySnap]);
      return;
    }
    const [xx, xy] = worldToScreen(vp, xVec[0], xVec[1]);
    const [b1x, b1y] = worldToScreen(vp, v1[0], v1[1]);
    const [b2x, b2y] = worldToScreen(vp, v2[0], v2[1]);
    if (Math.hypot(sx - xx, sy - xy) < 20) setHoverTarget('x');
    else if (Math.hypot(sx - b1x, sy - b1y) < 20) setHoverTarget('v1');
    else if (Math.hypot(sx - b2x, sy - b2y) < 20) setHoverTarget('v2');
    else setHoverTarget(null);
  };

  const hudItems: TelemetryItem[] = [
    { label: 'x (std)', value: `(${toFraction(eff.x[0])}, ${toFraction(eff.x[1])})`, tone: 'ok' },
    {
      label: '(x)_B',
      value: coords ? `(${toFraction(coords[0])}, ${toFraction(coords[1])})` : 'UNDEFINED',
      tone: coords ? 'primary' : 'secondary',
    },
    { label: 'det([v₁ v₂])', value: toFraction(det), tone: isBasis ? 'tertiary' : 'err' },
  ];

  if (mode === 'hook') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            {isLesson52
              ? 'Every basis of ℝ² needs 2 independent vectors'
              : 'Skewed grid: x = 2v₁ + 1v₂'}
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              v₁
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              v₂
            </span>
          </div>
        </div>
        <div ref={wrapRef} className="h-[310px] w-full" style={{ backgroundColor: palette.bg }}>
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>
      </div>
    );
  }

  if (mode !== 'sandbox') {
    const caption =
      mode === 'discovery'
        ? PRESETS[discoveryIdx]?.note
        : coords
        ? `x = (${toFraction(coords[0])})v₁ + (${toFraction(coords[1])})v₂`
        : 'Collinear basis candidates (det = 0)';
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            {caption}
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              v₁
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              v₂
            </span>
          </div>
        </div>

        <div className={mode === 'discovery' ? 'grid lg:grid-cols-12' : ''}>
          <div
            ref={wrapRef}
            className={`${
              mode === 'discovery'
                ? 'h-[340px] border-t border-b lg:col-span-7 lg:border-b-0 lg:border-r'
                : 'h-[340px]'
            } w-full`}
            style={{ backgroundColor: palette.bg, borderColor: palette.border }}
          >
            <canvas ref={canvasRef} className="block h-full w-full" />
          </div>

          {mode === 'discovery' && (
            <div
              className="flex flex-col justify-between gap-3 border-t p-4 text-xs lg:col-span-5"
              style={{ borderColor: palette.border }}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((p, idx) => (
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
                      {p.shortLabel}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                  {PRESETS[discoveryIdx]?.note}
                </p>
              </div>

              <div className="border-t pt-3" style={{ borderColor: palette.border }}>
                {coords ? (
                  <MathTex
                    tex={String.raw`\mathbf{x} = (${toLatexFraction(coords[0])})\mathbf{v}_1 + (${toLatexFraction(coords[1])})\mathbf{v}_2 \implies (\mathbf{x})_B = \begin{bmatrix}${toLatexFraction(coords[0])}\\${toLatexFraction(coords[1])}\end{bmatrix}`}
                    block
                  />
                ) : (
                  <div className="font-semibold" style={{ color: palette.secondary }}>
                    Collinear basis candidates (det = 0) fail uniqueness and spanning.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Custom Basis Coordinates"
        badge={{
          text: isBasis ? 'VALID BASIS OF ℝ²' : 'NOT A BASIS (DET = 0)',
          tone: isBasis ? 'ok' : 'err',
        }}
        items={hudItems}
      />

      <div className="grid lg:grid-cols-12">
        <div
          ref={wrapRef}
          className="h-[350px] w-full border-b lg:col-span-7 lg:border-b-0 lg:border-r"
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

        <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px]" style={{ color: palette.textMuted }}>
                  Drag x, v₁, or v₂ on the grid.
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const prev1: [number, number] = [...v1];
                      setV1([...v2]);
                      setV2(prev1);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: palette.secondaryFill,
                      borderColor: palette.secondary,
                      color: palette.secondary,
                    }}
                  >
                    <ArrowLeftRight className="h-3 w-3" /> Swap Order (v₁ ↔ v₂)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setV1([2, 1]);
                      setV2([-1, 1]);
                      setXVec([3, 3]);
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
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setV1([...p.v1]);
                      setV2([...p.v2]);
                      setXVec([...p.x]);
                    }}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-medium transition"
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
            </div>

            <div
              className="rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              {coords ? (
                <MathTex
                  tex={String.raw`\mathbf{x} = \begin{bmatrix}${toLatexFraction(eff.x[0])}\\${toLatexFraction(eff.x[1])}\end{bmatrix} = (${toLatexFraction(coords[0])})\mathbf{v}_1 + (${toLatexFraction(coords[1])})\mathbf{v}_2 \implies (\mathbf{x})_B = \begin{bmatrix}${toLatexFraction(coords[0])}\\${toLatexFraction(coords[1])}\end{bmatrix}`}
                  block
                />
              ) : (
                <div className="py-1 text-center font-semibold" style={{ color: palette.err }}>
                  Because v₁ and v₂ are collinear (det = 0), B fails both uniqueness and spanning.
                </div>
              )}
            </div>
          </div>
      </div>
    </div>
  );
};
