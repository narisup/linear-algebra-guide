import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Terminal, XCircle } from 'lucide-react';
import { MCQOption, MCQQuestion } from '../types/curriculum';
import { RichMath } from './MathTex';

interface MCQWidgetProps {
  question: MCQQuestion;
  index: number;
  selectedOption?: MCQOption['label'] | null;
  onAnswer?: (label: MCQOption['label']) => void;
}

export const MCQWidget: React.FC<MCQWidgetProps> = ({
  question,
  index,
  selectedOption,
  onAnswer,
}) => {
  const [localSelected, setLocalSelected] = useState<MCQOption['label'] | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const selected = selectedOption !== undefined ? selectedOption : localSelected;
  const isAnswered = selected !== null;
  const isCorrect = selected === question.correct;

  const choose = (label: MCQOption['label']) => {
    if (onAnswer) onAnswer(label);
    else setLocalSelected(label);
  };

  const resetLocal = () => {
    setLocalSelected(null);
    setShowHint(false);
    setShowSolution(false);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 shadow-md">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
            Q{index + 1}
          </span>
          {question.tag && (
            <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-violet-300">
              {question.tag}
            </span>
          )}
          {question.sourceRef && (
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              {question.sourceRef}
            </span>
          )}
          {question.isMatlab && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
              <Terminal className="h-3 w-3" /> MATLAB
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:border-amber-400/50"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>
          {isAnswered && !onAnswer && (
            <button
              type="button"
              onClick={resetLocal}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> Retry
            </button>
          )}
        </div>
      </div>

      <div className="mb-3 text-sm font-medium text-slate-100">
        <RichMath text={question.prompt} />
      </div>

      {showHint && (
        <div className="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <strong className="mr-1">Hint:</strong>
          <RichMath text={question.hint} inline />
        </div>
      )}

      <div className="space-y-2">
        {question.options.map((opt) => {
          const isThisSelected = selected === opt.label;
          const isThisCorrect = opt.label === question.correct;

          let btnStyle =
            'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-cyan-500/40 hover:bg-slate-900';
          if (isAnswered) {
            if (isThisCorrect) {
              btnStyle = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100';
            } else if (isThisSelected && !isThisCorrect) {
              btnStyle = 'border-rose-500/60 bg-rose-500/15 text-rose-100';
            } else {
              btnStyle = 'border-slate-800/60 bg-slate-950/30 text-slate-500';
            }
          }

          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => choose(opt.label)}
              className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition ${btnStyle}`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                  isAnswered && isThisCorrect
                    ? 'border-emerald-400 bg-emerald-500/30 text-emerald-200'
                    : isAnswered && isThisSelected
                    ? 'border-rose-400 bg-rose-500/30 text-rose-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                {opt.label}
              </span>
              <div className="min-w-0 flex-1">
                <RichMath text={opt.text} />
              </div>
              {isAnswered && isThisCorrect && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              )}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-bold ${
                isCorrect ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isCorrect
                ? '✓ Spot on!'
                : `✗ Not quite — correct answer is (${question.correct}).`}
            </span>
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
            >
              {showSolution ? 'Hide Step-by-Step Solution' : 'Show Step-by-Step Solution'}
            </button>
          </div>

          {(showSolution || !isCorrect) && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-300">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                Step-by-Step Solution
              </div>
              <RichMath text={question.solution} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
