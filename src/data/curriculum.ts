import { LectureData, UnitData } from '../types/curriculum';
import { UNIT_1 } from './unit1';
import { UNIT_2 } from './unit2';
import { UNIT_3 } from './unit3';
import { UNIT_4 } from './unit4';
import { MIDTERM_QUESTIONS } from './midterm';

export const UNITS: UnitData[] = [UNIT_1, UNIT_2, UNIT_3, UNIT_4];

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
