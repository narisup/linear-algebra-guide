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

const EDITORIAL_ACCENT_TOKENS: UnitAccentTokens = {
  dot: 'bg-[var(--accent)]',
  text: 'text-[var(--accent-text)]',
  textSoft: 'text-[var(--text-primary)]',
  badge: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]',
  borderAccent: 'border-[var(--accent-border)]',
  borderLeftAccent: 'border-l-[var(--accent)]',
  activeStage: 'border-[var(--accent)] text-[var(--text-primary)]',
  activeStepBtn: 'border-[var(--accent)] bg-[var(--accent)] text-white',
  activePill: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]',
  buttonPrimary:
    'border-[var(--accent)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] hover:border-[var(--accent-hover)]',
  buttonHoverBorder: 'hover:border-[var(--accent-border)]',
  glowBg: '',
  hex: '#9E344B',
};

const GOLD_HIGHLIGHT_TOKENS: UnitAccentTokens = {
  ...EDITORIAL_ACCENT_TOKENS,
  dot: 'bg-[var(--gold)]',
  text: 'text-[var(--gold-text)]',
  badge: 'border-[var(--gold-border)] bg-[var(--gold-soft)] text-[var(--gold-text)]',
  borderLeftAccent: 'border-l-[var(--gold)]',
  hex: '#C8A258',
};

export const UNIT_ACCENTS: Record<AccentColor, UnitAccentTokens> = {
  cyan: EDITORIAL_ACCENT_TOKENS,
  violet: EDITORIAL_ACCENT_TOKENS,
  emerald: EDITORIAL_ACCENT_TOKENS,
  amber: GOLD_HIGHLIGHT_TOKENS,
  rose: EDITORIAL_ACCENT_TOKENS,
  indigo: EDITORIAL_ACCENT_TOKENS,
};
