import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  KeyRound,
  Layers,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import {
  ActiveRoute,
  LectureData,
  MCQQuestion,
  UnitData,
} from '../types/curriculum';
import { ALL_LECTURES, UNITS } from '../data/curriculum';
import { PROGRESS_RESET_EVENT, useSettings } from '../settings/settingsContext';
import { generatePracticeMCQ, getEffectiveApiKey } from '../services/geminiService';
import { isThemedVisualizer, VisualizerRegistry } from '../visualizers/VisualizerRegistry';
import { StageProgressBar, LectureStageIndex } from './StageProgressBar';
import { ExamRadarPanel, FormalTheoryPanel } from './FormalTheoryPanel';
import { WhiteboardWalkthrough } from './WhiteboardWalkthrough';
import { LabChallengesPanel } from './LabChallengesPanel';
import { PinnedFormulasCard } from './PinnedFormulasCard';
import { AskProfDrawer } from './AskProfDrawer';
import { MCQWidget } from './MCQWidget';
import { RichMath } from './MathTex';

interface LectureViewProps {
  unit: UnitData;
  lecture: LectureData;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSettings: () => void;
}

const NEXT_STAGE_LABELS: Record<LectureStageIndex, string> = {
  0: 'Next: Concepts & Definitions',
  1: 'Next: Example 1',
  2: 'Next: Example 2 & Traps',
  3: 'Next: Lab & Practice',
  4: '',
};

const STAGE_CONTEXT_NAMES: Record<LectureStageIndex, string> = {
  0: 'Intro',
  1: 'Concepts',
  2: 'Example 1',
  3: 'Example 2 & Traps',
  4: 'Lab & Practice',
};

function loadSavedAIQuestions(storageKey: string): MCQQuestion[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const LectureView: React.FC<LectureViewProps> = ({
  unit,
  lecture,
  onNavigate,
  onOpenSettings,
}) => {
  const { settings } = useSettings();
  const [activeStage, setActiveStage] = useState<LectureStageIndex>(0);
  const [visitedStages, setVisitedStages] = useState<Set<number>>(() => new Set([0]));
  const [showAllStages, setShowAllStages] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [profDrawerOpen, setProfDrawerOpen] = useState(false);
  const [wt1Step, setWt1Step] = useState(0);
  const [wt2Step, setWt2Step] = useState(0);

  const aiStorageKey = `linalg_ai_qr_${lecture.id}`;
  const [aiQuestions, setAiQuestions] = useState<MCQQuestion[]>(() =>
    loadSavedAIQuestions(aiStorageKey)
  );
  const [generatingQ, setGeneratingQ] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    setActiveStage(0);
    setVisitedStages(new Set([0]));
    setShowAllStages(false);
    setWt1Step(0);
    setWt2Step(0);
    setGenError(null);
    setProfDrawerOpen(false);
    setAiQuestions(loadSavedAIQuestions(`linalg_ai_qr_${lecture.id}`));
  }, [lecture.id]);

  useEffect(() => {
    const onReset = () => {
      setAiQuestions([]);
      setVisitedStages(new Set([0]));
    };
    window.addEventListener(PROGRESS_RESET_EVENT, onReset);
    return () => window.removeEventListener(PROGRESS_RESET_EVENT, onReset);
  }, []);

  useEffect(() => {
    if (!settings.aiEnabled) {
      setProfDrawerOpen(false);
    }
  }, [settings.aiEnabled]);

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

  // Keyboard shortcuts: ← / → step worked examples in Stages 3 & 4; [ / ] switch lesson stages
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || profDrawerOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === '[' && !showAllStages && activeStage > 0) {
        e.preventDefault();
        goToStage((activeStage - 1) as LectureStageIndex);
        return;
      }
      if (e.key === ']' && !showAllStages && activeStage < 4) {
        e.preventDefault();
        goToStage((activeStage + 1) as LectureStageIndex);
        return;
      }

      if (!showAllStages && (activeStage === 2 || activeStage === 3)) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (activeStage === 2) {
            setWt1Step((s) => Math.max(0, s - 1));
          } else {
            setWt2Step((s) => Math.max(0, s - 1));
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (activeStage === 2) {
            const maxIdx = Math.max(0, lecture.stage3Walkthrough1.steps.length - 1);
            setWt1Step((s) => Math.min(maxIdx, s + 1));
          } else {
            const maxIdx = Math.max(0, lecture.stage4Walkthrough2.steps.length - 1);
            setWt2Step((s) => Math.min(maxIdx, s + 1));
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStage, showAllStages, profDrawerOpen, lecture.stage3Walkthrough1.steps.length, lecture.stage4Walkthrough2.steps.length]);

  const handleGenerateQuestion = async () => {
    if (generatingQ || !settings.aiEnabled) return;
    if (!getEffectiveApiKey()) {
      setGenError('MISSING_API_KEY');
      return;
    }
    setGenError(null);
    setGeneratingQ(true);
    try {
      const allCurrent = [...lecture.quickRecall, ...aiQuestions];
      const fresh = await generatePracticeMCQ({
        unitId: unit.id,
        unitNumber: unit.number,
        scopeTitle: `${lecture.numberLabel}: ${lecture.title}`,
        sectionRef: lecture.sectionRef,
        formulas: lecture.quickFormulas.map((f) => `${f.label}: ${f.math}`),
        existingPrompts: allCurrent.map((q) => q.prompt),
      });
      const updated = [...aiQuestions, fresh];
      setAiQuestions(updated);
      try {
        window.localStorage.setItem(aiStorageKey, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Failed to generate question.');
    } finally {
      setGeneratingQ(false);
    }
  };

  const globalIdx = ALL_LECTURES.findIndex((l) => l.id === lecture.id);
  const prevLecture = globalIdx > 0 ? ALL_LECTURES[globalIdx - 1] : null;
  const lecIdxInUnit = unit.lectures.findIndex((l) => l.id === lecture.id);
  const isLastInUnit = lecIdxInUnit === unit.lectures.length - 1;
  const nextLecture =
    !isLastInUnit && globalIdx < ALL_LECTURES.length - 1 ? ALL_LECTURES[globalIdx + 1] : null;
  const currentUnitIdx = UNITS.findIndex((u) => u.id === unit.id);
  const nextUnit =
    currentUnitIdx >= 0 && currentUnitIdx < UNITS.length - 1 ? UNITS[currentUnitIdx + 1] : null;

  const isVisible = (idx: LectureStageIndex) => showAllStages || activeStage === idx;
  const combinedQuestions = settings.aiEnabled
    ? [...lecture.quickRecall, ...aiQuestions]
    : lecture.quickRecall;

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-28">
      {/* Clean Editorial Lesson Header */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-mono font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              {unit.unitCode ?? `Unit ${unit.number}`} · {lecture.numberLabel}
            </span>
          </div>
          {settings.showTextbookRefs && (
            <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {lecture.antonSectionRef ? `${lecture.antonSectionRef} · ` : ''}
              {lecture.referencePdf}
            </span>
          )}
        </div>

        <h1
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
          style={{ color: 'var(--text-primary)' }}
        >
          {lecture.title}
        </h1>
        <p className="lesson-prose max-w-4xl" style={{ color: 'var(--text-secondary)' }}>
          <RichMath text={lecture.bigIdea} inline />
        </p>
      </header>

      {/* Slim Single-Line Underline Stage Bar */}
      <StageProgressBar
        activeStage={activeStage}
        visitedStages={visitedStages}
        showAllStages={showAllStages}
        flowType={lecture.flowType}
        accent={unit.accent}
        onSelectStage={goToStage}
        onToggleShowAll={() => setShowAllStages((v) => !v)}
      />

      {/* STAGE 1 (Index 0): 1. Intro */}
      {isVisible(0) && (
        <section
          key={`stage-panel-0-${lecture.id}`}
          className={`space-y-6 ${!showAllStages ? 'stage-enter' : ''}`}
        >
          <div
            className="flex items-center gap-2.5 border-b pb-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <Compass className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <div>
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-text)' }}
              >
                Key Idea
              </span>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Motivation &amp; Geometric Context
              </h2>
            </div>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div
                className="lesson-prose rounded-lg border border-l-2 p-4 font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderLeftColor: 'var(--accent)',
                  color: 'var(--text-primary)',
                }}
              >
                <RichMath text={lecture.stage1Hook.question} />
              </div>

              <div className="lesson-prose" style={{ color: 'var(--text-secondary)' }}>
                <RichMath text={lecture.stage1Hook.narrative} />
              </div>

              <div
                className="lesson-prose rounded-lg border border-l-2 p-4 text-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderLeftColor: 'var(--gold)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="mr-1.5 font-semibold" style={{ color: 'var(--gold-text)' }}>
                  Takeaway:
                </span>
                <RichMath text={lecture.stage1Hook.takeaway} inline />
              </div>
            </div>

            <div className="space-y-2.5 lg:sticky lg:top-16 lg:col-span-7">
              <div
                className="flex items-center justify-between text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--accent-text)' }}>
                  Concept Diagram
                </span>
                <span>Interactive lab in Stage 5</span>
              </div>

              <div
                className={`${
                  isThemedVisualizer(lecture.visualizerId)
                    ? 'visualizer-frame-themed'
                    : 'visualizer-frame'
                } overflow-hidden`}
              >
                <VisualizerRegistry
                  key={`stage1-${lecture.id}`}
                  visualizerId={lecture.visualizerId}
                  mode="hook"
                  unitAccent={unit.accent}
                  lectureId={lecture.id}
                />
              </div>

              <p className="px-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <RichMath text={lecture.stage1Hook.visualCaption} inline />
              </p>
            </div>
          </div>
        </section>
      )}

      {/* STAGE 2 (Index 1): 2. Concepts */}
      {isVisible(1) && (
        <div
          key={`stage-panel-1-${lecture.id}`}
          className={`space-y-7 ${!showAllStages ? 'stage-enter' : ''}`}
        >
          <FormalTheoryPanel
            theory={lecture.stage2Theory}
            accent={unit.accent}
            flowType={lecture.flowType}
            showExamRadar={false}
          />
          {isThemedVisualizer(lecture.visualizerId) && (
            <div className="space-y-2.5">
              <div
                className="flex items-center justify-between text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--accent-text)' }}>
                  Conceptual Presets
                </span>
                <span>Compare core cases</span>
              </div>
              <div className="visualizer-frame-themed overflow-hidden">
                <VisualizerRegistry
                  key={`stage2-${lecture.id}`}
                  visualizerId={lecture.visualizerId}
                  mode="discovery"
                  unitAccent={unit.accent}
                  lectureId={lecture.id}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 3 (Index 2): 3. Example 1 */}
      {isVisible(2) && (
        <div
          key={`stage-panel-2-${lecture.id}`}
          className={`space-y-5 ${!showAllStages ? 'stage-enter' : ''}`}
        >
          <PinnedFormulasCard
            lecture={lecture}
            accent={unit.accent}
            isOpen={pinnedOpen}
            onToggle={() => setPinnedOpen((o) => !o)}
          />
          <WhiteboardWalkthrough
            key={`wt1-${lecture.id}`}
            stageLabel="Example 1"
            accent={unit.accent}
            data={lecture.stage3Walkthrough1}
            syncedVisualizerId={lecture.visualizerId}
            walkthroughVariant={1}
            lectureId={lecture.id}
            controlledStep={wt1Step}
            onStepChange={setWt1Step}
          />
        </div>
      )}

      {/* STAGE 4 (Index 3): 4. Example 2 & Traps */}
      {isVisible(3) && (
        <div
          key={`stage-panel-3-${lecture.id}`}
          className={`space-y-6 ${!showAllStages ? 'stage-enter' : ''}`}
        >
          <PinnedFormulasCard
            lecture={lecture}
            accent={unit.accent}
            isOpen={pinnedOpen}
            onToggle={() => setPinnedOpen((o) => !o)}
          />
          <WhiteboardWalkthrough
            key={`wt2-${lecture.id}`}
            stageLabel="Example 2"
            accent={unit.accent}
            data={lecture.stage4Walkthrough2}
            syncedVisualizerId={lecture.visualizerId}
            walkthroughVariant={2}
            lectureId={lecture.id}
            controlledStep={wt2Step}
            onStepChange={setWt2Step}
          />
          <ExamRadarPanel examRadar={lecture.stage2Theory.examRadar} />
        </div>
      )}

      {/* STAGE 5 (Index 4): 5. Lab & Practice */}
      {isVisible(4) && (
        <section
          key={`stage-panel-4-${lecture.id}`}
          className={`space-y-7 ${!showAllStages ? 'stage-enter' : ''}`}
        >
          <PinnedFormulasCard
            lecture={lecture}
            accent={unit.accent}
            isOpen={pinnedOpen}
            onToggle={() => setPinnedOpen((o) => !o)}
          />

          <LabChallengesPanel
            key={`lab-${lecture.id}`}
            lab={lecture.stage5Lab}
            accent={unit.accent}
          />

          <div
            className={`${
              isThemedVisualizer(lecture.visualizerId)
                ? 'visualizer-frame-themed'
                : 'visualizer-frame'
            } overflow-hidden`}
          >
            <VisualizerRegistry
              key={`sandbox-${lecture.id}`}
              visualizerId={lecture.visualizerId}
              mode="sandbox"
              unitAccent={unit.accent}
              lectureId={lecture.id}
            />
          </div>

          <div className="space-y-4 pt-2">
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--accent-text)' }}
                >
                  Check Your Understanding
                </div>
                <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Practice Questions
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                  {combinedQuestions.length} questions
                </span>
                {settings.aiEnabled && (
                  <button
                    type="button"
                    disabled={generatingQ}
                    onClick={handleGenerateQuestion}
                    className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium text-white transition disabled:opacity-50"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    {generatingQ ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <span>Generate New Question</span>
                    )}
                  </button>
                )}
              </div>
            </div>

            {settings.aiEnabled && genError && (
              <div
                className="rounded-lg border p-3.5 text-xs"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--gold-border)',
                  color: 'var(--text-primary)',
                }}
              >
                {genError === 'MISSING_API_KEY' ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>Add your Gemini API key in Settings to generate additional practice questions.</span>
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-medium text-white"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Open Settings
                    </button>
                  </div>
                ) : (
                  <div>{genError}</div>
                )}
              </div>
            )}

            <div className="space-y-4">
              {combinedQuestions.map((q, idx) => (
                <MCQWidget
                  key={q.id}
                  question={q}
                  index={idx}
                  contextLabel={`${lecture.numberLabel} · ${lecture.title}`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stage-to-Stage & Lesson-to-Lesson Footer Navigation */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {!showAllStages && activeStage > 0 ? (
          <button
            type="button"
            onClick={() => goToStage((activeStage - 1) as LectureStageIndex)}
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous Stage</span>
          </button>
        ) : prevLecture ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: prevLecture.id })}
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>
              Prev: {prevLecture.numberLabel} {prevLecture.title}
            </span>
          </button>
        ) : (
          <div />
        )}

        {!showAllStages && activeStage < 4 ? (
          <button
            type="button"
            onClick={() => goToStage((activeStage + 1) as LectureStageIndex)}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span>{NEXT_STAGE_LABELS[activeStage]}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : isLastInUnit ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'summary', unitId: unit.id })}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Next: {unit.unitCode ?? `Unit ${unit.number}`} Summary</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : nextLecture ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: nextLecture.id })}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span>
              Next: {nextLecture.numberLabel} {nextLecture.title}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : nextUnit ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: nextUnit.lectures[0].id })}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span>
              Next: {nextUnit.lectures[0].numberLabel} {nextUnit.lectures[0].title}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {/* Single Compact Floating AI Tutor Button (ONLY when settings.aiEnabled is ON) */}
      {settings.aiEnabled && !profDrawerOpen && (
        <button
          type="button"
          onClick={() => setProfDrawerOpen(true)}
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-semibold shadow-lg transition hover:border-[var(--accent)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
          aria-label="Open AI Tutor"
        >
          <MessageSquare className="h-4 w-4" style={{ color: 'var(--accent-text)' }} />
          <span>AI Tutor</span>
        </button>
      )}

      {settings.aiEnabled && (
        <AskProfDrawer
          isOpen={profDrawerOpen}
          onClose={() => setProfDrawerOpen(false)}
          onOpenSettings={() => {
            setProfDrawerOpen(false);
            onOpenSettings();
          }}
          lecture={lecture}
          unit={unit}
          activeStageLabel={
            showAllStages ? 'Full Page View' : STAGE_CONTEXT_NAMES[activeStage]
          }
        />
      )}
    </div>
  );
};
