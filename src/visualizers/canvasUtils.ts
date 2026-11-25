import { useEffect, useState, RefObject } from 'react';

export interface CanvasSize {
  width: number;
  height: number;
}

export function useCanvasSize(
  containerRef: RefObject<HTMLElement | null>,
  minHeight = 320
): CanvasSize {
  const [size, setSize] = useState<CanvasSize>({ width: 640, height: minHeight });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(minHeight, Math.floor(rect.height));
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };

    update();
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(update);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef, minHeight]);

  return size;
}

export function setupHiDPICanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number
): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export interface Viewport {
  width: number;
  height: number;
  scale: number; // px per world unit
  cx: number;
  cy: number;
}

export function makeViewport(width: number, height: number, range = 4.2): Viewport {
  const minDim = Math.min(width, height);
  const scale = minDim / (2 * range);
  return {
    width,
    height,
    scale,
    cx: width / 2,
    cy: height / 2,
  };
}

export function worldToScreen(vp: Viewport, x: number, y: number): [number, number] {
  return [vp.cx + x * vp.scale, vp.cy - y * vp.scale];
}

export function screenToWorld(vp: Viewport, sx: number, sy: number): [number, number] {
  return [(sx - vp.cx) / vp.scale, (vp.cy - sy) / vp.scale];
}

export function drawDarkGrid(
  ctx: CanvasRenderingContext2D,
  vp: Viewport,
  step = 1,
  xLabel = 'x',
  yLabel = 'y'
) {
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, vp.width, vp.height);

  const maxX = Math.ceil(vp.width / (2 * vp.scale)) + 2;
  const maxY = Math.ceil(vp.height / (2 * vp.scale)) + 2;

  // Minor grid
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.beginPath();
  for (let gx = -maxX; gx <= maxX; gx += step) {
    const [sx] = worldToScreen(vp, gx, 0);
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, vp.height);
  }
  for (let gy = -maxY; gy <= maxY; gy += step) {
    const [, sy] = worldToScreen(vp, 0, gy);
    ctx.moveTo(0, sy);
    ctx.lineTo(vp.width, sy);
  }
  ctx.stroke();

  // Axes
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, vp.cy);
  ctx.lineTo(vp.width, vp.cy);
  ctx.moveTo(vp.cx, 0);
  ctx.lineTo(vp.cx, vp.height);
  ctx.stroke();

  // Ticks
  ctx.fillStyle = 'rgba(148, 163, 184, 0.52)';
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let gx = -maxX; gx <= maxX; gx += step) {
    if (gx === 0) continue;
    const [sx] = worldToScreen(vp, gx, 0);
    if (sx > 18 && sx < vp.width - 18 && vp.cy >= 10 && vp.cy <= vp.height - 20) {
      ctx.fillText(String(gx), sx, vp.cy + 5);
    }
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let gy = -maxY; gy <= maxY; gy += step) {
    if (gy === 0) continue;
    const [, sy] = worldToScreen(vp, 0, gy);
    if (sy > 18 && sy < vp.height - 18 && vp.cx >= 24 && vp.cx <= vp.width - 10) {
      ctx.fillText(String(gy), vp.cx - 6, sy);
    }
  }

  // Axis labels
  ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  if (xLabel) {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(xLabel, vp.width - 10, Math.min(vp.height - 10, Math.max(24, vp.cy - 8)));
  }
  if (yLabel) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(yLabel, Math.min(vp.width - 44, Math.max(10, vp.cx + 10)), 10);
  }
}

export function drawWarpedGrid(
  ctx: CanvasRenderingContext2D,
  vp: Viewport,
  A: [[number, number], [number, number]],
  gridColor = 'rgba(34, 211, 238, 0.16)',
  extent = 7
) {
  ctx.save();
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1.1;
  ctx.beginPath();

  const apply = (x: number, y: number): [number, number] => [
    A[0][0] * x + A[0][1] * y,
    A[1][0] * x + A[1][1] * y,
  ];

  for (let k = -extent; k <= extent; k++) {
    const [wx1, wy1] = apply(k, -extent);
    const [wx2, wy2] = apply(k, extent);
    const [sx1, sy1] = worldToScreen(vp, wx1, wy1);
    const [sx2, sy2] = worldToScreen(vp, wx2, wy2);
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);

    const [hx1, hy1] = apply(-extent, k);
    const [hx2, hy2] = apply(extent, k);
    const [shx1, shy1] = worldToScreen(vp, hx1, hy1);
    const [shx2, shy2] = worldToScreen(vp, hx2, hy2);
    ctx.moveTo(shx1, shy1);
    ctx.lineTo(shx2, shy2);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPillLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  color: string,
  vpWidth?: number,
  vpHeight?: number
) {
  ctx.save();
  ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
  const tw = ctx.measureText(text).width;
  const pw = tw + 12;
  const ph = 20;
  let rx = cx - pw / 2;
  let ry = cy - ph / 2;
  if (vpWidth) rx = Math.max(8, Math.min(vpWidth - pw - 8, rx));
  if (vpHeight) ry = Math.max(8, Math.min(vpHeight - ph - 8, ry));

  ctx.fillStyle = 'rgba(8, 12, 19, 0.9)';
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(rx, ry, pw, ph, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rx + pw / 2, ry + ph / 2 + 0.5);
  ctx.restore();
}

export function drawAngleSector(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  aStart: number,
  aEnd: number,
  anticlockwise: boolean,
  radius: number,
  color: string,
  fillAlpha = 0.14,
  label?: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.arc(ox, oy, radius, aStart, aEnd, anticlockwise);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.globalAlpha = fillAlpha;
  ctx.fill();

  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ox, oy, radius, aStart, aEnd, anticlockwise);
  ctx.stroke();
  ctx.restore();

  if (label) {
    let mid: number;
    if (anticlockwise) {
      let span = aStart - aEnd;
      while (span < 0) span += Math.PI * 2;
      mid = aStart - span / 2;
    } else {
      let span = aEnd - aStart;
      while (span < 0) span += Math.PI * 2;
      mid = aStart + span / 2;
    }
    const lx = ox + Math.cos(mid) * (radius + 16);
    const ly = oy + Math.sin(mid) * (radius + 16);
    drawPillLabel(ctx, label, lx, ly, color);
  }
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2.8,
  label?: string,
  dashed = false,
  glow = false
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(14, Math.max(8, len * 0.24));

  ctx.save();
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
  }
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  if (dashed) {
    ctx.setLineDash([6, 4]);
  }

  const endX = x2 - Math.cos(angle) * (headLen * 0.62);
  const endY = y2 - Math.sin(angle) * (headLen * 0.62);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - Math.PI / 6.5),
    y2 - headLen * Math.sin(angle - Math.PI / 6.5)
  );
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + Math.PI / 6.5),
    y2 - headLen * Math.sin(angle + Math.PI / 6.5)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (label) {
    const offset = 18;
    const lx = x2 + Math.cos(angle) * offset;
    const ly = y2 + Math.sin(angle) * offset;
    drawPillLabel(ctx, label, lx, ly, color, ctx.canvas.clientWidth || undefined, ctx.canvas.clientHeight || undefined);
  }
}

export function drawDraggableHandle(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  color: string,
  active = false
) {
  ctx.save();
  if (active) {
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.18;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.arc(sx, sy, active ? 9 : 7.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(11, 15, 23, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawRightAngleMarker(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  uDirX: number,
  uDirY: number,
  vDirX: number,
  vDirY: number,
  size = 12,
  color = 'rgba(251, 191, 36, 0.9)'
) {
  const uLen = Math.hypot(uDirX, uDirY);
  const vLen = Math.hypot(vDirX, vDirY);
  if (uLen < 1e-6 || vLen < 1e-6) return;
  const ux = (uDirX / uLen) * size;
  const uy = (uDirY / uLen) * size;
  const vx2 = (vDirX / vLen) * size;
  const vy2 = (vDirY / vLen) * size;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(vx + ux, vy + uy);
  ctx.lineTo(vx + ux + vx2, vy + uy + vy2);
  ctx.lineTo(vx + vx2, vy + vy2);
  ctx.stroke();
  ctx.restore();
}

export function formatNum(n: number, decimals = 2): string {
  const rounded = Math.abs(n) < 1e-9 ? 0 : n;
  return Number(rounded.toFixed(decimals)).toString();
}
