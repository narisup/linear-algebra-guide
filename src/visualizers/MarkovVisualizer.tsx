import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import {
  drawPillLabel,
  formatNum,
  setupHiDPICanvas,
  toFraction,
  useCanvasSize,
  useInterpolatedValues,
} from './canvasUtils';

interface MarkovPreset {
  id: string;
  label: string;
  P: [[number, number], [number, number]];
  isRegular: boolean;
  steadyState: [number, number] | null;
  steadyTex: string;
  note: string;
}

const MARKOV_PRESETS: MarkovPreset[] = [
  {
    id: 'tv',
    label: 'Market Share [0.8 0.1; 0.2 0.9]',
    P: [
      [0.8, 0.1],
      [0.2, 0.9],
    ],
    isRegular: true,
    steadyState: [1 / 3, 2 / 3],
    steadyTex: '(1/3, 2/3)',
    note: 'All entries > 0 → Regular! Converges to q = [1/3, 2/3]ᵀ from any starting split.',
  },
  {
    id: 'C',
    label: 'Matrix C [0.5 1; 0.5 0] (Regular)',
    P: [
      [0.5, 1],
      [0.5, 0],
    ],
    isRegular: true,
    steadyState: [2 / 3, 1 / 3],
    steadyTex: '(2/3, 1/3)',
    note: 'C has a 0, yet C² = [3/4 1/2; 1/4 1/2] > 0 → Regular with steady state q = [2/3, 1/3]ᵀ.',
  },
  {
    id: 'A',
    label: 'Matrix A [0.2 0; 0.8 1] (Absorbing)',
    P: [
      [0.2, 0],
      [0.8, 1],
    ],
    isRegular: false,
    steadyState: [0, 1],
    steadyTex: '(0, 1)',
    note: 'Zeros in Row 1 never disappear in A^k (State 2 is absorbing). Not regular.',
  },
  {
    id: 'ball',
    label: 'Two-Box [0.7 0.25; 0.3 0.75]',
    P: [
      [0.7, 0.25],
      [0.3, 0.75],
    ],
    isRegular: true,
    steadyState: [5 / 11, 6 / 11],
    steadyTex: '(5/11, 6/11)',
    note: 'Two-box transition chain: steady-state fraction in Box A is 5/11 ≈ 45.5%.',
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

const GuidedMarkovView: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 320);

  // Synced 1-to-1 with Lesson 6.3 Example 2 (Two-Box [0.70 0.25; 0.30 0.75] & Eigen-mode t=2)
  const hudData = useMemo<TelemetryItem[]>(() => {
    if (mode === 'hook') {
      return [
        { label: 'Start A', value: '95%', tone: 'tertiary' },
        { label: 'Start B', value: '10%', tone: 'secondary' },
        { label: 'Limit q₁', value: '1/3', tone: 'ok' },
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
        { label: 'k', value: String(maxK), tone: 'secondary' },
        { label: 'Ch. 1', value: `${(cur[0] * 100).toFixed(1)}%`, tone: 'tertiary' },
        { label: 'Ch. 2', value: `${(cur[1] * 100).toFixed(1)}%`, tone: 'ok' },
      ];
    }
    if (step === 0) {
      return [
        { label: 'Part A', value: 'P = [0.70 0.25; 0.30 0.75]', tone: 'tertiary' },
        { label: 'Cols', value: 'Sum = 1', tone: 'ok' },
      ];
    }
    if (step === 1) {
      return [
        { label: '6 q_A = 5 q_B', value: 'q_A = 5/11', tone: 'ok' },
        { label: 'q_B', value: '6/11', tone: 'secondary' },
      ];
    }
    if (step === 2) {
      return [
        { label: 't = 2', value: '500(1)²x₁ + 200(½)²x₂', tone: 'tertiary' },
        { label: 'λ₃ = 0', value: '0² = 0 (vanishes)', tone: 'err' },
      ];
    }
    return [
      { label: '(v₂)₂', value: '10,000 − 1,500 = 8,500', tone: 'secondary' },
      { label: 'Mode 3', value: '0', tone: 'ok' },
    ];
  }, [mode, step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, size.width, size.height);

    const padL = 52;
    const padR = 24;
    const padT = 28;
    const padB = 34;
    const plotW = Math.max(120, size.width - padL - padR);
    const plotH = Math.max(100, size.height - padT - padB);

    if (mode === 'walkthrough2' && step >= 2) {
      const zeroY = padT + plotH * 0.78;
      const scaleY = (plotH * 0.7) / 11000;
      ctx.strokeStyle = palette.axes;
      ctx.beginPath();
      ctx.moveTo(padL, zeroY);
      ctx.lineTo(padL + plotW, zeroY);
      ctx.stroke();

      const bars = [
        { label: '500·1²·20 = 10,000', val: 10000, color: palette.tertiary },
        { label: '200·(½)²·(−30) = −1,500', val: -1500, color: palette.err },
        { label: 'Total Comp 2 = 8,500', val: 8500, color: palette.secondary },
      ];
      const barW = Math.min(72, plotW / 5);
      bars.forEach((b, i) => {
        const x = padL + (plotW / 3) * (i + 0.5) - barW / 2;
        const h = b.val * scaleY;
        ctx.fillStyle = b.color;
        ctx.fillRect(x, h >= 0 ? zeroY - h : zeroY, barW, Math.abs(h));
        drawPillLabel(
          ctx,
          b.val.toLocaleString(),
          x + barW / 2,
          h >= 0 ? zeroY - h - 14 : zeroY + Math.abs(h) + 14,
          b.color,
          size.width,
          size.height,
          palette
        );
        ctx.fillStyle = palette.textMuted;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, x + barW / 2, padT + plotH + 14);
      });
      return;
    }

    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const y = padT + (plotH * g) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = palette.tickText;
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText((1 - g * 0.25).toFixed(2), padL - 8, y);
    }

    const drawCurve = (pts: [number, number][], idx: 0 | 1, maxK: number, color: string, dashed = false) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 2.2 : 2.8;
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
      for (let i = 0; i <= maxK; i++) {
        const x = padL + (i / 16) * plotW;
        const y = padT + (1 - pts[i][idx]) * plotH;
        ctx.beginPath();
        ctx.arc(x, y, i === maxK ? 5 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawAsymptote = (val: number, color: string, label: string, dy = -12) => {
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
      drawPillLabel(ctx, label, padL + plotW - 64, y + dy, color, size.width, size.height, palette);
    };

    const P: [[number, number], [number, number]] = [
      [0.8, 0.1],
      [0.2, 0.9],
    ];

    if (mode === 'hook') {
      drawAsymptote(1 / 3, palette.ok, 'q₁ = 1/3');
      drawCurve(runMarkovSeries(P, 0.95, 16), 0, 16, palette.tertiary, false);
      drawCurve(runMarkovSeries(P, 0.1, 16), 0, 16, palette.secondary, true);
    } else if (mode === 'walkthrough') {
      const sMain = runMarkovSeries(P, 0.5, 16);
      const maxK = step === 0 ? 0 : step === 1 ? 1 : step === 2 ? 3 : step === 3 ? 6 : 16;
      if (step >= 3) {
        drawAsymptote(1 / 3, palette.tertiary, 'q₁ = 1/3', 14);
        drawAsymptote(2 / 3, palette.ok, 'q₂ = 2/3', -14);
      }
      drawCurve(sMain, 0, maxK, palette.tertiary, false);
      drawCurve(sMain, 1, maxK, palette.ok);
    } else {
      const sBall = runMarkovSeries(
        [
          [0.7, 0.25],
          [0.3, 0.75],
        ],
        1.0,
        16
      );
      if (step >= 1) {
        drawAsymptote(5 / 11, palette.tertiary, 'q_A = 5/11', 14);
        drawAsymptote(6 / 11, palette.secondary, 'q_B = 6/11', -14);
      }
      drawCurve(sBall, 0, step === 0 ? 3 : 16, palette.tertiary, false);
      drawCurve(sBall, 1, step === 0 ? 3 : 16, palette.secondary, false);
    }

    ctx.fillStyle = palette.tickText;
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= 16; i += 4) {
      ctx.fillText(`k=${i}`, padL + (i / 16) * plotW, padT + plotH + 8);
    }
  }, [size, mode, step, palette]);

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={
          mode === 'hook'
            ? 'Initial Memory Washout'
            : mode === 'walkthrough'
            ? 'Market Share Evolution'
            : 'Two-Box Chain & Eigen-Mode Breakdown'
        }
        items={hudData}
      />
      <div ref={containerRef} className="h-[320px] w-full" style={{ backgroundColor: palette.bg }}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
};

export const MarkovVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode: guidedMode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [simMode, setSimMode] = useState<'markov' | 'dynamical'>('markov');
  const [preset, setPreset] = useState<MarkovPreset>(MARKOV_PRESETS[0]);
  const [p0, setP0] = useState(0.9);
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [dynT, setDynT] = useState(2);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(containerRef, 320);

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
    }, 420);
    return () => window.clearInterval(id);
  }, [playing]);

  const targetDisplayStep = guidedMode === 'discovery' ? 16 : step;
  const [smoothStep] = useInterpolatedValues([targetDisplayStep], {
    durationMs: 360,
    immediate: guidedMode === 'discovery',
  });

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
    if (guidedMode !== 'sandbox' && guidedMode !== 'discovery') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, size.width, size.height);
    if (!ctx) return;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, size.width, size.height);

    const padL = 48;
    const padR = 20;
    const padT = 26;
    const padB = 34;
    const plotW = Math.max(100, size.width - padL - padR);
    const plotH = Math.max(80, size.height - padT - padB);

    if (simMode === 'markov' || guidedMode === 'discovery') {
      const displayStep = Math.max(0, Math.min(16, smoothStep));
      const wholeStep = Math.floor(displayStep);
      const fracStep = displayStep - wholeStep;
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      for (let g = 0; g <= 4; g++) {
        const y = padT + (plotH * g) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();

        ctx.fillStyle = palette.tickText;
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
        ctx.strokeStyle = palette.tertiary;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(padL, yq1);
        ctx.lineTo(padL + plotW, yq1);
        ctx.stroke();
        ctx.strokeStyle = palette.ok;
        ctx.beginPath();
        ctx.moveTo(padL, yq2);
        ctx.lineTo(padL + plotW, yq2);
        ctx.stroke();
        ctx.restore();
      }

      const drawSeries = (idx: 0 | 1, color: string) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i <= wholeStep; i++) {
          const x = padL + (i / 16) * plotW;
          const y = padT + (1 - series[i][idx]) * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        let tipX = padL + (wholeStep / 16) * plotW;
        let tipY = padT + (1 - series[wholeStep][idx]) * plotH;
        if (fracStep > 1e-3 && wholeStep < 16) {
          const nextX = padL + ((wholeStep + 1) / 16) * plotW;
          const nextY = padT + (1 - series[wholeStep + 1][idx]) * plotH;
          tipX = tipX + (nextX - tipX) * fracStep;
          tipY = tipY + (nextY - tipY) * fracStep;
          ctx.lineTo(tipX, tipY);
        }
        ctx.stroke();
        for (let i = 0; i <= wholeStep; i++) {
          const x = padL + (i / 16) * plotW;
          const y = padT + (1 - series[i][idx]) * plotH;
          ctx.beginPath();
          ctx.arc(x, y, i === wholeStep && fracStep <= 1e-3 ? 5 : 2.8, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
        if (fracStep > 1e-3) {
          ctx.beginPath();
          ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
        ctx.restore();
      };

      drawSeries(0, palette.tertiary);
      drawSeries(1, palette.ok);

      ctx.fillStyle = palette.tickText;
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let i = 0; i <= 16; i += 4) {
        ctx.fillText(`k=${i}`, padL + (i / 16) * plotW, padT + plotH + 8);
      }
    } else {
      const maxVal = 36000;
      const zeroY = padT + plotH * 0.72;
      const scaleY = (plotH * 0.65) / maxVal;

      ctx.strokeStyle = palette.axes;
      ctx.beginPath();
      ctx.moveTo(padL, zeroY);
      ctx.lineTo(padL + plotW, zeroY);
      ctx.stroke();

      const bars = [
        { label: 'Comp 1 (Steady 30k)', val: dynState.v1, color: palette.tertiary },
        { label: 'Comp 2 (Target)', val: dynState.v2, color: palette.secondary },
        { label: 'Comp 3', val: dynState.v3, color: palette.ok },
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
          h >= 0 ? zeroY - h - 14 : zeroY + Math.abs(h) + 14,
          b.color,
          size.width,
          size.height,
          palette
        );
        ctx.fillStyle = palette.textMuted;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, x + barW / 2, padT + plotH + 10);
      });
    }
  }, [guidedMode, size, simMode, preset, series, smoothStep, dynState, palette]);

  if (guidedMode === 'hook' || guidedMode === 'walkthrough' || guidedMode === 'walkthrough2') {
    return <GuidedMarkovView mode={guidedMode} step={walkthroughStep} />;
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={simMode === 'markov' || guidedMode === 'discovery' ? 'Markov Chain Evolution' : 'Eigen-Decomposition Evolution'}
        badge={
          simMode === 'markov' || guidedMode === 'discovery'
            ? {
                text: preset.isRegular ? 'REGULAR' : 'ABSORBING / NOT REGULAR',
                tone: preset.isRegular ? 'ok' : 'err',
              }
            : { text: `t = ${dynT}`, tone: 'secondary' }
        }
        items={
          simMode === 'markov' || guidedMode === 'discovery'
            ? [
                { label: 'State 1', value: `${(currentVec[0] * 100).toFixed(1)}%`, tone: 'tertiary' },
                { label: 'State 2', value: `${(currentVec[1] * 100).toFixed(1)}%`, tone: 'ok' },
                { label: 'Steady q', value: preset.steadyTex, tone: 'secondary' },
              ]
            : [
                { label: 'v[2]', value: Math.round(dynState.v2).toLocaleString(), tone: 'secondary' },
                { label: 'λ₂^t', value: toFraction(dynState.l2), tone: 'tertiary' },
              ]
        }
        rightSlot={
          guidedMode === 'sandbox' ? (
            <div className="flex gap-1">
              {(
                [
                  { id: 'markov', label: 'Markov Chains' },
                  { id: 'dynamical', label: 'Eigen-Decomposition' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSimMode(m.id)}
                  className="rounded border px-2 py-0.5 text-[10px] font-semibold transition"
                  style={
                    simMode === m.id
                      ? {
                          backgroundColor: palette.primaryFill,
                          borderColor: palette.primary,
                          color: palette.primary,
                        }
                      : {
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                          color: palette.textMuted,
                        }
                  }
                >
                  {m.label}
                </button>
              ))}
            </div>
          ) : undefined
        }
      />

      {simMode === 'markov' || guidedMode === 'discovery' ? (
        <div className="grid lg:grid-cols-12">
          <div
            className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
            style={{ borderColor: palette.border }}
          >
            <div ref={containerRef} className="h-[320px] w-full" style={{ backgroundColor: palette.bg }}>
              <canvas ref={canvasRef} className="block h-full w-full" />
            </div>
            {guidedMode === 'sandbox' && (
              <div
                className="flex flex-wrap items-center gap-2 border-t px-3.5 py-2.5 text-xs"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (playing) {
                      setPlaying(false);
                    } else {
                      if (step >= 16) setStep(0);
                      setPlaying(true);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    playing
                      ? {
                          backgroundColor: palette.primaryFill,
                          borderColor: palette.primary,
                          color: palette.primary,
                        }
                      : {
                          backgroundColor: palette.surface,
                          borderColor: palette.borderStrong,
                          color: palette.primary,
                        }
                  }
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playing ? 'Pause' : 'Auto-Step'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(16, s + 1))}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px]"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.borderStrong,
                    color: palette.text,
                  }}
                >
                  <StepForward className="h-3.5 w-3.5" /> Step +1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setPlaying(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px]"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    color: palette.textMuted,
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <span className="ml-auto font-mono text-[11px]" style={{ color: palette.textMuted }}>
                  k = {step} · |x − q| = {gap.toFixed(3)}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {MARKOV_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPreset(p);
                      setStep(2);
                      setPlaying(false);
                    }}
                    className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                    style={
                      preset.id === p.id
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

              {guidedMode === 'sandbox' && (
                <label className="block space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Initial State 1 probability</span>
                    <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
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
              )}

              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
              >
                <MathTex
                  block
                  tex={String.raw`P^{${Math.max(1, step)}} = \begin{bmatrix} ${formatNum(Pk[0][0], 3)} & ${formatNum(Pk[0][1], 3)} \\ ${formatNum(Pk[1][0], 3)} & ${formatNum(Pk[1][1], 3)} \end{bmatrix}, \quad \mathbf{x}_{${step}} = \begin{bmatrix} ${formatNum(currentVec[0], 3)} \\ ${formatNum(currentVec[1], 3)} \end{bmatrix}`}
                />
              </div>

              <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
                {preset.note}
              </p>
            </div>

            <div
              className="flex items-center gap-4 border-t pt-2 text-[11px]"
              style={{ borderColor: palette.border }}
            >
              <span style={{ color: palette.tertiary }}>● State 1</span>
              <span style={{ color: palette.ok }}>● State 2</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12">
          <div
            className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
            style={{ borderColor: palette.border }}
          >
            <div ref={containerRef} className="h-[320px] w-full" style={{ backgroundColor: palette.bg }}>
              <canvas ref={canvasRef} className="block h-full w-full" />
            </div>
            <div
              className="border-t px-3.5 py-2.5 text-xs"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <label className="block space-y-1">
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>Time step t</span>
                  <span className="font-mono font-bold" style={{ color: palette.secondary }}>
                    t = {dynT}
                  </span>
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
          </div>

          <div className="space-y-2.5 p-4 text-xs lg:col-span-5">
            <p className="font-semibold" style={{ color: palette.secondary }}>
              Eigen-Mode Evolution Breakdown
            </p>
            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex
                block
                tex={String.raw`\mathbf{v}_t = 500(1)^t \begin{bmatrix}60\\20\\30\end{bmatrix} + 200\left(\frac{1}{2}\right)^t \begin{bmatrix}-60\\-30\\90\end{bmatrix} + 100(0)^t \mathbf{x}_3`}
              />
            </div>
            <div
              className="space-y-1 rounded-lg border p-2.5"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <div>
                At <MathTex tex={String.raw`t = ${dynT}`} />:
              </div>
              <div>
                • <MathTex tex={String.raw`\lambda_1^{${dynT}} = 1`} /> (permanent steady contribution)
              </div>
              <div>
                • <MathTex tex={String.raw`\lambda_2^{${dynT}} = (1/2)^{${dynT}} = ${toFraction(dynState.l2)}`} /> (decaying mode)
              </div>
              <div>
                • <MathTex tex={String.raw`\lambda_3^{${dynT}} = ${dynState.l3}`} />{' '}
                {dynT > 0 && '(vanishes completely for t ≥ 1)'}
              </div>
              <div
                className="mt-1 border-t pt-1.5 font-semibold"
                style={{ borderColor: palette.border, color: palette.secondary }}
              >
                2nd component at t = {dynT}: {Math.round(dynState.v2).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
