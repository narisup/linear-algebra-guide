import { MCQQuestion } from '../types/curriculum';
import { UNITS } from './curriculum';
import { MIDTERM_QUESTIONS } from './midterm';
import { FINAL_EXAM_QUESTIONS } from './finalExamBank';

export interface PracticePoolItem extends MCQQuestion {
  unitId: string;
}

const LEGACY_UNIT_BY_ID: Record<string, string> = {
  'unit-1': 'unit-6-eigen',
  'unit-2': 'topic-complex',
  'unit-3': 'unit-3-vectors',
  'unit-4': 'unit-4-spaces',
  'unit-pre-1': 'unit-1-matrices',
  'unit-post-1': 'unit-4-spaces',
  'unit-post-2': 'unit-5-basis',
};

const SPECIFIC_QUESTION_UNIT: Record<string, string> = {
  // Unit 1 & Unit 2 questions
  'fin-b1-1': 'unit-1-matrices',
  'fin-b1-2': 'unit-1-matrices',
  'fin-b1-3': 'unit-1-matrices',
  'fin-b1-6': 'unit-1-matrices',
  'fin-b1-4': 'unit-2-determinants',
  'fin-b1-5': 'unit-2-determinants',
  'sum-pre-2': 'unit-2-determinants',
  'sum-pre-6': 'unit-2-determinants',
  // Units 4, 5 & Special Topic Cryptography
  'fin-b3-1': 'unit-4-spaces',
  'fin-b3-2': 'unit-4-spaces',
  'fin-b3-3': 'unit-4-spaces',
  'fin-b3-4': 'unit-4-spaces',
  'fin-b3-5': 'unit-5-basis',
  'fin-b3-6': 'unit-5-basis',
  'fin-b3-7': 'unit-5-basis',
  'fin-b3-8': 'unit-5-basis',
  'fin-b3-9': 'unit-5-basis',
  'fin-b3-10': 'unit-5-basis',
  'fin-b3-11': 'unit-5-basis',
  'fin-b3-12': 'unit-5-basis',
  'fin-b3-13': 'unit-5-basis',
  'fin-b3-14': 'topic-crypto',
  'fin-b3-15': 'topic-crypto',
  'sum-post-4': 'topic-crypto',
};

function resolveUnitId(q: MCQQuestion, fallbackUnitId?: string): string {
  if (SPECIFIC_QUESTION_UNIT[q.id]) return SPECIFIC_QUESTION_UNIT[q.id];
  if (fallbackUnitId) return fallbackUnitId;
  if (q.unitId && UNITS.some((u) => u.id === q.unitId)) return q.unitId;
  if (q.unitId && LEGACY_UNIT_BY_ID[q.unitId]) return LEGACY_UNIT_BY_ID[q.unitId];
  return 'unit-1-matrices';
}

function buildMasterPool(): PracticePoolItem[] {
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const items: PracticePoolItem[] = [];

  const pushQuestion = (q: MCQQuestion, fallbackUnitId?: string) => {
    const promptKey = q.prompt.replace(/\s+/g, ' ').trim();
    if (seenIds.has(q.id) || seenPrompts.has(promptKey)) return;
    seenIds.add(q.id);
    seenPrompts.add(promptKey);
    const resolvedUnitId = resolveUnitId(q, fallbackUnitId);
    items.push({
      ...q,
      unitId: resolvedUnitId,
    });
  };

  for (const unit of UNITS) {
    for (const lec of unit.lectures) {
      for (const q of lec.quickRecall) {
        pushQuestion(q, unit.id);
      }
    }
    for (const q of unit.summary.mcqs) {
      pushQuestion(q, unit.id);
    }
  }

  for (const q of FINAL_EXAM_QUESTIONS) {
    pushQuestion(q);
  }

  for (const q of MIDTERM_QUESTIONS) {
    pushQuestion(q);
  }

  return items;
}

export const MASTER_PRACTICE_POOL: PracticePoolItem[] = buildMasterPool();

export function getQuestionCountByUnit(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const u of UNITS) counts[u.id] = 0;
  for (const item of MASTER_PRACTICE_POOL) {
    counts[item.unitId] = (counts[item.unitId] ?? 0) + 1;
  }
  return counts;
}

export function getQuestionsByUnitIds(unitIds: string[]): PracticePoolItem[] {
  const set = new Set(unitIds);
  return MASTER_PRACTICE_POOL.filter((q) => set.has(q.unitId));
}

function shuffleCopy<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function samplePracticeQuestions(
  unitIds: string[],
  limit: number | 'all'
): PracticePoolItem[] {
  const matching = getQuestionsByUnitIds(unitIds);
  if (matching.length === 0) return [];
  if (limit === 'all' || limit >= matching.length) {
    return shuffleCopy(matching);
  }

  // Round-robin stratified sample across selected units so no unit dominates
  const buckets = new Map<string, PracticePoolItem[]>();
  for (const uid of unitIds) {
    const sub = shuffleCopy(matching.filter((q) => q.unitId === uid));
    if (sub.length > 0) buckets.set(uid, sub);
  }

  const selected: PracticePoolItem[] = [];
  let cursor = 0;
  const activeUids = [...buckets.keys()];

  while (selected.length < limit && activeUids.length > 0) {
    const uid = activeUids[cursor % activeUids.length];
    const bucket = buckets.get(uid);
    if (bucket && bucket.length > 0) {
      const next = bucket.pop();
      if (next) selected.push(next);
      if (bucket.length === 0) {
        activeUids.splice(cursor % activeUids.length, 1);
        continue;
      }
      cursor++;
    } else {
      activeUids.splice(cursor % activeUids.length, 1);
    }
  }

  return shuffleCopy(selected);
}
