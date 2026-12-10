import React, { useState } from 'react';
import { CheckCircle2, Eye, FlaskConical } from 'lucide-react';
import { AccentColor, LabStage } from '../types/curriculum';
import { RichMath } from './MathTex';

export const LabChallengesPanel: React.FC<{ lab: LabStage; accent: AccentColor }> = ({ lab }) => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            Interactive Lab Challenges
          </h2>
        </div>
        <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
          All controls unlocked
        </span>
      </div>

      <div className="lesson-prose" style={{ color: 'var(--text-secondary)' }}>
        <RichMath text={lab.intro} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {lab.challenges.map((ch, idx) => {
          const isRevealed = !!revealed[ch.id];
          return (
            <div
              key={ch.id}
              className="flex flex-col justify-between rounded-lg border p-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className="rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    LAB {idx + 1}
                  </span>
                  <h3 className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    <RichMath text={ch.title} inline />
                  </h3>
                </div>
                <div className="lesson-prose text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <RichMath text={ch.instruction} />
                </div>
              </div>

              <div
                className="mt-3 border-t pt-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {!isRevealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => ({ ...prev, [ch.id]: true }))}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium hover:underline"
                    style={{ color: 'var(--gold-text)' }}
                  >
                    <Eye className="h-3.5 w-3.5" /> Show Insight
                  </button>
                ) : (
                  <div className="lesson-prose space-y-1 text-xs" style={{ color: 'var(--text-primary)' }}>
                    <div
                      className="flex items-center gap-1 text-[11px] font-semibold"
                      style={{ color: 'var(--ok-text)' }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Insight
                    </div>
                    <RichMath text={ch.revealInsight} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
