import { useEffect, useRef, useState, RefObject } from 'react';
import { CanvasPalette } from '../theme/canvasPalette';

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Smoothly interpolates a tuple of numbers using requestAnimationFrame with cubic ease-out (~450ms).
 * When `immediate` is true (e.g., while pointer dragging or continuous rAF sweeping),
 * returns target values with 0ms lag and cancels any in-flight transition.
 */
export function useInterpolatedValues(
  target: readonly number[],
  options?: { durationMs?: number; immediate?: boolean }
): number[] {
  const durationMs = options?.durationMs ?? 450;
  const immediate = options?.immediate ?? false;

  const currentRef = useRef<number[]>(Array.from(target));
  const lastTargetRef = useRef<number[]>(Array.from(target));
  const rafRef = useRef<number>(0);
  const [, setTick] = useState(0);

  const targetKey = target.join(',');

  useEffect(() => {
    if (immediate) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      currentRef.current = Array.from(target);
      lastTargetRef.current = Array.from(target);
      return;
    }

    const prevTarget = lastTargetRef.current;
    const sameLength = prevTarget.length === target.length;
    const changed =
      !sameLength || target.some((v, i) => Math.abs(v - prevTarget[i]) > 1e-6);

    if (!changed) return;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    const from =
      currentRef.current.length === target.length
        ? currentRef.current.slice()
        : Array.from(target);
    const to = Array.from(target);
    lastTargetRef.current = to;

    // If starting values already match target, snap without scheduling rAF
    const alreadyAtTarget = to.every((v, i) => Math.abs(v - from[i]) <= 1e-6);
    if (alreadyAtTarget || durationMs <= 0) {
      currentRef.current = to;
      setTick((t) => (t + 1) & 0x3fffffff);
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / durationMs);
      const eased = easeOutCubic(rawT);
      const next = from.map((startVal, idx) => startVal + (to[idx] - startVal) * eased);
      currentRef.current = next;
      setTick((t) => (t + 1) & 0x3fffffff);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = to;
        rafRef.current = 0;
        setTick((t) => (t + 1) & 0x3fffffff);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, immediate, durationMs]);

  if (immediate) {
    return Array.from(target);
  }
  if (currentRef.current.length !== target.length) {
    return Array.from(target);
  }
  return currentRef.current;
}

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

export interface TightViewportOptions {
  minRange?: number;
  maxRange?: number;
  padFactor?: number;
  padAbs?: number;
}

/**
 * Computes a uniform 1:1 Viewport matched to active world points (or an explicit half-span).
 */
export function makeTightViewport(
  width: number,
  height: number,
  pointsOrRange: Array<[number, number]> | number = 3.6,
  options: TightViewportOptions = {}
): Viewport {
  const {
    minRange = 3.2,
    maxRange = 5.6,
    padFactor = 1.18,
    padAbs = 0.55,
  } = options;

  let halfSpan: number;
  if (typeof pointsOrRange === 'number') {
    halfSpan = pointsOrRange;
  } else {
    let maxAbs = 0;
    for (let i = 0; i < pointsOrRange.length; i++) {
      const [px, py] = pointsOrRange[i];
      if (Number.isFinite(px)) maxAbs = Math.max(maxAbs, Math.abs(px));
      if (Number.isFinite(py)) maxAbs = Math.max(maxAbs, Math.abs(py));
    }
    halfSpan = Math.min(maxRange, Math.max(minRange, maxAbs * padFactor + padAbs));
  }

  return makeViewport(width, height, halfSpan);
}

export function worldToScreen(vp: Viewport, x: number, y: number): [number, number] {
  return [vp.cx + x * vp.scale, vp.cy - y * vp.scale];
}

export function screenToWorld(vp: Viewport, sx: number, sy: number): [number, number] {
  return [(sx - vp.cx) / vp.scale, (vp.cy - sy) / vp.scale];
}

export function chooseNiceTickStep(vp: Viewport, targetPx = 56): number {
  const raw = targetPx / Math.max(vp.scale, 1e-6);
  const exp = Math.floor(Math.log10(raw));
  const base = Math.pow(10, exp);
  const norm = raw / base;
  if (norm <= 1.2) return base;
  if (norm <= 2.5) return 2 * base;
  if (norm <= 5.5) return 5 * base;
  return 10 * base;
}

export function drawThemedGrid(
  ctx: CanvasRenderingContext2D,
  vp: Viewport,
  palette: CanvasPalette,
  step = 1,
  xLabel = 'x',
  yLabel = 'y'
) {
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, vp.width, vp.height);

  const safeStep = step > 0 ? step : chooseNiceTickStep(vp);
  const maxXSteps = Math.ceil(vp.width / (2 * vp.scale * safeStep)) + 2;
  const maxYSteps = Math.ceil(vp.height / (2 * vp.scale * safeStep)) + 2;

  // Subtle grid
  ctx.lineWidth = 1;
  ctx.strokeStyle = palette.grid;
  ctx.beginPath();
  for (let kx = -maxXSteps; kx <= maxXSteps; kx++) {
    const gx = kx * safeStep;
    const [sx] = worldToScreen(vp, gx, 0);
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, vp.height);
  }
  for (let ky = -maxYSteps; ky <= maxYSteps; ky++) {
    const gy = ky * safeStep;
    const [, sy] = worldToScreen(vp, 0, gy);
    ctx.moveTo(0, sy);
    ctx.lineTo(vp.width, sy);
  }
  ctx.stroke();

  // Axes
  ctx.strokeStyle = palette.axes;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, vp.cy);
  ctx.lineTo(vp.width, vp.cy);
  ctx.moveTo(vp.cx, 0);
  ctx.lineTo(vp.cx, vp.height);
  ctx.stroke();

  // Ticks
  ctx.fillStyle = palette.tickText;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let kx = -maxXSteps; kx <= maxXSteps; kx++) {
    if (kx === 0) continue;
    const gx = kx * safeStep;
    const [sx] = worldToScreen(vp, gx, 0);
    if (sx > 18 && sx < vp.width - 18 && vp.cy >= 10 && vp.cy <= vp.height - 20) {
      ctx.fillText(formatNum(gx, 2), sx, vp.cy + 5);
    }
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let ky = -maxYSteps; ky <= maxYSteps; ky++) {
    if (ky === 0) continue;
    const gy = ky * safeStep;
    const [, sy] = worldToScreen(vp, 0, gy);
    if (sy > 18 && sy < vp.height - 18 && vp.cx >= 24 && vp.cx <= vp.width - 10) {
      ctx.fillText(formatNum(gy, 2), vp.cx - 6, sy);
    }
  }

  // Axis labels
  ctx.fillStyle = palette.axisLabelText;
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

function chooseWarpedStep(span: number, maxLines = 44): number {
  if (!Number.isFinite(span) || span <= maxLines) return 1;
  const raw = span / maxLines;
  const exp = Math.floor(Math.log10(raw));
  const base = Math.pow(10, exp);
  const norm = raw / base;
  if (norm <= 1) return Math.max(1, base);
  if (norm <= 2) return Math.max(1, 2 * base);
  if (norm <= 5) return Math.max(1, 5 * base);
  return Math.max(1, 10 * base);
}

export function drawWarpedGrid(
  ctx: CanvasRenderingContext2D,
  vp: Viewport,
  A: [[number, number], [number, number]],
  gridColor = 'rgba(34, 211, 238, 0.16)',
  _extent = 7
) {
  const [[a, b], [c, d]] = A;
  const det = a * d - b * c;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, vp.width, vp.height);
  ctx.clip();

  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1.1;
  ctx.beginPath();

  const apply = (x: number, y: number): [number, number] => [
    a * x + b * y,
    c * x + d * y,
  ];

  // World-space bounds of the visible canvas box
  const wxMin = -vp.cx / vp.scale;
  const wxMax = (vp.width - vp.cx) / vp.scale;
  const wyMin = -(vp.height - vp.cy) / vp.scale;
  const wyMax = vp.cy / vp.scale;

  if (Math.abs(det) < 1e-5) {
    // Singular transformation: draw the collapsed 1D span line edge-to-edge if nonzero
    const n1 = Math.hypot(a, c);
    const n2 = Math.hypot(b, d);
    const dirX = n1 >= n2 ? a : b;
    const dirY = n1 >= n2 ? c : d;
    const dirLen = Math.hypot(dirX, dirY);
    if (dirLen > 1e-6) {
      const diag = Math.hypot(wxMax - wxMin, wyMax - wyMin);
      const ux = (dirX / dirLen) * diag;
      const uy = (dirY / dirLen) * diag;
      const [sx1, sy1] = worldToScreen(vp, -ux, -uy);
      const [sx2, sy2] = worldToScreen(vp, ux, uy);
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Pull the 4 visible world corners back through A^{-1} to cover the entire canvas edge-to-edge
  const corners: Array<[number, number]> = [
    [wxMin, wyMin],
    [wxMax, wyMin],
    [wxMax, wyMax],
    [wxMin, wyMax],
  ];

  let uMin = Infinity;
  let uMax = -Infinity;
  let vMin = Infinity;
  let vMax = -Infinity;

  for (const [wx, wy] of corners) {
    const u = (d * wx - b * wy) / det;
    const v = (-c * wx + a * wy) / det;
    if (u < uMin) uMin = u;
    if (u > uMax) uMax = u;
    if (v < vMin) vMin = v;
    if (v > vMax) vMax = v;
  }

  const uStep = chooseWarpedStep(uMax - uMin, 44);
  const vStep = chooseWarpedStep(vMax - vMin, 44);

  const uStart = Math.floor(uMin / uStep) - 1;
  const uEnd = Math.ceil(uMax / uStep) + 1;
  const vStart = Math.floor(vMin / vStep) - 1;
  const vEnd = Math.ceil(vMax / vStep) + 1;

  const vLo = vStart * vStep;
  const vHi = vEnd * vStep;
  const uLo = uStart * uStep;
  const uHi = uEnd * uStep;

  for (let ku = uStart; ku <= uEnd; ku++) {
    const u = ku * uStep;
    const [wx1, wy1] = apply(u, vLo);
    const [wx2, wy2] = apply(u, vHi);
    const [sx1, sy1] = worldToScreen(vp, wx1, wy1);
    const [sx2, sy2] = worldToScreen(vp, wx2, wy2);
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
  }

  for (let kv = vStart; kv <= vEnd; kv++) {
    const v = kv * vStep;
    const [hx1, hy1] = apply(uLo, v);
    const [hx2, hy2] = apply(uHi, v);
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
  vpHeight?: number,
  palette?: CanvasPalette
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

  ctx.fillStyle = palette ? palette.badgeBg : 'rgba(8, 12, 19, 0.9)';
  ctx.strokeStyle = palette ? palette.badgeBorder : 'rgba(51, 65, 85, 0.85)';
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

export interface LabelObstacle {
  x: number;
  y: number;
  radius: number;
}

export interface PlacedLabel {
  text: string;
  cx: number;
  cy: number;
  pw: number;
  ph: number;
  color: string;
}

/**
 * Deterministic screen-space label placement and collision-nudging helper.
 * Offsets vector/line/point labels outward and resolves overlapping pill AABBs
 * and circular obstacles (intersection dots, draggable handles, origin).
 */
export class CanvasLabelPlacer {
  private ctx: CanvasRenderingContext2D;
  private vp: Viewport;
  private palette: CanvasPalette;
  private obstacles: LabelObstacle[] = [];
  private labels: PlacedLabel[] = [];

  constructor(ctx: CanvasRenderingContext2D, vp: Viewport, palette: CanvasPalette) {
    this.ctx = ctx;
    this.vp = vp;
    this.palette = palette;
  }

  measurePill(text: string): { pw: number; ph: number } {
    this.ctx.save();
    this.ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    const tw = this.ctx.measureText(text).width;
    this.ctx.restore();
    return { pw: tw + 12, ph: 20 };
  }

  addObstacle(sx: number, sy: number, radius = 14) {
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) return;
    this.obstacles.push({ x: sx, y: sy, radius });
  }

  addPointLabel(
    text: string,
    sx: number,
    sy: number,
    color: string,
    dx = 0,
    dy = -20,
    obstacleRadius = 11
  ) {
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) return;
    this.addObstacle(sx, sy, obstacleRadius);
    const { pw, ph } = this.measurePill(text);
    this.labels.push({ text, cx: sx + dx, cy: sy + dy, pw, ph, color });
  }

  addVectorLabel(
    text: string,
    tailSx: number,
    tailSy: number,
    tipSx: number,
    tipSy: number,
    color: string,
    opts?: { offset?: number; normalSign?: number; registerTipObstacle?: boolean }
  ) {
    const dx = tipSx - tailSx;
    const dy = tipSy - tailSy;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    const offset = opts?.offset ?? 20;
    const normalSign = opts?.normalSign ?? 0;
    const cx = tipSx + ux * offset + -uy * (normalSign * 7);
    const cy = tipSy + uy * offset + ux * (normalSign * 7);
    if (opts?.registerTipObstacle !== false) {
      this.addObstacle(tipSx, tipSy, 13);
    }
    const { pw, ph } = this.measurePill(text);
    this.labels.push({ text, cx, cy, pw, ph, color });
  }

  /**
   * Places a label along the visible portion of world line a*x + b*y = c,
   * choosing the sample point maximally distant from all obstacles and existing labels.
   */
  addLineLabel(
    text: string,
    a: number,
    b: number,
    c: number,
    color: string,
    normalSide = 1
  ) {
    const norm = Math.hypot(a, b);
    if (norm < 1e-8) return;

    // Intersect world line with screen box [32, w - 32] x [24, h - 24]
    const minSx = 32;
    const maxSx = Math.max(minSx + 40, this.vp.width - 32);
    const minSy = 24;
    const maxSy = Math.max(minSy + 40, this.vp.height - 24);

    const [wxMin, wyMax] = screenToWorld(this.vp, minSx, minSy);
    const [wxMax, wyMin] = screenToWorld(this.vp, maxSx, maxSy);

    const hits: Array<[number, number]> = [];
    if (Math.abs(b) > 1e-7) {
      const yAtLeft = (c - a * wxMin) / b;
      if (yAtLeft >= wyMin - 1e-6 && yAtLeft <= wyMax + 1e-6) hits.push([wxMin, yAtLeft]);
      const yAtRight = (c - a * wxMax) / b;
      if (yAtRight >= wyMin - 1e-6 && yAtRight <= wyMax + 1e-6) hits.push([wxMax, yAtRight]);
    }
    if (Math.abs(a) > 1e-7) {
      const xAtBot = (c - b * wyMin) / a;
      if (xAtBot >= wxMin - 1e-6 && xAtBot <= wxMax + 1e-6) hits.push([xAtBot, wyMin]);
      const xAtTop = (c - b * wyMax) / a;
      if (xAtTop >= wxMin - 1e-6 && xAtTop <= wxMax + 1e-6) hits.push([xAtTop, wyMax]);
    }

    // Deduplicate corner hits
    const uniq: Array<[number, number]> = [];
    for (const pt of hits) {
      if (!uniq.some(([ux, uy]) => Math.hypot(ux - pt[0], uy - pt[1]) < 1e-4)) {
        uniq.push(pt);
      }
    }
    if (uniq.length < 2) return;

    const p0 = worldToScreen(this.vp, uniq[0][0], uniq[0][1]);
    const p1 = worldToScreen(this.vp, uniq[1][0], uniq[1][1]);
    // Order left-to-right (or top-to-bottom if vertical) for consistency
    const [s0, s1] = p0[0] <= p1[0] ? [p0, p1] : [p1, p0];
    const segDx = s1[0] - s0[0];
    const segDy = s1[1] - s0[1];
    const segLen = Math.hypot(segDx, segDy);
    if (segLen < 8) return;

    const nx = (-segDy / segLen) * normalSide;
    const ny = (segDx / segLen) * normalSide;

    const { pw, ph } = this.measurePill(text);
    const ts = [0.22, 0.36, 0.5, 0.64, 0.78];
    let bestCx = s0[0] + segDx * 0.22 + nx * 18;
    let bestCy = s0[1] + segDy * 0.22 + ny * 18;
    let bestScore = -Infinity;

    for (const t of ts) {
      for (const side of [1, -1]) {
        const candX = s0[0] + segDx * t + nx * side * 18;
        const candY = s0[1] + segDy * t + ny * side * 18;
        const clampedX = Math.max(pw / 2 + 10, Math.min(this.vp.width - pw / 2 - 10, candX));
        const clampedY = Math.max(ph / 2 + 10, Math.min(this.vp.height - ph / 2 - 10, candY));

        let minDist = Infinity;
        for (const obs of this.obstacles) {
          const d = Math.hypot(clampedX - obs.x, clampedY - obs.y) - obs.radius;
          if (d < minDist) minDist = d;
        }
        for (const lbl of this.labels) {
          const dxBox = Math.max(0, Math.abs(clampedX - lbl.cx) - (pw + lbl.pw) / 2);
          const dyBox = Math.max(0, Math.abs(clampedY - lbl.cy) - (ph + lbl.ph) / 2);
          const d = Math.hypot(dxBox, dyBox);
          if (d < minDist) minDist = d;
        }
        const edgeBonus = side === 1 ? 1.5 : 0;
        const score = (Number.isFinite(minDist) ? minDist : 200) + edgeBonus;
        if (score > bestScore) {
          bestScore = score;
          bestCx = clampedX;
          bestCy = clampedY;
        }
      }
    }

    this.labels.push({ text, cx: bestCx, cy: bestCy, pw, ph, color });
  }

  drawAll() {
    const gap = 6;
    const clampLabel = (lbl: PlacedLabel) => {
      lbl.cx = Math.max(lbl.pw / 2 + 8, Math.min(this.vp.width - lbl.pw / 2 - 8, lbl.cx));
      lbl.cy = Math.max(lbl.ph / 2 + 8, Math.min(this.vp.height - lbl.ph / 2 - 8, lbl.cy));
    };

    for (const lbl of this.labels) clampLabel(lbl);

    for (let pass = 0; pass < 14; pass++) {
      // 1. Push labels away from circular obstacles
      for (const lbl of this.labels) {
        for (const obs of this.obstacles) {
          const halfW = lbl.pw / 2;
          const halfH = lbl.ph / 2;
          const nearestX = Math.max(lbl.cx - halfW, Math.min(obs.x, lbl.cx + halfW));
          const nearestY = Math.max(lbl.cy - halfH, Math.min(obs.y, lbl.cy + halfH));
          const dx = nearestX - obs.x;
          const dy = nearestY - obs.y;
          const dist = Math.hypot(dx, dy);
          const req = obs.radius + 3;
          if (dist < req) {
            const push = req - dist + 1;
            const cDx = lbl.cx - obs.x;
            const cDy = lbl.cy - obs.y;
            const cLen = Math.hypot(cDx, cDy);
            if (cLen > 1e-4) {
              lbl.cx += (cDx / cLen) * push;
              lbl.cy += (cDy / cLen) * push;
            } else {
              lbl.cy -= push;
            }
          }
        }
        clampLabel(lbl);
      }

      // 2. Separate overlapping label boxes
      for (let i = 0; i < this.labels.length; i++) {
        for (let j = i + 1; j < this.labels.length; j++) {
          const a = this.labels[i];
          const b = this.labels[j];
          const overlapX = (a.pw + b.pw) / 2 + gap - Math.abs(a.cx - b.cx);
          const overlapY = (a.ph + b.ph) / 2 + gap - Math.abs(a.cy - b.cy);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapX < overlapY) {
              const dir = a.cx === b.cx ? -1 : a.cx < b.cx ? -1 : 1;
              a.cx += dir * (overlapX * 0.52);
              b.cx -= dir * (overlapX * 0.52);
            } else {
              const dir = a.cy === b.cy ? -1 : a.cy < b.cy ? -1 : 1;
              a.cy += dir * (overlapY * 0.52);
              b.cy -= dir * (overlapY * 0.52);
            }
            clampLabel(a);
            clampLabel(b);
          }
        }
      }
    }

    for (const lbl of this.labels) {
      drawPillLabel(
        this.ctx,
        lbl.text,
        lbl.cx,
        lbl.cy,
        lbl.color,
        this.vp.width,
        this.vp.height,
        this.palette
      );
    }
  }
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
  label?: string,
  palette?: CanvasPalette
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
    drawPillLabel(ctx, label, lx, ly, color, undefined, undefined, palette);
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
  glow = false,
  palette?: CanvasPalette
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(14, Math.max(8, len * 0.24));

  ctx.save();
  if (glow && (!palette || palette.isDark)) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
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
    drawPillLabel(
      ctx,
      label,
      lx,
      ly,
      color,
      ctx.canvas.clientWidth || undefined,
      ctx.canvas.clientHeight || undefined,
      palette
    );
  }
}

export function drawDraggableHandle(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  color: string,
  active = false,
  palette?: CanvasPalette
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
  ctx.fillStyle = palette ? palette.handleFill : 'rgba(11, 15, 23, 0.9)';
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

function gcdInt(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function findExactFraction(
  value: number,
  maxDen = 36,
  tol = 1e-6
): { num: number; den: number } | null {
  if (!Number.isFinite(value)) return null;
  if (Math.abs(value) < tol) return { num: 0, den: 1 };
  const sign = value < 0 ? -1 : 1;
  const absVal = Math.abs(value);
  const nearestInt = Math.round(absVal);
  if (Math.abs(absVal - nearestInt) < tol) {
    return { num: sign * nearestInt, den: 1 };
  }
  for (let den = 2; den <= maxDen; den++) {
    const num = Math.round(absVal * den);
    if (Math.abs(absVal - num / den) < tol) {
      const g = gcdInt(num, den);
      return { num: sign * (num / g), den: den / g };
    }
  }
  return null;
}

export function toFraction(value: number, maxDen = 36, fallbackDecimals = 2): string {
  const frac = findExactFraction(value, maxDen);
  if (!frac) return formatNum(value, fallbackDecimals);
  if (frac.den === 1) return String(frac.num);
  return `${frac.num}/${frac.den}`;
}

export function toLatexFraction(value: number, maxDen = 36, fallbackDecimals = 2): string {
  const frac = findExactFraction(value, maxDen);
  if (!frac) return formatNum(value, fallbackDecimals);
  if (frac.den === 1) return String(frac.num);
  if (frac.num < 0) {
    return String.raw`-\frac{${Math.abs(frac.num)}}{${frac.den}}`;
  }
  return String.raw`\frac{${frac.num}}{${frac.den}}`;
}
