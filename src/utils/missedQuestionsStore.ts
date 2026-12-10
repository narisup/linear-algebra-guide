import { useEffect, useState } from 'react';
import { MCQOption, MCQQuestion } from '../types/curriculum';

const MISSED_STORAGE_KEY = 'la_guide_missed_v2';
const LEGACY_MISSED_STORAGE_KEY = 'math1zc3_missed_questions_v1';
const MISSED_EVENT = 'la-guide-missed-updated';

export interface MissedQuestionEntry {
  question: MCQQuestion;
  missedAt: number;
  lastWrongChoice?: MCQOption['label'];
  contextLabel?: string;
  missCount: number;
}

function purgeLegacyMissedStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_MISSED_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getMissedQuestions(): MissedQuestionEntry[] {
  if (typeof window === 'undefined') return [];
  purgeLegacyMissedStorage();
  try {
    const raw = window.localStorage.getItem(MISSED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMissedQuestions(entries: MissedQuestionEntry[]): void {
  if (typeof window === 'undefined') return;
  purgeLegacyMissedStorage();
  try {
    window.localStorage.setItem(MISSED_STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event(MISSED_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function recordMissedQuestion(
  question: MCQQuestion,
  wrongChoice?: MCQOption['label'],
  contextLabel?: string
): void {
  const current = getMissedQuestions();
  const idx = current.findIndex((e) => e.question.id === question.id);
  if (idx >= 0) {
    const updated = [...current];
    updated[idx] = {
      ...updated[idx],
      question,
      missedAt: Date.now(),
      lastWrongChoice: wrongChoice ?? updated[idx].lastWrongChoice,
      contextLabel: contextLabel ?? updated[idx].contextLabel,
      missCount: (updated[idx].missCount || 1) + 1,
    };
    saveMissedQuestions(updated);
  } else {
    saveMissedQuestions([
      {
        question,
        missedAt: Date.now(),
        lastWrongChoice: wrongChoice,
        contextLabel,
        missCount: 1,
      },
      ...current,
    ]);
  }
}

export function removeMissedQuestion(questionId: string): void {
  const current = getMissedQuestions();
  saveMissedQuestions(current.filter((e) => e.question.id !== questionId));
}

export function clearAllMissedQuestions(): void {
  saveMissedQuestions([]);
}

export function useMissedQuestions(): MissedQuestionEntry[] {
  const [entries, setEntries] = useState<MissedQuestionEntry[]>(() => getMissedQuestions());

  useEffect(() => {
    const refresh = () => setEntries(getMissedQuestions());
    window.addEventListener(MISSED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(MISSED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return entries;
}
