import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { ActiveRoute, MCQOption } from '../types/curriculum';
import { useSettings } from '../settings/settingsContext';
import {
  clearAllMissedQuestions,
  removeMissedQuestion,
  useMissedQuestions,
} from '../utils/missedQuestionsStore';
import { MCQWidget } from './MCQWidget';

interface MissedQuestionsViewProps {
  onNavigate: (route: ActiveRoute) => void;
}

export const MissedQuestionsView: React.FC<MissedQuestionsViewProps> = ({ onNavigate }) => {
  const entries = useMissedQuestions();
  const { settings } = useSettings();
  const [retryAnswers, setRetryAnswers] = useState<Record<string, MCQOption['label']>>({});
  const [filterMode, setFilterMode] = useState<'all' | 'ai'>('all');

  const hasAiEntries = entries.some(
    (e) => e.question.id.startsWith('ai-') || e.question.tag?.includes('AI')
  );

  const filtered = entries.filter((e) =>
    filterMode === 'ai' ? e.question.id.startsWith('ai-') || e.question.tag?.includes('AI') : true
  );

  const masteredCount = entries.filter(
    (e) => retryAnswers[e.question.id] === e.question.correct
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-20">
      <header className="space-y-2 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-text)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retry Deck
          </span>

          {entries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {masteredCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    entries.forEach((e) => {
                      if (retryAnswers[e.question.id] === e.question.correct) {
                        removeMissedQuestion(e.question.id);
                      }
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--ok-soft)',
                    borderColor: 'var(--ok-border)',
                    color: 'var(--ok-text)',
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Remove Mastered ({masteredCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  clearAllMissedQuestions();
                  setRetryAnswers({});
                }}
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear All
              </button>
            </div>
          )}
        </div>

        <h1
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
          style={{ color: 'var(--text-primary)' }}
        >
          Missed Questions
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Questions missed in lessons, unit summaries, or practice quizzes collect here for focused review.
        </p>

        {entries.length > 0 && (settings.aiEnabled || hasAiEntries) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="rounded-md border px-3 py-1.5 font-medium transition"
              style={
                filterMode === 'all'
                  ? {
                      backgroundColor: 'var(--accent)',
                      borderColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              All Missed ({entries.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('ai')}
              className="rounded-md border px-3 py-1.5 font-medium transition"
              style={
                filterMode === 'ai'
                  ? {
                      backgroundColor: 'var(--accent)',
                      borderColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              AI Practice Only
            </button>
          </div>
        )}
      </header>

      {filtered.length === 0 ? (
        <div
          className="rounded-lg border p-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <CheckCircle2 className="mx-auto mb-3 h-7 w-7" style={{ color: 'var(--ok-text)' }} />
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            No missed questions right now
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {entries.length === 0
              ? 'Any question answered incorrectly in lessons, unit reviews, or the Practice Quiz Builder will appear here.'
              : 'No AI-generated questions are currently in your missed deck.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'home' })}
            className="mt-5 inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Return to Overview
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry, idx) => {
            const picked = retryAnswers[entry.question.id] ?? null;
            const isMasteredNow = picked === entry.question.correct;
            return (
              <div key={entry.question.id} className="space-y-2">
                <div
                  className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <div className="flex items-center gap-2">
                    {entry.contextLabel && (
                      <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {entry.contextLabel}
                      </span>
                    )}
                    {entry.lastWrongChoice && (
                      <span style={{ color: 'var(--err-text)' }}>
                        Previous choice: ({entry.lastWrongChoice}) · Missed {entry.missCount}×
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {picked !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          setRetryAnswers((prev) => {
                            const next = { ...prev };
                            delete next[entry.question.id];
                            return next;
                          })
                        }
                        className="rounded border px-2.5 py-1 text-[11px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Try Again
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeMissedQuestion(entry.question.id)}
                      className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium"
                      style={
                        isMasteredNow
                          ? {
                              backgroundColor: 'var(--ok-soft)',
                              borderColor: 'var(--ok-border)',
                              color: 'var(--ok-text)',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-muted)',
                            }
                      }
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {isMasteredNow ? 'Mastered · Remove' : 'Remove'}
                    </button>
                  </div>
                </div>

                <MCQWidget
                  question={entry.question}
                  index={idx}
                  selectedOption={picked}
                  recordMissed={false}
                  onAnswer={(label) =>
                    setRetryAnswers((prev) => ({ ...prev, [entry.question.id]: label }))
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
