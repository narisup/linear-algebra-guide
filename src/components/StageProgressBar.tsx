import React from 'react';
import { BookOpen, Check, Compass, FlaskConical, ListOrdered, PenTool, Sparkles } from 'lucide-react';
import { AccentColor } from '../types/curriculum';
import { UNIT_ACCENTS } from '../utils/accentStyles';

export type LectureStageIndex = 0 | 1 | 2 | 3 | 4;

interface StageProgressBarProps {
  activeStage: LectureStageIndex;
  visitedStages: Set<number>;
  showAllStages: boolean;
  accent: AccentColor;
  onSelectStage: (stage: LectureStageIndex) => void;
  onToggleShowAll: () => void;
}

const STAGE_META = [
  { idx: 0 as LectureStageIndex, short: '1. The Hook', sub: 'Intuition', icon: Compass },
  { idx: 1 as LectureStageIndex, short: '2. Theory', sub: 'Defs & Radar', icon: BookOpen },
  { idx: 2 as LectureStageIndex, short: '3. Example #1', sub: 'Foundational', icon: PenTool },
  { idx: 3 as LectureStageIndex, short: '4. Example #2', sub: 'Midterm Level', icon: Sparkles },
  { idx: 4 as LectureStageIndex, short: '5. Lab & Quiz', sub: 'Sandbox & MCQs', icon: FlaskConical },
];

export const StageProgressBar: React.FC<StageProgressBarProps> = ({
  activeStage,
  visitedStages,
  showAllStages,
  accent,
  onSelectStage,
  onToggleShowAll,
}) => {
  const acc = UNIT_ACCENTS[accent];

  return (
    <div className="sticky top-0 z-20 rounded-2xl border border-slate-800/80 bg-[#080c13]/92 px-3 py-2.5 shadow-xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-5">
          {STAGE_META.map((s) => {
            const Icon = s.icon;
            const isActive = !showAllStages && activeStage === s.idx;
            const isVisited = visitedStages.has(s.idx) && !isActive;

            return (
              <button
                key={s.idx}
                type="button"
                onClick={() => onSelectStage(s.idx)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                  isActive
                    ? acc.activeStage
                    : isVisited
                    ? 'border-slate-800 bg-slate-900/75 text-slate-200 hover:border-slate-700'
                    : 'border-slate-800/60 bg-slate-900/35 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                    isActive
                      ? 'border-current bg-white/10'
                      : isVisited
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400'
                  }`}
                >
                  {isVisited ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-bold leading-tight">{s.short}</div>
                  <div className="hidden truncate text-[10px] opacity-70 xl:block">{s.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleShowAll}
          title="Switch between focused 5-stage view and full-page scroll view"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold transition ${
            showAllStages
              ? acc.activePill
              : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
          }`}
        >
          <ListOrdered className="h-3.5 w-3.5" />
          <span>{showAllStages ? 'Guided Mode' : 'View All'}</span>
        </button>
      </div>
    </div>
  );
};
