import React from 'react';
import { AlertTriangle, BookMarked, Eye, Terminal } from 'lucide-react';
import { AccentColor, FormalTheoryStage } from '../types/curriculum';
import { UNIT_ACCENTS } from '../utils/accentStyles';
import { MathTex, RichMath } from './MathTex';

export const FormalTheoryPanel: React.FC<{
  theory: FormalTheoryStage;
  accent: AccentColor;
}> = ({ theory, accent }) => {
  const acc = UNIT_ACCENTS[accent];

  return (
    <section className="space-y-6">
      {/* Main Definitions & Theorems */}
      <div className="rounded-2xl border border-slate-800/80 bg-whiteboard-panel p-6 shadow-xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${acc.badge}`}>
              <BookMarked className="h-4 w-4" />
            </div>
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-widest ${acc.text}`}>
                Stage 2 · Exact Definitions &amp; Theorems
              </span>
              <h2 className="text-lg font-bold text-white">Formal Theory Translated to Intuition</h2>
            </div>
          </div>
          <span className="font-mono text-[11px] text-slate-400">{theory.sourcePdf}</span>
        </div>

        <div className="space-y-5">
          {theory.items.map((item, idx) => (
            <article
              key={idx}
              className={`rounded-xl border border-slate-800/80 border-l-2 ${acc.borderLeftAccent} bg-slate-900/55 p-6 shadow-md`}
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <span className="font-mono text-[11px] font-medium text-slate-400">
                  {item.badge}
                </span>
              </div>

              <div className="text-sm text-slate-200">
                <RichMath text={item.formalStatement} />
              </div>

              {item.math && (
                <div className="my-4 rounded-xl border border-slate-800/80 bg-slate-900/80 px-5 py-4 text-slate-100">
                  <MathTex tex={item.math} block />
                </div>
              )}

              {item.bullets && item.bullets.length > 0 && (
                <ul className="my-4 space-y-2 border-t border-slate-800/70 pt-4 text-sm text-slate-300">
                  {item.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${acc.dot}`} />
                      <div className="min-w-0 flex-1">
                        <RichMath text={b} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 rounded-xl border border-slate-800/70 bg-slate-950/60 px-4 py-3">
                <div className={`mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${acc.text}`}>
                  <Eye className="h-3.5 w-3.5" /> What This Actually Means Visually
                </div>
                <div className="text-sm text-slate-300">
                  <RichMath text={item.visualTranslation} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Professor's Exam Radar */}
      <div className="rounded-2xl border border-slate-800/80 border-l-2 border-l-amber-400 bg-whiteboard-panel p-6 shadow-xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-300">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                Scantron Traps &amp; True/False Pitfalls
              </span>
              <h3 className="text-base font-bold text-white">Professor&apos;s Exam Radar</h3>
            </div>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-300/90">
            Math 1ZC3 Test #2 Survival
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {theory.examRadar.map((trap, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800/80 bg-slate-900/65 p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold ${
                    trap.isMatlab ? 'text-cyan-300' : 'text-amber-300'
                  }`}
                >
                  {trap.trapTitle}
                </span>
                {trap.isMatlab && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-cyan-300">
                    <Terminal className="h-3 w-3" /> MATLAB
                  </span>
                )}
              </div>
              <div className="text-xs leading-relaxed text-slate-300">
                <RichMath text={trap.detail} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
