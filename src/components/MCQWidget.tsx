import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Terminal, XCircle } from 'lucide-react';
import { MCQOption, MCQQuestion } from '../types/curriculum';
import { useSettings } from '../settings/settingsContext';
import { cleanDisplayTag } from '../utils/citationUtils';
import { recordMissedQuestion } from '../utils/missedQuestionsStore';
import { RichMath } from './MathTex';

interface MCQWidgetProps {
  question: MCQQuestion;
  index: number;
  selectedOption?: MCQOption['label'] | null;
  onAnswer?: (label: MCQOption['label']) => void;
  recordMissed?: boolean;
  contextLabel?: string;
}

export const MCQWidget: React.FC<MCQWidgetProps> = ({
  question,
  index,
  selectedOption,
  onAnswer,
  recordMissed = true,
  contextLabel,
}) => {
  const [localSelected, setLocalSelected] = useState<MCQOption['label'] | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const { settings } = useSettings();

  const selected = selectedOption !== undefined ? selectedOption : localSelected;
  const isAnswered = selected !== null;
  const isCorrect = selected === question.correct;

  const displayTag = cleanDisplayTag(question.tag, settings.showTextbookRefs);

  const choose = (label: MCQOption['label']) => {
    if (recordMissed && label !== question.correct) {
      recordMissedQuestion(question, label, contextLabel);
    }
    if (onAnswer) onAnswer(label);
    else setLocalSelected(label);
  };

  const resetLocal = () => {
    setLocalSelected(null);
    setShowHint(false);
    setShowSolution(false);
  };

  return (
    <div
      className="rounded-lg border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded px-2 py-0.5 font-mono text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            Q{index + 1}
          </span>
          {displayTag && (
            <span
              className="rounded border px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {displayTag}
            </span>
          )}
          {settings.showTextbookRefs && question.sourceRef && (
            <span
              className="rounded border px-2 py-0.5 font-mono text-[10px]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              {question.sourceRef}
            </span>
          )}
          {question.isMatlab && (
            <span
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold-border)',
                color: 'var(--gold-text)',
              }}
            >
              <Terminal className="h-3 w-3" /> MATLAB
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium transition"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--gold-text)',
            }}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>
          {isAnswered && !onAnswer && (
            <button
              type="button"
              onClick={resetLocal}
              className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] transition"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <RotateCcw className="h-3 w-3" /> Retry
            </button>
          )}
        </div>
      </div>

      <div className="lesson-prose mb-3 font-medium" style={{ color: 'var(--text-primary)' }}>
        <RichMath text={question.prompt} />
      </div>

      {showHint && (
        <div
          className="lesson-prose mb-3 rounded-lg border px-4 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--gold-soft)',
            borderColor: 'var(--gold-border)',
            color: 'var(--text-primary)',
          }}
        >
          <strong className="mr-1" style={{ color: 'var(--gold-text)' }}>
            Hint:
          </strong>
          <RichMath text={question.hint} inline />
        </div>
      )}

      <div className="space-y-2">
        {question.options.map((opt) => {
          const isThisSelected = selected === opt.label;
          const isThisCorrect = opt.label === question.correct;

          let rowStyle: React.CSSProperties = {
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          };
          let badgeStyle: React.CSSProperties = {
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-secondary)',
          };

          if (isAnswered) {
            if (isThisCorrect) {
              rowStyle = {
                backgroundColor: 'var(--ok-soft)',
                borderColor: 'var(--ok-border)',
                color: 'var(--text-primary)',
              };
              badgeStyle = {
                backgroundColor: 'var(--ok)',
                borderColor: 'var(--ok)',
                color: '#FFFFFF',
              };
            } else if (isThisSelected && !isThisCorrect) {
              rowStyle = {
                backgroundColor: 'var(--err-soft)',
                borderColor: 'var(--err-border)',
                color: 'var(--text-primary)',
              };
              badgeStyle = {
                backgroundColor: 'var(--err)',
                borderColor: 'var(--err)',
                color: '#FFFFFF',
              };
            } else {
              rowStyle = {
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
                opacity: 0.72,
              };
            }
          }

          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => choose(opt.label)}
              className="flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition hover:border-[var(--accent-border)]"
              style={rowStyle}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold"
                style={badgeStyle}
              >
                {opt.label}
              </span>
              <div className="min-w-0 flex-1">
                <RichMath text={opt.text} />
              </div>
              {isAnswered && isThisCorrect && (
                <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--ok-text)' }} />
              )}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--err-text)' }} />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          className="mt-3 space-y-2 border-t pt-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-xs font-semibold"
              style={{ color: isCorrect ? 'var(--ok-text)' : 'var(--err-text)' }}
            >
              {isCorrect
                ? 'Correct.'
                : `Not quite — correct answer is (${question.correct})${
                    recordMissed ? ' · Added to Missed Questions' : ''
                  }.`}
            </span>
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="rounded border px-3 py-1 text-xs font-medium transition"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-text)',
              }}
            >
              {showSolution ? 'Hide Solution' : 'Show Solution'}
            </button>
          </div>

          {(showSolution || !isCorrect) && (
            <div
              className="lesson-prose rounded-lg border p-3.5 text-xs"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <div
                className="mb-1 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-text)' }}
              >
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
