import { AccentColor } from '../types/curriculum';

export interface UnitAccentTokens {
  dot: string;
  text: string;
  textSoft: string;
  badge: string;
  borderAccent: string;
  borderLeftAccent: string;
  activeStage: string;
  activeStepBtn: string;
  activePill: string;
  buttonPrimary: string;
  buttonHoverBorder: string;
  glowBg: string;
  hex: string;
}

export const UNIT_ACCENTS: Record<AccentColor, UnitAccentTokens> = {
  cyan: {
    dot: 'bg-cyan-400',
    text: 'text-cyan-400',
    textSoft: 'text-cyan-200',
    badge: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300',
    borderAccent: 'border-cyan-500/35',
    borderLeftAccent: 'border-l-cyan-400',
    activeStage: 'border-cyan-400/70 bg-cyan-500/15 text-cyan-100 shadow-lg shadow-cyan-500/10',
    activeStepBtn: 'border-cyan-400 bg-cyan-500/25 text-white ring-2 ring-cyan-400/30',
    activePill: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
    buttonPrimary: 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30',
    buttonHoverBorder: 'hover:border-cyan-400/50',
    glowBg: 'from-cyan-950/20 via-slate-950/90 to-slate-950/95',
    hex: '#22d3ee',
  },
  violet: {
    dot: 'bg-violet-400',
    text: 'text-violet-400',
    textSoft: 'text-violet-200',
    badge: 'border-violet-500/35 bg-violet-500/10 text-violet-300',
    borderAccent: 'border-violet-500/35',
    borderLeftAccent: 'border-l-violet-400',
    activeStage: 'border-violet-400/70 bg-violet-500/15 text-violet-100 shadow-lg shadow-violet-500/10',
    activeStepBtn: 'border-violet-400 bg-violet-500/25 text-white ring-2 ring-violet-400/30',
    activePill: 'border-violet-400/50 bg-violet-500/15 text-violet-200',
    buttonPrimary: 'border-violet-400/50 bg-violet-500/20 text-violet-100 hover:bg-violet-500/30',
    buttonHoverBorder: 'hover:border-violet-400/50',
    glowBg: 'from-violet-950/20 via-slate-950/90 to-slate-950/95',
    hex: '#a78bfa',
  },
  emerald: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    textSoft: 'text-emerald-200',
    badge: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
    borderAccent: 'border-emerald-500/35',
    borderLeftAccent: 'border-l-emerald-400',
    activeStage: 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100 shadow-lg shadow-emerald-500/10',
    activeStepBtn: 'border-emerald-400 bg-emerald-500/25 text-white ring-2 ring-emerald-400/30',
    activePill: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
    buttonPrimary: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30',
    buttonHoverBorder: 'hover:border-emerald-400/50',
    glowBg: 'from-emerald-950/20 via-slate-950/90 to-slate-950/95',
    hex: '#34d399',
  },
  amber: {
    dot: 'bg-amber-400',
    text: 'text-amber-400',
    textSoft: 'text-amber-200',
    badge: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
    borderAccent: 'border-amber-500/35',
    borderLeftAccent: 'border-l-amber-400',
    activeStage: 'border-amber-400/70 bg-amber-500/15 text-amber-100 shadow-lg shadow-amber-500/10',
    activeStepBtn: 'border-amber-400 bg-amber-500/25 text-white ring-2 ring-amber-400/30',
    activePill: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
    buttonPrimary: 'border-amber-400/50 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30',
    buttonHoverBorder: 'hover:border-amber-400/50',
    glowBg: 'from-amber-950/20 via-slate-950/90 to-slate-950/95',
    hex: '#fbbf24',
  },
  rose: {
    dot: 'bg-rose-400',
    text: 'text-rose-400',
    textSoft: 'text-rose-200',
    badge: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    borderAccent: 'border-rose-500/35',
    borderLeftAccent: 'border-l-rose-400',
    activeStage: 'border-rose-400/70 bg-rose-500/15 text-rose-100 shadow-lg shadow-rose-500/10',
    activeStepBtn: 'border-rose-400 bg-rose-500/25 text-white ring-2 ring-rose-400/30',
    activePill: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
    buttonPrimary: 'border-rose-400/50 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30',
    buttonHoverBorder: 'hover:border-rose-400/50',
    glowBg: 'from-rose-950/20 via-slate-950/90 to-slate-950/95',
    hex: '#fb7185',
  },
};
