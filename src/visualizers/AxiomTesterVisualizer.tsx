import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  drawArrow,
  drawDarkGrid,
  drawPillLabel,
  formatNum,
  makeViewport,
  setupHiDPICanvas,
  useCanvasSize,
  worldToScreen,
} from './canvasUtils';

type Vec2 = [number, number];

interface SpaceSystem {
  id: string;
  title: string;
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
    title: 'Positive-x Multiplicative Space (Exam Q9 / Anton Ex. 8)',
    setDesc: String.raw`V = \{(u_1,u_2) : u_1 > 0\}`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1 v_1,\; u_2 + v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (u_1^k,\; k u_2)`,
    add: (u, v) => [u[0] * v[0], u[1] + v[1]],
    scale: (k, u) => [Math.pow(u[0], k), k * u[1]],
    inSet: (u) => u[0] > 0 && Number.isFinite(u[0]) && Number.isFinite(u[1]),
    zeroVec: [1, 0],
    invVec: (u) => [1 / u[0], -u[1]],
    highlightNote: 'ALL 10 axioms pass! Zero vector is (1, 0), and -u = (1/u₁, -u₂).',
    defaultSample: { u: [2, 2], v: [1.5, -1], w: [0.5, 2], k: 2, m: -1 },
  },
  {
    id: 'zero-y',
    title: 'Anton Ex. 7: k⊙(u₁,u₂) = (ku₁, 0)',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1,\; u_2+v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (ku_1,\; 0)`,
    add: (u, v) => [u[0] + v[0], u[1] + v[1]],
    scale: (k, u) => [k * u[0], 0],
    inSet: () => true,
    zeroVec: [0, 0],
    invVec: (u) => [-u[0], -u[1]],
    highlightNote: 'Passes Axioms A1–A9, yet FAILS ONLY Axiom A10: 1⊙(u₁, u₂) = (u₁, 0) ≠ (u₁, u₂) when u₂ ≠ 0!',
    defaultSample: { u: [2, 3], v: [-2, 2], w: [1, 1], k: 2, m: 1 },
  },
  {
    id: 'shift-add',
    title: 'Anton Ex. 4.1 #2: Shifted Addition',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1+1,\; u_2+v_2+1)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (ku_1,\; ku_2)`,
    add: (u, v) => [u[0] + v[0] + 1, u[1] + v[1] + 1],
    scale: (k, u) => [k * u[0], k * u[1]],
    inSet: () => true,
    zeroVec: [-1, -1],
    invVec: (u) => [-u[0] - 2, -u[1] - 2],
    highlightNote: 'Has zero vector (-1, -1) and inverse (-u₁-2, -u₂-2), yet FAILS Distributivity (A7 & A8)!',
    defaultSample: { u: [0, 3], v: [1, -2], w: [0, 1], k: 2, m: 3 },
  },
  {
    id: 'sq-scale',
    title: 'Anton Ex. 4.1 #7: k⊙u = (k²u₁, k²u₂)',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1,\; u_2+v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (k^2 u_1,\; k^2 u_2)`,
    add: (u, v) => [u[0] + v[0], u[1] + v[1]],
    scale: (k, u) => [k * k * u[0], k * k * u[1]],
    inSet: () => true,
    zeroVec: [0, 0],
    invVec: (u) => [-u[0], -u[1]],
    highlightNote: 'Passes A1–A7, A9, and EVEN A10 (1²=1), yet FAILS ONLY Axiom A8: (k+m)² ≠ k² + m²!',
    defaultSample: { u: [1, 2], v: [2, -1], w: [0, 1], k: 1, m: 1 },
  },
  {
    id: 'shift-scale',
    title: 'Shifted Scalar Mult: k⊙u = (ku₁+1, ku₂)',
    setDesc: String.raw`V = \mathbb{R}^2`,
    addFormula: String.raw`\mathbf{u}\oplus\mathbf{v} = (u_1+v_1,\; u_2+v_2)`,
    scaleFormula: String.raw`k\odot\mathbf{u} = (ku_1 + 1,\; ku_2)`,
    add: (u, v) => [u[0] + v[0], u[1] + v[1]],
    scale: (k, u) => [k * u[0] + 1, k * u[1]],
    inSet: () => true,
    zeroVec: [0, 0],
    invVec: (u) => [-u[0], -u[1]],
    highlightNote: 'FAILS A7, A8, A9, and A10! Even 1⊙u = (u₁+1, u₂) ≠ u.',
    defaultSample: { u: [2, 1], v: [1, -1], w: [0, 2], k: 2, m: 3 },
  },
];

function eqVec(a: Vec2, b: Vec2): boolean {
  return Math.abs(a[0] - b[0]) < 1e-4 && Math.abs(a[1] - b[1]) < 1e-4;
}

function fmtV(v: Vec2): string {
  return `(${formatNum(v[0], 2)}, ${formatNum(v[1], 2)})`;
}

const GuidedAxiomCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 360);

  const hudItems = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: '0_V', value: '(1, 0)', tone: 'amber' as const },
        { label: '-u', value: '(1/u₁, -u₂)', tone: 'emerald' as const },
        { label: 'u₁ ≤ 0', value: 'Banned', tone: 'rose' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const arr = [
        [{ label: 'Domain V', value: 'u₁ > 0', tone: 'emerald' as const }, { label: '(0,0)', value: '∉ V', tone: 'rose' as const }],
        [{ label: 'A1, A6', value: 'u₁v₁ > 0, u₁ᵏ > 0 ✓', tone: 'emerald' as const }],
        [{ label: '0_V', value: '(1, 0)', tone: 'amber' as const }, { label: 'u⊕(1,0)', value: 'u ✓', tone: 'cyan' as const }],
        [{ label: '-u', value: '(1/u₁, -u₂)', tone: 'emerald' as const }],
        [{ label: 'Result', value: '10/10 PASS ✓', tone: 'emerald' as const }],
      ];
      return arr[Math.min(step, 4)];
    }
    const arr2 = [
      [{ label: 'Ex. 7', value: '1⊙(2,4) = (2,0) ≠ (2,4)', tone: 'rose' as const }, { label: 'Fails', value: 'ONLY A10', tone: 'amber' as const }],
      [{ label: 'Ex. #2', value: '0_V = (-1,-1)', tone: 'cyan' as const }, { label: 'Fails', value: 'A7 & A8', tone: 'rose' as const }],
      [{ label: 'Ex. #7', value: '(1+1)⊙(1,0) = 4 ≠ 2', tone: 'rose' as const }, { label: 'Fails', value: 'ONLY A8', tone: 'amber' as const }],
      [{ label: 'Triage', value: 'A10 → A1/A6 → A8/A7', tone: 'amber' as const }],
    ];
    return arr2[Math.min(step, 3)];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    const vp = makeViewport(size.width, size.height, 4.1);
    drawDarkGrid(ctx, vp, 1, 'u₁', 'u₂');
    const [ox, oy] = worldToScreen(vp, 0, 0);

    const drawDot = (x: number, y: number, color: string, label: string, radius = 6.5) => {
      const [sx, sy] = worldToScreen(vp, x, y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
      drawPillLabel(ctx, label, sx, sy - 18, color, size.width, size.height);
    };

    if (mode === 'walkthrough2') {
      if (step === 0) {
        // Ex 7: u = (2, 3), 1⊙u = (2, 0) crushes y!
        const [ux, uy] = worldToScreen(vp, 2, 3);
        const [sx, sy] = worldToScreen(vp, 2, 0);
        drawArrow(ctx, ox, oy, ux, uy, '#22d3ee', 3, 'u = (2, 4)');
        drawArrow(ctx, ox, oy, sx, sy, '#fb7185', 3.2, '1⊙u = (2, 0) ≠ u', false, true);
      } else if (step === 1) {
        // Ex #2: A7 fails
        drawDot(-1, -1, '#fbbf24', '0_V = (-1, -1)');
        const [lx, ly] = worldToScreen(vp, 2, 2);
        const [rx, ry] = worldToScreen(vp, 1, 1);
        drawArrow(ctx, ox, oy, lx, ly, '#34d399', 2.8, 'LHS = (2,2)');
        drawArrow(ctx, ox, oy, rx, ry, '#fb7185', 2.8, 'RHS = (1,1) ≠ LHS', true);
      } else {
        // Ex #7: k^2 scale fails A8
        const [lx, ly] = worldToScreen(vp, 3.6, 0);
        const [rx, ry] = worldToScreen(vp, 2, 0);
        drawArrow(ctx, ox, oy, lx, ly, '#fb7185', 3.4, '(1+1)⊙u = (4,0)', false, true);
        drawArrow(ctx, ox, oy, rx, ry, '#34d399', 2.8, '1⊙u + 1⊙u = (2,0)');
      }
      return;
    }

    // Half-plane shading for Positive-x space
    ctx.fillStyle = 'rgba(251, 113, 133, 0.11)';
    ctx.fillRect(0, 0, ox, size.height);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.06)';
    ctx.fillRect(ox, 0, size.width - ox, size.height);

    ctx.save();
    ctx.strokeStyle = 'rgba(251,113,133,0.65)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, size.height);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(ox, oy, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const [zvx, zvy] = worldToScreen(vp, 1, 0);
    const [ux, uy] = worldToScreen(vp, 2, 1.5);
    const [vx, vy] = worldToScreen(vp, 1.5, -1);
    const [sumx, sumy] = worldToScreen(vp, 3, 0.5);
    const [invx, invy] = worldToScreen(vp, 0.5, -1.5);

    if (mode === 'hook') {
      drawDot(1, 0, '#fbbf24', '0_V = (1, 0)', 8);
      drawDot(2, 1.5, '#22d3ee', 'u = (2, 1.5)');
      drawDot(0.5, -1.5, '#34d399', '-u = (1/2, -1.5)');
      drawArrow(ctx, zvx, zvy, ux, uy, '#22d3ee', 2.6);
      drawArrow(ctx, zvx, zvy, invx, invy, '#34d399', 2.6);
      return;
    }

    if (step === 0) {
      drawPillLabel(ctx, 'Forbidden (u₁ ≤ 0)', ox * 0.5, size.height * 0.5, '#fb7185');
      drawPillLabel(ctx, 'Valid Domain V (u₁ > 0)', ox + (size.width - ox) * 0.5, size.height * 0.5, '#34d399');
    } else if (step === 1) {
      drawDot(2, 1.5, '#22d3ee', 'u = (2, 1.5)');
      drawDot(1.5, -1, '#a78bfa', 'v = (1.5, -1)');
      drawDot(3, 0.5, '#34d399', 'u ⊕ v = (3, 0.5) ✓', 7.5);
      drawArrow(ctx, ux, uy, sumx, sumy, 'rgba(52,211,153,0.7)', 2.2, '', true);
      drawArrow(ctx, vx, vy, sumx, sumy, 'rgba(52,211,153,0.7)', 2.2, '', true);
    } else if (step === 2) {
      drawDot(1, 0, '#fbbf24', '0_V = (1, 0)', 8.5);
      drawDot(2, 1.5, '#22d3ee', 'u ⊕ 0_V = u');
      drawArrow(ctx, zvx, zvy, ux, uy, '#fbbf24', 2.8, 'u ⊕ 0_V', true);
    } else if (step === 3) {
      drawDot(1, 0, '#fbbf24', '0_V = (1, 0)', 8);
      drawDot(2, 1.5, '#22d3ee', 'u = (2, 1.5)');
      drawDot(0.5, -1.5, '#34d399', '-u = (1/2, -1.5)');
      drawArrow(ctx, ux, uy, zvx, zvy, '#22d3ee', 2.5, '', true);
      drawArrow(ctx, invx, invy, zvx, zvy, '#34d399', 2.5, '', true);
    } else {
      drawDot(1, 0, '#fbbf24', '0_V = (1, 0)', 7.5);
      drawDot(2, 1.5, '#22d3ee', 'u');
      drawDot(3.6, 3, '#a78bfa', '2⊙u = (4, 3)');
      drawDot(0.5, -1.5, '#34d399', '-u');
    }
  }, [size, mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[360px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Non-Standard Space V' : mode === 'walkthrough' ? 'Anton Ex. 8 Verification' : 'Axiom Failures'}
        items={hudItems}
      />
    </div>
  );
};

export const AxiomTesterVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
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
        { id: 'A2', name: 'Commutativity: u⊕v = v⊕u', pass: eqVec(uPlusV, vPlusU), detail: `${fmtV(uPlusV)} vs ${fmtV(vPlusU)}` },
        { id: 'A3', name: 'Associativity: (u⊕v)⊕w = u⊕(v⊕w)', pass: eqVec(lhsA3, rhsA3), detail: `${fmtV(lhsA3)} vs ${fmtV(rhsA3)}` },
        {
          id: 'A4',
          name: 'Zero vector 0_V exists',
          pass: a4Pass,
          detail: z ? `0_V = ${fmtV(z)}, u⊕0_V = ${fmtV(sys.add(u, z))}` : 'No global 0_V satisfies u⊕0_V = u',
        },
        {
          id: 'A5',
          name: 'Additive inverse -u exists',
          pass: a5Pass,
          detail: invU && z ? `-u = ${fmtV(invU)}, u⊕(-u) = ${fmtV(sys.add(u, invU))}` : 'No inverse possible',
        },
        { id: 'A6', name: 'Closure under ⊙', pass: sys.inSet(ku), detail: `k⊙u = ${fmtV(ku)}` },
        { id: 'A7', name: 'k⊙(u⊕v) = (k⊙u)⊕(k⊙v)', pass: eqVec(lhsA7, rhsA7), detail: `${fmtV(lhsA7)} vs ${fmtV(rhsA7)}` },
        { id: 'A8', name: '(k+m)⊙u = (k⊙u)⊕(m⊙u)', pass: eqVec(lhsA8, rhsA8), detail: `${fmtV(lhsA8)} vs ${fmtV(rhsA8)}` },
        { id: 'A9', name: 'k⊙(m⊙u) = (km)⊙u', pass: eqVec(lhsA9, rhsA9), detail: `${fmtV(lhsA9)} vs ${fmtV(rhsA9)}` },
        { id: 'A10', name: '1⊙u = u', pass: eqVec(lhsA10, u), detail: `1⊙u = ${fmtV(lhsA10)} vs u = ${fmtV(u)}` },
      ],
    };
  }, [sys, u1, u2, v1, v2, k, m]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedAxiomCanvas mode={mode} step={walkthroughStep} />;
  }

  const passCount = results.rows.filter((r) => r.pass).length;

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Weird Operations Axiom Tester (§4.1)
          </span>
          <h3 className="text-base font-semibold text-white">
            Test all 10 Vector Space axioms with live numbers to catch hidden failures
          </h3>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            passCount === 10
              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border border-rose-500/40 bg-rose-500/15 text-rose-300'
          }`}
        >
          {passCount === 10 ? 'VALID VECTOR SPACE (10/10)' : `NOT A VECTOR SPACE (${passCount}/10)`}
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {SYSTEMS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => selectSystem(s)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              sys.id === s.id
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600'
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
            <MathTex block tex={sys.setDesc} />
            <MathTex block tex={sys.addFormula} />
            <MathTex block tex={sys.scaleFormula} />
          </div>

          <p className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-300">
            {sys.highlightNote}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>u₁</span>
                <span className="font-mono text-cyan-300">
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
              <div className="flex justify-between text-slate-400">
                <span>u₂</span>
                <span className="font-mono text-cyan-300">{u2}</span>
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
              <div className="flex justify-between text-slate-400">
                <span>v₁</span>
                <span className="font-mono text-emerald-300">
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
              <div className="flex justify-between text-slate-400">
                <span>Scalar k</span>
                <span className="font-mono text-amber-300">{k}</span>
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
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Second scalar m</span>
              <span className="font-mono text-amber-300">{m}</span>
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

        <div className="grid gap-2 sm:grid-cols-2 lg:col-span-7">
          {results.rows.map((r) => (
            <div
              key={r.id}
              className={`flex flex-col justify-between rounded-xl border p-3 text-xs ${
                r.pass ? 'border-emerald-500/25 bg-emerald-500/5' : 'border-rose-500/45 bg-rose-500/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-100">
                  <span className="mr-1 font-mono text-slate-400">{r.id}</span>
                  {r.name}
                </span>
                {r.pass ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                )}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-300">{r.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
