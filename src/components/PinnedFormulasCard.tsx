import React, { useState } from 'react';
import { Bookmark, ChevronDown } from 'lucide-react';
import { AccentColor, LectureData } from '../types/curriculum';
import { useSettings } from '../settings/settingsContext';
import { stripTextbookCitations } from '../utils/citationUtils';
import { MathTex, RichMath } from './MathTex';

interface PinnedFormulasCardProps {
  lecture: LectureData;
  accent: AccentColor;
  isOpen: boolean;
  onToggle: () => void;
}

export const PinnedFormulasCard: React.FC<PinnedFormulasCardProps> = ({
  lecture,
  isOpen,
  onToggle,
}) => {
  const [showTraps, setShowTraps] = useState(false);
  const { settings } = useSettings();

  if (!lecture.quickFormulas || lecture.quickFormulas.length === 0) return null;

  return (
    <div
      className="overflow-hidden rounded-lg border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--bg-elevated)]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Bookmark className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                Pinned Lesson Formulas
              </span>
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {settings.showTextbookRefs && lecture.antonSectionRef
                  ? `${lecture.antonSectionRef} · `
                  : ''}
                {lecture.quickFormulas.length} key rules
              </span>
            </div>
            {!isOpen && (
              <div className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {lecture.quickFormulas
                  .map((f) => stripTextbookCitations(f.label, settings.showTextbookRefs))
                  .join(' · ')}
              </div>
            )}
          </div>
        </div>

        <span
          className="inline-flex items-center gap-1 text-xs font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>{isOpen ? 'Hide' : 'Show'}</span>
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {isOpen && (
        <div
          className="space-y-3 border-t p-4"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="grid gap-3 md:grid-cols-2">
            {lecture.quickFormulas.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-lg border border-l-2 px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderLeftColor: 'var(--accent)',
                }}
              >
                <div>
                  <div
                    className="mb-1 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {stripTextbookCitations(item.label, settings.showTextbookRefs)}
                  </div>
                  <div
                    className="lesson-prose math-scroll rounded border px-3 py-1.5 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <MathTex tex={item.math} block />
                  </div>
                </div>
                {item.rule && (
                  <div className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    <RichMath text={item.rule} inline />
                  </div>
                )}
              </div>
            ))}
          </div>

          {lecture.stage2Theory.examRadar.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowTraps((s) => !s)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium hover:underline"
                style={{ color: 'var(--gold-text)' }}
              >
                <span>
                  {showTraps
                    ? 'Hide common pitfalls checklist'
                    : `Show ${lecture.stage2Theory.examRadar.length} common pitfalls`}
                </span>
              </button>
              {showTraps && (
                <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
                  {lecture.stage2Theory.examRadar.map((trap, tIdx) => (
                    <div
                      key={tIdx}
                      className="rounded-lg border px-3.5 py-2.5 text-xs"
                      style={{
                        backgroundColor: 'var(--gold-soft)',
                        borderColor: 'var(--gold-border)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <div className="mb-1 font-semibold" style={{ color: 'var(--gold-text)' }}>
                        <RichMath text={trap.trapTitle} inline />
                      </div>
                      <RichMath text={trap.detail} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
