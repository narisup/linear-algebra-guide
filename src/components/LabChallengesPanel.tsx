import React, { useState } from 'react';
import { CheckCircle2, Eye, FlaskConical } from 'lucide-react';
import { AccentColor, LabStage } from '../types/curriculum';
import { UNIT_ACCENTS } from '../utils/accentStyles';
import { RichMath } from './MathTex';

export const LabChallengesPanel: React.FC<{ lab: LabStage; accent: AccentColor }> = ({
  lab,
  accent,
}) => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const acc = UNIT_ACCENTS[accent];

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-whiteboard-panel p-6 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${acc.badge}`}>
            <FlaskConical className="h-4 w-4" />
          </div>
          <div>
            <span className={`text-[11px] font-bold uppercase tracking-widest ${acc.text}`}>
              Stage 5 · Unlocked Interactive Lab
            </span>
            <h2 className="text-lg font-bold text-white">Guided Lab Challenges</h2>
          </div>
        </div>
        <span className="font-mono text-[11px] font-medium text-emerald-300">
          All Controls Unlocked
        </span>
      </div>

      <div className="mb-5 text-sm text-slate-300">
        <RichMath text={lab.intro} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {lab.challenges.map((ch, idx) => {
          const isRevealed = !!revealed[ch.id];
          return (
            <div
              key={ch.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-slate-900/65 p-4"
            >
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${acc.badge}`}>
                    LAB {idx + 1}
                  </span>
                  <h3 className="text-xs font-bold text-white">{ch.title}</h3>
                </div>
                <div className="text-xs leading-relaxed text-slate-300">
                  <RichMath text={ch.instruction} />
                </div>
              </div>

              <div className="mt-3.5 border-t border-slate-800/70 pt-2.5">
                {!isRevealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => ({ ...prev, [ch.id]: true }))}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 transition hover:text-amber-200"
                  >
                    <Eye className="h-3.5 w-3.5" /> Check Expected Insight
                  </button>
                ) : (
                  <div className="space-y-1 text-[11px] text-emerald-200">
                    <div className="flex items-center gap-1 font-bold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Insight:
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
