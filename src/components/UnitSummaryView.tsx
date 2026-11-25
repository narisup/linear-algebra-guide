import React, { useState } from 'react';
import { ArrowRight, Clock, Layers, RotateCcw } from 'lucide-react';
import { ActiveRoute, MCQOption, UnitData } from '../types/curriculum';
import { UNITS } from '../data/curriculum';
import { UNIT_ACCENTS } from '../utils/accentStyles';
import { MathTex, RichMath } from './MathTex';
import { MCQWidget } from './MCQWidget';

interface UnitSummaryViewProps {
  unit: UnitData;
  onNavigate: (route: ActiveRoute) => void;
}

export const UnitSummaryView: React.FC<UnitSummaryViewProps> = ({ unit, onNavigate }) => {
  const [answers, setAnswers] = useState<Record<string, MCQOption['label']>>({});
  const nextUnit = UNITS.find((u) => u.number === unit.number + 1) ?? null;
  const acc = UNIT_ACCENTS[unit.accent];

  const answeredCount = unit.summary.mcqs.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = unit.summary.mcqs.filter((q) => answers[q.id] === q.correct).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      {/* Header */}
      <header className="rounded-2xl border border-slate-800/80 bg-whiteboard-panel p-6 shadow-xl">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${acc.badge}`}>
              <Layers className="h-3.5 w-3.5" /> Unit {unit.number} Review
            </span>
            <span className="font-mono text-[11px] text-slate-400">{unit.sections}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-lg border border-slate-800 bg-slate-900 px-3 py-1 font-mono text-xs ${acc.text}`}>
              Score: {correctCount} / {unit.summary.mcqs.length} ({answeredCount} answered)
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Set
              </button>
            )}
          </div>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {unit.summary.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-300">{unit.summary.subtitle}</p>
      </header>

      {/* Cheat Sheet Grid */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {unit.summary.cheatSheet.map((card, idx) => (
          <div
            key={idx}
            className={`flex flex-col justify-between rounded-2xl border border-slate-800/80 border-l-2 ${acc.borderLeftAccent} bg-board-850/90 p-5 shadow-lg`}
          >
            <div>
              <h3 className={`mb-2.5 text-sm font-bold ${acc.text}`}>{card.heading}</h3>
              {card.formula && (
                <div className="mb-3.5 rounded-xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-xs">
                  <MathTex tex={card.formula} block />
                </div>
              )}
              <ul className="space-y-2 text-xs text-slate-300">
                {card.points.map((pt, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-2">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${acc.dot}`} />
                    <div className="min-w-0 flex-1">
                      <RichMath text={pt} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      {/* Comprehensive Multi-Concept MCQ Set */}
      <section className="rounded-2xl border border-slate-800 bg-board-850/90 p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Multi-Concept Drill
            </span>
            <h2 className="text-lg font-bold text-white">
              Unit {unit.number} Comprehensive MCQ Set
            </h2>
          </div>
          <span className="text-xs text-slate-400">{unit.summary.mcqs.length} Questions</span>
        </div>

        <div className="space-y-4">
          {unit.summary.mcqs.map((q, idx) => (
            <MCQWidget
              key={q.id}
              question={q}
              index={idx}
              selectedOption={answers[q.id] ?? null}
              onAnswer={(label) => setAnswers((prev) => ({ ...prev, [q.id]: label }))}
            />
          ))}
        </div>
      </section>

      {/* Next Unit / Midterm CTA */}
      <div className="flex justify-end">
        {nextUnit ? (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lecture', lectureId: nextUnit.lectures[0].id })}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-xs font-bold transition ${acc.buttonPrimary}`}
          >
            <span>
              Continue to Unit {nextUnit.number}: {nextUnit.title}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate({ type: 'midterm' })}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-xs font-bold transition ${acc.buttonPrimary}`}
          >
            <Clock className="h-4 w-4" />
            <span>Ready? Launch the Timed Mini-Midterm!</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
