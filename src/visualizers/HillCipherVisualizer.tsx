import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { BracketedMatrixInput } from '../components/BracketedMatrixInput';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';

// Standard alphabet code: A=1 .. Y=25, Z=0
function charToNum(ch: string): number {
  const code = ch.toUpperCase().charCodeAt(0) - 64;
  if (code === 26) return 0;
  return Math.max(0, Math.min(25, code));
}

function numToChar(n: number): string {
  const m = mod26(n);
  return m === 0 ? 'Z' : String.fromCharCode(64 + m);
}

function mod26(n: number): number {
  return ((n % 26) + 26) % 26;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

const RECIPROCALS_MOD_26: Record<number, number> = {
  1: 1,
  3: 9,
  5: 21,
  7: 15,
  9: 3,
  11: 19,
  15: 7,
  17: 23,
  19: 11,
  21: 5,
  23: 17,
  25: 25,
};

interface HillPreset {
  id: string;
  label: string;
  shortLabel: string;
  text: string;
  matrix: [[number, number], [number, number]];
  dummyChar: string;
  note: string;
  collision?: {
    pair1: string;
    vec1: [number, number];
    pair2: string;
    vec2: [number, number];
    outPair: string;
    outVec: [number, number];
    reason: string;
  };
}

const PRESETS: HillPreset[] = [
  {
    id: 'ex1',
    label: 'Encrypt Key [1 2; 0 3] ("I AM HIDING")',
    shortLabel: 'Encrypt Key',
    text: 'IAMHIDING',
    matrix: [
      [1, 2],
      [0, 3],
    ],
    dummyChar: 'G',
    note: 'det(A) = 3, 3⁻¹ ≡ 9 (mod 26) → KCCXQLKPUU',
  },
  {
    id: 'ex6',
    label: 'Decrypt Key [5 6; 2 3] ("STRIKE NOW")',
    shortLabel: 'Decrypt Key',
    text: 'STRIKENOW',
    matrix: [
      [5, 6],
      [2, 3],
    ],
    dummyChar: 'W',
    note: 'det(A) = 3 → A⁻¹ ≡ [1 24; 8 19] (mod 26) → GTNKGKDUSK',
  },
  {
    id: 'trap-even',
    label: 'Trap: Even det = 4',
    shortLabel: 'Trap: Even det = 4',
    text: 'HELP',
    matrix: [
      [2, 4],
      [1, 4],
    ],
    dummyChar: 'Z',
    note: 'det = 4 shares factor 2 with 26 → NOT invertible mod 26.',
    collision: {
      pair1: 'AA',
      vec1: [1, 1],
      pair2: 'AN',
      vec2: [1, 14],
      outPair: 'FE',
      outVec: [6, 5],
      reason: 'Two distinct plaintext pairs encrypt to FE, so no inverse can tell them apart.',
    },
  },
  {
    id: 'trap-13',
    label: 'Trap: Factor-13 det = 13',
    shortLabel: 'Trap: Factor-13 det = 13',
    text: 'MATH',
    matrix: [
      [5, 2],
      [1, 3],
    ],
    dummyChar: 'Z',
    note: 'det = 13 divides 26 → gcd(13, 26) = 13 ≠ 1 → collisions occur.',
    collision: {
      pair1: 'AC',
      vec1: [1, 3],
      pair2: 'GA',
      vec2: [7, 1],
      outPair: 'KJ',
      outVec: [11, 10],
      reason: 'Two distinct plaintext pairs encrypt to KJ, so decryption fails.',
    },
  },
];

interface PairComputation {
  plainPair: string;
  pVec: [number, number];
  rawVec: [number, number];
  cVec: [number, number];
  cipherPair: string;
  decodedVec?: [number, number];
  decodedPair?: string;
}

export const HillCipherVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [plaintext, setPlaintext] = useState('IAMHIDING');
  const [dummyChar, setDummyChar] = useState('G');
  const [matrix, setMatrix] = useState<[[number, number], [number, number]]>([
    [1, 2],
    [0, 3],
  ]);
  const [showDecrypt, setShowDecrypt] = useState(true);
  const [discoveryIdx, setDiscoveryIdx] = useState(0);

  const effectiveConfig = useMemo(() => {
    if (mode === 'hook') {
      return {
        text: 'IAMHIDING',
        dummy: 'G',
        mat: [
          [1, 2],
          [0, 3],
        ] as [[number, number], [number, number]],
        decrypt: false,
      };
    }
    if (mode === 'discovery') {
      const p = PRESETS[discoveryIdx] ?? PRESETS[0];
      return {
        text: p.text,
        dummy: p.dummyChar,
        mat: p.matrix,
        decrypt: true,
      };
    }
    if (mode === 'walkthrough') {
      return {
        text: 'IAMHIDING',
        dummy: 'G',
        mat: [
          [1, 2],
          [0, 3],
        ] as [[number, number], [number, number]],
        decrypt: walkthroughStep >= 3,
      };
    }
    if (mode === 'walkthrough2') {
      return {
        text: 'STRIKENOW',
        dummy: 'W',
        mat: [
          [5, 6],
          [2, 3],
        ] as [[number, number], [number, number]],
        decrypt: walkthroughStep >= 1,
      };
    }
    return {
      text: plaintext,
      dummy: dummyChar,
      mat: matrix,
      decrypt: showDecrypt,
    };
  }, [mode, discoveryIdx, walkthroughStep, plaintext, dummyChar, matrix, showDecrypt]);

  const cleanLetters = useMemo(() => {
    const filtered = effectiveConfig.text.toUpperCase().replace(/[^A-Z]/g, '');
    const safe = filtered || 'HI';
    return safe.length % 2 === 1 ? safe + effectiveConfig.dummy : safe;
  }, [effectiveConfig]);

  const [[a, b], [c, d]] = effectiveConfig.mat;
  const rawDet = a * d - b * c;
  const detMod = mod26(rawDet);
  const g = gcd(detMod === 0 ? 26 : detMod, 26);
  const detInv = RECIPROCALS_MOD_26[detMod];
  const isInvertible = detMod !== 0 && g === 1 && detInv !== undefined;

  const invMatrix: [[number, number], [number, number]] | null = useMemo(() => {
    if (!isInvertible || detInv === undefined) return null;
    return [
      [mod26(detInv * d), mod26(detInv * -b)],
      [mod26(detInv * -c), mod26(detInv * a)],
    ];
  }, [a, b, c, d, detInv, isInvertible]);

  const pairs: PairComputation[] = useMemo(() => {
    const out: PairComputation[] = [];
    for (let i = 0; i < cleanLetters.length; i += 2) {
      const ch1 = cleanLetters[i];
      const ch2 = cleanLetters[i + 1];
      const p1 = charToNum(ch1);
      const p2 = charToNum(ch2);
      const raw1 = a * p1 + b * p2;
      const raw2 = c * p1 + d * p2;
      const c1 = mod26(raw1);
      const c2 = mod26(raw2);
      let decodedVec: [number, number] | undefined;
      let decodedPair: string | undefined;
      if (invMatrix) {
        const d1 = mod26(invMatrix[0][0] * c1 + invMatrix[0][1] * c2);
        const d2 = mod26(invMatrix[1][0] * c1 + invMatrix[1][1] * c2);
        decodedVec = [d1, d2];
        decodedPair = `${numToChar(d1)}${numToChar(d2)}`;
      }
      out.push({
        plainPair: `${ch1}${ch2}`,
        pVec: [p1, p2],
        rawVec: [raw1, raw2],
        cVec: [c1, c2],
        cipherPair: `${numToChar(c1)}${numToChar(c2)}`,
        decodedVec,
        decodedPair,
      });
    }
    return out;
  }, [cleanLetters, a, b, c, d, invMatrix]);

  const ciphertext = pairs.map((p) => p.cipherPair).join('');
  const decodedFull = invMatrix ? pairs.map((p) => p.decodedPair ?? '').join('') : '';

  const hudItems: TelemetryItem[] = [
    { label: 'det(A)', value: `${rawDet} ≡ ${detMod} (mod 26)`, tone: isInvertible ? 'ok' : 'err' },
    { label: 'gcd(det, 26)', value: String(gcd(rawDet, 26)), tone: isInvertible ? 'tertiary' : 'err' },
    {
      label: 'det⁻¹ mod 26',
      value: isInvertible ? String(detInv) : 'NONE',
      tone: isInvertible ? 'secondary' : 'err',
    },
  ];

  // Control zero-spoiler step reveal in walkthrough 1 & 2
  const isWt1Step1 = mode === 'walkthrough' && walkthroughStep === 0;
  const isWt2Step1 = mode === 'walkthrough2' && walkthroughStep === 0;
  const isWt2PartB = mode === 'walkthrough2' && walkthroughStep >= 3;

  // Stage 1 (Intro): clean, single-container, spoiler-free IA -> KC visual flow + mod-26 clock wrap note
  if (mode === 'hook') {
    const clockCx = 86;
    const clockCy = 86;
    const clockR = 44;
    const wrapArcR = 54;
    const angleFor = (k: number) => -Math.PI / 2 + (2 * Math.PI * k) / 26;
    const pt = (k: number, r: number) => ({
      x: clockCx + r * Math.cos(angleFor(k)),
      y: clockCy + r * Math.sin(angleFor(k)),
    });
    const pt0 = pt(0, clockR);
    const pt3 = pt(3, clockR);
    const arcStart = pt(24, wrapArcR);
    const arcEnd = pt(2.65, wrapArcR);
    const ring3Start = pt0;
    const ring3End = pt3;

    return (
      <div
        className="space-y-4 px-5 py-5 sm:px-6 sm:py-5"
        style={{ backgroundColor: palette.surface, color: palette.text }}
      >
        {/* Minimal Legend Header (borderless) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            Encrypting one pair: <strong style={{ color: palette.tertiary }}>IA</strong> →{' '}
            <strong style={{ color: palette.secondary }}>KC</strong>
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              Input (p)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              Output (c)
            </span>
          </div>
        </div>

        {/* Single Non-Redundant Horizontal SVG Flow (shows A once) */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 640 116"
            className="mx-auto block h-auto w-full min-w-[490px] max-w-[640px]"
            role="img"
            aria-label="Single-pair Hill cipher encryption flow: IA maps to p = (9, 1), multiplies by key matrix A = [1 2; 0 3] to give (11, 3), and reads off as KC."
          >
            <defs>
              <marker
                id="hill-hook-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={palette.axes} />
              </marker>
            </defs>

            {/* Column Headers */}
            <text x="42" y="14" textAnchor="middle" fontSize="10.5" fill={palette.textMuted}>
              Letter pair
            </text>
            <text x="166" y="14" textAnchor="middle" fontSize="10.5" fill={palette.textMuted}>
              Key A × vector p
            </text>
            <text x="368" y="14" textAnchor="middle" fontSize="10.5" fill={palette.textMuted}>
              Mix entries
            </text>
            <text x="582" y="14" textAnchor="middle" fontSize="10.5" fill={palette.textMuted}>
              Coded pair
            </text>

            {/* 1. Plaintext Pair IA */}
            <text
              x="42"
              y="66"
              textAnchor="middle"
              fontSize="26"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill={palette.tertiary}
            >
              IA
            </text>
            <text x="42" y="92" textAnchor="middle" fontSize="11" fill={palette.textMuted}>
              I = 9, A = 1
            </text>

            {/* Arrow 1 */}
            <line
              x1="78"
              y1="60"
              x2="108"
              y2="60"
              stroke={palette.axes}
              strokeWidth="1.5"
              markerEnd="url(#hill-hook-arrow)"
            />

            {/* 2. Key Matrix A = [1 2; 0 3] */}
            <path d="M 126 30 L 118 30 L 118 90 L 126 90" fill="none" stroke={palette.axes} strokeWidth="1.6" />
            <path d="M 168 30 L 176 30 L 176 90 L 168 90" fill="none" stroke={palette.axes} strokeWidth="1.6" />
            <text x="134" y="52" textAnchor="middle" fontSize="16" fontWeight="600" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={palette.text}>
              1
            </text>
            <text x="160" y="52" textAnchor="middle" fontSize="16" fontWeight="600" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={palette.text}>
              2
            </text>
            <text x="134" y="80" textAnchor="middle" fontSize="16" fontWeight="600" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={palette.text}>
              0
            </text>
            <text x="160" y="80" textAnchor="middle" fontSize="16" fontWeight="600" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={palette.text}>
              3
            </text>

            {/* Vector p = [9; 1] */}
            <path d="M 192 30 L 185 30 L 185 90 L 192 90" fill="none" stroke={palette.axes} strokeWidth="1.6" />
            <path d="M 212 30 L 219 30 L 219 90 L 212 90" fill="none" stroke={palette.axes} strokeWidth="1.6" />
            <text x="202" y="52" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={palette.tertiary}>
              9
            </text>
            <text x="202" y="80" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={palette.tertiary}>
              1
            </text>

            {/* Equals sign */}
            <text x="242" y="65" textAnchor="middle" fontSize="16" fontWeight="600" fill={palette.axes}>
              =
            </text>

            {/* 3. Row-by-column mixing */}
            <path d="M 270 30 L 262 30 L 262 90 L 270 90" fill="none" stroke={palette.axes} strokeWidth="1.6" />
            <path d="M 466 30 L 474 30 L 474 90 L 466 90" fill="none" stroke={palette.axes} strokeWidth="1.6" />
            <text
              x="368"
              y="52"
              textAnchor="middle"
              fontSize="14"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill={palette.text}
            >
              1(<tspan fill={palette.tertiary} fontWeight="700">9</tspan>) + 2(
              <tspan fill={palette.tertiary} fontWeight="700">1</tspan>) ={' '}
              <tspan fill={palette.secondary} fontWeight="700">11</tspan>
            </text>
            <text
              x="368"
              y="80"
              textAnchor="middle"
              fontSize="14"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill={palette.text}
            >
              0(<tspan fill={palette.tertiary} fontWeight="700">9</tspan>) + 3(
              <tspan fill={palette.tertiary} fontWeight="700">1</tspan>) ={' '}
              <tspan fill={palette.secondary} fontWeight="700">3</tspan>
            </text>

            {/* Arrow 2 */}
            <line
              x1="486"
              y1="60"
              x2="534"
              y2="60"
              stroke={palette.axes}
              strokeWidth="1.5"
              markerEnd="url(#hill-hook-arrow)"
            />
            <text x="510" y="50" textAnchor="middle" fontSize="10.5" fill={palette.textMuted}>
              mod 26
            </text>

            {/* 4. Ciphertext Pair KC */}
            <text
              x="582"
              y="66"
              textAnchor="middle"
              fontSize="26"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill={palette.secondary}
            >
              KC
            </text>
            <text x="582" y="92" textAnchor="middle" fontSize="11" fill={palette.textMuted}>
              11 = K, 3 = C
            </text>
          </svg>
        </div>

        <p className="text-center text-xs leading-relaxed" style={{ color: palette.textMuted }}>
          Row 1 combines <strong style={{ color: palette.tertiary }}>I (9)</strong> and{' '}
          <strong style={{ color: palette.tertiary }}>A (1)</strong> into{' '}
          <strong style={{ color: palette.secondary }}>K (11)</strong>, so the same letter encrypts
          differently whenever its partner changes.
        </p>

        {/* Single Hairline + Compact Mod-26 Clock Wrap Note */}
        <div
          className="flex flex-col items-center gap-4 border-t pt-4 sm:flex-row sm:items-center sm:gap-5"
          style={{ borderColor: palette.border }}
        >
          <svg
            viewBox="0 0 186 156"
            className="h-auto w-[144px] shrink-0"
            role="img"
            aria-label="0 to 25 wrap-around clock showing 29 wrapping past 26 (0 = Z) to land on 3 (C)."
          >
            <defs>
              <marker
                id="hill-wrap-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={palette.secondary} />
              </marker>
            </defs>

            <circle
              cx={clockCx}
              cy={clockCy}
              r={clockR}
              fill="none"
              stroke={palette.borderStrong}
              strokeWidth="1.5"
            />

            {Array.from({ length: 26 }, (_, k) => {
              const inner = pt(k, clockR - (k === 0 || k === 3 || k === 13 ? 5 : 3));
              const outer = pt(k, clockR);
              return (
                <line
                  key={k}
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={k === 3 ? palette.secondary : palette.axes}
                  strokeWidth={k === 0 || k === 3 ? 1.8 : 1}
                />
              );
            })}

            <path
              d={`M ${ring3Start.x.toFixed(1)} ${ring3Start.y.toFixed(1)} A ${clockR} ${clockR} 0 0 1 ${ring3End.x.toFixed(1)} ${ring3End.y.toFixed(1)}`}
              fill="none"
              stroke={palette.secondary}
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            <path
              d={`M ${arcStart.x.toFixed(1)} ${arcStart.y.toFixed(1)} A ${wrapArcR} ${wrapArcR} 0 0 1 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`}
              fill="none"
              stroke={palette.secondary}
              strokeWidth="1.6"
              strokeDasharray="3 2.5"
              markerEnd="url(#hill-wrap-arrow)"
            />

            <circle cx={pt0.x} cy={pt0.y} r="2.8" fill={palette.textMuted} />
            <circle cx={pt3.x} cy={pt3.y} r="4.2" fill={palette.secondary} />

            <text x={clockCx} y="18" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={palette.text}>
              0 (Z) · 26
            </text>
            <text x="132" y="58" textAnchor="start" fontSize="11.5" fontWeight="700" fill={palette.secondary}>
              3 (C)
            </text>
            <text x={clockCx} y="146" textAnchor="middle" fontSize="10" fill={palette.textMuted}>
              13
            </text>
            <text x={clockCx} y={clockCy + 3} textAnchor="middle" fontSize="11" fontWeight="600" fill={palette.textMuted}>
              mod 26
            </text>
          </svg>

          <div className="space-y-1.5 text-left text-xs leading-relaxed">
            <div className="font-semibold" style={{ color: palette.text }}>
              Clock wrap-around when entries exceed 25
            </div>
            <p style={{ color: palette.textMuted }}>
              For <strong style={{ color: palette.tertiary }}>IA</strong>, both{' '}
              <strong style={{ color: palette.secondary }}>11</strong> and{' '}
              <strong style={{ color: palette.secondary }}>3</strong> already fit inside 0–25. If
              another pair yields a larger sum such as 29, walk past 26 (0 = Z) and keep the
              remainder:
            </p>
            <div className="pt-0.5 text-sm" style={{ color: palette.text }}>
              <MathTex tex={String.raw`29 - 26 = 3 \implies 29 \equiv 3 \pmod{26}\;(\texttt{C})`} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stage 2 (Concepts): clean, single-container focal comparison per preset
  if (mode === 'discovery') {
    const activePreset = PRESETS[discoveryIdx] ?? PRESETS[0];
    const samplePairs = pairs.slice(0, 2);

    return (
      <div
        className="space-y-4 px-5 py-5 sm:px-6 sm:py-5"
        style={{ backgroundColor: palette.surface, color: palette.text }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium" style={{ color: palette.textMuted }}>
            {isInvertible
              ? 'Invertible mod 26: every pair encrypts and reverses uniquely.'
              : 'Not invertible mod 26: determinant shares a factor with 26.'}
          </span>
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              Input (p)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              Output (c)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto text-center">
          {isInvertible && invMatrix ? (
            <MathTex
              block
              tex={String.raw`A = \begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}, \quad \det(A) \equiv ${detMod} \pmod{26}, \quad ${detMod}^{-1} \equiv ${detInv} \implies A^{-1} \equiv \begin{bmatrix}${invMatrix[0][0]}&${invMatrix[0][1]}\\${invMatrix[1][0]}&${invMatrix[1][1]}\end{bmatrix} \pmod{26}`}
            />
          ) : (
            <MathTex
              block
              tex={String.raw`A = \begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}, \quad \det(A) = ${rawDet}, \quad \gcd(${detMod},\, 26) = ${g} \neq 1 \implies A^{-1} \text{ does not exist mod } 26`}
            />
          )}
        </div>

        <div className="space-y-2.5 border-t pt-3.5 text-xs" style={{ borderColor: palette.border }}>
          {isInvertible && invMatrix ? (
            samplePairs.map((p, idx) => (
              <div
                key={`${p.plainPair}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 overflow-x-auto"
              >
                <span className="font-mono font-semibold" style={{ color: palette.tertiary }}>
                  {p.plainPair} ({p.pVec[0]}, {p.pVec[1]})
                </span>
                <div className="text-[12px]">
                  <MathTex
                    tex={String.raw`A\begin{bmatrix}${p.pVec[0]}\\${p.pVec[1]}\end{bmatrix} \equiv \begin{bmatrix}${p.cVec[0]}\\${p.cVec[1]}\end{bmatrix} \pmod{26} \;\longrightarrow\; A^{-1}\begin{bmatrix}${p.cVec[0]}\\${p.cVec[1]}\end{bmatrix} \equiv \begin{bmatrix}${p.decodedVec?.[0] ?? p.pVec[0]}\\${p.decodedVec?.[1] ?? p.pVec[1]}\end{bmatrix}`}
                  />
                </div>
                <span className="font-mono font-semibold" style={{ color: palette.secondary }}>
                  {p.cipherPair} → {p.decodedPair}
                </span>
              </div>
            ))
          ) : activePreset.collision ? (
            <div className="space-y-2 text-center">
              <div className="overflow-x-auto">
                <MathTex
                  block
                  tex={String.raw`\texttt{${activePreset.collision.pair1}}\;\begin{bmatrix}${activePreset.collision.vec1[0]}\\${activePreset.collision.vec1[1]}\end{bmatrix} \xrightarrow{\;A\bmod 26\;} \begin{bmatrix}${activePreset.collision.outVec[0]}\\${activePreset.collision.outVec[1]}\end{bmatrix}\;\texttt{${activePreset.collision.outPair}} \;\xleftarrow{\;A\bmod 26\;}\; \begin{bmatrix}${activePreset.collision.vec2[0]}\\${activePreset.collision.vec2[1]}\end{bmatrix}\;\texttt{${activePreset.collision.pair2}}`}
                />
              </div>
              <p className="text-[11px]" style={{ color: palette.textMuted }}>
                {activePreset.collision.reason}
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: palette.border }}>
          {PRESETS.map((pr, idx) => (
            <button
              key={pr.id}
              type="button"
              onClick={() => setDiscoveryIdx(idx)}
              className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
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
              {pr.shortLabel}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'walkthrough' || mode === 'walkthrough2') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="space-y-4 p-4 text-xs">
          {isWt2PartB ? (
            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold" style={{ color: palette.primary }}>
                Known-Plaintext Attack: [C | P] → [I | (A⁻¹)ᵀ] (mod 26)
              </div>
              <MathTex
                block
                tex={String.raw`[C \mid P] = \begin{bmatrix} 9 & 15 & \big| & 4 & 5 \\ 19 & 2 & \big| & 1 & 18 \end{bmatrix} \xrightarrow{\text{RREF mod }26} \begin{bmatrix} 1 & 0 & \big| & 1 & 0 \\ 0 & 1 & \big| & 17 & 9 \end{bmatrix} \implies A^{-1} = \begin{bmatrix}1&17\\0&9\end{bmatrix}`}
              />
              <p className="text-[11px]" style={{ color: palette.textMuted }}>
                Stack known pairs as rows, reduce mod 26 (scaling only by units coprime to 26), then transpose the right block.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-around gap-6">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-semibold" style={{ color: palette.tertiary }}>
                    Enciphering Key A
                  </span>
                  <MathTex
                    tex={String.raw`A = \begin{bmatrix} ${a} & ${b} \\ ${c} & ${d} \end{bmatrix}`}
                  />
                </div>
                {!isWt1Step1 && !isWt2Step1 && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-semibold" style={{ color: palette.secondary }}>
                      Deciphering A⁻¹ (mod 26)
                    </span>
                    {invMatrix ? (
                      <MathTex
                        tex={String.raw`A^{-1} \equiv \begin{bmatrix} ${invMatrix[0][0]} & ${invMatrix[0][1]} \\ ${invMatrix[1][0]} & ${invMatrix[1][1]} \end{bmatrix} \pmod{26}`}
                      />
                    ) : (
                      <span className="text-[11px]" style={{ color: palette.textMuted }}>
                        No inverse mod 26 (gcd ≠ 1)
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div
                className="divide-y border-t"
                style={{ borderColor: palette.border }}
              >
                {pairs.slice(0, 6).map((p, idx) => {
                  const showResult =
                    mode !== 'walkthrough' ||
                    (walkthroughStep === 1 && idx <= 1) ||
                    walkthroughStep >= 2;
                  const showThisDecrypt =
                    effectiveConfig.decrypt &&
                    p.decodedVec &&
                    (mode !== 'walkthrough2' || walkthroughStep >= 2);
                  const highlight =
                    (mode === 'walkthrough' &&
                      ((walkthroughStep === 1 && idx <= 1) || (walkthroughStep === 2 && idx >= 2))) ||
                    (mode === 'walkthrough2' && walkthroughStep === 2 && idx <= 1);

                  return (
                    <div
                      key={`${p.plainPair}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-2"
                      style={{ borderColor: palette.border }}
                    >
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span
                          className="font-semibold"
                          style={{ color: highlight ? palette.primary : palette.tertiary }}
                        >
                          Pair {idx + 1}: {p.plainPair} ({p.pVec[0]}, {p.pVec[1]})
                        </span>
                        {showResult && (
                          <span className="font-semibold" style={{ color: palette.secondary }}>
                            → {p.cipherPair}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px]">
                        {showResult ? (
                          <MathTex
                            tex={String.raw`\begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}\begin{bmatrix}${p.pVec[0]}\\${p.pVec[1]}\end{bmatrix}=\begin{bmatrix}${p.rawVec[0]}\\${p.rawVec[1]}\end{bmatrix}\equiv\begin{bmatrix}${p.cVec[0]}\\${p.cVec[1]}\end{bmatrix}`}
                          />
                        ) : (
                          <span style={{ color: palette.textMuted }}>
                            Plaintext vector: ({p.pVec[0]}, {p.pVec[1]})ᵀ
                          </span>
                        )}
                        {showThisDecrypt && p.decodedVec && (
                          <span className="font-mono text-[10px]" style={{ color: palette.secondary }}>
                            A⁻¹·({p.cVec[0]}, {p.cVec[1]})ᵀ ≡ ({p.decodedVec[0]}, {p.decodedVec[1]})ᵀ ={' '}
                            <strong>{p.decodedPair}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {effectiveConfig.decrypt && isInvertible && mode !== 'walkthrough2' && (
                <div
                  className="border-t pt-2.5 text-[11px]"
                  style={{ borderColor: palette.border, color: palette.textMuted }}
                >
                  Round-trip check: <span className="font-mono font-semibold" style={{ color: palette.text }}>{ciphertext}</span>{' '}
                  via <MathTex tex={String.raw`A^{-1}\mathbf{c} \pmod{26}`} /> →{' '}
                  <span className="font-mono font-semibold" style={{ color: palette.text }}>{decodedFull}</span>
                </div>
              )}
            </>
          )}

          <div
            className="overflow-x-auto border-t pt-2.5 font-mono text-[10px]"
            style={{ borderColor: palette.border, color: palette.textMuted }}
          >
            <span className="mr-2 font-semibold" style={{ color: palette.text }}>
              Alphabet Code (Z = 0):
            </span>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
              <span key={ch} className="mr-1.5 inline-block">
                <span style={{ color: palette.tertiary }}>{ch}</span>={charToNum(ch)}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="Hill 2-Cipher & Modular Arithmetic"
        badge={{
          text: isInvertible ? 'VALID KEY (INVERTIBLE MOD 26)' : 'SINGULAR MOD 26 TRAP',
          tone: isInvertible ? 'ok' : 'err',
        }}
        items={hudItems}
      />

      <div className="space-y-4 p-4 text-xs">
        {/* Status Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5"
          style={{
            backgroundColor: isInvertible ? palette.okFill : palette.errFill,
            borderColor: isInvertible ? palette.ok : palette.err,
          }}
        >
          <div className="flex items-center gap-2">
            {isInvertible ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: palette.ok }} />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: palette.err }} />
            )}
            <span>
              {isInvertible ? (
                <>
                  <strong style={{ color: palette.ok }}>Valid Key:</strong>{' '}
                  <MathTex tex={String.raw`\det(A) \equiv ${detMod} \pmod{26}`} /> is odd and not divisible by 13 (
                  <MathTex tex={String.raw`${detMod}^{-1} \equiv ${detInv}`} />).
                </>
              ) : (
                <>
                  <strong style={{ color: palette.err }}>Singular mod 26:</strong>{' '}
                  <MathTex tex={String.raw`\det(A) \equiv ${detMod}`} /> shares a factor with 26 — decryption fails.
                </>
              )}
            </span>
          </div>
          <div className="font-mono font-bold" style={{ color: palette.tertiary }}>
            {cleanLetters} → {ciphertext}
          </div>
        </div>

        {/* Key Matrix & Inverse Side-by-Side */}
        <div className="flex flex-wrap items-center justify-around gap-6">
          <div className="flex flex-col items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.tertiary }}
            >
              <Lock className="h-3.5 w-3.5" /> Enciphering Key A
            </span>
            <BracketedMatrixInput
              label="A ="
              values={effectiveConfig.mat}
              step={1}
              min={0}
              max={25}
              cellWidthClass="w-12 sm:w-14"
              onChange={(r, col, val) =>
                setMatrix((prev) => {
                  const next: [[number, number], [number, number]] = [
                    [prev[0][0], prev[0][1]],
                    [prev[1][0], prev[1][1]],
                  ];
                  next[r][col] = mod26(Math.round(val));
                  return next;
                })
              }
            />
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: isInvertible ? palette.ok : palette.err }}
            >
              <Unlock className="h-3.5 w-3.5" /> Deciphering A⁻¹ (mod 26)
            </span>
            {invMatrix ? (
              <BracketedMatrixInput
                label="A⁻¹ ≡"
                values={invMatrix}
                cellWidthClass="w-12 sm:w-14"
                footer={<span>(mod 26) via {detMod}⁻¹ ≡ {detInv}</span>}
              />
            ) : (
              <div
                className="rounded-lg border px-4 py-3 font-semibold"
                style={{
                  backgroundColor: palette.errFill,
                  borderColor: palette.err,
                  color: palette.err,
                }}
              >
                No inverse mod 26 (gcd ≠ 1)
              </div>
            )}
          </div>
        </div>

        {/* Digraph Cards */}
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {pairs.slice(0, 6).map((p, idx) => {
            const showThisDecrypt = effectiveConfig.decrypt && p.decodedVec;

            return (
              <div
                key={`${p.plainPair}-${idx}`}
                className="rounded-lg border p-3 transition"
                style={{
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.border,
                }}
              >
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold" style={{ color: palette.tertiary }}>
                    Pair {idx + 1}: {p.plainPair} ({p.pVec[0]}, {p.pVec[1]})
                  </span>
                  <span className="font-bold" style={{ color: palette.secondary }}>
                    → {p.cipherPair}
                  </span>
                </div>
                <div className="overflow-x-auto text-[11px]">
                  <MathTex
                    tex={String.raw`\begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}\begin{bmatrix}${p.pVec[0]}\\${p.pVec[1]}\end{bmatrix}=\begin{bmatrix}${p.rawVec[0]}\\${p.rawVec[1]}\end{bmatrix}\equiv\begin{bmatrix}${p.cVec[0]}\\${p.cVec[1]}\end{bmatrix}`}
                  />
                </div>
                {showThisDecrypt && p.decodedVec && (
                  <div
                    className="mt-2 border-t pt-1.5 font-mono text-[10px]"
                    style={{ borderColor: palette.border, color: palette.ok }}
                  >
                    A⁻¹·[{p.cVec[0]}, {p.cVec[1]}]ᵀ ≡ [{p.decodedVec[0]}, {p.decodedVec[1]}]ᵀ ={' '}
                    <strong>{p.decodedPair}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {effectiveConfig.decrypt && isInvertible && (
          <div
            className="rounded-lg border px-3.5 py-2"
            style={{ backgroundColor: palette.okFill, borderColor: palette.ok, color: palette.text }}
          >
            Round-trip check: <span className="font-mono font-bold">{ciphertext}</span>{' '}
            via <MathTex tex={String.raw`A^{-1}\mathbf{c} \pmod{26}`} /> →{' '}
            <span className="font-mono font-bold">{decodedFull}</span>
          </div>
        )}

        {/* Alphabet Code Quick Strip */}
        <div
          className="overflow-x-auto rounded-lg border px-3 py-2 font-mono text-[10px]"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
        >
          <span className="mr-2 font-bold" style={{ color: palette.text }}>
            Alphabet Code (Z = 0):
          </span>
          {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
            <span key={ch} className="mr-1.5 inline-block">
              <span style={{ color: palette.tertiary }}>{ch}</span>={charToNum(ch)}
            </span>
          ))}
        </div>

        {/* Sandbox Interactive Controls */}
        <div
          className="space-y-3 border-t pt-3"
          style={{ borderColor: palette.border }}
        >
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => {
                    setPlaintext(pr.text);
                    setDummyChar(pr.dummyChar);
                    setMatrix([
                      [pr.matrix[0][0], pr.matrix[0][1]],
                      [pr.matrix[1][0], pr.matrix[1][1]],
                    ]);
                  }}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-medium transition"
                  style={{
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.borderStrong,
                    color: palette.text,
                  }}
                >
                  {pr.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-[220px] flex-1 space-y-2">
                <label className="block font-semibold" htmlFor="hill-plaintext">
                  Plaintext Message (A–Z, auto-padded to pairs)
                </label>
                <input
                  id="hill-plaintext"
                  type="text"
                  maxLength={16}
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value.toUpperCase().replace(/[^A-Z ]/g, ''))}
                  placeholder="IAMHIDING"
                  className="w-full rounded-lg border px-3 py-2 font-mono text-sm tracking-wider focus:outline-none"
                  style={{
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.borderStrong,
                    color: palette.tertiary,
                  }}
                />
                <div className="flex items-center justify-between text-[11px]" style={{ color: palette.textMuted }}>
                  <span>Dummy pad letter (if odd length): {dummyChar}</span>
                  <button
                    type="button"
                    onClick={() => setShowDecrypt((s) => !s)}
                    className="rounded-md border px-2.5 py-1 font-semibold transition"
                    style={
                      showDecrypt
                        ? {
                            backgroundColor: palette.okFill,
                            borderColor: palette.ok,
                            color: palette.ok,
                          }
                        : {
                            backgroundColor: palette.badgeBg,
                            borderColor: palette.border,
                            color: palette.textMuted,
                          }
                    }
                  >
                    {showDecrypt ? 'Hide Decryption A⁻¹c' : 'Run A⁻¹ mod 26 Decrypt'}
                  </button>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
};
