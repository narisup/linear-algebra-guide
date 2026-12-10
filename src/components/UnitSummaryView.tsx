import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckSquare, KeyRound, Layers, Loader2, RotateCcw } from 'lucide-react';
import { ActiveRoute, MCQOption, MCQQuestion, UnitData } from '../types/curriculum';
import { UNITS } from '../data/curriculum';
import { PROGRESS_RESET_EVENT, useSettings } from '../settings/settingsContext';
import { stripTextbookCitations } from '../utils/citationUtils';
import { generatePracticeMCQ, getEffectiveApiKey } from '../services/geminiService';
import { MathTex, RichMath } from './MathTex';
import { MCQWidget } from './MCQWidget';

interface UnitSummaryViewProps {
  unit: UnitData;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSettings: () => void;
}

function loadSavedUnitAIQuestions(storageKey: string, legacyKey: string): MCQQuestion[] {
  try {
    const raw = window.localStorage.getItem(storageKey) ?? window.localStorage.getItem(legacyKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const UnitSummaryView: React.FC<UnitSummaryViewProps> = ({
  unit,
  onNavigate,
  onOpenSettings,
}) => {
  const { settings } = useSettings();
  const storageKey = `linalg_ai_unit_${unit.id}`;
  const legacyStorageKey = `math1zc3_ai_unit_${unit.id}`;
  const [answers, setAnswers] = useState<Record<string, MCQOption['label']>>({});
  const [aiQuestions, setAiQuestions] = useState<MCQQuestion[]>(() =>
    loadSavedUnitAIQuestions(storageKey, legacyStorageKey)
  );
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    const onReset = () => {
      setAiQuestions([]);
      setAnswers({});
    };
    window.addEventListener(PROGRESS_RESET_EVENT, onReset);
    return () => window.removeEventListener(PROGRESS_RESET_EVENT, onReset);
  }, []);

  const currentUnitIdx = UNITS.findIndex((u) => u.id === unit.id);
  const nextUnit =
    currentUnitIdx >= 0 && currentUnitIdx < UNITS.length - 1 ? UNITS[currentUnitIdx + 1] : null;

  const allQuestions = settings.aiEnabled
    ? [...unit.summary.mcqs, ...aiQuestions]
    : unit.summary.mcqs;
  const answeredCount = allQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = allQuestions.filter((q) => answers[q.id] === q.correct).length;

  const handleGenerateUnitMCQ = async () => {
    if (generating || !settings.aiEnabled) return;
    if (!getEffectiveApiKey()) {
      setGenError('MISSING_API_KEY');
      return;
    }
    setGenError(null);
    setGenerating(true);
    try {
      const fresh = await generatePracticeMCQ({
        unitId: unit.id,
        unitNumber: unit.number,
        scopeTitle: `${unit.unitCode ?? `Unit ${unit.number}`}: ${unit.title}`,
        sectionRef: unit.sections,
        formulas: unit.summary.cheatSheet.map((c) => `${c.heading}: ${c.formula ?? ''}`),
        existingPrompts: allQuestions.map((q) => q.prompt),
      });
      const updated = [...aiQuestions, fresh];
      setAiQuestions(updated);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Failed to generate question.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-20">
      {/* Header */}
      <header className="space-y-2 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5 font-mono font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              <Layers className="h-3.5 w-3.5" /> {unit.unitCode ?? `Unit ${unit.number}`} Summary
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="rounded border px-2.5 py-1 font-mono text-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-text)',
              }}
            >
              Score: {correctCount} / {allQuestions.length} ({answeredCount} answered)
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        <h1
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
          style={{ color: 'var(--text-primary)' }}
        >
          {unit.summary.title}
        </h1>
        <p className="lesson-prose text-sm" style={{ color: 'var(--text-secondary)' }}>
          {unit.summary.subtitle}
        </p>
      </header>

      {/* Key Concepts Summary Grid */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {unit.summary.cheatSheet.map((card, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-l-2 p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderLeftColor: 'var(--accent)',
            }}
          >
            <h3 className="mb-2.5 text-sm font-semibold" style={{ color: 'var(--accent-text)' }}>
              {stripTextbookCitations(card.heading, settings.showTextbookRefs)}
            </h3>
            {card.formula && (
              <div
                className="lesson-prose math-scroll mb-3 rounded border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <MathTex tex={card.formula} block />
              </div>
            )}
            <ul className="lesson-prose space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {card.points.map((pt, pIdx) => (
                <li key={pIdx} className="min-w-0">
                  <RichMath text={pt} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Comprehensive Review Questions */}
      <section className="space-y-4">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--gold-text)' }}
            >
              Multi-Concept Review
            </span>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {unit.unitCode ?? `Unit ${unit.number}`} Practice Set
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              {allQuestions.length} questions
            </span>
            {settings.aiEnabled && (
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateUnitMCQ}
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium text-white transition disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {generating ? (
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
                <span>Add your Gemini API key in Settings to generate additional questions.</span>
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
          {allQuestions.map((q, idx) => (
            <MCQWidget
              key={q.id}
              question={q}
              index={idx}
              selectedOption={answers[q.id] ?? null}
              contextLabel={`${unit.unitCode ?? `Unit ${unit.number}`} Summary`}
              onAnswer={(label) => setAnswers((prev) => ({ ...prev, [q.id]: label }))}
            />
          ))}
        </div>
      </section>

      {/* Next Unit / Practice Quiz CTA */}
      <div className="flex justify-end border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
        {nextUnit ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: nextUnit.lectures[0].id })}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span>
              Continue to {nextUnit.unitCode ?? `Unit ${nextUnit.number}`}: {nextUnit.title}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'practice' })}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold text-white transition"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <CheckSquare className="h-4 w-4" />
            <span>Open Practice Quiz Builder</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
