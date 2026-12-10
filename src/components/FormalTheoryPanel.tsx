import React from 'react';
import { AlertTriangle, Eye, Terminal } from 'lucide-react';
import {
  AccentColor,
  ExamRadarItem,
  FormalTheoryStage,
  LectureFlowType,
} from '../types/curriculum';
import { useSettings } from '../settings/settingsContext';
import { cleanFormalBadge, stripTextbookCitations } from '../utils/citationUtils';
import { MathTex, RichMath } from './MathTex';

export const ExamRadarPanel: React.FC<{ examRadar: ExamRadarItem[] }> = ({ examRadar }) => {
  return (
    <section className="space-y-4 pt-2">
      <div
        className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: 'var(--gold-text)' }} />
          <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            Common Pitfalls
          </h3>
        </div>
        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          Watch Out For
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {examRadar.map((trap, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-l-2 p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderLeftColor: trap.isMatlab ? 'var(--accent)' : 'var(--gold)',
            }}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span
                className="text-xs font-semibold"
                style={{ color: trap.isMatlab ? 'var(--accent-text)' : 'var(--gold-text)' }}
              >
                <RichMath text={trap.trapTitle} inline />
              </span>
              {trap.isMatlab && (
                <span
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Terminal className="h-3 w-3" /> MATLAB
                </span>
              )}
            </div>
            <div className="lesson-prose text-xs" style={{ color: 'var(--text-secondary)' }}>
              <RichMath text={trap.detail} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const FormalTheoryPanel: React.FC<{
  theory: FormalTheoryStage;
  accent: AccentColor;
  flowType?: LectureFlowType;
  showExamRadar?: boolean;
}> = ({ theory, showExamRadar = true }) => {
  const { settings } = useSettings();

  return (
    <section className="space-y-8">
      <div className="space-y-6">
        <div
          className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              Core Rules
            </div>
            <h2 className="mt-0.5 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Definitions &amp; Theorems
            </h2>
          </div>
          {settings.showTextbookRefs && theory.sourcePdf && (
            <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {theory.sourcePdf}
            </span>
          )}
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {theory.items.map((item, idx) => {
            const badgeText = cleanFormalBadge(item.badge, settings.showTextbookRefs);
            return (
              <article key={idx} className="space-y-3 py-5 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {stripTextbookCitations(item.title, settings.showTextbookRefs)}
                  </h3>
                  {badgeText && (
                    <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {badgeText}
                    </span>
                  )}
                </div>

                <div className="lesson-prose" style={{ color: 'var(--text-secondary)' }}>
                  <RichMath text={item.formalStatement} />
                </div>

                {item.math && (
                  <div
                    className="lesson-prose math-scroll my-1 py-2 text-center"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <MathTex tex={item.math} block />
                  </div>
                )}

                {item.bullets && item.bullets.length > 0 && (
                  <ul
                    className="lesson-prose space-y-2 border-l-2 pl-4"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {item.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="min-w-0">
                        <RichMath text={b} />
                      </li>
                    ))}
                  </ul>
                )}

                <div
                  className="border-l-2 pl-4 py-1"
                  style={{ borderLeftColor: 'var(--accent)' }}
                >
                  <div
                    className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    <Eye className="h-3.5 w-3.5" /> Geometric Intuition
                  </div>
                  <div className="lesson-prose" style={{ color: 'var(--text-secondary)' }}>
                    <RichMath text={item.visualTranslation} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {showExamRadar && <ExamRadarPanel examRadar={theory.examRadar} />}
    </section>
  );
};
