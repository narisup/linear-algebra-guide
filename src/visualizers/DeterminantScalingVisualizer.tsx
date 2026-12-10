import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  chooseNiceTickStep,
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
  Viewport,
  worldToScreen,
} from './canvasUtils';

const ROW_OP_LIMIT = 64;

interface Preset {
  id: string;
  label: string;
  shortLabel: string;
  m: [[number, number], [number, number]];
  note: string;
}

const PRESETS: Preset[] = [
  {
    id: 'expand',
    label: 'Stretch [2 1; 0 3/2]',
    shortLabel: 'Stretch',
    m: [
      [2, 1],
      [0, 1.5],
    ],
    note: 'Upper triangular: det = 2 × 3/2 = +3 (area tripled, orientation kept).',
  },
  {
    id: 'flip',
    label: 'Reflection [0 2; 3/2 0]',
    shortLabel: 'Reflection',
    m: [
      [0, 2],
      [1.5, 0],
    ],
    note: 'Swapped orientation: det = −3 (negative sign means orientation flipped).',
  },
  {
    id: 'singular',
    label: 'Singular [2 3; 1 3/2]',
    shortLabel: 'Singular',
    m: [
      [2, 3],
      [1, 1.5],
    ],
    note: 'Proportional columns: unit square collapses onto a 1D line (det = 0).',
  },
  {
    id: 'shear',
    label: 'Row-Add Shear [1 2; 0 1]',
    shortLabel: 'Shear',
    m: [
      [1, 2],
      [0, 1],
    ],
    note: 'R₁ + 2R₂ shear: parallelogram leans right, yet det = +1 (area unchanged).',
  },
];

export const DeterminantScalingVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 340);

  const [mat, setMat] = useState<[[number, number], [number, number]]>([
    [2, 0.5],
    [0.5, 1.5],
  ]);
  const [discoveryPreset, setDiscoveryPreset] = useState<number>(0);
  const [dragTarget, setDragTarget] = useState<'col1' | 'col2' | null>(null);
  const [hoverTarget, setHoverTarget] = useState<'col1' | 'col2' | null>(null);
  const [lastOpNote, setLastOpNote] = useState<string>(
    'Drag either column tip or apply a row operation below.'
  );
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  const activeMatrix = useMemo<[[number, number], [number, number]]>(() => {
    if (mode === 'hook') {
      return [
        [2, 0.5],
        [0.5, 1.5],
      ];
    }
    if (mode === 'discovery') {
      return (PRESETS[discoveryPreset] ?? PRESETS[0]).m;
    }
    if (mode === 'walkthrough') {
      if (walkthroughStep <= 0) {
        return [
          [1, 0],
          [0, 1],
        ];
      }
      if (walkthroughStep === 1) {
        return [
          [2, 1],
          [0, 2],
        ];
      }
      if (walkthroughStep === 2) {
        return [
          [0, 2],
          [2, 1],
        ];
      }
      return [
        [2, 1],
        [4, 2],
      ];
    }
    if (mode === 'walkthrough2') {
      if (walkthroughStep <= 0) {
        return [
          [2, 1],
          [1, 2],
        ];
      }
      if (walkthroughStep === 1) {
        return [
          [4, 2],
          [2, 4],
        ];
      }
      return [
        [2 / 3, -1 / 3],
        [-1 / 3, 2 / 3],
      ];
    }
    return mat;
  }, [mode, discoveryPreset, walkthroughStep, mat]);

  const [[a, b], [c, d]] = activeMatrix;
  const det = a * d - b * c;
  const isSingular = Math.abs(det) < 0.025;
  const isFlipped = det < -0.025;
  // Stage 1 (hook) and Stage 2 (discovery) are clean read-only / preset-driven; Stage 5 (sandbox) is draggable
  const canDrag = mode === 'sandbox';

  const [ma, mb, mc, md] = useInterpolatedValues([a, b, c, d], {
    durationMs: 450,
    immediate: dragTarget !== null,
  });
  const morphMatrix = useMemo<[[number, number], [number, number]]>(
    () => [
      [ma, mb],
      [mc, md],
    ],
    [ma, mb, mc, md]
  );
  const morphDet = ma * md - mb * mc;
  const morphSingular = Math.abs(morphDet) < 0.025;
  const morphFlipped = morphDet < -0.025;
  const isMorphing =
    Math.abs(ma - a) > 1e-3 ||
    Math.abs(mb - b) > 1e-3 ||
    Math.abs(mc - c) > 1e-3 ||
    Math.abs(md - d) > 1e-3;

  const dragVpRef = useRef<Viewport | null>(null);
  const [dragVp, setDragVp] = useState<Viewport | null>(null);
  const pointerPosRef = useRef<{ sx: number; sy: number } | null>(null);

  const autoVp = useMemo(
    () =>
      makeTightViewport(
        size.width,
        size.height,
        [
          [0, 0],
          [1, 0],
          [0, 1],
          [ma, mc],
          [mb, md],
          [ma + mb, mc + md],
        ],
        { minRange: 1.8, maxRange: 160, padFactor: 1.2, padAbs: 0.5 }
      ),
    [size.width, size.height, ma, mb, mc, md]
  );

  const vp = dragTarget && dragVp ? dragVp : autoVp;

  const updateDraggedColumn = (target: 'col1' | 'col2', activeVp: Viewport, sx: number, sy: number) => {
    const PAD = 18;
    const clampedSx = Math.max(PAD, Math.min(activeVp.width - PAD, sx));
    const clampedSy = Math.max(PAD, Math.min(activeVp.height - PAD, sy));
    const [wx, wy] = screenToWorld(activeVp, clampedSx, clampedSy);
    const tickStep = chooseNiceTickStep(activeVp);
    const snapInv = tickStep <= 1 ? 4 : tickStep <= 2 ? 2 : 1;
    const snappedX = Math.max(-ROW_OP_LIMIT, Math.min(ROW_OP_LIMIT, Math.round(wx * snapInv) / snapInv));
    const snappedY = Math.max(-ROW_OP_LIMIT, Math.min(ROW_OP_LIMIT, Math.round(wy * snapInv) / snapInv));
    setMat((prev) =>
      target === 'col1'
        ? [
            [snappedX, prev[0][1]],
            [snappedY, prev[1][1]],
          ]
        : [
            [prev[0][0], snappedX],
            [prev[1][0], snappedY],
          ]
    );
    setLimitNotice(null);
    setLastOpNote('Dragging column vector live.');
  };

  useEffect(() => {
    if (!dragTarget) return;
    let rafId = 0;
    let lastTime = performance.now();

    const stepEdgeZoom = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const curVp = dragVpRef.current;
      const pos = pointerPosRef.current;

      if (curVp && pos) {
        const borderX = curVp.width * 0.1;
        const borderY = curVp.height * 0.1;
        const inOuterBorder =
          pos.sx <= borderX ||
          pos.sx >= curVp.width - borderX ||
          pos.sy <= borderY ||
          pos.sy >= curVp.height - borderY;

        if (inOuterBorder) {
          const minScale = Math.min(curVp.width, curVp.height) / (2 * ROW_OP_LIMIT);
          if (curVp.scale > minScale + 1e-4) {
            const nextScale = Math.max(minScale, curVp.scale / Math.exp(0.55 * dt));
            const nextVp: Viewport = { ...curVp, scale: nextScale };
            dragVpRef.current = nextVp;
            setDragVp(nextVp);
            updateDraggedColumn(dragTarget, nextVp, pos.sx, pos.sy);
          }
        }
      }
      rafId = requestAnimationFrame(stepEdgeZoom);
    };

    rafId = requestAnimationFrame(stepEdgeZoom);
    return () => cancelAnimationFrame(rafId);
  }, [dragTarget]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const tickStep = chooseNiceTickStep(vp);
    drawThemedGrid(ctx, vp, palette, tickStep, 'x', 'y');
    drawWarpedGrid(
      ctx,
      vp,
      morphMatrix,
      morphFlipped ? palette.warpedGridFlip : palette.warpedGrid
    );

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [u1x, u1y] = worldToScreen(vp, 1, 0);
    const [u12x, u12y] = worldToScreen(vp, 1, 1);
    const [u2x, u2y] = worldToScreen(vp, 0, 1);

    // Original unit square dashed reference (Area = 1)
    ctx.save();
    ctx.strokeStyle = palette.dashedRef;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(u1x, u1y);
    ctx.lineTo(u12x, u12y);
    ctx.lineTo(u2x, u2y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    const [c1x, c1y] = worldToScreen(vp, ma, mc);
    const [c2x, c2y] = worldToScreen(vp, mb, md);
    const [sumx, sumy] = worldToScreen(vp, ma + mb, mc + md);

    // Transformed parallelogram fill
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(c1x, c1y);
    ctx.lineTo(sumx, sumy);
    ctx.lineTo(c2x, c2y);
    ctx.closePath();

    const fillColor = morphSingular
      ? palette.secondaryFill
      : morphFlipped
      ? palette.errFill
      : palette.okFill;
    const strokeColor = morphSingular ? palette.secondary : morphFlipped ? palette.err : palette.ok;
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    drawArrow(ctx, ox, oy, c1x, c1y, palette.primary, 2.8, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, c2x, c2y, palette.tertiary, 2.8, undefined, false, false, palette);

    if (canDrag) {
      drawDraggableHandle(
        ctx,
        c1x,
        c1y,
        palette.primary,
        dragTarget === 'col1' || hoverTarget === 'col1',
        palette
      );
      drawDraggableHandle(
        ctx,
        c2x,
        c2y,
        palette.tertiary,
        dragTarget === 'col2' || hoverTarget === 'col2',
        palette
      );
    }

    const fmtCoord = (v: number) => (isMorphing ? formatNum(v, 1) : toFraction(v));
    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 12);
    placer.addVectorLabel(
      `col₁ (${fmtCoord(ma)}, ${fmtCoord(mc)})`,
      ox,
      oy,
      c1x,
      c1y,
      palette.primary,
      { offset: 22, normalSign: -1 }
    );
    placer.addVectorLabel(
      `col₂ (${fmtCoord(mb)}, ${fmtCoord(md)})`,
      ox,
      oy,
      c2x,
      c2y,
      palette.tertiary,
      { offset: 22, normalSign: 1 }
    );
    placer.drawAll();
  }, [
    vp,
    size,
    morphMatrix,
    ma,
    mb,
    mc,
    md,
    morphSingular,
    morphFlipped,
    isMorphing,
    canDrag,
    dragTarget,
    hoverTarget,
    palette,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const [c1x, c1y] = worldToScreen(vp, ma, mc);
    const [c2x, c2y] = worldToScreen(vp, mb, md);
    const d1 = Math.hypot(sx - c1x, sy - c1y);
    const d2 = Math.hypot(sx - c2x, sy - c2y);
    if (d1 < 22 || d2 < 22) {
      const target = d1 <= d2 ? 'col1' : 'col2';
      dragVpRef.current = vp;
      setDragVp(vp);
      pointerPosRef.current = { sx, sy };
      setDragTarget(target);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (dragTarget) {
      pointerPosRef.current = { sx, sy };
      const activeVp = dragVpRef.current ?? vp;
      updateDraggedColumn(dragTarget, activeVp, sx, sy);
      return;
    }

    const [c1x, c1y] = worldToScreen(vp, ma, mc);
    const [c2x, c2y] = worldToScreen(vp, mb, md);
    const d1 = Math.hypot(sx - c1x, sy - c1y);
    const d2 = Math.hypot(sx - c2x, sy - c2y);
    if (d1 < 20) setHoverTarget('col1');
    else if (d2 < 20) setHoverTarget('col2');
    else setHoverTarget(null);
  };

  const applyRowOp = (op: 'scaleR1' | 'swap' | 'addR2toR1' | 'subR2fromR1' | 'scaleAll2') => {
    const [[x1, x2], [y1, y2]] = mat;
    let next: [[number, number], [number, number]];
    let note: string;

    if (op === 'scaleR1') {
      next = [
        [x1 * 2, x2 * 2],
        [y1, y2],
      ];
      note = 'Scaled Row 1 by 2 → det(A) doubles (2×).';
    } else if (op === 'swap') {
      next = [
        [y1, y2],
        [x1, x2],
      ];
      note = 'Swapped Row 1 ↔ Row 2 → det(A) flips sign (−det).';
    } else if (op === 'addR2toR1') {
      next = [
        [x1 + y1, x2 + y2],
        [y1, y2],
      ];
      note = 'Applied R₁ ← R₁ + R₂ → det(A) stays unchanged (area preserved).';
    } else if (op === 'subR2fromR1') {
      next = [
        [x1 - y1, x2 - y2],
        [y1, y2],
      ];
      note = 'Applied R₁ ← R₁ − R₂ → det(A) stays unchanged (area preserved).';
    } else {
      next = [
        [x1 * 2, x2 * 2],
        [y1 * 2, y2 * 2],
      ];
      note = 'Scaled entire 2×2 matrix by 2 → det(2A) = 2² det(A) = 4 det(A).';
    }

    const exceeds = next.some((row) =>
      row.some((v) => !Number.isFinite(v) || Math.abs(v) > ROW_OP_LIMIT)
    );
    if (exceeds) {
      setLimitNotice(`Ceiling reached (|entry| > ${ROW_OP_LIMIT}) — reset or reverse`);
      return;
    }

    const cleanNext: [[number, number], [number, number]] = [
      [Math.round(next[0][0] * 1e6) / 1e6, Math.round(next[0][1] * 1e6) / 1e6],
      [Math.round(next[1][0] * 1e6) / 1e6, Math.round(next[1][1] * 1e6) / 1e6],
    ];
    setLimitNotice(null);
    setLastOpNote(note);
    setMat(cleanNext);
  };

  const hudItems: TelemetryItem[] = [
    {
      label: 'det(A)',
      value: toFraction(det),
      tone: isSingular ? 'secondary' : isFlipped ? 'err' : 'ok',
    },
    { label: 'Area Scale', value: `${toFraction(Math.abs(det))}×`, tone: 'tertiary' },
    {
      label: 'Orientation',
      value: isSingular ? 'Collapsed' : isFlipped ? 'Flipped (−)' : 'Preserved (+)',
      tone: isSingular ? 'secondary' : isFlipped ? 'err' : 'ok',
    },
  ];

  const isTwoColumn = mode === 'discovery' || mode === 'sandbox';

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Signed Area Scaling"
        badge={{
          text: isSingular ? 'DET = 0 · SINGULAR' : isFlipped ? 'ORIENTATION FLIPPED' : 'INVERTIBLE',
          tone: isSingular ? 'secondary' : isFlipped ? 'err' : 'ok',
        }}
        items={hudItems}
      />

      <div className={isTwoColumn ? 'grid lg:grid-cols-12' : ''}>
        <div
          ref={containerRef}
          className={`${
            isTwoColumn
              ? 'h-[350px] border-b lg:col-span-7 lg:border-b-0 lg:border-r'
              : 'h-[330px]'
          } w-full`}
          style={{ backgroundColor: palette.bg, borderColor: palette.border }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => {
              dragVpRef.current = null;
              pointerPosRef.current = null;
              setDragVp(null);
              setDragTarget(null);
            }}
            onPointerCancel={() => {
              dragVpRef.current = null;
              pointerPosRef.current = null;
              setDragVp(null);
              setDragTarget(null);
            }}
            className={`block h-full w-full touch-none ${
              canDrag ? (hoverTarget || dragTarget ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
          />
        </div>

        {/* Side panel for Stage 2 (discovery) and Stage 5 (sandbox) */}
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
                {PRESETS.slice(0, 3).map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDiscoveryPreset(idx)}
                    className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                    style={
                      discoveryPreset === idx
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
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <BracketedMatrixInput label="A =" values={activeMatrix} />
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                {PRESETS[discoveryPreset]?.note}
              </p>
            </div>
            <div
              className="rounded-lg border px-3 py-2"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex
                tex={String.raw`\det(A) = (${toLatexFraction(a)})(${toLatexFraction(d)}) - (${toLatexFraction(b)})(${toLatexFraction(c)}) = ${toLatexFraction(det)}`}
                block
              />
            </div>
          </div>
        )}

        {mode === 'sandbox' && (
          <div className="space-y-3 p-4 text-xs lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium" style={{ color: palette.primary }}>
                {lastOpNote}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMat([
                    [2, 0.5],
                    [0.5, 1.5],
                  ]);
                  setLimitNotice(null);
                  setLastOpNote('Reset to default invertible matrix.');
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

            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <BracketedMatrixInput
                label="A ="
                values={mat}
                step={0.5}
                min={-ROW_OP_LIMIT}
                max={ROW_OP_LIMIT}
                onChange={(r, cIdx, numVal) => {
                  const next: [[number, number], [number, number]] = [
                    [...mat[0]] as [number, number],
                    [...mat[1]] as [number, number],
                  ];
                  next[r][cIdx] = numVal;
                  setLimitNotice(null);
                  setMat(next);
                  setLastOpNote('Edited matrix entry directly.');
                }}
              />
              <div className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
                det(A) ={' '}
                <span
                  className="font-bold"
                  style={{
                    color: isSingular ? palette.secondary : isFlipped ? palette.err : palette.ok,
                  }}
                >
                  {toFraction(det)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setMat([
                      [p.m[0][0], p.m[0][1]],
                      [p.m[1][0], p.m[1][1]],
                    ]);
                    setLimitNotice(null);
                    setLastOpNote(p.note);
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

            <div
              className="space-y-2 border-t pt-2.5"
              style={{ borderColor: palette.border }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: palette.textMuted }}
                >
                  Row Operations
                </span>
                {limitNotice && (
                  <span
                    className="rounded border px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      color: palette.err,
                      borderColor: palette.err,
                      backgroundColor: palette.errFill,
                    }}
                  >
                    {limitNotice}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { op: 'scaleR1' as const, label: '2 × Row 1 (det ×2)', color: palette.tertiary },
                  { op: 'swap' as const, label: 'Swap R₁ ↔ R₂ (−det)', color: palette.err },
                  { op: 'addR2toR1' as const, label: 'R₁ + R₂ (Same det)', color: palette.ok },
                  { op: 'subR2fromR1' as const, label: 'R₁ − R₂ (Same det)', color: palette.ok },
                  { op: 'scaleAll2' as const, label: '2A (det ×4)', color: palette.secondary },
                ].map((btn) => (
                  <button
                    key={btn.op}
                    type="button"
                    onClick={() => applyRowOp(btn.op)}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                    style={{
                      backgroundColor: palette.badgeBg,
                      borderColor: palette.borderStrong,
                      color: btn.color,
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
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
            tex={String.raw`A = \begin{bmatrix} ${toLatexFraction(a)} & ${toLatexFraction(b)} \\ ${toLatexFraction(c)} & ${toLatexFraction(d)} \end{bmatrix}, \qquad \det(A) = (${toLatexFraction(a)})(${toLatexFraction(d)}) - (${toLatexFraction(b)})(${toLatexFraction(c)}) = ${toLatexFraction(det)}`}
            block
          />
        </div>
      )}
    </div>
  );
};
