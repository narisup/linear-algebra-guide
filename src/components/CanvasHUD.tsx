import React from 'react';

export interface TelemetryItem {
  label: string;
  value: string;
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate';
}

const TONE_CLASS: Record<NonNullable<TelemetryItem['tone']>, string> = {
  cyan: 'text-cyan-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
  rose: 'text-rose-300',
  violet: 'text-violet-300',
  slate: 'text-slate-200',
};

export const CanvasHUD: React.FC<{
  title?: string;
  badge?: { text: string; tone: NonNullable<TelemetryItem['tone']> };
  items: TelemetryItem[];
  position?: 'top-left' | 'top-right';
}> = ({ title, badge, items, position = 'top-left' }) => {
  const posCls = position === 'top-right' ? 'right-3 top-3' : 'left-3 top-3';
  return (
    <div
      className={`pointer-events-none absolute ${posCls} z-10 max-w-[88%] rounded-xl border border-slate-800/90 bg-slate-950/80 px-3 py-2 text-[11px] shadow-lg backdrop-blur-md`}
    >
      {(title || badge) && (
        <div className="mb-1 flex items-center justify-between gap-3">
          {title && (
            <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {title}
            </span>
          )}
          {badge && (
            <span className={`font-mono text-[10px] font-bold ${TONE_CLASS[badge.tone]}`}>
              {badge.text}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono">
        {items.map((it, idx) => (
          <div key={idx} className="flex items-baseline gap-1">
            <span className="text-slate-400">{it.label}:</span>
            <span className={`font-semibold ${TONE_CLASS[it.tone ?? 'slate']}`}>{it.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
