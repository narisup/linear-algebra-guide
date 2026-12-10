import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquare,
} from 'lucide-react';
import { AccentColor, ClassmateQAItem, VisualizerId, WalkthroughData } from '../types/curriculum';
import { useSettings } from '../settings/settingsContext';
import { stripTextbookCitations } from '../utils/citationUtils';
import { MathTex, RichMath } from './MathTex';
import { isThemedVisualizer, VisualizerRegistry } from '../visualizers/VisualizerRegistry';

interface WhiteboardWalkthroughProps {
  stageLabel: string;
  accent: AccentColor;
  data: WalkthroughData;
  syncedVisualizerId?: VisualizerId;
  walkthroughVariant?: 1 | 2;
  lectureId?: string;
  controlledStep?: number;
  onStepChange?: (step: number) => void;
}

const InlineStepQA: React.FC<{ qa: ClassmateQAItem }> = ({ qa }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-3" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition ${
          open ? 'rounded-b-none' : ''
        }`}
        style={{
          backgroundColor: open ? 'var(--gold-soft)' : 'var(--bg-page)',
          borderColor: open ? 'var(--gold-border)' : 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <MessageSquare className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--gold-text)' }} />
          <span className="shrink-0 font-semibold" style={{ color: 'var(--gold-text)' }}>
            {qa.studentName}:
          </span>
          <span
            className={`min-w-0 ${open ? '' : 'truncate'}`}
            style={{ color: 'var(--text-secondary)' }}
          >
            &ldquo;<RichMath text={qa.question} inline />&rdquo;
          </span>
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--gold-text)' }}
        />
      </button>

      {open && (
        <div
          className="rounded-b-lg border border-t-0 px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--gold-border)',
          }}
        >
          <div
            className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--ok-text)' }}
          >
            Answer
          </div>
          <div className="lesson-prose text-xs" style={{ color: 'var(--text-secondary)' }}>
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
  lectureId,
  controlledStep,
  onStepChange,
}) => {
  const [internalStep, setInternalStep] = useState(0);
  const [revealAll, setRevealAll] = useState(false);
  const { settings } = useSettings();

  const totalSteps = data.steps.length;
  useEffect(() => {
    if (controlledStep !== undefined && controlledStep < totalSteps - 1) {
      setRevealAll(false);
    }
  }, [controlledStep, totalSteps]);
  const activeStep = Math.max(
    0,
    Math.min(totalSteps - 1, controlledStep !== undefined ? controlledStep : internalStep)
  );
  const setActiveStep = (next: number | ((prev: number) => number)) => {
    const resolved = typeof next === 'function' ? next(activeStep) : next;
    const clamped = Math.max(0, Math.min(totalSteps - 1, resolved));
    if (onStepChange) onStepChange(clamped);
    else setInternalStep(clamped);
  };
  const visibleCount = revealAll ? totalSteps : activeStep + 1;
  const isFinalRevealed = visibleCount === totalSteps;
  const currentStepData = data.steps[activeStep];

  return (
    <section className="space-y-6">
      {/* Compact Header */}
      <div
        className="flex flex-wrap items-start justify-between gap-3 border-b pb-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className="font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              {stageLabel}
            </span>
            {settings.showTextbookRefs && data.sourceRef && (
              <>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                  {data.sourceRef}
                </span>
              </>
            )}
          </div>
          <h2 className="text-lg font-semibold sm:text-xl" style={{ color: 'var(--text-primary)' }}>
            {stripTextbookCitations(data.title, settings.showTextbookRefs)}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setRevealAll((r) => !r);
            if (!revealAll) setActiveStep(totalSteps - 1);
          }}
          className="shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {revealAll ? 'Step-by-Step' : 'Reveal All Steps'}
        </button>
      </div>

      {/* 2-Column Side-by-Side Split */}
      <div className={syncedVisualizerId ? 'grid items-start gap-6 lg:grid-cols-12' : 'space-y-5'}>
        {/* Left Column */}
        <div className={syncedVisualizerId ? 'space-y-4 lg:col-span-5' : 'space-y-4'}>
          {/* Problem Statement */}
          <div
            className="lesson-prose rounded-lg border border-l-2 p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderLeftColor: 'var(--accent)',
              color: 'var(--text-primary)',
            }}
          >
            <div
              className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              Problem
            </div>
            <RichMath text={data.problemStatement} />
          </div>

          {/* Stepper Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-center gap-1">
              {data.steps.map((st, idx) => {
                const isCur = idx === activeStep;
                const isSeen = idx < visibleCount && !isCur;
                return (
                  <button
                    key={st.stepNumber}
                    type="button"
                    onClick={() => {
                      setRevealAll(false);
                      setActiveStep(idx);
                    }}
                    className="flex h-7 min-w-[1.75rem] items-center justify-center rounded border px-2 font-mono text-xs font-semibold transition"
                    style={
                      isCur
                        ? {
                            backgroundColor: 'var(--accent)',
                            borderColor: 'var(--accent)',
                            color: '#FFFFFF',
                          }
                        : isSeen
                        ? {
                            backgroundColor: 'var(--ok-soft)',
                            borderColor: 'var(--ok-border)',
                            color: 'var(--ok-text)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    {idx + 1}
                  </button>
                );
              })}
              <span className="ml-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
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
                className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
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
                className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-white transition disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Steps List */}
          <div className="space-y-3">
            {data.steps.slice(0, visibleCount).map((step, idx) => {
              const isCurrent = idx === activeStep;
              return (
                <div
                  key={step.stepNumber}
                  onClick={() => {
                    if (!revealAll) setActiveStep(idx);
                  }}
                  className="cursor-pointer rounded-lg border border-l-2 p-4 transition"
                  style={{
                    backgroundColor: isCurrent ? 'var(--bg-surface)' : 'transparent',
                    borderColor: isCurrent ? 'var(--border-strong)' : 'var(--border-subtle)',
                    borderLeftColor: isCurrent ? 'var(--accent)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="mb-2 flex items-center gap-2.5">
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-semibold"
                      style={
                        isCurrent
                          ? { backgroundColor: 'var(--accent)', color: '#FFFFFF' }
                          : {
                              backgroundColor: 'var(--bg-elevated)',
                              color: 'var(--text-muted)',
                            }
                      }
                    >
                      {step.stepNumber}
                    </span>
                    <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      <RichMath text={step.title} inline />
                    </h3>
                  </div>

                  <div className="lesson-prose" style={{ color: 'var(--text-secondary)' }}>
                    <RichMath text={step.narration} />
                  </div>

                  {step.algebra && (
                    <div
                      className="lesson-prose math-scroll mt-3 rounded-md border px-4 py-3"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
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
              className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span>
                Reveal Step {activeStep + 2}:{' '}
                <RichMath text={data.steps[activeStep + 1]?.title ?? ''} inline />
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div
              className="lesson-prose rounded-lg border p-4"
              style={{
                backgroundColor: 'var(--ok-soft)',
                borderColor: 'var(--ok-border)',
                color: 'var(--text-primary)',
              }}
            >
              <div
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ok-text)' }}
              >
                <CheckCircle2 className="h-4 w-4" /> Takeaway
              </div>
              <RichMath text={data.finalSummary} />
            </div>
          )}

          {/* Subtle keyboard shortcut hint in worked-example footer */}
          <div
            className="flex items-center justify-between pt-0.5 text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>
              Step {activeStep + 1} of {totalSteps}
            </span>
            <span className="font-mono opacity-80">← → to step</span>
          </div>
        </div>

        {/* Right Sticky Column */}
        {syncedVisualizerId && (
          <div className="space-y-2.5 lg:sticky lg:top-16 lg:col-span-7">
            <div
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <span
                className="inline-flex items-center gap-1.5 font-semibold"
                style={{ color: 'var(--accent-text)' }}
              >
                <Eye className="h-3.5 w-3.5" />
                {walkthroughVariant === 2 ? 'Diagram · Step' : 'Visual · Step'} {activeStep + 1}
              </span>
              {currentStepData?.visualCue && (
                <span style={{ color: 'var(--text-secondary)' }}>
                  <RichMath text={currentStepData.visualCue} inline />
                </span>
              )}
            </div>

            <div
              className={`${
                isThemedVisualizer(syncedVisualizerId)
                  ? 'visualizer-frame-themed'
                  : 'visualizer-frame'
              } overflow-hidden`}
            >
              <VisualizerRegistry
                visualizerId={syncedVisualizerId}
                mode={walkthroughVariant === 2 ? 'walkthrough2' : 'walkthrough'}
                walkthroughStep={activeStep}
                unitAccent={accent}
                lectureId={lectureId}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
