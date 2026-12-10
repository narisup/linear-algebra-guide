import React from 'react';
import { useCanvasPalette } from '../theme/canvasPalette';

export interface TelemetryItem {
  label: string;
  value: string;
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate' | 'primary' | 'secondary' | 'tertiary' | 'ok' | 'err';
}

const TONE_CLASS: Record<string, string> = {
  cyan: 'text-cyan-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
  rose: 'text-rose-300',
  violet: 'text-violet-300',
  slate: 'text-slate-200',
  primary: 'text-rose-300',
  secondary: 'text-amber-300',
  tertiary: 'text-sky-300',
  ok: 'text-emerald-300',
  err: 'text-rose-300',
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
            <span className={`font-mono text-[10px] font-bold ${TONE_CLASS[badge.tone] ?? 'text-slate-200'}`}>
              {badge.text}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono">
        {items.map((it, idx) => (
          <div key={idx} className="flex items-baseline gap-1">
            <span className="text-slate-400">{it.label}:</span>
            <span className={`font-semibold ${TONE_CLASS[it.tone ?? 'slate'] ?? 'text-slate-200'}`}>
              {it.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DockedTelemetryBar: React.FC<{
  title?: string;
  badge?: { text: string; tone?: TelemetryItem['tone'] };
  items: TelemetryItem[];
  rightSlot?: React.ReactNode;
}> = ({ title, badge, items, rightSlot }) => {
  const palette = useCanvasPalette();

  const resolveToneColor = (tone?: TelemetryItem['tone']): string => {
    switch (tone) {
      case 'primary':
      case 'rose':
        return palette.primary;
      case 'secondary':
      case 'amber':
        return palette.secondary;
      case 'tertiary':
      case 'cyan':
      case 'violet':
        return palette.tertiary;
      case 'ok':
      case 'emerald':
        return palette.ok;
      case 'err':
        return palette.err;
      default:
        return palette.text;
    }
  };

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b px-3.5 py-2 text-[11px]"
      style={{
        backgroundColor: palette.badgeBg,
        borderColor: palette.border,
        color: palette.text,
      }}
    >
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
        {title && (
          <span
            className="font-sans text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: palette.textMuted }}
          >
            {title}
          </span>
        )}
        {badge && (
          <span
            className="rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.badgeBorder,
              color: resolveToneColor(badge.tone),
            }}
          >
            {badge.text}
          </span>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono">
          {items.map((it, idx) => (
            <span key={idx} className="inline-flex items-baseline gap-1">
              <span style={{ color: palette.textMuted }}>{it.label}:</span>
              <span className="font-semibold" style={{ color: resolveToneColor(it.tone) }}>
                {it.value}
              </span>
            </span>
          ))}
        </div>
      </div>
      {rightSlot && <div className="flex items-center gap-1.5">{rightSlot}</div>}
    </div>
  );
};
