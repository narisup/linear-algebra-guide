import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Layers, Sparkles } from 'lucide-react';
import { ActiveRoute, LectureData, UnitData } from '../types/curriculum';
import { ALL_LECTURES, UNITS } from '../data/curriculum';
import { UNIT_ACCENTS } from '../utils/accentStyles';
import { VisualizerRegistry } from '../visualizers/VisualizerRegistry';
import { StageProgressBar, LectureStageIndex } from './StageProgressBar';
import { FormalTheoryPanel } from './FormalTheoryPanel';
import { WhiteboardWalkthrough } from './WhiteboardWalkthrough';
import { LabChallengesPanel } from './LabChallengesPanel';
import { MCQWidget } from './MCQWidget';
import { RichMath } from './MathTex';

interface LectureViewProps {
  unit: UnitData;
  lecture: LectureData;
  onNavigate: (route: ActiveRoute) => void;
}

const STAGE_NEXT_LABELS: Record<LectureStageIndex, string> = {
  0: 'Next: Stage 2 — Formal Definitions & Exam Radar',
  1: 'Next: Stage 3 — Guided Foundational Example #1',
  2: 'Next: Stage 4 — Midterm-Caliber Problem #2',
  3: 'Next: Stage 5 — Unlock Interactive Lab & MCQs',
  4: '',
};

export const LectureView: React.FC<LectureViewProps> = ({ unit, lecture, onNavigate }) => {
  const [activeStage, setActiveStage] = useState<LectureStageIndex>(0);
  const [visitedStages, setVisitedStages] = useState<Set<number>>(() => new Set([0]));
  const [showAllStages, setShowAllStages] = useState(false);

  const acc = UNIT_ACCENTS[unit.accent];

  useEffect(() => {
    setActiveStage(0);
    setVisitedStages(new Set([0]));
    setShowAllStages(false);
  }, [lecture.id]);

  const goToStage = (stage: LectureStageIndex) => {
    setShowAllStages(false);
    setActiveStage(stage);
    setVisitedStages((prev) => {
      const next = new Set(prev);
      next.add(stage);
      return next;
    });
    const mainEl = document.querySelector('main');
    if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const globalIdx = ALL_LECTURES.findIndex((l) => l.id === lecture.id);
  const prevLecture = globalIdx > 0 ? ALL_LECTURES[globalIdx - 1] : null;
  const lecIdxInUnit = unit.lectures.findIndex((l) => l.id === lecture.id);
  const isLastInUnit = lecIdxInUnit === unit.lectures.length - 1;
  const nextLecture =
    !isLastInUnit && globalIdx < ALL_LECTURES.length - 1 ? ALL_LECTURES[globalIdx + 1] : null;
  const nextUnit = UNITS.find((u) => u.number === unit.number + 1) ?? null;

  const isVisible = (idx: LectureStageIndex) => showAllStages || activeStage === idx;

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      {/* Compact Uncluttered Header */}
      <header className="px-1">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${acc.dot}`} />
            <span className={`font-bold uppercase tracking-wider ${acc.text}`}>
              Unit {unit.number} · {lecture.numberLabel} ({lecture.sectionRef})
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">{lecture.referencePdf}</span>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {lecture.title}
        </h1>
        <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-slate-300">
          <RichMath text={lecture.bigIdea} inline />
        </p>
      </header>

      {/* 5-Stage Progress Bar */}
      <StageProgressBar
        activeStage={activeStage}
        visitedStages={visitedStages}
        showAllStages={showAllStages}
        accent={unit.accent}
        onSelectStage={goToStage}
        onToggleShowAll={() => setShowAllStages((v) => !v)}
      />

      {/* STAGE 1: The Hook & Geometric Intuition (2-Column Sticky Layout) */}
      {isVisible(0) && (
        <section className="rounded-2xl border border-slate-800/80 bg-whiteboard-panel p-6 shadow-xl">
          <div className="mb-5 flex items-center gap-3 border-b border-slate-800/80 pb-4">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${acc.badge}`}>
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-widest ${acc.text}`}>
                Stage 1 · The Hook &amp; Geometric Intuition
              </span>
              <h2 className="text-lg font-bold text-white">Why Does This Exist?</h2>
            </div>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Left Column (5 cols): Question, Narrative, Mental Anchor */}
            <div className="space-y-5 lg:col-span-5">
              <div className={`rounded-xl border border-slate-800/80 border-l-2 ${acc.borderLeftAccent} bg-slate-900/80 p-5 text-base font-medium text-white`}>
                <RichMath text={lecture.stage1Hook.question} />
              </div>

              <div className="text-sm leading-relaxed text-slate-200">
                <RichMath text={lecture.stage1Hook.narrative} />
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 text-sm text-slate-200">
                <Sparkles className={`mt-0.5 h-4 w-4 shrink-0 ${acc.text}`} />
                <div>
                  <span className={`mr-1.5 font-bold ${acc.text}`}>Mental Anchor:</span>
                  <RichMath text={lecture.stage1Hook.takeaway} inline />
                </div>
              </div>
            </div>

            {/* Right Sticky Column (7 cols): Live Read-Only Visual */}
            <div className="space-y-3 lg:sticky lg:top-[5.25rem] lg:col-span-7">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className={`font-semibold ${acc.text}`}>Guided Visual Intuition</span>
                <span>Sliders unlock in Stage 5</span>
              </div>

              <VisualizerRegistry
                key={`hook-${lecture.id}`}
                visualizerId={lecture.visualizerId}
                mode="hook"
                unitAccent={unit.accent}
              />

              <p className="px-1 text-xs leading-relaxed text-slate-400">
                <RichMath text={lecture.stage1Hook.visualCaption} inline />
              </p>
            </div>
          </div>
        </section>
      )}

      {/* STAGE 2: Formal Definitions, Theorems & Exam Radar */}
      {isVisible(1) && <FormalTheoryPanel theory={lecture.stage2Theory} accent={unit.accent} />}

      {/* STAGE 3: Whiteboard Walkthrough #1 — Synced 2-Column Sticky Layout */}
      {isVisible(2) && (
        <WhiteboardWalkthrough
          key={`wt1-${lecture.id}`}
          stageLabel="Stage 3 · Foundational Walkthrough #1"
          accent={unit.accent}
          data={lecture.stage3Walkthrough1}
          syncedVisualizerId={lecture.visualizerId}
          walkthroughVariant={1}
        />
      )}

      {/* STAGE 4: Whiteboard Walkthrough #2 — Midterm-Caliber 2-Column Sticky Layout */}
      {isVisible(3) && (
        <WhiteboardWalkthrough
          key={`wt2-${lecture.id}`}
          stageLabel="Stage 4 · Midterm-Caliber Problem #2"
          accent={unit.accent}
          data={lecture.stage4Walkthrough2}
          syncedVisualizerId={lecture.visualizerId}
          walkthroughVariant={2}
        />
      )}

      {/* STAGE 5: Unlocked Interactive Lab + Quick-Recall Check */}
      {isVisible(4) && (
        <section className="space-y-6">
          <LabChallengesPanel key={`lab-${lecture.id}`} lab={lecture.stage5Lab} accent={unit.accent} />

          <VisualizerRegistry
            key={`sandbox-${lecture.id}`}
            visualizerId={lecture.visualizerId}
            mode="sandbox"
            unitAccent={unit.accent}
          />

          <div className="rounded-2xl border border-slate-800/80 bg-whiteboard-panel p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-800/80 pb-3.5">
              <div>
                <span className={`text-[11px] font-bold uppercase tracking-widest ${acc.text}`}>
                  Stage 5 · Mastery Check
                </span>
                <h2 className="text-lg font-bold text-white">
                  Quick-Recall Textbook &amp; Exam Checkpoints
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {lecture.quickRecall.length} MCQs
              </span>
            </div>
            <div className="space-y-4">
              {lecture.quickRecall.map((q, idx) => (
                <MCQWidget key={q.id} question={q} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stage-to-Stage & Lecture-to-Lecture Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {!showAllStages && activeStage > 0 ? (
          <button
            type="button"
            onClick={() => goToStage((activeStage - 1) as LectureStageIndex)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Stage {activeStage}</span>
          </button>
        ) : prevLecture ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: prevLecture.id })}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              Prev: {prevLecture.numberLabel} — {prevLecture.title}
            </span>
          </button>
        ) : (
          <div />
        )}

        {!showAllStages && activeStage < 4 ? (
          <button
            type="button"
            onClick={() => goToStage((activeStage + 1) as LectureStageIndex)}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-bold shadow-lg transition ${acc.buttonPrimary}`}
          >
            <span>{STAGE_NEXT_LABELS[activeStage]}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : isLastInUnit ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'summary', unitId: unit.id })}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-bold transition ${acc.buttonPrimary}`}
          >
            <Layers className="h-4 w-4" />
            <span>Next: Unit {unit.number} Summary &amp; Multi-Concept MCQs</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : nextLecture ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: nextLecture.id })}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-bold transition ${acc.buttonPrimary}`}
          >
            <span>
              Next: {nextLecture.numberLabel} — {nextLecture.title}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : nextUnit ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: nextUnit.lectures[0].id })}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-bold transition ${acc.buttonPrimary}`}
          >
            <span>Start Unit {nextUnit.number}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
