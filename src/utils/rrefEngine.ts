import { DrillDifficulty, Rational, rat, ratEq, ratToLatex } from './drillGenerator';

export type RowOp =
  | { kind: 'swap'; r1: number; r2: number }
  | { kind: 'scale'; row: number; k: Rational }
  | { kind: 'add'; target: number; source: number; k: Rational };

export function ratAdd(a: Rational, b: Rational): Rational {
  return rat(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function ratSub(a: Rational, b: Rational): Rational {
  return rat(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function ratMul(a: Rational, b: Rational): Rational {
  return rat(a.num * b.num, a.den * b.den);
}

export function ratDiv(a: Rational, b: Rational): Rational {
  return rat(a.num * b.den, a.den * b.num);
}

export function ratNeg(a: Rational): Rational {
  return rat(-a.num, a.den);
}

export function ratIsZero(a: Rational): boolean {
  return a.num === 0;
}

export function ratIsOne(a: Rational): boolean {
  const r = rat(a.num, a.den);
  return r.num === 1 && r.den === 1;
}

export function cloneMatrix(m: Rational[][]): Rational[][] {
  return m.map((row) => row.map((cell) => ({ num: cell.num, den: cell.den })));
}

export function applyRowOp(matrix: Rational[][], op: RowOp): Rational[][] {
  const next = cloneMatrix(matrix);
  if (op.kind === 'swap') {
    const tmp = next[op.r1];
    next[op.r1] = next[op.r2];
    next[op.r2] = tmp;
  } else if (op.kind === 'scale') {
    next[op.row] = next[op.row].map((cell) => ratMul(cell, op.k));
  } else if (op.kind === 'add') {
    next[op.target] = next[op.target].map((cell, c) =>
      ratAdd(cell, ratMul(op.k, next[op.source][c]))
    );
  }
  return next;
}

export function formatRowOpLatex(op: RowOp): string {
  if (op.kind === 'swap') {
    return `R_${op.r1 + 1} \\leftrightarrow R_${op.r2 + 1}`;
  }
  if (op.kind === 'scale') {
    return `R_${op.row + 1} \\leftarrow ${ratToLatex(op.k)} R_${op.row + 1}`;
  }
  const k = rat(op.k.num, op.k.den);
  const absK = rat(Math.abs(k.num), k.den);
  const coeff = ratIsOne(absK) ? '' : ratToLatex(absK);
  const sign = k.num < 0 ? '-' : '+';
  return `R_${op.target + 1} \\leftarrow R_${op.target + 1} ${sign} ${coeff}R_${op.source + 1}`;
}

export interface RrefAnalysis {
  /** Leading non-zero column index per row (-1 if zero row), checking coefficient columns only */
  leadingCols: number[];
  isRef: boolean;
  isRref: boolean;
  pivotPositions: Array<[number, number]>;
}

/**
 * Checks REF and RREF strictly on the coefficient columns (0 .. coeffCols - 1).
 * For an augmented matrix [A | b], coeffCols = cols - 1.
 */
export function analyzeRref(matrix: Rational[][], coeffCols: number): RrefAnalysis {
  const rows = matrix.length;
  const leadingCols: number[] = [];

  for (let r = 0; r < rows; r++) {
    let lead = -1;
    for (let c = 0; c < coeffCols; c++) {
      if (!ratIsZero(matrix[r][c])) {
        lead = c;
        break;
      }
    }
    leadingCols.push(lead);
  }

  let isRef = true;
  let seenZeroRow = false;
  let prevLead = -1;
  const pivotPositions: Array<[number, number]> = [];

  for (let r = 0; r < rows; r++) {
    const lead = leadingCols[r];
    if (lead === -1) {
      seenZeroRow = true;
    } else {
      if (seenZeroRow) isRef = false;
      if (lead <= prevLead) isRef = false;
      prevLead = lead;
      pivotPositions.push([r, lead]);
    }
  }

  let isRref = isRef;
  if (isRref) {
    for (const [pr, pc] of pivotPositions) {
      if (!ratIsOne(matrix[pr][pc])) {
        isRref = false;
        break;
      }
      for (let r = 0; r < rows; r++) {
        if (r !== pr && !ratIsZero(matrix[r][pc])) {
          isRref = false;
          break;
        }
      }
      if (!isRref) break;
    }
  }

  return { leadingCols, isRef, isRref, pivotPositions };
}

/**
 * Computes the next canonical Gauss-Jordan elementary row operation toward RREF.
 */
export function suggestNextRowOp(matrix: Rational[][], coeffCols: number): RowOp | null {
  const rows = matrix.length;
  let pivotRow = 0;

  for (let col = 0; col < coeffCols && pivotRow < rows; col++) {
    // 1. Find a nonzero entry at or below pivotRow in this column
    let foundRow = -1;
    for (let r = pivotRow; r < rows; r++) {
      if (!ratIsZero(matrix[r][col])) {
        foundRow = r;
        break;
      }
    }
    if (foundRow === -1) continue;

    // Prefer a row that already has a 1 or -1 in this column if pivotRow is zero
    if (ratIsZero(matrix[pivotRow][col])) {
      let bestRow = foundRow;
      for (let r = pivotRow; r < rows; r++) {
        const v = rat(matrix[r][col].num, matrix[r][col].den);
        if (Math.abs(v.num) === 1 && v.den === 1) {
          bestRow = r;
          break;
        }
      }
      return { kind: 'swap', r1: pivotRow, r2: bestRow };
    }

    // 2. Scale pivot entry to 1 if not already 1
    if (!ratIsOne(matrix[pivotRow][col])) {
      const inv = ratDiv(rat(1), matrix[pivotRow][col]);
      return { kind: 'scale', row: pivotRow, k: inv };
    }

    // 3. Eliminate entries below the pivot first
    for (let r = pivotRow + 1; r < rows; r++) {
      if (!ratIsZero(matrix[r][col])) {
        return { kind: 'add', target: r, source: pivotRow, k: ratNeg(matrix[r][col]) };
      }
    }

    // 4. Eliminate entries above the pivot
    for (let r = 0; r < pivotRow; r++) {
      if (!ratIsZero(matrix[r][col])) {
        return { kind: 'add', target: r, source: pivotRow, k: ratNeg(matrix[r][col]) };
      }
    }

    pivotRow++;
  }

  return null;
}

export interface RrefProblem {
  id: string;
  difficulty: DrillDifficulty;
  initial: Rational[][];
  coeffCols: number;
  description: string;
}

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

/**
 * Generates an augmented matrix guaranteed to have a clean integer solution
 * (constructed backwards from RREF via small integer row operations).
 */
export function generateRrefProblem(difficulty: DrillDifficulty): RrefProblem {
  const id = `rref-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  if (difficulty === 'standard') {
    // 2x3 augmented matrix [A | b]
    const x = randInt(-3, 4);
    const y = randInt(-3, 4);
    let m: Rational[][] = [
      [rat(1), rat(0), rat(x)],
      [rat(0), rat(1), rat(y)],
    ];

    // Apply 3 clean scrambling operations
    const k1 = randNonZero(-3, 3);
    const k2 = randNonZero(-3, 3);
    const s1 = pick([1, 2, -1]);
    m = applyRowOp(m, { kind: 'add', target: 0, source: 1, k: rat(k1) });
    m = applyRowOp(m, { kind: 'add', target: 1, source: 0, k: rat(k2) });
    if (s1 !== 1) {
      m = applyRowOp(m, { kind: 'scale', row: 0, k: rat(s1) });
    }
    if (Math.random() < 0.5) {
      m = applyRowOp(m, { kind: 'swap', r1: 0, r2: 1 });
    }

    // Ensure it isn't already RREF
    if (analyzeRref(m, 2).isRref) {
      m = applyRowOp(m, { kind: 'add', target: 1, source: 0, k: rat(2) });
    }

    return {
      id,
      difficulty,
      initial: m,
      coeffCols: 2,
      description: 'Reduce this 2×3 augmented matrix to Reduced Row Echelon Form (RREF).',
    };
  }

  // Exam: 3x4 augmented matrix [A | b]
  const x = randInt(-3, 3);
  const y = randInt(-3, 3);
  const z = randInt(-3, 3);
  let m: Rational[][] = [
    [rat(1), rat(0), rat(0), rat(x)],
    [rat(0), rat(1), rat(0), rat(y)],
    [rat(0), rat(0), rat(1), rat(z)],
  ];

  // Build backwards cleanly while keeping entries reasonable in magnitude
  m = applyRowOp(m, { kind: 'add', target: 0, source: 2, k: rat(randNonZero(-2, 2)) });
  m = applyRowOp(m, { kind: 'add', target: 1, source: 2, k: rat(randNonZero(-2, 2)) });
  m = applyRowOp(m, { kind: 'add', target: 0, source: 1, k: rat(randNonZero(-2, 2)) });
  m = applyRowOp(m, { kind: 'add', target: 2, source: 0, k: rat(randNonZero(-2, 2)) });
  m = applyRowOp(m, { kind: 'add', target: 1, source: 0, k: rat(randNonZero(-2, 2)) });
  if (Math.random() < 0.45) {
    m = applyRowOp(m, { kind: 'swap', r1: 0, r2: pick([1, 2]) });
  }

  return {
    id,
    difficulty,
    initial: m,
    coeffCols: 3,
    description: 'Reduce this 3×4 augmented matrix to Reduced Row Echelon Form (RREF).',
  };
}

export function matricesEqual(a: Rational[][], b: Rational[][]): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    if (a[r].length !== b[r].length) return false;
    for (let c = 0; c < a[r].length; c++) {
      if (!ratEq(a[r][c], b[r][c])) return false;
    }
  }
  return true;
}
