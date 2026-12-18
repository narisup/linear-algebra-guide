import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { DockedTelemetryBar } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  CanvasLabelPlacer,
  drawArrow,
  drawThemedGrid,
  makeTightViewport,
  setupHiDPICanvas,
  toFraction,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

type Vec2 = [number, number];

interface SpaceSystem {
  id: string;
  title: string;
  shortLabel: string;
  setDesc: string;
  addFormula: string;
  scaleFormula: string;
  add: (u: Vec2, v: Vec2) => Vec2;
  scale: (k: number, u: Vec2) => Vec2;
  inSet: (u: Vec2) => boolean;
  zeroVec: Vec2 | null;
  invVec: (u: Vec2) => Vec2 | null;
  highlightNote: string;
  defaultSample: { u: Vec2; v: Vec2; w: Vec2; k: number; m: number };
}

const SYSTEMS: SpaceSystem[] = [
  {
    id: 'pos-mult',
    title: 'Positive-x Multiplicative Space (All 10 Pass)',
    shortLabel: 'Positive-x Mult (10/10)',
    setDesc: String.raw`V = \{(u_1,u_2) : u_1 > 0\}`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1 v_1,\; u_2 + v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (u_1^k,\; k u_2)`,
    add: (u, v) => [u[0] * v[0], u[1] + v[1]],
    scale: (k, u) => [Math.pow(u[0], k), k * u[1]],
    inSet: (u) => u[0] > 0 && Number.isFinite(u[0]) && Number.isFinite(u[1]),
    zeroVec: [1, 0],
    invVec: (u) => [1 / u[0], -u[1]],
    highlightNote: 'All 10 axioms pass! Zero vector is (1, 0), and −u = (1/u₁, −u₂).',
    defaultSample: { u: [2, 2], v: [1.5, -1], w: [0.5, 2], k: 2, m: -1 },
  },
  {
    id: 'zero-y',
    title: 'Zero-y Scaling: k⊙(u₁,u₂) = (ku₁, 0) (Fails A10)',
    shortLabel: 'Zero-y Scale (Fails A10)',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1,\; u_2+v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (ku_1,\; 0)`,
    add: (u, v) => [u[0] + v[0], u[1] + v[1]],
    scale: (k, u) => [k * u[0], 0],
    inSet: () => true,
    zeroVec: [0, 0],
    invVec: (u) => [-u[0], -u[1]],
    highlightNote: 'Passes A1–A9, yet fails only Axiom A10: 1⊙(u₁, u₂) = (u₁, 0) ≠ (u₁, u₂) when u₂ ≠ 0.',
    defaultSample: { u: [2, 3], v: [-2, 2], w: [1, 1], k: 2, m: 1 },
  },
  {
    id: 'shift-add',
    title: 'Shifted Addition: (u₁+v₁+1, u₂+v₂+1) (Fails A7 & A8)',
    shortLabel: 'Shifted Addition (Fails A7/A8)',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1+1,\; u_2+v_2+1)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (ku_1,\; ku_2)`,
    add: (u, v) => [u[0] + v[0] + 1, u[1] + v[1] + 1],
    scale: (k, u) => [k * u[0], k * u[1]],
    inSet: () => true,
    zeroVec: [-1, -1],
    invVec: (u) => [-u[0] - 2, -u[1] - 2],
    highlightNote: 'Has zero vector (−1, −1) and inverse (−u₁−2, −u₂−2), yet fails Distributivity (A7 & A8).',
    defaultSample: { u: [0, 3], v: [1, -2], w: [0, 1], k: 2, m: 3 },
  },
  {
    id: 'sq-scale',
    title: 'Squared Scalar: k⊙u = (k²u₁, k²u₂) (Fails A8)',
    shortLabel: 'Squared Scalar (Fails A8)',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1,\; u_2+v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (k^2 u_1,\; k^2 u_2)`,
    add: (u, v) => [u[0] + v[0], u[1] + v[1]],
    scale: (k, u) => [k * k * u[0], k * k * u[1]],
    inSet: () => true,
    zeroVec: [0, 0],
    invVec: (u) => [-u[0], -u[1]],
    highlightNote: 'Passes A1–A7, A9, and A10 (1² = 1), yet fails Axiom A8: (k + m)² ≠ k² + m².',
    defaultSample: { u: [1, 2], v: [2, -1], w: [0, 1], k: 1, m: 1 },
  },
];

function eqVec(a: Vec2, b: Vec2): boolean {
  return Math.abs(a[0] - b[0]) < 1e-4 && Math.abs(a[1] - b[1]) < 1e-4;
}

function fmtV(v: Vec2): string {
  return `(${toFraction(v[0])}, ${toFraction(v[1])})`;
}

const GuidedAxiomCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 340);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeTightViewport(size.width, size.height, 3.8);
    drawThemedGrid(ctx, vp, palette, 1, 'u₁', 'u₂');
    const [ox, oy] = worldToScreen(vp, 0, 0);
    const placer = new CanvasLabelPlacer(ctx, vp, palette);
    placer.addObstacle(ox, oy, 10);

    const drawDot = (x: number, y: number, color: string, label: string, radius = 6.5) => {
      const [sx, sy] = worldToScreen(vp, x, y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      placer.addPointLabel(label, sx, sy, color, 0, -20, radius + 5);
    };

    if (mode === 'walkthrough2') {
      if (step === 0) {
        const [ux, uy] = worldToScreen(vp, 2, 3);
        const [sx, sy] = worldToScreen(vp, 2, 0);
        drawArrow(ctx, ox, oy, ux, uy, palette.tertiary, 2.8, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, sx, sy, palette.secondary, 3.2, undefined, false, false, palette);
        placer.addVectorLabel('u = (2, 3)', ox, oy, ux, uy, palette.tertiary);
        placer.addVectorLabel('1⊙u = (2, 0) ≠ u', ox, oy, sx, sy, palette.secondary);
      } else if (step === 1) {
        drawDot(-1, -1, palette.secondary, '0_V = (−1, −1)');
        const [lx, ly] = worldToScreen(vp, 2, 2);
        const [rx, ry] = worldToScreen(vp, 1, 1);
        drawArrow(ctx, ox, oy, lx, ly, palette.tertiary, 2.8, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, rx, ry, palette.secondary, 2.8, undefined, true, false, palette);
        placer.addVectorLabel('LHS = (2, 2)', ox, oy, lx, ly, palette.tertiary);
        placer.addVectorLabel('RHS = (1, 1) ≠ LHS', ox, oy, rx, ry, palette.secondary);
      } else {
        const [lx, ly] = worldToScreen(vp, 3.4, 0);
        const [rx, ry] = worldToScreen(vp, 2, 0);
        drawArrow(ctx, ox, oy, lx, ly, palette.secondary, 3.2, undefined, false, false, palette);
        drawArrow(ctx, ox, oy, rx, ry, palette.tertiary, 2.8, undefined, false, false, palette);
        placer.addVectorLabel('(1+1)⊙u = (4, 0)', ox, oy, lx, ly, palette.secondary, { normalSign: -1 });
        placer.addVectorLabel('1⊙u ⊕ 1⊙u = (2, 0)', ox, oy, rx, ry, palette.tertiary, { normalSign: 1 });
      }
      placer.drawAll();
      return;
    }

    // Half-plane shading for Positive-x space
    ctx.fillStyle = palette.badgeBg;
    ctx.fillRect(0, 0, ox, size.height);

    ctx.save();
    ctx.strokeStyle = palette.borderStrong;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, size.height);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(ox, oy, 6, 0, Math.PI * 2);
    ctx.strokeStyle = palette.axes;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const [zvx, zvy] = worldToScreen(vp, 1, 0);
    const [ux, uy] = worldToScreen(vp, 2, 1.5);
    const [vx, vy] = worldToScreen(vp, 1.5, -1);
    const [sumx, sumy] = worldToScreen(vp, 3, 0.5);
    const [invx, invy] = worldToScreen(vp, 0.5, -1.5);

    if (mode === 'hook') {
      placer.addPointLabel('Excluded (u₁ ≤ 0)', ox * 0.5, size.height * 0.84, palette.textMuted, 0, 0, 4);
      drawDot(1, 0, palette.secondary, '0_V = (1, 0)', 8);
      drawDot(2, 1.5, palette.tertiary, 'u = (2, 3/2)');
      drawDot(0.5, -1.5, palette.tertiary, '−u = (1/2, −3/2)');
      drawArrow(ctx, zvx, zvy, ux, uy, palette.tertiary, 2.6, undefined, false, false, palette);
      drawArrow(ctx, zvx, zvy, invx, invy, palette.tertiary, 2.6, undefined, true, false, palette);
      placer.drawAll();
      return;
    }

    if (step === 0) {
      placer.addPointLabel('Excluded (u₁ ≤ 0)', ox * 0.5, size.height * 0.5, palette.textMuted, 0, 0, 4);
      placer.addPointLabel(
        'Valid Domain V (u₁ > 0)',
        ox + (size.width - ox) * 0.5,
        size.height * 0.5,
        palette.tertiary,
        0,
        0,
        4
      );
    } else if (step === 1) {
      drawDot(2, 1.5, palette.tertiary, 'u = (2, 3/2)');
      drawDot(1.5, -1, palette.tertiary, 'v = (3/2, −1)');
      drawDot(3, 0.5, palette.secondary, 'u ⊕ v = (3, 1/2)', 7.5);
      drawArrow(ctx, ux, uy, sumx, sumy, palette.secondary, 2.2, undefined, true, false, palette);
      drawArrow(ctx, vx, vy, sumx, sumy, palette.secondary, 2.2, undefined, true, false, palette);
    } else if (step === 2) {
      drawDot(1, 0, palette.secondary, '0_V = (1, 0)', 8.5);
      drawDot(2, 1.5, palette.tertiary, 'u ⊕ 0_V = u');
      drawArrow(ctx, zvx, zvy, ux, uy, palette.secondary, 2.8, undefined, true, false, palette);
    } else if (step === 3) {
      drawDot(1, 0, palette.secondary, '0_V = (1, 0)', 8);
      drawDot(2, 1.5, palette.tertiary, 'u = (2, 3/2)');
      drawDot(0.5, -1.5, palette.secondary, '−u = (1/2, −3/2)');
      drawArrow(ctx, ux, uy, zvx, zvy, palette.tertiary, 2.5, undefined, true, false, palette);
      drawArrow(ctx, invx, invy, zvx, zvy, palette.secondary, 2.5, undefined, true, false, palette);
    } else {
      drawDot(1, 0, palette.secondary, '0_V = (1, 0)', 7.5);
      drawDot(2, 1.5, palette.tertiary, 'u');
      drawDot(3.2, 2.6, palette.secondary, '2⊙u = (4, 3)');
      drawDot(0.5, -1.5, palette.tertiary, '−u');
    }
    placer.drawAll();
  }, [size, mode, step, palette]);

  if (mode === 'hook') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            Custom space: u₁ &gt; 0
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              0_V = (1, 0)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              u, −u
            </span>
          </div>
        </div>
        <div ref={containerRef} className="h-[300px] w-full" style={{ backgroundColor: palette.bg }}>
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>
      </div>
    );
  }

  const caption =
    mode === 'walkthrough'
      ? [
          'Domain V = {u₁ > 0}: the origin (0, 0) is excluded',
          'Closure: multiplying positive u₁, v₁ stays in V',
          'Zero vector 0_V = (1, 0) acts as the additive identity',
          'Additive inverse −u = (1/u₁, −u₂) returns to 0_V',
          'All 10 vector space axioms hold on V',
        ][Math.min(step, 4)]
      : [
          'System 1 fails Axiom A10: 1 ⊙ (2, 3) = (2, 0) ≠ (2, 3)',
          'System 2 has 0_V = (−1, −1), but fails Axiom A7/A8',
          'System 3 fails Axiom A8: (1 + 1) ⊙ u ≠ 1 ⊙ u ⊕ 1 ⊙ u',
          'Triage order: test A10, then A1/A6, then A8/A7',
        ][Math.min(step, 3)];

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {caption}
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            Input / LHS
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            Result / RHS
          </span>
        </div>
      </div>
      <div ref={containerRef} className="h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

export const AxiomTesterVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [sys, setSys] = useState<SpaceSystem>(SYSTEMS[0]);
  const [u1, setU1] = useState(2);
  const [u2, setU2] = useState(2);
  const [v1, setV1] = useState(1.5);
  const [v2, setV2] = useState(-1);
  const [k, setK] = useState(2);
  const [m, setM] = useState(-1);

  const selectSystem = (s: SpaceSystem) => {
    setSys(s);
    setU1(s.defaultSample.u[0]);
    setU2(s.defaultSample.u[1]);
    setV1(s.defaultSample.v[0]);
    setV2(s.defaultSample.v[1]);
    setK(s.defaultSample.k);
    setM(s.defaultSample.m);
  };

  const results = useMemo(() => {
    const u: Vec2 = [sys.id === 'pos-mult' ? Math.max(0.25, u1) : u1, u2];
    const v: Vec2 = [sys.id === 'pos-mult' ? Math.max(0.25, v1) : v1, v2];
    const w: Vec2 = sys.defaultSample.w;

    const uPlusV = sys.add(u, v);
    const vPlusU = sys.add(v, u);
    const lhsA3 = sys.add(sys.add(u, v), w);
    const rhsA3 = sys.add(u, sys.add(v, w));

    const z = sys.zeroVec;
    const a4Pass = z !== null && eqVec(sys.add(u, z), u) && eqVec(sys.add(v, z), v);
    const invU = sys.invVec(u);
    const a5Pass = z !== null && invU !== null && eqVec(sys.add(u, invU), z);
    const ku = sys.scale(k, u);

    const lhsA7 = sys.scale(k, sys.add(u, v));
    const rhsA7 = sys.add(sys.scale(k, u), sys.scale(k, v));

    const lhsA8 = sys.scale(k + m, u);
    const rhsA8 = sys.add(sys.scale(k, u), sys.scale(m, u));

    const lhsA9 = sys.scale(k, sys.scale(m, u));
    const rhsA9 = sys.scale(k * m, u);

    const lhsA10 = sys.scale(1, u);

    return {
      u,
      v,
      uPlusV,
      ku,
      rows: [
        { id: 'A1', name: 'Closure under ⊕', pass: sys.inSet(uPlusV), detail: `u⊕v = ${fmtV(uPlusV)}` },
        {
          id: 'A2',
          name: 'Commutativity: u⊕v = v⊕u',
          pass: eqVec(uPlusV, vPlusU),
          detail: `${fmtV(uPlusV)} vs ${fmtV(vPlusU)}`,
        },
        {
          id: 'A3',
          name: 'Associativity: (u⊕v)⊕w = u⊕(v⊕w)',
          pass: eqVec(lhsA3, rhsA3),
          detail: `${fmtV(lhsA3)} vs ${fmtV(rhsA3)}`,
        },
        {
          id: 'A4',
          name: 'Zero vector 0_V exists',
          pass: a4Pass,
          detail: z ? `0_V = ${fmtV(z)}, u⊕0_V = ${fmtV(sys.add(u, z))}` : 'No global 0_V',
        },
        {
          id: 'A5',
          name: 'Additive inverse −u exists',
          pass: a5Pass,
          detail: invU && z ? `−u = ${fmtV(invU)}, u⊕(−u) = ${fmtV(sys.add(u, invU))}` : 'No inverse',
        },
        { id: 'A6', name: 'Closure under ⊙', pass: sys.inSet(ku), detail: `k⊙u = ${fmtV(ku)}` },
        {
          id: 'A7',
          name: 'k⊙(u⊕v) = (k⊙u)⊕(k⊙v)',
          pass: eqVec(lhsA7, rhsA7),
          detail: `${fmtV(lhsA7)} vs ${fmtV(rhsA7)}`,
        },
        {
          id: 'A8',
          name: '(k+m)⊙u = (k⊙u)⊕(m⊙u)',
          pass: eqVec(lhsA8, rhsA8),
          detail: `${fmtV(lhsA8)} vs ${fmtV(rhsA8)}`,
        },
        {
          id: 'A9',
          name: 'k⊙(m⊙u) = (km)⊙u',
          pass: eqVec(lhsA9, rhsA9),
          detail: `${fmtV(lhsA9)} vs ${fmtV(rhsA9)}`,
        },
        {
          id: 'A10',
          name: '1⊙u = u',
          pass: eqVec(lhsA10, u),
          detail: `1⊙u = ${fmtV(lhsA10)} vs u = ${fmtV(u)}`,
        },
      ],
    };
  }, [sys, u1, u2, v1, v2, k, m]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedAxiomCanvas mode={mode} step={walkthroughStep} />;
  }

  const passCount = results.rows.filter((r) => r.pass).length;

  if (mode === 'discovery') {
    const failedRows = results.rows.filter((r) => !r.pass);
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="space-y-4 p-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {SYSTEMS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSystem(s)}
                className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                style={
                  sys.id === s.id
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
                {s.shortLabel}
              </button>
            ))}
          </div>

          <div
            className="space-y-2 border-t pt-3"
            style={{ borderColor: palette.border }}
          >
            <MathTex block tex={sys.setDesc} />
            <MathTex block tex={sys.addFormula} />
            <MathTex block tex={sys.scaleFormula} />
          </div>

          <div
            className="space-y-1.5 border-t pt-3"
            style={{ borderColor: palette.border }}
          >
            <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
              {sys.highlightNote}
            </p>
            <div className="text-[11px] font-semibold" style={{ color: failedRows.length === 0 ? palette.tertiary : palette.secondary }}>
              {failedRows.length === 0
                ? `Valid vector space (${passCount}/10 axioms hold)`
                : `Fails ${failedRows.map((r) => `${r.id} (${r.name})`).join(', ')}: ${failedRows[0].detail}`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="10-Axiom Vector Space Tester"
        badge={{
          text: passCount === 10 ? 'VALID SPACE (10/10)' : `FAILS AXIOMS (${passCount}/10)`,
          tone: passCount === 10 ? 'ok' : 'err',
        }}
        items={[
          { label: '0_V', value: sys.zeroVec ? fmtV(sys.zeroVec) : 'None', tone: 'secondary' },
          { label: 'k, m', value: `${k}, ${m}`, tone: 'tertiary' },
        ]}
      />

      <div className="space-y-4 p-4 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {SYSTEMS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => selectSystem(s)}
              className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
              style={
                sys.id === s.id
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
              {s.title}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div
            className="space-y-3 rounded-lg border p-3.5 lg:col-span-5"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
          >
            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
            >
              <MathTex block tex={sys.setDesc} />
              <MathTex block tex={sys.addFormula} />
              <MathTex block tex={sys.scaleFormula} />
            </div>

            <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
              {sys.highlightNote}
            </p>

            <div className="grid grid-cols-2 gap-2.5 border-t pt-2.5" style={{ borderColor: palette.border }}>
                <label className="space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>u₁</span>
                    <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                      {sys.id === 'pos-mult' ? Math.max(0.25, u1) : u1}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sys.id === 'pos-mult' ? 0.5 : -3}
                    max={4}
                    step={0.5}
                    value={sys.id === 'pos-mult' ? Math.max(0.5, u1) : u1}
                    onChange={(e) => setU1(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>u₂</span>
                    <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                      {u2}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={4}
                    step={0.5}
                    value={u2}
                    onChange={(e) => setU2(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>v₁</span>
                    <span className="font-mono font-semibold" style={{ color: palette.ok }}>
                      {sys.id === 'pos-mult' ? Math.max(0.25, v1) : v1}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sys.id === 'pos-mult' ? 0.5 : -3}
                    max={4}
                    step={0.5}
                    value={sys.id === 'pos-mult' ? Math.max(0.5, v1) : v1}
                    onChange={(e) => setV1(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Scalar k</span>
                    <span className="font-mono font-semibold" style={{ color: palette.secondary }}>
                      {k}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={3}
                    step={1}
                    value={k}
                    onChange={(e) => setK(parseInt(e.target.value, 10))}
                    className="w-full"
                  />
                </label>
                <label className="col-span-2 space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Second scalar m</span>
                    <span className="font-mono font-semibold" style={{ color: palette.secondary }}>
                      {m}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={3}
                    step={1}
                    value={m}
                    onChange={(e) => setM(parseInt(e.target.value, 10))}
                    className="w-full"
                  />
                </label>
              </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:col-span-7">
            {results.rows.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-lg border p-2.5"
                style={{
                  backgroundColor: r.pass ? palette.surface : palette.errFill,
                  borderColor: r.pass ? palette.border : palette.err,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold" style={{ color: palette.text }}>
                    <span className="mr-1 font-mono" style={{ color: palette.textMuted }}>
                      {r.id}
                    </span>
                    {r.name}
                  </span>
                  {r.pass ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: palette.ok }} />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" style={{ color: palette.err }} />
                  )}
                </div>
                <div className="mt-1 font-mono text-[11px]" style={{ color: palette.textMuted }}>
                  {r.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
