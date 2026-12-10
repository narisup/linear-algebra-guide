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
  text: string;
  matrix: [[number, number], [number, number]];
  dummyChar: string;
  note: string;
}

const PRESETS: HillPreset[] = [
  {
    id: 'ex1',
    label: 'Encrypt Key [1 2; 0 3] ("I AM HIDING")',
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
    text: 'HELP',
    matrix: [
      [2, 4],
      [1, 4],
    ],
    dummyChar: 'Z',
    note: 'det = 4 shares factor 2 with 26 → NOT invertible mod 26.',
  },
  {
    id: 'trap-13',
    label: 'Trap: Factor-13 det = 13',
    text: 'MATH',
    matrix: [
      [5, 2],
      [1, 3],
    ],
    dummyChar: 'Z',
    note: 'det = 13 divides 26 → gcd(13, 26) = 13 ≠ 1 → collisions occur.',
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
          {!isWt1Step1 && !isWt2Step1 && (
            <div className="font-mono font-bold" style={{ color: palette.tertiary }}>
              {cleanLetters} → {ciphertext}
            </div>
          )}
        </div>

        {/* Known-Plaintext Attack view on walkthrough2 Step 4 */}
        {isWt2PartB ? (
          <div
            className="space-y-2.5 rounded-lg border p-3.5"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.secondary }}
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: palette.secondary }}>
              Part B · Known-Plaintext Attack: [C | P] → [I | (A⁻¹)ᵀ] (mod 26)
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
                  onChange={
                    mode === 'sandbox'
                      ? (r, col, val) =>
                          setMatrix((prev) => {
                            const next: [[number, number], [number, number]] = [
                              [prev[0][0], prev[0][1]],
                              [prev[1][0], prev[1][1]],
                            ];
                            next[r][col] = mod26(Math.round(val));
                            return next;
                          })
                      : undefined
                  }
                />
              </div>

              {!isWt1Step1 && !isWt2Step1 && (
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
              )}
            </div>

            {/* Digraph Cards */}
            <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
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
                    className="rounded-lg border p-3 transition"
                    style={{
                      backgroundColor: highlight ? palette.primaryFill : palette.badgeBg,
                      borderColor: highlight ? palette.primary : palette.border,
                    }}
                  >
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                      <span className="font-bold" style={{ color: palette.tertiary }}>
                        Pair {idx + 1}: {p.plainPair} ({p.pVec[0]}, {p.pVec[1]})
                      </span>
                      {showResult && (
                        <span className="font-bold" style={{ color: palette.secondary }}>
                          → {p.cipherPair}
                        </span>
                      )}
                    </div>
                    {showResult ? (
                      <div className="overflow-x-auto text-[11px]">
                        <MathTex
                          tex={String.raw`\begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix}\begin{bmatrix}${p.pVec[0]}\\${p.pVec[1]}\end{bmatrix}=\begin{bmatrix}${p.rawVec[0]}\\${p.rawVec[1]}\end{bmatrix}\equiv\begin{bmatrix}${p.cVec[0]}\\${p.cVec[1]}\end{bmatrix}`}
                        />
                      </div>
                    ) : (
                      <div className="text-[11px]" style={{ color: palette.textMuted }}>
                        Plaintext vector ready: [{p.pVec[0]}, {p.pVec[1]}]ᵀ
                      </div>
                    )}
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

            {effectiveConfig.decrypt && isInvertible && mode !== 'walkthrough2' && (
              <div
                className="rounded-lg border px-3.5 py-2"
                style={{ backgroundColor: palette.okFill, borderColor: palette.ok, color: palette.text }}
              >
                Round-trip check: <span className="font-mono font-bold">{ciphertext}</span>{' '}
                via <MathTex tex={String.raw`A^{-1}\mathbf{c} \pmod{26}`} /> →{' '}
                <span className="font-mono font-bold">{decodedFull}</span>
              </div>
            )}
          </>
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

        {/* Discovery Presets */}
        {mode === 'discovery' && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-wrap gap-1.5">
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
                  {pr.label}
                </button>
              ))}
            </div>
            <span className="text-[11px]" style={{ color: palette.textMuted }}>
              {PRESETS[discoveryIdx]?.note}
            </span>
          </div>
        )}

        {/* Sandbox Interactive Controls */}
        {mode === 'sandbox' && (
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
        )}
      </div>
    </div>
  );
};
