export type DrillTopicId =
  | 'det-2x2'
  | 'det-3x3'
  | 'inv-2x2'
  | 'mat-mul'
  | 'sys-2x2'
  | 'dot-proj'
  | 'cross-3d'
  | 'eigen-2x2'
  | 'complex-div';

export type DrillDifficulty = 'standard' | 'exam';

export interface Rational {
  num: number;
  den: number;
}

export interface DrillStep {
  title: string;
  math: string;
  note?: string;
}

export type DrillAnswerSpec =
  | {
      kind: 'scalar';
      label: string;
      placeholder: string;
      expected: Rational;
    }
  | {
      kind: 'vector';
      labels: string[];
      expected: Rational[];
    }
  | {
      kind: 'unordered-pair';
      labels: [string, string];
      expected: [Rational, Rational];
    }
  | {
      kind: 'matrix-2x2';
      expected: [[Rational, Rational], [Rational, Rational]];
    }
  | {
      kind: 'complex';
      expectedReal: Rational;
      expectedImag: Rational;
    };

export interface DrillProblem {
  id: string;
  topicId: DrillTopicId;
  topicLabel: string;
  unitLabel: string;
  difficulty: DrillDifficulty;
  relatedLectureId: string;
  promptIntro: string;
  promptMath: string;
  answerSpec: DrillAnswerSpec;
  steps: DrillStep[];
  finalAnswerLatex: string;
}

export interface DrillTopicMeta {
  id: DrillTopicId;
  label: string;
  unitLabel: string;
  relatedLectureId: string;
}

export const DRILL_TOPICS: DrillTopicMeta[] = [
  { id: 'sys-2x2', label: 'Linear Systems', unitLabel: 'Unit 1', relatedLectureId: 'lec-1-2' },
  { id: 'mat-mul', label: 'Matrix Multiplication', unitLabel: 'Unit 1', relatedLectureId: 'lec-1-3' },
  { id: 'inv-2x2', label: '2×2 Matrix Inverse', unitLabel: 'Unit 1', relatedLectureId: 'lec-1-4' },
  { id: 'det-2x2', label: '2×2 Determinant', unitLabel: 'Unit 2', relatedLectureId: 'lec-2-1' },
  { id: 'det-3x3', label: '3×3 Cofactor Det', unitLabel: 'Unit 2', relatedLectureId: 'lec-2-1' },
  { id: 'dot-proj', label: 'Orthogonal Projection', unitLabel: 'Unit 3', relatedLectureId: 'lec-24' },
  { id: 'cross-3d', label: '3D Cross Product', unitLabel: 'Unit 3', relatedLectureId: 'lec-25' },
  { id: 'eigen-2x2', label: '2×2 Eigenvalues', unitLabel: 'Unit 6', relatedLectureId: 'lec-14-15' },
  { id: 'complex-div', label: 'Complex Division', unitLabel: 'Complex', relatedLectureId: 'lec-19-20' },
];

// --- Exact Rational Helpers ---

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function rat(num: number, den = 1): Rational {
  if (den === 0) return { num: 0, den: 1 };
  if (num === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (sign * num) / g, den: Math.abs(den) / g };
}

export function ratEq(a: Rational, b: Rational): boolean {
  const ra = rat(a.num, a.den);
  const rb = rat(b.num, b.den);
  return ra.num === rb.num && ra.den === rb.den;
}

export function ratToLatex(r: Rational): string {
  const n = rat(r.num, r.den);
  if (n.den === 1) return String(n.num);
  if (n.num < 0) return `-\\frac{${Math.abs(n.num)}}{${n.den}}`;
  return `\\frac{${n.num}}{${n.den}}`;
}

export function ratToPlain(r: Rational): string {
  const n = rat(r.num, r.den);
  if (n.den === 1) return String(n.num);
  return `${n.num}/${n.den}`;
}

/**
 * Parses exact integer, fraction ("-3/4"), or terminating decimal ("-0.75") into a Rational.
 */
export function parseRationalInput(raw: string): Rational | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return null;

  const fracMatch = cleaned.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return rat(num, den);
  }

  const intMatch = cleaned.match(/^[+-]?\d+$/);
  if (intMatch) {
    const num = Number(cleaned);
    if (!Number.isFinite(num)) return null;
    return rat(num, 1);
  }

  const decMatch = cleaned.match(/^([+-]?)(\d*)\.(\d+)$/);
  if (decMatch) {
    const sign = decMatch[1] === '-' ? -1 : 1;
    const whole = decMatch[2] ? Number(decMatch[2]) : 0;
    const fracPart = decMatch[3];
    if (fracPart.length > 6) return null;
    const den = Math.pow(10, fracPart.length);
    const num = sign * (whole * den + Number(fracPart));
    return rat(num, den);
  }

  return null;
}

// --- Random Helpers ---

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randNonZero(min: number, max: number): number {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function uid(): string {
  return `drill-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function fmtMat2(a: number | string, b: number | string, c: number | string, d: number | string): string {
  return `\\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix}`;
}

function fmtMat3(m: number[][]): string {
  return `\\begin{bmatrix} ${m[0][0]} & ${m[0][1]} & ${m[0][2]} \\\\ ${m[1][0]} & ${m[1][1]} & ${m[1][2]} \\\\ ${m[2][0]} & ${m[2][1]} & ${m[2][2]} \\end{bmatrix}`;
}

function fmtSigned(n: number, sym: string, isFirst = false): string {
  if (n === 0) return '';
  const abs = Math.abs(n);
  const coeff = abs === 1 && sym ? '' : String(abs);
  if (isFirst) return `${n < 0 ? '-' : ''}${coeff}${sym}`;
  return ` ${n < 0 ? '-' : '+'} ${coeff}${sym}`;
}

function fmtLinearEq2(a: number, b: number, rhs: number): string {
  const parts: string[] = [];
  if (a !== 0) parts.push(fmtSigned(a, 'x', true));
  if (b !== 0) parts.push(fmtSigned(b, 'y', parts.length === 0));
  return `${parts.join('')} = ${rhs}`;
}

function fmtComplexLatex(re: Rational, im: Rational): string {
  const r = rat(re.num, re.den);
  const i = rat(im.num, im.den);
  if (r.num === 0 && i.num === 0) return '0';
  if (i.num === 0) return ratToLatex(r);
  const absI = rat(Math.abs(i.num), i.den);
  const iCoeff = absI.num === 1 && absI.den === 1 ? '' : ratToLatex(absI);
  if (r.num === 0) return `${i.num < 0 ? '-' : ''}${iCoeff}i`;
  return `${ratToLatex(r)} ${i.num < 0 ? '-' : '+'} ${iCoeff}i`;
}

// --- Topic Generators ---

function genDet2x2(difficulty: DrillDifficulty): DrillProblem {
  const lim = difficulty === 'standard' ? 5 : 8;
  const a = randNonZero(-lim, lim);
  const b = randInt(-lim, lim);
  const c = randInt(-lim, lim);
  const d = randNonZero(-lim, lim);
  const det = a * d - b * c;

  return {
    id: uid(),
    topicId: 'det-2x2',
    topicLabel: '2×2 Determinant',
    unitLabel: 'Unit 2',
    difficulty,
    relatedLectureId: 'lec-2-1',
    promptIntro: 'Compute the determinant of the matrix:',
    promptMath: `A = ${fmtMat2(a, b, c, d)}`,
    answerSpec: {
      kind: 'scalar',
      label: 'det(A)',
      placeholder: 'e.g. -7',
      expected: rat(det),
    },
    steps: [
      {
        title: 'Apply the 2×2 determinant formula',
        math: `\\det(A) = ad - bc = (${a})(${d}) - (${b})(${c})`,
      },
      {
        title: 'Multiply diagonal and off-diagonal products',
        math: `\\det(A) = ${a * d} - (${b * c}) = ${det}`,
      },
    ],
    finalAnswerLatex: `\\det(A) = ${det}`,
  };
}

function genDet3x3(difficulty: DrillDifficulty): DrillProblem {
  const lim = difficulty === 'standard' ? 3 : 5;
  const m = [
    [randInt(-lim, lim), randInt(-lim, lim), randInt(-lim, lim)],
    [randInt(-lim, lim), randInt(-lim, lim), randInt(-lim, lim)],
    [randInt(-lim, lim), randInt(-lim, lim), randInt(-lim, lim)],
  ];

  // Put at least one strategic zero in row 1 for standard, or one zero somewhere for exam
  if (difficulty === 'standard') {
    m[0][pick([1, 2])] = 0;
    if (m[0][0] === 0) m[0][0] = randNonZero(-lim, lim);
  } else {
    if (m[0][0] === 0 && m[0][1] === 0 && m[0][2] === 0) {
      m[0][0] = randNonZero(-lim, lim);
    }
  }

  const m00 = m[1][1] * m[2][2] - m[1][2] * m[2][1];
  const m01 = m[1][0] * m[2][2] - m[1][2] * m[2][0];
  const m02 = m[1][0] * m[2][1] - m[1][1] * m[2][0];
  const det = m[0][0] * m00 - m[0][1] * m01 + m[0][2] * m02;

  return {
    id: uid(),
    topicId: 'det-3x3',
    topicLabel: '3×3 Cofactor Det',
    unitLabel: 'Unit 2',
    difficulty,
    relatedLectureId: 'lec-2-1',
    promptIntro: 'Compute the determinant by cofactor expansion:',
    promptMath: `A = ${fmtMat3(m)}`,
    answerSpec: {
      kind: 'scalar',
      label: 'det(A)',
      placeholder: 'e.g. 12',
      expected: rat(det),
    },
    steps: [
      {
        title: 'Expand along Row 1 with alternating signs (+, -, +)',
        math: `\\det(A) = (${m[0][0]})${fmtMat2(m[1][1], m[1][2], m[2][1], m[2][2]).replace(/bmatrix/g, 'vmatrix')} - (${m[0][1]})${fmtMat2(m[1][0], m[1][2], m[2][0], m[2][2]).replace(/bmatrix/g, 'vmatrix')} + (${m[0][2]})${fmtMat2(m[1][0], m[1][1], m[2][0], m[2][1]).replace(/bmatrix/g, 'vmatrix')}`,
      },
      {
        title: 'Evaluate each 2×2 minor',
        math: `M_{11} = ${m00}, \\quad M_{12} = ${m01}, \\quad M_{13} = ${m02}`,
      },
      {
        title: 'Combine the weighted cofactors',
        math: `\\det(A) = (${m[0][0]})(${m00}) - (${m[0][1]})(${m01}) + (${m[0][2]})(${m02}) = ${det}`,
      },
    ],
    finalAnswerLatex: `\\det(A) = ${det}`,
  };
}

function genInv2x2(difficulty: DrillDifficulty): DrillProblem {
  // Build clean 2x2 invertible matrix with small determinant
  const allowedDets = difficulty === 'standard' ? [-1, 1, 2, -2] : [-4, -3, -2, 2, 3, 4];
  let a = 1;
  let b = 0;
  let c = 0;
  let d = 1;
  let det = 1;

  for (let tries = 0; tries < 200; tries++) {
    const lim = difficulty === 'standard' ? 4 : 6;
    a = randNonZero(-lim, lim);
    b = randNonZero(-lim, lim);
    c = randNonZero(-lim, lim);
    d = randNonZero(-lim, lim);
    det = a * d - b * c;
    if (allowedDets.includes(det)) break;
  }
  if (!allowedDets.includes(det)) {
    a = 3;
    b = 2;
    c = 1;
    d = 1;
    det = 1;
  }

  const r00 = rat(d, det);
  const r01 = rat(-b, det);
  const r10 = rat(-c, det);
  const r11 = rat(a, det);

  return {
    id: uid(),
    topicId: 'inv-2x2',
    topicLabel: '2×2 Matrix Inverse',
    unitLabel: 'Unit 1',
    difficulty,
    relatedLectureId: 'lec-1-4',
    promptIntro: 'Find the inverse matrix (enter exact integers or fractions like -3/2):',
    promptMath: `A = ${fmtMat2(a, b, c, d)}`,
    answerSpec: {
      kind: 'matrix-2x2',
      expected: [
        [r00, r01],
        [r10, r11],
      ],
    },
    steps: [
      {
        title: 'Compute the determinant to verify invertibility',
        math: `\\det(A) = (${a})(${d}) - (${b})(${c}) = ${det} \\neq 0`,
      },
      {
        title: 'Swap main diagonal entries and negate off-diagonal entries',
        math: `A^{-1} = \\frac{1}{${det}} ${fmtMat2(d, -b, -c, a)}`,
      },
      {
        title: 'Distribute the scalar factor and reduce fractions',
        math: `A^{-1} = ${fmtMat2(ratToLatex(r00), ratToLatex(r01), ratToLatex(r10), ratToLatex(r11))}`,
      },
    ],
    finalAnswerLatex: `A^{-1} = ${fmtMat2(ratToLatex(r00), ratToLatex(r01), ratToLatex(r10), ratToLatex(r11))}`,
  };
}

function genMatMul(difficulty: DrillDifficulty): DrillProblem {
  const lim = difficulty === 'standard' ? 4 : 6;
  const A = [
    [randInt(-lim, lim), randInt(-lim, lim)],
    [randInt(-lim, lim), randInt(-lim, lim)],
  ];
  const B = [
    [randInt(-lim, lim), randInt(-lim, lim)],
    [randInt(-lim, lim), randInt(-lim, lim)],
  ];
  // Avoid trivial all-zero rows
  if (A[0][0] === 0 && A[0][1] === 0) A[0][0] = randNonZero(-lim, lim);
  if (B[1][0] === 0 && B[1][1] === 0) B[1][1] = randNonZero(-lim, lim);

  const c00 = A[0][0] * B[0][0] + A[0][1] * B[1][0];
  const c01 = A[0][0] * B[0][1] + A[0][1] * B[1][1];
  const c10 = A[1][0] * B[0][0] + A[1][1] * B[1][0];
  const c11 = A[1][0] * B[0][1] + A[1][1] * B[1][1];

  return {
    id: uid(),
    topicId: 'mat-mul',
    topicLabel: 'Matrix Multiplication',
    unitLabel: 'Unit 1',
    difficulty,
    relatedLectureId: 'lec-1-3',
    promptIntro: 'Compute the matrix product $AB$:',
    promptMath: `A = ${fmtMat2(A[0][0], A[0][1], A[1][0], A[1][1])}, \\quad B = ${fmtMat2(B[0][0], B[0][1], B[1][0], B[1][1])}`,
    answerSpec: {
      kind: 'matrix-2x2',
      expected: [
        [rat(c00), rat(c01)],
        [rat(c10), rat(c11)],
      ],
    },
    steps: [
      {
        title: 'Compute Row 1 of AB (Row 1 of A dotted with each column of B)',
        math: `(AB)_{11} = (${A[0][0]})(${B[0][0]}) + (${A[0][1]})(${B[1][0]}) = ${c00}, \\quad (AB)_{12} = (${A[0][0]})(${B[0][1]}) + (${A[0][1]})(${B[1][1]}) = ${c01}`,
      },
      {
        title: 'Compute Row 2 of AB (Row 2 of A dotted with each column of B)',
        math: `(AB)_{21} = (${A[1][0]})(${B[0][0]}) + (${A[1][1]})(${B[1][0]}) = ${c10}, \\quad (AB)_{22} = (${A[1][0]})(${B[0][1]}) + (${A[1][1]})(${B[1][1]}) = ${c11}`,
      },
    ],
    finalAnswerLatex: `AB = ${fmtMat2(c00, c01, c10, c11)}`,
  };
}

function genSys2x2(difficulty: DrillDifficulty): DrillProblem {
  // Construct backwards from a clean integer solution (x, y)
  const xSol = randInt(-4, 4);
  const ySol = randInt(-4, 4);
  let a = 1;
  let b = 2;
  let c = 2;
  let d = 5;

  const lim = difficulty === 'standard' ? 3 : 5;
  for (let tries = 0; tries < 100; tries++) {
    a = difficulty === 'standard' ? pick([-2, -1, 1, 2]) : randNonZero(-lim, lim);
    b = randNonZero(-lim, lim);
    c = randNonZero(-lim, lim);
    d = randNonZero(-lim, lim);
    if (a * d - b * c !== 0) break;
  }
  if (a * d - b * c === 0) {
    a = 1;
    b = 2;
    c = 3;
    d = 5;
  }

  const rhs1 = a * xSol + b * ySol;
  const rhs2 = c * xSol + d * ySol;
  const newD = a * d - b * c;
  const newRhs2 = a * rhs2 - c * rhs1;

  return {
    id: uid(),
    topicId: 'sys-2x2',
    topicLabel: 'Linear Systems',
    unitLabel: 'Unit 1',
    difficulty,
    relatedLectureId: 'lec-1-2',
    promptIntro: 'Solve the linear system for $x$ and $y$:',
    promptMath: `\\begin{cases} ${fmtLinearEq2(a, b, rhs1)} \\\\ ${fmtLinearEq2(c, d, rhs2)} \\end{cases}`,
    answerSpec: {
      kind: 'vector',
      labels: ['x', 'y'],
      expected: [rat(xSol), rat(ySol)],
    },
    steps: [
      {
        title: 'Write the augmented matrix',
        math: `\\left[\\begin{array}{cc|c} ${a} & ${b} & ${rhs1} \\\\ ${c} & ${d} & ${rhs2} \\end{array}\\right]`,
      },
      {
        title: 'Eliminate x from Row 2 using R2 <- a*R2 - c*R1',
        math: `\\left[\\begin{array}{cc|c} ${a} & ${b} & ${rhs1} \\\\ 0 & ${newD} & ${newRhs2} \\end{array}\\right] \\implies y = \\frac{${newRhs2}}{${newD}} = ${ySol}`,
      },
      {
        title: 'Back-substitute y into Row 1 to find x',
        math: `${a}x + (${b})(${ySol}) = ${rhs1} \\implies ${a}x = ${rhs1 - b * ySol} \\implies x = ${xSol}`,
      },
    ],
    finalAnswerLatex: `(x, y) = (${xSol}, ${ySol})`,
  };
}

function genDotProj(difficulty: DrillDifficulty): DrillProblem {
  const lim = difficulty === 'standard' ? 3 : 4;
  // Choose a non-zero vector a with nice squared norm
  const niceBases: [number, number][] =
    difficulty === 'standard'
      ? [
          [1, 1],
          [1, -1],
          [2, 1],
          [1, 2],
          [3, 1],
          [2, -2],
          [3, 4],
        ]
      : [
          [2, -1],
          [3, -1],
          [2, 3],
          [-1, 3],
          [4, -2],
          [3, 4],
        ];
  const [a1, a2] = pick(niceBases);
  const b1 = randNonZero(-lim, lim);
  const b2 = randNonZero(-lim, lim);

  const dot = a1 * b1 + a2 * b2;
  const normSq = a1 * a1 + a2 * a2;
  const scalar = rat(dot, normSq);
  const p1 = rat(dot * a1, normSq);
  const p2 = rat(dot * a2, normSq);

  return {
    id: uid(),
    topicId: 'dot-proj',
    topicLabel: 'Orthogonal Projection',
    unitLabel: 'Unit 3',
    difficulty,
    relatedLectureId: 'lec-24',
    promptIntro: 'Compute the orthogonal projection $\\operatorname{proj}_{\\mathbf{a}}\\mathbf{b}$:',
    promptMath: `\\mathbf{a} = (${a1}, ${a2}), \\quad \\mathbf{b} = (${b1}, ${b2})`,
    answerSpec: {
      kind: 'vector',
      labels: ['p₁', 'p₂'],
      expected: [p1, p2],
    },
    steps: [
      {
        title: 'Compute the dot product a · b and squared norm ||a||²',
        math: `\\mathbf{a} \\cdot \\mathbf{b} = (${a1})(${b1}) + (${a2})(${b2}) = ${dot}, \\quad \\|\\mathbf{a}\\|^2 = ${a1}^2 + ${a2}^2 = ${normSq}`,
      },
      {
        title: 'Scale the direction vector a by (a · b) / ||a||²',
        math: `\\operatorname{proj}_{\\mathbf{a}}\\mathbf{b} = ${ratToLatex(scalar)}(${a1}, ${a2}) = \\left(${ratToLatex(p1)},\\; ${ratToLatex(p2)}\\right)`,
      },
    ],
    finalAnswerLatex: `\\operatorname{proj}_{\\mathbf{a}}\\mathbf{b} = \\left(${ratToLatex(p1)},\\; ${ratToLatex(p2)}\\right)`,
  };
}

function genCross3D(difficulty: DrillDifficulty): DrillProblem {
  const lim = difficulty === 'standard' ? 3 : 5;
  const u = [randInt(-lim, lim), randInt(-lim, lim), randInt(-lim, lim)];
  const v = [randInt(-lim, lim), randInt(-lim, lim), randInt(-lim, lim)];
  if (u[0] === 0 && u[1] === 0 && u[2] === 0) u[0] = 1;
  if (v[0] === 0 && v[1] === 0 && v[2] === 0) v[1] = 1;

  const c1 = u[1] * v[2] - u[2] * v[1];
  const c2 = -(u[0] * v[2] - u[2] * v[0]);
  const c3 = u[0] * v[1] - u[1] * v[0];

  return {
    id: uid(),
    topicId: 'cross-3d',
    topicLabel: '3D Cross Product',
    unitLabel: 'Unit 3',
    difficulty,
    relatedLectureId: 'lec-25',
    promptIntro: 'Compute the cross product $\\mathbf{u} \\times \\mathbf{v}$:',
    promptMath: `\\mathbf{u} = (${u[0]}, ${u[1]}, ${u[2]}), \\quad \\mathbf{v} = (${v[0]}, ${v[1]}, ${v[2]})`,
    answerSpec: {
      kind: 'vector',
      labels: ['x', 'y', 'z'],
      expected: [rat(c1), rat(c2), rat(c3)],
    },
    steps: [
      {
        title: 'Set up the symbolic 3×3 determinant',
        math: `\\mathbf{u} \\times \\mathbf{v} = \\begin{vmatrix} \\mathbf{i} & \\mathbf{j} & \\mathbf{k} \\\\ ${u[0]} & ${u[1]} & ${u[2]} \\\\ ${v[0]} & ${v[1]} & ${v[2]} \\end{vmatrix}`,
      },
      {
        title: 'Evaluate the three 2×2 cofactors (remember the minus sign on j)',
        math: `c_1 = (${u[1]})(${v[2]}) - (${u[2]})(${v[1]}) = ${c1}, \\quad c_2 = -\\big((${u[0]})(${v[2]}) - (${u[2]})(${v[0]})\\big) = ${c2}, \\quad c_3 = (${u[0]})(${v[1]}) - (${u[1]})(${v[0]}) = ${c3}`,
      },
      {
        title: 'Quick orthogonality sanity check',
        math: `\\mathbf{u} \\cdot (\\mathbf{u} \\times \\mathbf{v}) = (${u[0]})(${c1}) + (${u[1]})(${c2}) + (${u[2]})(${c3}) = 0`,
      },
    ],
    finalAnswerLatex: `\\mathbf{u} \\times \\mathbf{v} = (${c1}, ${c2}, ${c3})`,
  };
}

function genEigen2x2(difficulty: DrillDifficulty): DrillProblem {
  // Construct backwards via A = P D P^{-1} where P is unimodular (det P = ±1)
  const unimodularPs: [number, number, number, number][] =
    difficulty === 'standard'
      ? [
          [1, 1, 0, 1],
          [1, 0, 1, 1],
          [1, 1, 1, 2],
          [2, 1, 1, 1],
          [1, -1, 0, 1],
        ]
      : [
          [1, 2, 1, 3],
          [2, 1, 3, 2],
          [1, -2, 1, -1],
          [3, 1, 2, 1],
          [2, -1, 1, -1],
        ];

  const [p1, p2, p3, p4] = pick(unimodularPs);
  const detP = p1 * p4 - p2 * p3; // +1 or -1
  const invP = [p4 / detP, -p2 / detP, -p3 / detP, p1 / detP];

  const lim = difficulty === 'standard' ? 4 : 6;
  const l1 = randInt(-lim, lim);
  let l2 = randInt(-lim, lim);
  while (l2 === l1) l2 = randInt(-lim, lim);

  // A = P * diag(l1, l2) * P^{-1}
  const a11 = Math.round(p1 * l1 * invP[0] + p2 * l2 * invP[2]);
  const a12 = Math.round(p1 * l1 * invP[1] + p2 * l2 * invP[3]);
  const a21 = Math.round(p3 * l1 * invP[0] + p4 * l2 * invP[2]);
  const a22 = Math.round(p3 * l1 * invP[1] + p4 * l2 * invP[3]);

  const tr = a11 + a22;
  const det = a11 * a22 - a12 * a21;
  const sorted = [l1, l2].sort((x, y) => x - y);

  const traceTerm = tr === 0 ? '' : tr > 0 ? ` - ${tr}\\lambda` : ` + ${Math.abs(tr)}\\lambda`;
  const detTerm = det === 0 ? '' : det > 0 ? ` + ${det}` : ` - ${Math.abs(det)}`;
  const factorStr = (v: number) =>
    v === 0 ? '\\lambda' : v > 0 ? `(\\lambda - ${v})` : `(\\lambda + ${Math.abs(v)})`;

  return {
    id: uid(),
    topicId: 'eigen-2x2',
    topicLabel: '2×2 Eigenvalues',
    unitLabel: 'Unit 6',
    difficulty,
    relatedLectureId: 'lec-14-15',
    promptIntro: 'Find both eigenvalues $\\lambda_1, \\lambda_2$ of the matrix (in any order):',
    promptMath: `A = ${fmtMat2(a11, a12, a21, a22)}`,
    answerSpec: {
      kind: 'unordered-pair',
      labels: ['λ₁', 'λ₂'],
      expected: [rat(sorted[0]), rat(sorted[1])],
    },
    steps: [
      {
        title: 'Write the characteristic equation using trace and determinant',
        math: `\\operatorname{tr}(A) = ${a11} + (${a22}) = ${tr}, \\quad \\det(A) = (${a11})(${a22}) - (${a12})(${a21}) = ${det}`,
      },
      {
        title: 'Form and factor the characteristic polynomial',
        math: `\\lambda^2${traceTerm}${detTerm} = 0 \\implies ${factorStr(sorted[0])}${factorStr(sorted[1])} = 0`,
      },
      {
        title: 'Read the eigenvalues from the factored roots',
        math: `\\lambda_1 = ${sorted[0]}, \\quad \\lambda_2 = ${sorted[1]}`,
      },
    ],
    finalAnswerLatex: `\\lambda_1 = ${sorted[0]},\\; \\lambda_2 = ${sorted[1]}`,
  };
}

function genComplexDiv(difficulty: DrillDifficulty): DrillProblem {
  const lim = difficulty === 'standard' ? 4 : 6;
  const a = randNonZero(-lim, lim);
  const b = randNonZero(-lim, lim);
  const denomChoices: [number, number][] =
    difficulty === 'standard'
      ? [
          [1, 1],
          [1, -1],
          [2, 1],
          [1, -2],
          [2, -1],
        ]
      : [
          [3, 1],
          [2, -3],
          [3, -2],
          [1, 3],
          [4, -2],
        ];
  const [c, d] = pick(denomChoices);
  const denom = c * c + d * d;
  const realNum = a * c + b * d;
  const imagNum = b * c - a * d;
  const re = rat(realNum, denom);
  const im = rat(imagNum, denom);

  const z1 = fmtComplexLatex(rat(a), rat(b));
  const z2 = fmtComplexLatex(rat(c), rat(d));
  const z2Conj = fmtComplexLatex(rat(c), rat(-d));

  return {
    id: uid(),
    topicId: 'complex-div',
    topicLabel: 'Complex Division',
    unitLabel: 'Complex',
    difficulty,
    relatedLectureId: 'lec-19-20',
    promptIntro: 'Write the quotient in standard rectangular form $a + bi$:',
    promptMath: `\\frac{${z1}}{${z2}}`,
    answerSpec: {
      kind: 'complex',
      expectedReal: re,
      expectedImag: im,
    },
    steps: [
      {
        title: 'Multiply numerator and denominator by the conjugate of the denominator',
        math: `\\frac{(${z1})(${z2Conj})}{(${z2})(${z2Conj})} = \\frac{(${a})(${c}) - (${b})(${-d}) + \\big((${a})(${-d}) + (${b})(${c})\\big)i}{${c}^2 + (${d})^2}`,
      },
      {
        title: 'Simplify real and imaginary parts over the real denominator',
        math: `\\frac{${realNum} ${imagNum < 0 ? '-' : '+'} ${Math.abs(imagNum)}i}{${denom}} = ${fmtComplexLatex(re, im)}`,
      },
    ],
    finalAnswerLatex: fmtComplexLatex(re, im),
  };
}

export function generateDrill(topicId: DrillTopicId, difficulty: DrillDifficulty): DrillProblem {
  switch (topicId) {
    case 'det-2x2':
      return genDet2x2(difficulty);
    case 'det-3x3':
      return genDet3x3(difficulty);
    case 'inv-2x2':
      return genInv2x2(difficulty);
    case 'mat-mul':
      return genMatMul(difficulty);
    case 'sys-2x2':
      return genSys2x2(difficulty);
    case 'dot-proj':
      return genDotProj(difficulty);
    case 'cross-3d':
      return genCross3D(difficulty);
    case 'eigen-2x2':
      return genEigen2x2(difficulty);
    case 'complex-div':
      return genComplexDiv(difficulty);
  }
}

export function generateRandomDrill(
  allowedTopics: DrillTopicId[],
  difficulty: DrillDifficulty
): DrillProblem {
  const pool = allowedTopics.length > 0 ? allowedTopics : DRILL_TOPICS.map((t) => t.id);
  return generateDrill(pick(pool), difficulty);
}
