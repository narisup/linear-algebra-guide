import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import { drawPillLabel, formatNum, setupHiDPICanvas, useCanvasSize } from './canvasUtils';

interface MarkovPreset {
  id: string;
  label: string;
  P: [[number, number], [number, number]];
  isRegular: boolean;
  steadyState: [number, number] | null;
  note: string;
}

const MARKOV_PRESETS: MarkovPreset[] = [
  {
    id: 'tv',
    label: 'Anton Market Share [0.8 0.1; 0.2 0.9]',
    P: [
      [0.8, 0.1],
      [0.2, 0.9],
    ],
    isRegular: true,
    steadyState: [1 / 3, 2 / 3],
    note: 'Anton §5.5 Ex. 1–8: All entries > 0 → Regular! Converges to q = [1/3, 2/3]ᵀ from ANY starting split.',
  },
  {
    id: 'C',
    label: 'Exam Matrix C [0.5 1; 0.5 0] (Regular)',
    P: [
      [0.5, 1],
      [0.5, 0],
    ],
    isRegular: true,
    steadyState: [2 / 3, 1 / 3],
    note: 'C has a 0, yet C² = [3/4 1/2; 1/4 1/2] has ALL positive entries → Regular! Steady state q = [2/3, 1/3]ᵀ.',
  },
  {
    id: 'A',
    label: 'Exam Matrix A (Absorbing)',
    P: [
      [0.2, 0],
      [0.8, 1],
    ],
    isRegular: false,
    steadyState: [0, 1],
    note: 'Zeros in row 1 NEVER disappear in A^k (State 2 is absorbing!). Not regular.',
  },
  {
    id: 'ball',
    label: 'Test #2 Q1 Ball-Box [0.7 0.25; 0.3 0.75]',
    P: [
      [0.7, 0.25],
      [0.3, 0.75],
    ],
    isRegular: true,
    steadyState: [5 / 11, 6 / 11],
    note: 'Real Math 1ZC3 Term Test #2 Q1: Steady-state fraction in Box A is 5/11 ≈ 45.45%.',
  },
];

function mulMat2(A: [[number, number], [number, number]], B: [[number, number], [number, number]]) {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
  ] as [[number, number], [number, number]];
}

function matPow2(P: [[number, number], [number, number]], k: number) {
  let res: [[number, number], [number, number]] = [
    [1, 0],
    [0, 1],
  ];
  for (let i = 0; i < k; i++) res = mulMat2(res, P);
  return res;
}

function runMarkovSeries(P: [[number, number], [number, number]], start1: number, steps: number) {
  const pts: [number, number][] = [[start1, 1 - start1]];
  for (let i = 0; i < steps; i++) {
    const [a, b] = pts[pts.length - 1];
    pts.push([P[0][0] * a + P[0][1] * b, P[1][0] * a + P[1][1] * b]);
  }
  return pts;
}

const GuidedMarkovCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 320);

  const hudData = useMemo(() => {
    if (mode === 'hook') {
      return [
        { label: 'Start A', value: '95%', tone: 'cyan' as const },
        { label: 'Start B', value: '10%', tone: 'amber' as const },
        { label: 'Limit q₁', value: '33.3%', tone: 'emerald' as const },
      ];
    }
    if (mode === 'walkthrough') {
      const sMain = runMarkovSeries(
        [
          [0.8, 0.1],
          [0.2, 0.9],
        ],
        0.5,
        16
      );
      const maxK = step === 0 ? 0 : step === 1 ? 1 : step === 2 ? 3 : step === 3 ? 6 : 16;
      const cur = sMain[maxK];
      return [
        { label: 'k', value: String(maxK), tone: 'amber' as const },
        { label: 'Ch.1', value: `${(cur[0] * 100).toFixed(1)}%`, tone: 'cyan' as const },
        { label: 'Ch.2', value: `${(cur[1] * 100).toFixed(1)}%`, tone: 'emerald' as const },
      ];
    }
    if (step === 0) {
      return [
        { label: 'A', value: 'Absorbing (0s stay)', tone: 'rose' as const },
        { label: 'B', value: '100% trapped at 1', tone: 'rose' as const },
      ];
    }
    if (step === 1) {
      return [
        { label: 'C² > 0', value: 'Regular ✓', tone: 'emerald' as const },
        { label: 'q', value: '[2/3, 1/3]ᵀ', tone: 'cyan' as const },
      ];
    }
    if (step === 2) {
      return [
        { label: 'Ball-Box', value: '[0.7 0.25; 0.3 0.75]', tone: 'cyan' as const },
        { label: 'q_A', value: '5/11 ≈ 45.5%', tone: 'emerald' as const },
      ];
    }
    return [
      { label: 't = 2', value: 'v₂[2] = 8,500', tone: 'amber' as const },
      { label: 'λ₃=0', value: 'Vanishes', tone: 'rose' as const },
    ];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, size.width, size.height);

    const padL = 50;
    const padR = 24;
    const padT = 56;
    const padB = 34;
    const plotW = Math.max(120, size.width - padL - padR);
    const plotH = Math.max(100, size.height - padT - padB);

    if (mode === 'walkthrough2' && step >= 3) {
      // Dynamical system bar breakdown at t=2
      const zeroY = padT + plotH * 0.78;
      const scaleY = (plotH * 0.72) / 34000;
      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.beginPath();
      ctx.moveTo(padL, zeroY);
      ctx.lineTo(padL + plotW, zeroY);
      ctx.stroke();

      const bars = [
        { label: '500·1²·20 (10,000)', val: 10000, color: '#22d3ee' },
        { label: '200·(½)²·(-30) (-1,500)', val: -1500, color: '#fb7185' },
        { label: 'Total Comp 2 = 8,500', val: 8500, color: '#fbbf24' },
      ];
      const barW = Math.min(76, plotW / 5);
      bars.forEach((b, i) => {
        const x = padL + (plotW / 3) * (i + 0.5) - barW / 2;
        const h = b.val * scaleY;
        ctx.fillStyle = b.color;
        ctx.fillRect(x, h >= 0 ? zeroY - h : zeroY, barW, Math.abs(h));
        drawPillLabel(
          ctx,
          b.val.toLocaleString(),
          x + barW / 2,
          h >= 0 ? zeroY - h - 12 : zeroY + Math.abs(h) + 12,
          b.color
        );
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, x + barW / 2, padT + plotH + 14);
      });
      return;
    }

    // Y grid
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    for (let g = 0; g <= 4; g++) {
      const y = padT + (plotH * g) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText((1 - g * 0.25).toFixed(2), padL - 8, y);
    }

    const drawCurve = (
      pts: [number, number][],
      idx: 0 | 1,
      maxK: number,
      color: string,
      dashed = false,
      shade = false
    ) => {
      if (shade && maxK >= 1) {
        const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        grad.addColorStop(0, 'rgba(34, 211, 238, 0.20)');
        grad.addColorStop(1, 'rgba(34, 211, 238, 0.0)');
        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(padL, padT + plotH);
        for (let i = 0; i <= maxK; i++) {
          ctx.lineTo(padL + (i / 16) * plotW, padT + (1 - pts[i][idx]) * plotH);
        }
        ctx.lineTo(padL + (maxK / 16) * plotW, padT + plotH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 2.2 : 2.8;
      if (!dashed) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i <= maxK; i++) {
        const x = padL + (i / 16) * plotW;
        const y = padT + (1 - pts[i][idx]) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      for (let i = 0; i <= maxK; i++) {
        const x = padL + (i / 16) * plotW;
        const y = padT + (1 - pts[i][idx]) * plotH;
        ctx.beginPath();
        ctx.arc(x, y, i === maxK ? 5.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawAsymptote = (val: number, color: string, label: string) => {
      const y = padT + (1 - val) * plotH;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.restore();
      drawPillLabel(ctx, label, padL + plotW - 58, y - 12, color);
    };

    const P: [[number, number], [number, number]] = [
      [0.8, 0.1],
      [0.2, 0.9],
    ];

    if (mode === 'hook') {
      drawAsymptote(1 / 3, '#22d3ee', 'q₁ = 1/3');
      const sA = runMarkovSeries(P, 0.95, 16);
      const sB = runMarkovSeries(P, 0.1, 16);
      drawCurve(sA, 0, 16, '#22d3ee', false, true);
      drawCurve(sB, 0, 16, '#fbbf24', true, false);
    } else if (mode === 'walkthrough') {
      const sMain = runMarkovSeries(P, 0.5, 16);
      const maxK = step === 0 ? 0 : step === 1 ? 1 : step === 2 ? 3 : step === 3 ? 6 : 16;
      if (step >= 3) {
        drawAsymptote(1 / 3, '#22d3ee', 'q₁ = 1/3');
        drawAsymptote(2 / 3, '#34d399', 'q₂ = 2/3');
      }
      drawCurve(sMain, 0, maxK, '#22d3ee', false, true);
      drawCurve(sMain, 1, maxK, '#34d399');
      if (step === 4) {
        const sAlt = runMarkovSeries(P, 0.9, 16);
        drawCurve(sAlt, 0, 16, '#fbbf24', true);
      }
    } else {
      // walkthrough2 (Steps 0..2: Absorbing A, Oscillating C, Test #2 Ball-Box)
      if (step === 0) {
        const sAbs = runMarkovSeries(
          [
            [0.2, 0],
            [0.8, 1],
          ],
          0.9,
          16
        );
        drawAsymptote(1, '#fb7185', 'Absorbing State 2 = 1');
        drawCurve(sAbs, 1, 16, '#fb7185', false, true);
        drawCurve(sAbs, 0, 16, '#22d3ee', true);
      } else if (step === 1) {
        const sC = runMarkovSeries(
          [
            [0.5, 1],
            [0.5, 0],
          ],
          0.1,
          16
        );
        drawAsymptote(2 / 3, '#34d399', 'q₁ = 2/3');
        drawCurve(sC, 0, 16, '#34d399', false, true);
      } else {
        const sBall = runMarkovSeries(
          [
            [0.7, 0.25],
            [0.3, 0.75],
          ],
          1.0,
          16
        );
        drawAsymptote(5 / 11, '#22d3ee', 'Box A limit = 5/11');
        drawCurve(sBall, 0, 16, '#22d3ee', false, true);
        drawCurve(sBall, 1, 16, '#fbbf24');
      }
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= 16; i += 4) {
      ctx.fillText(`k=${i}`, padL + (i / 16) * plotW, padT + plotH + 8);
    }
  }, [size, mode, step]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={containerRef} className="h-[320px] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <CanvasHUD
        title={mode === 'hook' ? 'Initial Memory Washout' : mode === 'walkthrough' ? 'Market Share' : 'Exam Case'}
        items={hudData}
      />
    </div>
  );
};

export const MarkovVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode: guidedMode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [simMode, setSimMode] = useState<'markov' | 'dynamical'>('markov');
  const [preset, setPreset] = useState<MarkovPreset>(MARKOV_PRESETS[0]);
  const [p0, setP0] = useState(0.9);
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [dynT, setDynT] = useState(2);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 300);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= 16) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 450);
    return () => window.clearInterval(id);
  }, [playing]);

  const series = useMemo(() => runMarkovSeries(preset.P, p0, 16), [preset, p0]);
  const Pk = useMemo(() => matPow2(preset.P, Math.max(1, step)), [preset, step]);
  const currentVec = series[Math.min(step, 16)];
  const gap = preset.steadyState ? Math.abs(currentVec[0] - preset.steadyState[0]) : 0;

  const dynState = useMemo(() => {
    const l1 = 1;
    const l2 = Math.pow(0.5, dynT);
    const l3 = dynT === 0 ? 1 : 0;
    const c1 = 500 * l1;
    const c2 = 200 * l2;
    const c3 = 100 * l3;
    const v1 = c1 * 60 + c2 * -60 + c3 * 10;
    const v2 = c1 * 20 + c2 * -30 + c3 * 40;
    const v3 = c1 * 30 + c2 * 90 + c3 * -20;
    return { l1, l2, l3, v1, v2, v3 };
  }, [dynT]);

  useEffect(() => {
    if (guidedMode !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, size.width, size.height);

    const padL = 48;
    const padR = 20;
    const padT = 52;
    const padB = 34;
    const plotW = Math.max(100, size.width - padL - padR);
    const plotH = Math.max(80, size.height - padT - padB);

    if (simMode === 'markov') {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      for (let g = 0; g <= 4; g++) {
        const y = padT + (plotH * g) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText((1 - g * 0.25).toFixed(2), padL - 6, y);
      }

      if (preset.steadyState) {
        const [q1, q2] = preset.steadyState;
        const yq1 = padT + (1 - q1) * plotH;
        const yq2 = padT + (1 - q2) * plotH;
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.beginPath();
        ctx.moveTo(padL, yq1);
        ctx.lineTo(padL + plotW, yq1);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
        ctx.beginPath();
        ctx.moveTo(padL, yq2);
        ctx.lineTo(padL + plotW, yq2);
        ctx.stroke();
        ctx.restore();
      }

      const drawSeries = (idx: 0 | 1, color: string, shade = false) => {
        if (shade && step >= 1) {
          const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
          grad.addColorStop(0, 'rgba(34, 211, 238, 0.18)');
          grad.addColorStop(1, 'rgba(34, 211, 238, 0.0)');
          ctx.save();
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(padL, padT + plotH);
          for (let i = 0; i <= step; i++) {
            ctx.lineTo(padL + (i / 16) * plotW, padT + (1 - series[i][idx]) * plotH);
          }
          ctx.lineTo(padL + (step / 16) * plotW, padT + plotH);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.8;
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        for (let i = 0; i <= step; i++) {
          const x = padL + (i / 16) * plotW;
          const y = padT + (1 - series[i][idx]) * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (let i = 0; i <= step; i++) {
          const x = padL + (i / 16) * plotW;
          const y = padT + (1 - series[i][idx]) * plotH;
          ctx.beginPath();
          ctx.arc(x, y, i === step ? 5.5 : 3, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
        ctx.restore();
      };

      drawSeries(0, '#22d3ee', true);
      drawSeries(1, '#34d399');

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let i = 0; i <= 16; i += 4) {
        const x = padL + (i / 16) * plotW;
        ctx.fillText(`k=${i}`, x, padT + plotH + 8);
      }
    } else {
      const maxVal = 36000;
      const zeroY = padT + plotH * 0.72;
      const scaleY = (plotH * 0.65) / maxVal;

      ctx.strokeStyle = 'rgba(148,163,184,0.3)';
      ctx.beginPath();
      ctx.moveTo(padL, zeroY);
      ctx.lineTo(padL + plotW, zeroY);
      ctx.stroke();

      const bars = [
        { label: 'Comp 1 (Steady 30k)', val: dynState.v1, color: '#22d3ee' },
        { label: 'Comp 2 (Exam Target)', val: dynState.v2, color: '#fbbf24' },
        { label: 'Comp 3', val: dynState.v3, color: '#34d399' },
      ];
      const barW = Math.min(72, plotW / 6);
      bars.forEach((b, i) => {
        const x = padL + (plotW / 3) * (i + 0.5) - barW / 2;
        const h = b.val * scaleY;
        ctx.fillStyle = b.color;
        ctx.fillRect(x, h >= 0 ? zeroY - h : zeroY, barW, Math.abs(h));

        drawPillLabel(
          ctx,
          Math.round(b.val).toLocaleString(),
          x + barW / 2,
          h >= 0 ? zeroY - h - 12 : zeroY + Math.abs(h) + 12,
          b.color
        );
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, x + barW / 2, padT + plotH + 10);
      });
    }
  }, [guidedMode, size, simMode, preset, series, step, dynState]);

  if (guidedMode === 'hook' || guidedMode === 'walkthrough' || guidedMode === 'walkthrough2') {
    return <GuidedMarkovCanvas mode={guidedMode} step={walkthroughStep} />;
  }

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Dynamical Systems &amp; Markov Chain Simulator
          </span>
          <h3 className="text-base font-semibold text-white">
            Long-term evolution: <MathTex tex={String.raw`|\lambda| < 1`} /> decays while{' '}
            <MathTex tex={String.raw`\lambda = 1`} /> locks in steady state
          </h3>
        </div>
        <div className="flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setSimMode('markov')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              simMode === 'markov' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Markov Chains
          </button>
          <button
            type="button"
            onClick={() => setSimMode('dynamical')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              simMode === 'dynamical' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Eigen-Decomposition (Exam Q3)
          </button>
        </div>
      </div>

      {simMode === 'markov' ? (
        <>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {MARKOV_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p);
                  setStep(2);
                  setPlaying(false);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  preset.id === p.id
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/75 text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-7">
              <div
                ref={containerRef}
                className="relative h-[300px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]"
              >
                <canvas ref={canvasRef} className="block h-full w-full" />
                <CanvasHUD
                  title={`Step k = ${step}`}
                  items={[
                    { label: 'State 1', value: `${(currentVec[0] * 100).toFixed(1)}%`, tone: 'cyan' },
                    { label: 'State 2', value: `${(currentVec[1] * 100).toFixed(1)}%`, tone: 'emerald' },
                    { label: '|x-q|', value: gap.toFixed(3), tone: 'amber' },
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-300"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(16, s + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
                >
                  <StepForward className="h-3.5 w-3.5" /> Step +1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setPlaying(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <span className="ml-auto font-mono text-slate-300">
                  Step <strong className="text-cyan-300">k = {step}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 lg:col-span-5">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Regularity Check:</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      preset.isRegular
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border border-rose-500/40 bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {preset.isRegular ? 'REGULAR (all P^k > 0)' : 'NOT REGULAR (0s persist)'}
                  </span>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Initial State 1 probability</span>
                    <span className="font-mono text-cyan-300">
                      [{p0.toFixed(2)}, {(1 - p0).toFixed(2)}]ᵀ
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={p0}
                    onChange={(e) => setP0(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>

                <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                  <MathTex
                    block
                    tex={String.raw`P^{${Math.max(1, step)}} = \begin{bmatrix} ${formatNum(Pk[0][0], 3)} & ${formatNum(Pk[0][1], 3)} \\ ${formatNum(Pk[1][0], 3)} & ${formatNum(Pk[1][1], 3)} \end{bmatrix}, \quad \mathbf{x}_{${step}} = \begin{bmatrix} ${formatNum(currentVec[0], 3)} \\ ${formatNum(currentVec[1], 3)} \end{bmatrix}`}
                  />
                </div>

                <p className="text-slate-300">{preset.note}</p>
              </div>
              <div className="flex items-center gap-4 border-t border-slate-800 pt-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" /> State 1
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> State 2
                </span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            <div
              ref={containerRef}
              className="relative h-[300px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]"
            >
              <canvas ref={canvasRef} className="block h-full w-full" />
              <CanvasHUD
                title={`t = ${dynT}`}
                items={[
                  { label: 'v[2]', value: Math.round(dynState.v2).toLocaleString(), tone: 'amber' },
                  { label: 'λ₂^t', value: formatNum(dynState.l2, 4), tone: 'cyan' },
                ]}
              />
            </div>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Time step t</span>
                <span className="font-mono font-bold text-amber-300">t = {dynT}</span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={dynT}
                onChange={(e) => setDynT(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </label>
          </div>
          <div className="space-y-2.5 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
            <p className="font-semibold text-amber-300">Authentic Exam Question #3 Walkthrough</p>
            <MathTex
              block
              tex={String.raw`\mathbf{v}_t = 500(1)^t \begin{bmatrix}60\\20\\30\end{bmatrix} + 200\left(\frac{1}{2}\right)^t \begin{bmatrix}-60\\-30\\90\end{bmatrix} + 100(0)^t \mathbf{x}_3`}
            />
            <div className="space-y-1 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <div>
                At <MathTex tex={String.raw`t = ${dynT}`} />:
              </div>
              <div>
                • <MathTex tex={String.raw`\lambda_1^{${dynT}} = 1`} /> (permanent steady contribution)
              </div>
              <div>
                • <MathTex tex={String.raw`\lambda_2^{${dynT}} = (1/2)^{${dynT}} = ${formatNum(dynState.l2, 4)}`} /> (exponential decay)
              </div>
              <div>
                • <MathTex tex={String.raw`\lambda_3^{${dynT}} = ${dynState.l3}`} />{' '}
                {dynT > 0 && '(vanishes completely for t ≥ 1!)'}
              </div>
              <div className="mt-1 border-t border-slate-800 pt-1.5 text-sm font-semibold text-amber-300">
                2nd component at t={dynT}: {Math.round(dynState.v2)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
