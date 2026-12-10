import React, { useEffect, useRef, useState } from 'react';
import { useCanvasPalette } from '../theme/canvasPalette';
import {
  drawArrow,
  drawWarpedGrid,
  makeViewport,
  setupHiDPICanvas,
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

export const HeroTransformPreview: React.FC = () => {
  const palette = useCanvasPalette();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);

  // Gentle idle cycle that pauses permanently once the user clicks a pill
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % HERO_PRESETS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused]);

  const activePreset = HERO_PRESETS[activeIdx] ?? HERO_PRESETS[0];
  const isEigen = activePreset.id === 'eigen';

  const [ma, mb, mc, md, eigenAlpha] = useInterpolatedValues(
    [
      activePreset.m[0][0],
      activePreset.m[0][1],
      activePreset.m[1][0],
      activePreset.m[1][1],
      isEigen ? 1 : 0,
    ],
    { durationMs: 650 }
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 252;
    const height = 166;
    const ctx = setupHiDPICanvas(canvas, width, height);
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const vp = makeViewport(width, height, 2.35);
    const [ox, oy] = worldToScreen(vp, 0, 0);

    // Subtle static reference axes
    ctx.save();
    ctx.strokeStyle = palette.axes;
    ctx.globalAlpha = palette.isDark ? 0.34 : 0.38;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(width, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, height);
    ctx.stroke();
    ctx.restore();

    // Transformed 2D grid
    drawWarpedGrid(
      ctx,
      vp,
      [
        [ma, mb],
        [mc, md],
      ],
      palette.warpedGrid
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
    ctx.fillStyle = palette.primaryFill;
    ctx.fill();
    ctx.strokeStyle = palette.primary;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();

    // Basis vectors T(e1) & T(e2)
    drawArrow(ctx, ox, oy, c1x, c1y, palette.primary, 2.4, undefined, false, false, palette);
    drawArrow(ctx, ox, oy, c2x, c2y, palette.tertiary, 2.4, undefined, false, false, palette);

    // Subtle origin anchor dot
    ctx.save();
    ctx.fillStyle = palette.text;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, [ma, mb, mc, md, eigenAlpha, palette]);

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        className="relative h-[166px] w-[252px] overflow-hidden"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 76% at 50% 50%, black 62%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 76% 76% at 50% 50%, black 62%, transparent 100%)',
        }}
      >
        <canvas
          ref={canvasRef}
          width={252}
          height={166}
          className="block h-full w-full"
          aria-label={`Interactive 2D linear transformation preview: ${activePreset.label}`}
        />
      </div>

      <div className="flex items-center gap-1.5" role="group" aria-label="Preview transformation">
        {HERO_PRESETS.map((preset, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setPaused(true);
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
    </div>
  );
};
