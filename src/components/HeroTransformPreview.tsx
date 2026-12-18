import React, { useEffect, useRef, useState } from 'react';
import { useCanvasPalette } from '../theme/canvasPalette';
import {
  drawArrow,
  drawWarpedGrid,
  makeViewport,
  setupHiDPICanvas,
  toFraction,
  useInterpolatedValues,
  worldToScreen,
} from '../visualizers/canvasUtils';

type HeroPresetId = 'shear' | 'rotate' | 'eigen';

interface HeroPreset {
  id: HeroPresetId;
  label: string;
  m: [[number, number], [number, number]];
}

const HERO_PRESETS: HeroPreset[] = [
  {
    id: 'shear',
    label: 'Shear',
    m: [
      [1, 0.9],
      [0, 1],
    ],
  },
  {
    id: 'rotate',
    label: 'Rotate',
    m: [
      [Math.cos((48 * Math.PI) / 180), -Math.sin((48 * Math.PI) / 180)],
      [Math.sin((48 * Math.PI) / 180), Math.cos((48 * Math.PI) / 180)],
    ],
  },
  {
    id: 'eigen',
    label: 'Eigen',
    m: [
      [1.45, 0.45],
      [0.45, 1.45],
    ],
  },
];

const CANVAS_W = 264;
const CANVAS_H = 172;
const VIEW_RANGE = 2.35;

export const HeroTransformPreview: React.FC = () => {
  const palette = useCanvasPalette();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);
  const [customMatrix, setCustomMatrix] = useState<[[number, number], [number, number]] | null>(null);
  const [dragging, setDragging] = useState<'e1' | 'e2' | null>(null);
  const [hoverHandle, setHoverHandle] = useState<'e1' | 'e2' | null>(null);

  // Gentle idle cycle that pauses permanently once the user clicks a pill or drags a vector
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % HERO_PRESETS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused]);

  const activePreset = HERO_PRESETS[activeIdx] ?? HERO_PRESETS[0];
  const targetMatrix = customMatrix ?? activePreset.m;
  const isEigen = !customMatrix && activePreset.id === 'eigen';

  const [ma, mb, mc, md, eigenAlpha] = useInterpolatedValues(
    [
      targetMatrix[0][0],
      targetMatrix[0][1],
      targetMatrix[1][0],
      targetMatrix[1][1],
      isEigen ? 1 : 0,
    ],
    { durationMs: 650, immediate: dragging !== null }
  );

  const detVal = ma * md - mb * mc;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const vp = makeViewport(CANVAS_W, CANVAS_H, VIEW_RANGE);
    const [ox, oy] = worldToScreen(vp, 0, 0);

    // Subtle static reference axes
    ctx.save();
    ctx.strokeStyle = palette.axes;
    ctx.globalAlpha = palette.isDark ? 0.34 : 0.38;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(CANVAS_W, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, CANVAS_H);
    ctx.stroke();
    ctx.restore();

    // Transformed 2D grid (flips tint when determinant < 0)
    drawWarpedGrid(
      ctx,
      vp,
      [
        [ma, mb],
        [mc, md],
      ],
      detVal < 0 ? palette.warpedGridFlip : palette.warpedGrid
    );

    // Faint dashed original unit square
    const [u1x, u1y] = worldToScreen(vp, 1, 0);
    const [u12x, u12y] = worldToScreen(vp, 1, 1);
    const [u2x, u2y] = worldToScreen(vp, 0, 1);
    ctx.save();
    ctx.strokeStyle = palette.dashedRef;
    ctx.globalAlpha = 0.55;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(u1x, u1y);
    ctx.lineTo(u12x, u12y);
    ctx.lineTo(u2x, u2y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Eigenlines (fade smoothly in/out when Eigen preset is active)
    if (eigenAlpha > 0.02) {
      const span = 4;
      const drawEigenLine = (dx: number, dy: number, color: string) => {
        const [x1, y1] = worldToScreen(vp, -dx * span, -dy * span);
        const [x2, y2] = worldToScreen(vp, dx * span, dy * span);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.55 * eigenAlpha;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      };
      drawEigenLine(1, 1, palette.secondary);
      drawEigenLine(-1, 1, palette.primary);
    }

    // Transformed unit square parallelogram
    const [c1x, c1y] = worldToScreen(vp, ma, mc);
    const [c2x, c2y] = worldToScreen(vp, mb, md);
    const [sumx, sumy] = worldToScreen(vp, ma + mb, mc + md);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(c1x, c1y);
    ctx.lineTo(sumx, sumy);
    ctx.lineTo(c2x, c2y);
    ctx.closePath();
    ctx.fillStyle = detVal < 0 ? palette.secondaryFill : palette.primaryFill;
    ctx.fill();
    ctx.strokeStyle = detVal < 0 ? palette.secondary : palette.primary;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();

    // Basis vectors T(e1) & T(e2)
    drawArrow(ctx, ox, oy, c1x, c1y, palette.primary, 2.4, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, c2x, c2y, palette.tertiary, 2.4, undefined, false, false, palette);

    // Subtle interactive drag handles on tips
    const drawTipHandle = (x: number, y: number, color: string, active: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, active ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = palette.handleFill;
      ctx.fill();
      ctx.lineWidth = active ? 2.2 : 1.5;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();
    };
    drawTipHandle(c1x, c1y, palette.primary, dragging === 'e1' || hoverHandle === 'e1');
    drawTipHandle(c2x, c2y, palette.tertiary, dragging === 'e2' || hoverHandle === 'e2');

    // Subtle origin anchor dot
    ctx.save();
    ctx.fillStyle = palette.text;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, [ma, mb, mc, md, detVal, eigenAlpha, palette, dragging, hoverHandle]);

  const getPointerWorld = (e: React.PointerEvent<HTMLCanvasElement>): { sx: number; sy: number; wx: number; wy: number } => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const sy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    const vp = makeViewport(CANVAS_W, CANVAS_H, VIEW_RANGE);
    const wx = (sx - vp.cx) / vp.scale;
    const wy = (vp.cy - sy) / vp.scale;
    return { sx, sy, wx, wy };
  };

  const hitTestHandle = (sx: number, sy: number): 'e1' | 'e2' | null => {
    const vp = makeViewport(CANVAS_W, CANVAS_H, VIEW_RANGE);
    const [c1x, c1y] = worldToScreen(vp, ma, mc);
    const [c2x, c2y] = worldToScreen(vp, mb, md);
    const d1 = Math.hypot(sx - c1x, sy - c1y);
    const d2 = Math.hypot(sx - c2x, sy - c2y);
    const hitRadius = 16;
    if (d1 <= hitRadius && d1 <= d2) return 'e1';
    if (d2 <= hitRadius) return 'e2';
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getPointerWorld(e);
    const hit = hitTestHandle(sx, sy);
    if (!hit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setPaused(true);
    setDragging(hit);
    setCustomMatrix([
      [ma, mb],
      [mc, md],
    ]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy, wx, wy } = getPointerWorld(e);
    if (!dragging) {
      setHoverHandle(hitTestHandle(sx, sy));
      return;
    }
    const snap = (v: number) => Math.max(-2, Math.min(2, Math.round(v * 4) / 4));
    const nx = snap(wx);
    const ny = snap(wy);
    setCustomMatrix((prev) => {
      const cur = prev ?? [
        [ma, mb],
        [mc, md],
      ];
      if (dragging === 'e1') {
        return [
          [nx, cur[0][1]],
          [ny, cur[1][1]],
        ];
      }
      return [
        [cur[0][0], nx],
        [cur[1][0], ny],
      ];
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragging && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(null);
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        className="relative h-[172px] w-[264px] overflow-hidden"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 78% at 50% 50%, black 66%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 78% 78% at 50% 50%, black 66%, transparent 100%)',
        }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            if (!dragging) setHoverHandle(null);
          }}
          className="block h-full w-full touch-none"
          style={{
            cursor: dragging ? 'grabbing' : hoverHandle ? 'grab' : 'default',
          }}
          aria-label={`Interactive 2D linear transformation preview: ${customMatrix ? 'Custom' : activePreset.label}. Drag basis vector tips to transform.`}
        />
      </div>

      <div className="flex items-center gap-1.5" role="group" aria-label="Preview transformation">
        {HERO_PRESETS.map((preset, idx) => {
          const isActive = !customMatrix && idx === activeIdx;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setPaused(true);
                setCustomMatrix(null);
                setActiveIdx(idx);
              }}
              aria-pressed={isActive}
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors"
              style={
                isActive
                  ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent-text)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }
              }
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div
        className="font-mono text-[10px] tabular-nums"
        style={{ color: 'var(--text-muted)' }}
        title="Drag the vector tips above to edit the matrix directly"
      >
        det = {toFraction(detVal, 16, 2)} · drag vectors
      </div>
    </div>
  );
};
