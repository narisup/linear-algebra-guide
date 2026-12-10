import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

export interface ThemeTokens {
  bgPage: string;
  bgSurface: string;
  bgElevated: string;
  bgSidebar: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  gold: string;
  goldText: string;
  ok: string;
  err: string;
}

export const THEME_TOKENS: Record<ThemeMode, ThemeTokens> = {
  dark: {
    bgPage: '#111011',
    bgSurface: '#191718',
    bgElevated: '#211E20',
    bgSidebar: '#141314',
    borderSubtle: '#2A2628',
    borderStrong: '#3B3538',
    textPrimary: '#F2EFEF',
    textSecondary: '#CFC8CB',
    textMuted: '#A39A9E',
    accent: '#9E344B',
    accentHover: '#B5415A',
    accentText: '#E598A8',
    gold: '#C8A258',
    goldText: '#DEC082',
    ok: '#4E9F76',
    err: '#C25464',
  },
  light: {
    bgPage: '#F5F2EB',
    bgSurface: '#FFFFFF',
    bgElevated: '#F6F3EC',
    bgSidebar: '#FBF9F5',
    borderSubtle: '#E2DCD2',
    borderStrong: '#CCC4B8',
    textPrimary: '#1A1819',
    textSecondary: '#3A3537',
    textMuted: '#5C5457',
    accent: '#7A1E34',
    accentHover: '#922640',
    accentText: '#7A1E34',
    gold: '#8C6823',
    goldText: '#74551A',
    ok: '#266D4B',
    err: '#9E2A3B',
  },
};

const THEME_STORAGE_KEY = 'linalg_theme';

function loadInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'dark';
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  tokens: ThemeTokens;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  setTheme: () => {},
  tokens: THEME_TOKENS.dark,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(loadInitialTheme);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch {
        // ignore storage quota errors
      }
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, tokens: THEME_TOKENS[theme] }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
