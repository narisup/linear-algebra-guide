import { LectureData, MCQQuestion, UnitData } from '../types/curriculum';
import { UNIT_1_MATRICES } from './unit1SystemsMatrices';
import { UNIT_2_DETERMINANTS } from './unit2Determinants';
import { UNIT_1 } from './unit1';
import { UNIT_2 } from './unit2';
import { UNIT_3 } from './unit3';
import { UNIT_4 } from './unit4';
import { UNIT_POST_1 } from './unitPost1';
import { UNIT_POST_2 } from './unitPost2';
import { MIDTERM_QUESTIONS } from './midterm';
import { FINAL_EXAM_QUESTIONS } from './finalExamBank';

const RAW_LECTURE_MAP: Record<string, LectureData> = {};
for (const unit of [
  UNIT_1_MATRICES,
  UNIT_2_DETERMINANTS,
  UNIT_1,
  UNIT_2,
  UNIT_3,
  UNIT_4,
  UNIT_POST_1,
  UNIT_POST_2,
]) {
  for (const lec of unit.lectures) {
    RAW_LECTURE_MAP[lec.id] = lec;
  }
}

function mapLesson(
  rawId: string,
  unitId: string,
  sectionCode: string,
  antonRef: string,
  titleOverride?: string
): LectureData {
  const src = RAW_LECTURE_MAP[rawId];
  return {
    ...src,
    unitId,
    numberLabel: sectionCode,
    sectionRef: sectionCode,
    antonSectionRef: antonRef,
    title: titleOverride ?? src.title,
  };
}

function pickMcqs(list: MCQQuestion[], ids: string[]): MCQQuestion[] {
  const byId = new Map(list.map((q) => [q.id, q]));
  return ids.map((id) => byId.get(id)).filter((q): q is MCQQuestion => Boolean(q));
}

export const UNITS: UnitData[] = [
  UNIT_1_MATRICES,
  {
    ...UNIT_2_DETERMINANTS,
    summary: {
      ...UNIT_2_DETERMINANTS.summary,
      mcqs: [
        ...UNIT_2_DETERMINANTS.summary.mcqs,
        ...pickMcqs(FINAL_EXAM_QUESTIONS, ['fin-b1-5']),
      ],
    },
  },
  {
    id: 'unit-3-vectors',
    unitCategory: 'core',
    unitCode: 'Unit 3',
    number: 3,
    title: 'Vectors & Geometry in ℝⁿ',
    shortTitle: 'Vectors & Geometry in ℝⁿ',
    overviewDescription:
      'Euclidean norms, dot products, orthogonal projections, lines, planes, and cross products.',
    sections: '3.1–3.3',
    accent: 'amber',
    lectures: [
      mapLesson(
        'lec-23',
        'unit-3-vectors',
        '3.1',
        'Anton 11th ed. §3.1–3.2',
        'Euclidean n-Space, Norms & Dot Product'
      ),
      mapLesson(
        'lec-24',
        'unit-3-vectors',
        '3.2',
        'Anton 11th ed. §3.3–3.4',
        'Lines, Planes & Orthogonal Projections'
      ),
      mapLesson(
        'lec-25',
        'unit-3-vectors',
        '3.3',
        'Anton 11th ed. §3.5',
        'Cross Product & Scalar Triple Product'
      ),
    ],
    summary: {
      ...UNIT_3.summary,
      unitId: 'unit-3-vectors',
      title: 'Unit 3 Summary: Vectors & Geometry in ℝⁿ',
      subtitle: 'Dot products, orthogonal projections, planes, and cross-product area and volume geometry.',
    },
  },
  {
    id: 'unit-4-spaces',
    unitCategory: 'core',
    unitCode: 'Unit 4',
    number: 4,
    title: 'Vector Spaces & Linear Structure',
    shortTitle: 'Vector Spaces & Linear Structure',
    overviewDescription:
      'Vector space axioms, subspace closure tests, spanning sets, and linear independence.',
    sections: '4.1–4.4',
    accent: 'amber',
    lectures: [
      mapLesson(
        'lec-26',
        'unit-4-spaces',
        '4.1',
        'Anton 11th ed. §4.1',
        'Real Vector Spaces & the 10 Axioms'
      ),
      mapLesson(
        'lec-27',
        'unit-4-spaces',
        '4.2',
        'Anton 11th ed. §4.2',
        'Subspaces & the 3-Step Closure Test'
      ),
      mapLesson(
        'lec-post-1',
        'unit-4-spaces',
        '4.3',
        'Anton 11th ed. §4.2',
        'Spanning Sets & Linear Combinations'
      ),
      mapLesson(
        'lec-post-2',
        'unit-4-spaces',
        '4.4',
        'Anton 11th ed. §4.3',
        'Linear Independence & Dependence'
      ),
    ],
    summary: {
      unitId: 'unit-4-spaces',
      title: 'Unit 4 Summary: Vector Spaces & Linear Structure',
      subtitle: 'Vector space axioms, subspace closure tests, spanning sets, and linear independence.',
      cheatSheet: [...UNIT_4.summary.cheatSheet, UNIT_POST_2.summary.cheatSheet[0]],
      mcqs: [
        ...UNIT_4.summary.mcqs,
        ...pickMcqs(FINAL_EXAM_QUESTIONS, ['fin-b3-1', 'fin-b3-3']),
      ],
    },
  },
  {
    id: 'unit-5-basis',
    unitCategory: 'core',
    unitCode: 'Unit 5',
    number: 5,
    title: 'Basis, Dimension & Orthogonality',
    shortTitle: 'Basis, Dimension & Orthogonality',
    overviewDescription:
      'Coordinates relative to a basis, dimension theorems, row/column/null spaces, and Gram–Schmidt orthogonalization.',
    sections: '5.1–5.4',
    accent: 'amber',
    lectures: [
      mapLesson(
        'lec-post-3',
        'unit-5-basis',
        '5.1',
        'Anton 11th ed. §4.4',
        'Coordinates & Basis Representation'
      ),
      mapLesson(
        'lec-post-5',
        'unit-5-basis',
        '5.2',
        'Anton 11th ed. §4.5',
        'Dimension & Fundamental Basis Theorems'
      ),
      mapLesson(
        'lec-post-6',
        'unit-5-basis',
        '5.3',
        'Anton 11th ed. §4.7',
        'Row Space, Column Space & Null Space'
      ),
      mapLesson(
        'lec-post-4',
        'unit-5-basis',
        '5.4',
        'Anton 11th ed. §6.3',
        'Orthogonal Bases & Gram–Schmidt Process'
      ),
    ],
    summary: {
      unitId: 'unit-5-basis',
      title: 'Unit 5 Summary: Basis, Dimension & Orthogonality',
      subtitle: 'Ordered coordinates, dimension theorems, fundamental matrix spaces, and Gram–Schmidt orthogonalization.',
      cheatSheet: [
        UNIT_POST_2.summary.cheatSheet[1],
        UNIT_POST_2.summary.cheatSheet[3],
        UNIT_POST_2.summary.cheatSheet[2],
      ],
      mcqs: pickMcqs(UNIT_POST_2.summary.mcqs, [
        'sum-post-1',
        'sum-post-2',
        'sum-post-3',
        'sum-post-5',
        'sum-post-6',
      ]),
    },
  },
  {
    id: 'unit-6-eigen',
    unitCategory: 'core',
    unitCode: 'Unit 6',
    number: 6,
    title: 'Eigenvalues & Diagonalization',
    shortTitle: 'Eigenvalues & Diagonalization',
    overviewDescription:
      'Eigenvalues, eigenspaces, diagonalization, matrix powers, and Markov chains.',
    sections: '6.1–6.3',
    accent: 'amber',
    lectures: [
      mapLesson(
        'lec-14-15',
        'unit-6-eigen',
        '6.1',
        'Anton 11th ed. §5.1',
        'Eigenvalues & Eigenvectors'
      ),
      mapLesson(
        'lec-16',
        'unit-6-eigen',
        '6.2',
        'Anton 11th ed. §5.2',
        'Diagonalization'
      ),
      mapLesson(
        'lec-17-18',
        'unit-6-eigen',
        '6.3',
        'Anton 11th ed. §5.5',
        'Dynamical Systems & Markov Chains'
      ),
    ],
    summary: {
      ...UNIT_1.summary,
      unitId: 'unit-6-eigen',
      title: 'Unit 6 Summary: Eigenvalues & Diagonalization',
      subtitle: 'Characteristic polynomials, diagonalization powers, and long-term Markov steady states.',
    },
  },
  {
    id: 'topic-complex',
    unitCategory: 'special',
    unitCode: 'Special Topic',
    number: 7,
    title: 'Complex Numbers',
    shortTitle: 'Complex Numbers',
    overviewDescription:
      'The complex plane, conjugates, modulus, polar form, De Moivre’s theorem, and n-th roots.',
    sections: 'A.1–A.2',
    accent: 'amber',
    lectures: [
      mapLesson(
        'lec-19-20',
        'topic-complex',
        'A.1',
        'Anton 11th ed. §10.1–10.2',
        'Complex Plane, Conjugates & Operations'
      ),
      mapLesson(
        'lec-21-22',
        'topic-complex',
        'A.2',
        'Anton 11th ed. §10.3',
        "Polar Form, De Moivre's Theorem & Complex Roots"
      ),
    ],
    summary: {
      ...UNIT_2.summary,
      unitId: 'topic-complex',
      title: 'Special Topic Summary: Complex Numbers',
      subtitle: 'Argand plane geometry, complex conjugates, exponential form, De Moivre powers, and roots.',
    },
  },
  {
    id: 'topic-crypto',
    unitCategory: 'special',
    unitCode: 'Special Topic',
    number: 8,
    title: 'Cryptography',
    shortTitle: 'Cryptography',
    overviewDescription:
      'Modular matrix arithmetic mod 26, key invertibility, Hill cipher encryption, and known-plaintext recovery.',
    sections: 'B.1',
    accent: 'amber',
    lectures: [
      mapLesson(
        'lec-post-7',
        'topic-crypto',
        'B.1',
        'Anton 11th ed. §10.14',
        'Hill Cipher Encryption & Decryption'
      ),
    ],
    summary: {
      unitId: 'topic-crypto',
      title: 'Special Topic Summary: Cryptography',
      subtitle: 'Modular matrix arithmetic, invertibility modulo 26, Hill cipher encoding, and known-plaintext recovery.',
      cheatSheet: [UNIT_POST_2.summary.cheatSheet[4]],
      mcqs: [
        ...pickMcqs(UNIT_POST_2.summary.mcqs, ['sum-post-4']),
        ...pickMcqs(FINAL_EXAM_QUESTIONS, ['fin-b3-14', 'fin-b3-15']),
      ],
    },
  },
];

export const CORE_UNITS: UnitData[] = UNITS.filter((u) => u.unitCategory === 'core');
export const SPECIAL_TOPIC_UNITS: UnitData[] = UNITS.filter((u) => u.unitCategory === 'special');
export const ALL_LECTURES: LectureData[] = UNITS.flatMap((u) => u.lectures);

export { MIDTERM_QUESTIONS };

export function findLecture(lectureId: string): { unit: UnitData; lecture: LectureData } | null {
  for (const unit of UNITS) {
    const lecture = unit.lectures.find((l) => l.id === lectureId);
    if (lecture) return { unit, lecture };
  }
  return null;
}

export function findUnit(unitId: string): UnitData | null {
  return UNITS.find((u) => u.id === unitId) ?? null;
}

export interface SearchMatch {
  unit: UnitData;
  lecture: LectureData;
  matchedTerm?: string;
}

export function searchCurriculum(query: string): SearchMatch[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const results: SearchMatch[] = [];

  for (const unit of UNITS) {
    for (const lec of unit.lectures) {
      const searchableChunks = [
        lec.title,
        lec.numberLabel,
        lec.antonSectionRef ?? '',
        unit.title,
        lec.bigIdea,
        ...lec.quickFormulas.map((f) => f.label),
        ...lec.stage2Theory.items.map((it) => it.title),
      ];
      const joined = searchableChunks.join(' ').toLowerCase();
      if (tokens.every((t) => joined.includes(t))) {
        const hitLabel =
          lec.quickFormulas.find((f) => f.label.toLowerCase().includes(tokens[0]))?.label ??
          lec.stage2Theory.items.find((it) => it.title.toLowerCase().includes(tokens[0]))?.title;
        results.push({
          unit,
          lecture: lec,
          matchedTerm: hitLabel,
        });
      }
    }
  }
  return results;
}
