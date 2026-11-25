import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { AccentColor, ClassmateQAItem, VisualizerId, WalkthroughData } from '../types/curriculum';
import { UNIT_ACCENTS } from '../utils/accentStyles';
import { MathTex, RichMath } from './MathTex';
import { VisualizerRegistry } from '../visualizers/VisualizerRegistry';

interface WhiteboardWalkthroughProps {
  stageLabel: string;
  accent: AccentColor;
  data: WalkthroughData;
  syncedVisualizerId?: VisualizerId;
  walkthroughVariant?: 1 | 2;
}

const InlineStepQA: React.FC<{ qa: ClassmateQAItem }> = ({ qa }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="mt-3"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-left text-xs transition ${
          open
            ? 'border-amber-400/45 bg-amber-950/25 text-amber-100 rounded-b-none'
            : 'border-slate-800 bg-slate-950/75 text-slate-300 hover:border-amber-500/40 hover:bg-slate-900'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="shrink-0 text-sm leading-none" aria-hidden="true">
            🙋
          </span>
          <span className="shrink-0 font-semibold text-amber-300">{qa.studentName}:</span>
          <span className={`min-w-0 text-slate-200 ${open ? '' : 'truncate'}`}>
            &ldquo;<RichMath text={qa.question} inline />&rdquo;
          </span>
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-amber-300 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="rounded-b-xl border border-t-0 border-amber-400/35 bg-slate-950/90 px-4 py-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            <MessageSquare className="h-3 w-3" /> Professor&apos;s Answer
          </div>
          <div className="text-xs leading-relaxed text-slate-200">
            <RichMath text={qa.answer} />
          </div>
        </div>
      )}
    </div>
  );
};

export const WhiteboardWalkthrough: React.FC<WhiteboardWalkthroughProps> = ({
  stageLabel,
  accent,
  data,
  syncedVisualizerId,
  walkthroughVariant = 1,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [revealAll, setRevealAll] = useState(false);

  const acc = UNIT_ACCENTS[accent];
  const totalSteps = data.steps.length;
  const visibleCount = revealAll ? totalSteps : activeStep + 1;
  const isFinalRevealed = visibleCount === totalSteps;
  const currentStepData = data.steps[activeStep];

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-whiteboard-panel p-6 shadow-xl">
      {/* Compact Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px]">
            <span className={`font-bold uppercase tracking-widest ${acc.text}`}>
              {stageLabel}
            </span>
            <span className="text-slate-600">·</span>
            <span className="font-mono text-slate-400">{data.sourceRef}</span>
          </div>
          <h2 className="text-lg font-bold text-white sm:text-xl">{data.title}</h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setRevealAll((r) => !r);
            if (!revealAll) setActiveStep(totalSteps - 1);
          }}
          className="shrink-0 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
        >
          {revealAll ? 'Step-by-Step Mode' : 'Reveal All Steps'}
        </button>
      </div>

      {/* 2-Column Side-by-Side Split (5 cols left algebra/narrative, 7 cols sticky right visual) */}
      <div className={syncedVisualizerId ? 'grid items-start gap-6 lg:grid-cols-12' : 'space-y-5'}>
        {/* Left Column: Problem, Stepper, Equations, Collapsible Q&A */}
        <div className={syncedVisualizerId ? 'space-y-4 lg:col-span-5' : 'space-y-4'}>
          {/* Classroom Problem */}
          <div className={`rounded-xl border border-slate-800/80 border-l-2 ${acc.borderLeftAccent} bg-slate-900/75 p-5 text-sm text-slate-100`}>
            <div className={`mb-1.5 text-[10px] font-bold uppercase tracking-widest ${acc.text}`}>
              Problem Statement
            </div>
            <RichMath text={data.problemStatement} />
          </div>

          {/* Stepper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {data.steps.map((st, idx) => (
                <button
                  key={st.stepNumber}
                  type="button"
                  onClick={() => {
                    setRevealAll(false);
                    setActiveStep(idx);
                  }}
                  className={`flex h-7 min-w-[2rem] items-center justify-center rounded-lg border px-2 font-mono text-xs font-bold transition ${
                    idx === activeStep
                      ? acc.activeStepBtn
                      : idx < visibleCount
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-800 bg-slate-950 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <span className="ml-1 text-xs text-slate-400">
                {activeStep + 1}/{totalSteps}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activeStep === 0}
                onClick={() => {
                  setRevealAll(false);
                  setActiveStep((s) => Math.max(0, s - 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={activeStep === totalSteps - 1}
                onClick={() => {
                  setRevealAll(false);
                  setActiveStep((s) => Math.min(totalSteps - 1, s + 1));
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${acc.buttonPrimary}`}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Chalkboard Steps */}
          <div className="space-y-4">
            {data.steps.slice(0, visibleCount).map((step, idx) => {
              const isCurrent = idx === activeStep;
              return (
                <div
                  key={step.stepNumber}
                  onClick={() => {
                    if (!revealAll) setActiveStep(idx);
                  }}
                  className={`cursor-pointer rounded-xl border p-5 transition ${
                    isCurrent
                      ? `border-slate-700 border-l-2 ${acc.borderLeftAccent} bg-slate-900/90 shadow-lg`
                      : 'border-slate-800/75 bg-slate-900/45 hover:border-slate-700/80'
                  }`}
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                          isCurrent
                            ? acc.activeStepBtn
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {step.stepNumber}
                      </span>
                      <h3 className="text-sm font-bold text-white">{step.title}</h3>
                    </div>
                  </div>

                  <div className="text-sm text-slate-200">
                    <RichMath text={step.narration} />
                  </div>

                  {step.algebra && (
                    <div className="mt-3.5 rounded-xl border border-slate-800/80 bg-slate-950/75 px-5 py-3.5 text-slate-100">
                      <MathTex tex={step.algebra} block />
                    </div>
                  )}

                  {step.qa && <InlineStepQA qa={step.qa} />}
                </div>
              );
            })}
          </div>

          {/* Bottom Advance or Key Takeaway */}
          {!isFinalRevealed ? (
            <button
              type="button"
              onClick={() => setActiveStep((s) => Math.min(totalSteps - 1, s + 1))}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition ${acc.buttonPrimary}`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Reveal Step {activeStep + 2}: {data.steps[activeStep + 1]?.title}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-sm text-emerald-100">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Key Takeaway
              </div>
              <RichMath text={data.finalSummary} />
            </div>
          )}
        </div>

        {/* Right Sticky Column (7 cols): Permanently Visible Canvas */}
        {syncedVisualizerId && (
          <div className="space-y-3 lg:sticky lg:top-[5.25rem] lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/75 px-4 py-2.5 text-xs">
              <span className={`inline-flex items-center gap-1.5 font-bold ${acc.text}`}>
                <Eye className="h-3.5 w-3.5" />
                {walkthroughVariant === 2 ? 'Concept Canvas · Step' : 'Synchronized Canvas · Step'}{' '}
                {activeStep + 1}
              </span>
              {currentStepData?.visualCue && (
                <span className="text-slate-300">
                  <RichMath text={currentStepData.visualCue} inline />
                </span>
              )}
            </div>

            <VisualizerRegistry
              visualizerId={syncedVisualizerId}
              mode={walkthroughVariant === 2 ? 'walkthrough2' : 'walkthrough'}
              walkthroughStep={activeStep}
              unitAccent={accent}
            />
          </div>
        )}
      </div>
    </section>
  );
};
