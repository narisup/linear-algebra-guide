import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { Scene3DFallback } from '../components/Scene3DFallback';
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
  worldToScreen,
} from './canvasUtils';
import type { GramSchmidt3DData, Vec3 } from './GramSchmidt3DScene';

const GramSchmidt3DScene = lazy(() =>
  import('./GramSchmidt3DScene').then((m) => ({ default: m.GramSchmidt3DScene }))
);

const GS_PRESETS_2D: { id: string; label: string; u1: [number, number]; u2: [number, number] }[] = [
  { id: 'acute', label: 'Acute Pair', u1: [2.5, 1.0], u2: [1.0, 2.8] },
  { id: 'near', label: 'Nearly Collinear', u1: [2.5, 1.0], u2: [2.2, 1.5] },
  { id: 'ortho', label: 'Already Orthogonal', u1: [2.0, 1.0], u2: [-1.0, 2.0] },
];

const GS_PRESETS_3D: { id: string; label: string; u1: Vec3; u2: Vec3; u3: Vec3 }[] = [
  {
    id: 'tilted',
    label: 'Tilted Basis in ℝ³',
    u1: [1.8, 0.6, 0.4],
    u2: [0.8, 1.8, 0.7],
    u3: [0.5, 0.6, 2.0],
  },
  {
    id: 'anton',
    label: 'Anton §6.3 Ex. 8',
    u1: [1.0, 1.0, 1.0],
    u2: [0.0, 1.0, 1.0],
    u3: [0.0, 0.0, 1.0],
  },
  {
    id: 'near',
    label: 'Nearly Coplanar',
    u1: [1.8, 0.4, 0.3],
    u2: [0.4, 1.8, 0.3],
    u3: [1.1, 1.1, 0.55],
  },
];

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function norm3(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale3(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function det3(a: Vec3, b: Vec3, c: Vec3): number {
  return (
    a[0] * (b[1] * c[2] - b[2] * c[1]) -
    b[0] * (a[1] * c[2] - a[2] * c[1]) +
    c[0] * (a[1] * b[2] - a[2] * b[1])
  );
}

function fmtVec3(v: Vec3): string {
  return `(${toFraction(v[0])}, ${toFraction(v[1])}, ${toFraction(v[2])})`;
}

export const GramSchmidtVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(mode === 'hook' ? '2d' : '3d');

  // 3D state
  const [step3D, setStep3D] = useState<1 | 2 | 3 | 4>(3);
  const [normalize3D, setNormalize3D] = useState<boolean>(false);
  const [preset3DIdx, setPreset3DIdx] = useState<number>(0);
  const [sbU1, setSbU1] = useState<Vec3>([1.8, 0.6, 0.4]);
  const [sbU2, setSbU2] = useState<Vec3>([0.8, 1.8, 0.7]);
  const [sbU3, setSbU3] = useState<Vec3>([0.5, 0.6, 2.0]);
  const [resetCamSignal, setResetCamSignal] = useState<number>(0);

  // 2D state
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 640, height: 340 });

  useEffect(() => {
    if (viewMode !== '2d') return;
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.max(240, Math.round(el.clientWidth));
      const h = Math.max(240, Math.round(el.clientHeight || 340));
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode, mode]);

  const [u1, setU1] = useState<[number, number]>([2.5, 1.0]);
  const [u2, setU2] = useState<[number, number]>([1.0, 2.8]);
  const [normalize, setNormalize] = useState<boolean>(false);
  const [discoveryIdx, setDiscoveryIdx] = useState<number>(0);
  const [dragTarget, setDragTarget] = useState<'u1' | 'u2' | null>(null);
  const [hoverTarget, setHoverTarget] = useState<'u1' | 'u2' | null>(null);

  // =========================================================================
  // 3D EFFECTIVE DATA & GRAM-SCHMIDT COMPUTATION
  // =========================================================================
  const effective3D = useMemo<GramSchmidt3DData>(() => {
    if (mode === 'walkthrough') {
      const clamped = Math.max(0, Math.min(3, walkthroughStep));
      const s = (clamped + 1) as 1 | 2 | 3 | 4;
      return {
        u1: [1, 1, 1],
        u2: [0, 1, 1],
        u3: [0, 0, 1],
        step: s,
        normalize: s === 4,
      };
    }
    if (mode === 'walkthrough2') {
      const clamped = Math.max(0, Math.min(3, walkthroughStep));
      const s: 1 | 2 | 3 | 4 = clamped === 0 ? 2 : 3;
      return {
        u1: [0, 1, 0],
        u2: [-0.8, 0, 0.6],
        u3: [1, 1, 1],
        step: s,
        normalize: false,
        labels: {
          v1: 'q₁',
          v2: 'q₂',
          v3: 'proj_W⊥(u)',
          u2: 'q₂',
          u3: 'u',
        },
      };
    }
    if (mode === 'discovery') {
      const p = GS_PRESETS_3D[preset3DIdx] ?? GS_PRESETS_3D[0];
      return {
        u1: p.u1,
        u2: p.u2,
        u3: p.u3,
        step: normalize3D ? 4 : step3D,
        normalize: normalize3D || step3D === 4,
      };
    }
    if (mode === 'hook') {
      return {
        u1: [1.8, 0.6, 0.4],
        u2: [0.8, 1.8, 0.7],
        u3: [0.5, 0.6, 2.0],
        step: normalize3D ? 4 : step3D,
        normalize: normalize3D || step3D === 4,
      };
    }
    return {
      u1: sbU1,
      u2: sbU2,
      u3: sbU3,
      step: normalize3D ? 4 : step3D,
      normalize: normalize3D || step3D === 4,
    };
  }, [mode, walkthroughStep, preset3DIdx, step3D, normalize3D, sbU1, sbU2, sbU3]);

  const gs3D = useMemo(() => {
    const { u1: a1, u2: a2, u3: a3 } = effective3D;
    const v1 = a1;
    const v1Sq = dot3(v1, v1);
    const c21 = v1Sq > 1e-6 ? dot3(a2, v1) / v1Sq : 0;
    const proj12 = scale3(v1, c21);
    const v2 = sub3(a2, proj12);

    const v2Sq = dot3(v2, v2);
    const c31 = v1Sq > 1e-6 ? dot3(a3, v1) / v1Sq : 0;
    const c32 = v2Sq > 1e-6 ? dot3(a3, v2) / v2Sq : 0;
    const proj13 = scale3(v1, c31);
    const proj23 = scale3(v2, c32);
    const projW3 = add3(proj13, proj23);
    const v3 = sub3(a3, projW3);

    const n1 = norm3(v1);
    const n2 = norm3(v2);
    const n3 = norm3(v3);

    const q1: Vec3 = n1 > 1e-5 ? scale3(v1, 1 / n1) : [0, 0, 0];
    const q2: Vec3 = n2 > 1e-5 ? scale3(v2, 1 / n2) : [0, 0, 0];
    const q3: Vec3 = n3 > 1e-5 ? scale3(v3, 1 / n3) : [0, 0, 0];

    const isDegenerate = n1 < 0.08 || n2 < 0.08 || n3 < 0.08 || Math.abs(det3(a1, a2, a3)) < 0.05;
    const d12 = dot3(v1, v2);
    const d13 = dot3(v1, v3);
    const d23 = dot3(v2, v3);

    return {
      v1,
      v2,
      v3,
      q1,
      q2,
      q3,
      c21,
      c31,
      c32,
      proj12,
      projW3,
      n1,
      n2,
      n3,
      d12,
      d13,
      d23,
      isDegenerate,
    };
  }, [effective3D]);

  // =========================================================================
  // 2D EFFECTIVE DATA & CANVAS RENDER
  // =========================================================================
  const effective2D = useMemo(() => {
    if (mode === 'hook') {
      return {
        v1Src: [3, 1] as [number, number],
        v2Src: [2, 3] as [number, number],
        showNorm: normalize,
      };
    }
    if (mode === 'discovery') {
      const p = GS_PRESETS_2D[discoveryIdx] ?? GS_PRESETS_2D[0];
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

  const v1_2d = effective2D.v1Src;
  const v1NormSq = v1_2d[0] * v1_2d[0] + v1_2d[1] * v1_2d[1];
  const v1Norm = Math.sqrt(v1NormSq);
  const dot2D = effective2D.v2Src[0] * v1_2d[0] + effective2D.v2Src[1] * v1_2d[1];
  const coeff2D = v1NormSq > 1e-6 ? dot2D / v1NormSq : 0;
  const proj2D: [number, number] = [coeff2D * v1_2d[0], coeff2D * v1_2d[1]];
  const v2_2d: [number, number] = [effective2D.v2Src[0] - proj2D[0], effective2D.v2Src[1] - proj2D[1]];
  const v2Norm2D = Math.hypot(v2_2d[0], v2_2d[1]);
  const isDegenerate2D = v1Norm < 0.1 || v2Norm2D < 0.08;
  const checkDot2D = v1_2d[0] * v2_2d[0] + v1_2d[1] * v2_2d[1];

  const q1_2d: [number, number] = v1Norm > 1e-6 ? [v1_2d[0] / v1Norm, v1_2d[1] / v1Norm] : [0, 0];
  const q2_2d: [number, number] = v2Norm2D > 1e-6 ? [v2_2d[0] / v2Norm2D, v2_2d[1] / v2Norm2D] : [0, 0];

  const canDrag2D = viewMode === '2d' && mode === 'sandbox';

  const vp = useMemo(
    () =>
      makeTightViewport(
        size.width,
        size.height,
        [[0, 0], v1_2d, effective2D.v2Src, v2_2d, proj2D],
        { minRange: 3.3, maxRange: 4.8, padFactor: 1.15, padAbs: 0.65 }
      ),
    [size.width, size.height, v1_2d, effective2D.v2Src, v2_2d, proj2D]
  );

  useEffect(() => {
    if (viewMode !== '2d') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    drawThemedGrid(ctx, vp, palette, 1, 'x', 'y');

    const [ox, oy] = worldToScreen(vp, 0, 0);
    const [u1x, u1y] = worldToScreen(vp, v1_2d[0], v1_2d[1]);
    const [u2x, u2y] = worldToScreen(vp, effective2D.v2Src[0], effective2D.v2Src[1]);
    const [px, py] = worldToScreen(vp, proj2D[0], proj2D[1]);
    const [v2x, v2y] = worldToScreen(vp, v2_2d[0], v2_2d[1]);

    if (effective2D.showNorm) {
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

    if (!isDegenerate2D) {
      drawRightAngleMarker(ctx, ox, oy, u1x - ox, u1y - oy, v2x - ox, v2y - oy, 13, palette.secondary);
      drawRightAngleMarker(ctx, px, py, ox - px, oy - py, u2x - px, u2y - py, 10, palette.axes);
    }

    drawArrow(ctx, ox, oy, u1x, u1y, palette.tertiary, 3.0, undefined, false, false, palette);
    drawArrow(
      ctx,
      ox,
      oy,
      u2x,
      u2y,
      mode !== 'sandbox' ? palette.tertiary : palette.primary,
      2.4,
      undefined,
      true,
      false,
      palette
    );
    drawArrow(ctx, ox, oy, px, py, palette.secondary, 2.4, undefined, false, false, palette);
    if (!isDegenerate2D) {
      drawArrow(
        ctx,
        ox,
        oy,
        v2x,
        v2y,
        mode !== 'sandbox' ? palette.secondary : palette.ok,
        3.2,
        undefined,
        false,
        false,
        palette
      );
    }

    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 12);
    placer.addVectorLabel(
      `v₁ = u₁ (${toFraction(v1_2d[0])}, ${toFraction(v1_2d[1])})`,
      ox,
      oy,
      u1x,
      u1y,
      palette.tertiary,
      { offset: 22 }
    );
    placer.addVectorLabel(
      `u₂ (${toFraction(effective2D.v2Src[0])}, ${toFraction(effective2D.v2Src[1])})`,
      ox,
      oy,
      u2x,
      u2y,
      mode !== 'sandbox' ? palette.tertiary : palette.primary,
      { offset: 22 }
    );
    if (Math.hypot(px - ox, py - oy) > 18) {
      placer.addPointLabel('proj_v₁(u₂)', px, py, palette.secondary, 0, 20, 10);
    }
    if (!isDegenerate2D) {
      placer.addVectorLabel(
        `v₂ (${toFraction(v2_2d[0])}, ${toFraction(v2_2d[1])})`,
        ox,
        oy,
        v2x,
        v2y,
        mode !== 'sandbox' ? palette.secondary : palette.ok,
        { offset: 22 }
      );
    }

    if (effective2D.showNorm && !isDegenerate2D) {
      const [q1x, q1y] = worldToScreen(vp, q1_2d[0], q1_2d[1]);
      const [q2x, q2y] = worldToScreen(vp, q2_2d[0], q2_2d[1]);
      const q1Col = mode !== 'sandbox' ? palette.tertiary : palette.primary;
      drawArrow(ctx, ox, oy, q1x, q1y, q1Col, 3.0, undefined, false, false, palette);
      drawArrow(ctx, ox, oy, q2x, q2y, palette.secondary, 3.0, undefined, false, false, palette);
      placer.addVectorLabel('q₁', ox, oy, q1x, q1y, q1Col, { offset: 18 });
      placer.addVectorLabel('q₂', ox, oy, q2x, q2y, palette.secondary, { offset: 18 });
    }

    if (canDrag2D) {
      drawDraggableHandle(ctx, u1x, u1y, palette.tertiary, dragTarget === 'u1' || hoverTarget === 'u1', palette);
      drawDraggableHandle(ctx, u2x, u2y, palette.primary, dragTarget === 'u2' || hoverTarget === 'u2', palette);
    }

    placer.drawAll();
  }, [
    viewMode,
    vp,
    size,
    v1_2d,
    effective2D,
    proj2D,
    v2_2d,
    isDegenerate2D,
    q1_2d,
    q2_2d,
    canDrag2D,
    dragTarget,
    hoverTarget,
    palette,
    mode,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDrag2D) return;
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
    if (!canDrag2D) return;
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

  // =========================================================================
  // TELEMETRY & FORMULA TEXT
  // =========================================================================
  const hudItems3D: TelemetryItem[] = useMemo(() => {
    if (effective3D.step === 1) {
      return [
        { label: 'v₁ = u₁', value: fmtVec3(gs3D.v1), tone: 'tertiary' },
        { label: '‖v₁‖²', value: formatNum(gs3D.n1 * gs3D.n1, 2), tone: 'secondary' },
      ];
    }
    if (effective3D.step === 2) {
      return [
        { label: 'v₁ · v₂', value: gs3D.isDegenerate ? 'deg' : formatNum(gs3D.d12, 3), tone: gs3D.isDegenerate ? 'err' : 'ok' },
        { label: '⟨u₂,v₁⟩/‖v₁‖²', value: toFraction(gs3D.c21), tone: 'secondary' },
        { label: '‖v₂‖', value: formatNum(gs3D.n2, 2), tone: 'ok' },
      ];
    }
    if (effective3D.normalize) {
      return [
        { label: 'q₁·q₂', value: formatNum(dot3(gs3D.q1, gs3D.q2), 3), tone: 'ok' },
        { label: 'q₁·q₃', value: formatNum(dot3(gs3D.q1, gs3D.q3), 3), tone: 'ok' },
        { label: 'q₂·q₃', value: formatNum(dot3(gs3D.q2, gs3D.q3), 3), tone: 'ok' },
        { label: '‖qᵢ‖', value: '1.00', tone: 'primary' },
      ];
    }
    return [
      { label: 'v₁·v₂', value: formatNum(gs3D.d12, 3), tone: gs3D.isDegenerate ? 'err' : 'ok' },
      { label: 'v₁·v₃', value: formatNum(gs3D.d13, 3), tone: gs3D.isDegenerate ? 'err' : 'ok' },
      { label: 'v₂·v₃', value: formatNum(gs3D.d23, 3), tone: gs3D.isDegenerate ? 'err' : 'ok' },
    ];
  }, [effective3D.step, effective3D.normalize, gs3D]);

  const hudItems2D: TelemetryItem[] = [
    { label: 'v₁ · v₂', value: isDegenerate2D ? '0 (v₂ = 0)' : formatNum(checkDot2D, 3), tone: isDegenerate2D ? 'err' : 'ok' },
    { label: '⟨u₂,v₁⟩/‖v₁‖²', value: toFraction(coeff2D), tone: 'secondary' },
    { label: '‖v₂‖', value: formatNum(v2Norm2D, 2), tone: isDegenerate2D ? 'err' : 'tertiary' },
  ];

  const activeFormula3D = useMemo(() => {
    if (mode === 'walkthrough2') {
      if (effective3D.step === 2) {
        return String.raw`\operatorname{proj}_W\mathbf{u} = (\mathbf{u}\cdot\mathbf{q}_1)\mathbf{q}_1 + (\mathbf{u}\cdot\mathbf{q}_2)\mathbf{q}_2 = \left(\frac{4}{25},\; 1,\; -\frac{3}{25}\right)`;
      }
      return String.raw`\operatorname{proj}_{W^\perp}\mathbf{u} = \mathbf{u} - \operatorname{proj}_W\mathbf{u} = \left(\frac{21}{25},\; 0,\; \frac{28}{25}\right) = \frac{7}{5}\mathbf{q}_3`;
    }
    if (effective3D.step === 1) {
      return String.raw`\mathbf{v}_1 = \mathbf{u}_1 = (${toLatexFraction(gs3D.v1[0])},\; ${toLatexFraction(gs3D.v1[1])},\; ${toLatexFraction(gs3D.v1[2])})`;
    }
    if (effective3D.step === 2) {
      return String.raw`\mathbf{v}_2 = \mathbf{u}_2 - \frac{\mathbf{u}_2\cdot\mathbf{v}_1}{\|\mathbf{v}_1\|^2}\mathbf{v}_1 = (${toLatexFraction(gs3D.v2[0])},\; ${toLatexFraction(gs3D.v2[1])},\; ${toLatexFraction(gs3D.v2[2])})`;
    }
    if (effective3D.normalize) {
      return String.raw`\mathbf{q}_i = \frac{\mathbf{v}_i}{\|\mathbf{v}_i\|}, \qquad \|\mathbf{q}_1\|=\|\mathbf{q}_2\|=\|\mathbf{q}_3\|=1, \qquad \mathbf{q}_i\cdot\mathbf{q}_j=0\;(i\neq j)`;
    }
    return String.raw`\mathbf{v}_3 = \mathbf{u}_3 - \operatorname{proj}_{\mathbf{v}_1}\mathbf{u}_3 - \operatorname{proj}_{\mathbf{v}_2}\mathbf{u}_3 = (${toLatexFraction(gs3D.v3[0])},\; ${toLatexFraction(gs3D.v3[1])},\; ${toLatexFraction(gs3D.v3[2])})`;
  }, [mode, effective3D.step, effective3D.normalize, gs3D]);

  const viewToggle = (
    <div className="flex items-center gap-1.5">
      <div
        className="inline-flex rounded-md border p-0.5 text-[10px] font-semibold"
        style={{ backgroundColor: palette.surface, borderColor: palette.borderStrong }}
      >
        <button
          type="button"
          onClick={() => setViewMode('3d')}
          className="rounded px-2 py-0.5 transition"
          style={
            viewMode === '3d'
              ? { backgroundColor: palette.primaryFill, color: palette.primary }
              : { color: palette.textMuted }
          }
        >
          3D Frame
        </button>
        <button
          type="button"
          onClick={() => setViewMode('2d')}
          className="rounded px-2 py-0.5 transition"
          style={
            viewMode === '2d'
              ? { backgroundColor: palette.primaryFill, color: palette.primary }
              : { color: palette.textMuted }
          }
        >
          2D
        </button>
      </div>
      {viewMode === '3d' && (
        <button
          type="button"
          onClick={() => setResetCamSignal((n) => n + 1)}
          title="Reset 3D Camera"
          className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px]"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.borderStrong,
            color: palette.textMuted,
          }}
        >
          <RotateCcw className="h-3 w-3" /> Orbit
        </button>
      )}
    </div>
  );

  // =========================================================================
  // RENDER 3D FRAME MODE
  // =========================================================================
  if (viewMode === '3d') {
    if (mode !== 'sandbox') {
      const caption3D =
        mode === 'discovery'
          ? `3D Gram–Schmidt: ${GS_PRESETS_3D[preset3DIdx]?.label ?? 'Standard Basis'}`
          : mode === 'walkthrough2'
          ? 'Project u onto orthonormal basis {q₁, q₂} and W⊥'
          : '3D Gram–Schmidt orthogonalization step by step';
      return (
        <div style={{ backgroundColor: palette.surface, color: palette.text }}>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
            <span className="font-medium" style={{ color: palette.textMuted }}>
              {caption3D}
            </span>
            {viewToggle}
          </div>

          <div className={mode === 'discovery' ? 'grid lg:grid-cols-12' : ''}>
            <div
              className={`${
                mode === 'discovery'
                  ? 'border-t border-b lg:col-span-7 lg:border-b-0 lg:border-r'
                  : 'border-t'
              } w-full`}
              style={{ borderColor: palette.border }}
            >
              <Suspense fallback={<Scene3DFallback height={350} />}>
                <GramSchmidt3DScene
                  data={effective3D}
                  resetSignal={resetCamSignal}
                  height={350}
                />
              </Suspense>
            </div>

            {mode === 'discovery' && (
              <div
                className="flex flex-col justify-between gap-3 border-t p-4 text-xs lg:col-span-5"
                style={{ borderColor: palette.border }}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {GS_PRESETS_3D.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPreset3DIdx(idx)}
                        className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                        style={
                          preset3DIdx === idx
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
                </div>
                <div className="border-t pt-3" style={{ borderColor: palette.border }}>
                  <MathTex tex={activeFormula3D} block />
                </div>
              </div>
            )}
          </div>

          {mode !== 'discovery' && (
            <div className="border-t px-4 py-2.5 text-xs" style={{ borderColor: palette.border }}>
              <MathTex tex={activeFormula3D} block />
            </div>
          )}
        </div>
      );
    }

    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <DockedTelemetryBar
          title="3D Gram–Schmidt Orthogonalization"
          badge={{
            text: gs3D.isDegenerate
              ? 'DEPENDENT'
              : effective3D.normalize
              ? 'ORTHONORMAL {q₁,q₂,q₃}'
              : effective3D.step >= 3
              ? 'ORTHOGONAL 90° FRAME'
              : `STEP ${effective3D.step} OF 3`,
            tone: gs3D.isDegenerate ? 'err' : 'ok',
          }}
          items={hudItems3D}
          rightSlot={viewToggle}
        />

        <div className="grid lg:grid-cols-12">
          <div
            className="w-full border-b lg:col-span-7 lg:border-b-0 lg:border-r"
            style={{ borderColor: palette.border }}
          >
            <Suspense fallback={<Scene3DFallback height={360} />}>
              <GramSchmidt3DScene
                data={effective3D}
                resetSignal={resetCamSignal}
                height={360}
              />
            </Suspense>
          </div>

          <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: palette.textMuted }}
                      >
                        3D Vector Controls
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSbU1([1.8, 0.6, 0.4]);
                          setSbU2([0.8, 1.8, 0.7]);
                          setSbU3([0.5, 0.6, 2.0]);
                          setStep3D(3);
                          setNormalize3D(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px]"
                        style={{
                          backgroundColor: palette.badgeBg,
                          borderColor: palette.border,
                          color: palette.textMuted,
                        }}
                      >
                        <RefreshCw className="h-3 w-3" /> Reset
                      </button>
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center justify-between gap-2 text-[11px]" style={{ color: palette.textMuted }}>
                        <span>u₂ lean along x: {toFraction(sbU2[0])}</span>
                        <input
                          type="range"
                          min={-1.5}
                          max={2.0}
                          step={0.25}
                          value={sbU2[0]}
                          onChange={(e) => setSbU2([parseFloat(e.target.value), sbU2[1], sbU2[2]])}
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-[11px]" style={{ color: palette.textMuted }}>
                        <span>u₃ z-height: {toFraction(sbU3[2])}</span>
                        <input
                          type="range"
                          min={0.25}
                          max={2.5}
                          step={0.25}
                          value={sbU3[2]}
                          onChange={(e) => setSbU3([sbU3[0], sbU3[1], parseFloat(e.target.value)])}
                        />
                      </label>
                    </div>

                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: palette.textMuted }}
                >
                  Gram–Schmidt Steps
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { s: 1, label: '1. Anchor v₁' },
                      { s: 2, label: '2. Carve v₂' },
                      { s: 3, label: '3. Carve v₃' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.s}
                      type="button"
                      onClick={() => {
                        setStep3D(item.s);
                        setNormalize3D(false);
                      }}
                      className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                      style={
                        !normalize3D && step3D === item.s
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
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setNormalize3D((n) => !n);
                      setStep3D(3);
                    }}
                    className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition"
                    style={
                      normalize3D
                        ? {
                            backgroundColor: palette.okFill,
                            borderColor: palette.ok,
                            color: palette.ok,
                          }
                        : {
                            backgroundColor: palette.badgeBg,
                            borderColor: palette.borderStrong,
                            color: palette.text,
                          }
                    }
                  >
                    {normalize3D ? 'Unit {q₁, q₂, q₃} ✓' : '4. Normalize {qᵢ}'}
                  </button>
                </div>

                <div
                  className="grid grid-cols-1 gap-1 rounded-lg border px-3 py-2 font-mono text-[11px]"
                  style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
                >
                  <div style={{ color: palette.tertiary }}>v₁ = {fmtVec3(gs3D.v1)}</div>
                  <div style={{ color: palette.ok }}>v₂ = {fmtVec3(gs3D.v2)}</div>
                  <div style={{ color: palette.primary }}>v₃ = {fmtVec3(gs3D.v3)}</div>
                </div>
              </div>

              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <MathTex tex={activeFormula3D} block />
              </div>
            </div>
        </div>

        {/* Docked legend & controls bar below 3D viewport */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2 text-[11px]"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span style={{ color: palette.tertiary }}>■ v₁ (q₁)</span>
            <span style={{ color: palette.ok }}>■ v₂ (q₂)</span>
            <span style={{ color: palette.primary }}>■ v₃ (q₃)</span>
            <span style={{ color: palette.secondary }}>┄ proj</span>
          </div>
          <span>Drag to orbit · Scroll to zoom</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER 2D PROJECTION SUBTRACTOR MODE
  // =========================================================================
  if (mode === 'hook') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            Subtract the shadow of u₂ along v₁ to carve a 90° axis
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              Input u₁, u₂
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              Shadow &amp; 90° v₂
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
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              Input u₁, u₂
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              Shadow &amp; 90° v₂
            </span>
          </div>
          {viewToggle}
        </div>

        <div className={mode === 'discovery' ? 'grid lg:grid-cols-12' : ''}>
          <div
            ref={wrapRef}
            className={`${
              mode === 'discovery'
                ? 'h-[340px] border-t border-b lg:col-span-7 lg:border-b-0 lg:border-r'
                : 'h-[340px] border-t'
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
                  {GS_PRESETS_2D.map((p, idx) => (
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
              <div className="border-t pt-3" style={{ borderColor: palette.border }}>
                <MathTex
                  tex={String.raw`\mathbf{v}_2 = \mathbf{u}_2 - \frac{\mathbf{u}_2\cdot\mathbf{v}_1}{\|\mathbf{v}_1\|^2}\mathbf{v}_1 = \begin{bmatrix}${toLatexFraction(v2_2d[0])}\\${toLatexFraction(v2_2d[1])}\end{bmatrix}`}
                  block
                />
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
        title="Gram–Schmidt Projection Subtractor (2D)"
        badge={{
          text: isDegenerate2D ? 'DEPENDENT (v₂ = 0)' : 'v₁ ⊥ v₂ (90°)',
          tone: isDegenerate2D ? 'err' : 'ok',
        }}
        items={hudItems2D}
        rightSlot={viewToggle}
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
              canDrag2D ? (hoverTarget || dragTarget ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
          />
        </div>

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
                tex={String.raw`\mathbf{v}_2 = \mathbf{u}_2 - (${toLatexFraction(coeff2D)})\mathbf{v}_1 = \begin{bmatrix}${toLatexFraction(v2_2d[0])}\\${toLatexFraction(v2_2d[1])}\end{bmatrix}`}
                block
              />
            </div>
          </div>
      </div>
    </div>
  );
};
