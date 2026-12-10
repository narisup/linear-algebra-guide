import React, { createContext, useContext, useEffect, useState } from 'react';
import { clearAllMissedQuestions } from '../utils/missedQuestionsStore';

export type ProseFontSize = 'small' | 'default' | 'large';

export interface AppSettings {
  fontSize: ProseFontSize;
  showTextbookRefs: boolean;
  aiEnabled: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  fontSize: 'default',
  showTextbookRefs: false,
  aiEnabled: false,
};

const SETTINGS_STORAGE_KEY = 'linalg_settings_v1';
export const PROGRESS_RESET_EVENT = 'linalg-progress-reset';

const PROSE_SCALE_MAP: Record<ProseFontSize, string> = {
  small: '0.92',
  default: '1',
  large: '1.12',
};

function loadInitialSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      fontSize:
        parsed.fontSize === 'small' || parsed.fontSize === 'default' || parsed.fontSize === 'large'
          ? parsed.fontSize
          : 'default',
      showTextbookRefs: Boolean(parsed.showTextbookRefs),
      aiEnabled: Boolean(parsed.aiEnabled),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface SettingsContextValue {
  settings: AppSettings;
  setFontSize: (size: ProseFontSize) => void;
  setShowTextbookRefs: (show: boolean) => void;
  setAiEnabled: (enabled: boolean) => void;
  clearMissedDeck: () => void;
  resetAllStudyProgress: () => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  setFontSize: () => {},
  setShowTextbookRefs: () => {},
  setAiEnabled: () => {},
  clearMissedDeck: () => {},
  resetAllStudyProgress: () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);

  const persist = (next: AppSettings) => {
    setSettings(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    }
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--prose-scale', PROSE_SCALE_MAP[settings.fontSize]);
  }, [settings.fontSize]);

  const setFontSize = (fontSize: ProseFontSize) => {
    persist({ ...settings, fontSize });
  };

  const setShowTextbookRefs = (showTextbookRefs: boolean) => {
    persist({ ...settings, showTextbookRefs });
  };

  const setAiEnabled = (aiEnabled: boolean) => {
    persist({ ...settings, aiEnabled });
  };

  const clearMissedDeck = () => {
    clearAllMissedQuestions();
  };

  const resetAllStudyProgress = () => {
    clearAllMissedQuestions();
    if (typeof window !== 'undefined') {
      try {
        const keysToDelete: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (
            k &&
            (k.startsWith('math1zc3_ai_qr_') ||
              k.startsWith('math1zc3_ai_unit_') ||
              k.startsWith('linalg_visited_') ||
              k.startsWith('linalg_ai_') ||
              k === 'la_guide_last_lesson_v1')
          ) {
            keysToDelete.push(k);
          }
        }
        keysToDelete.forEach((k) => window.localStorage.removeItem(k));
        window.dispatchEvent(new Event(PROGRESS_RESET_EVENT));
      } catch {
        // ignore storage errors
      }
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setFontSize,
        setShowTextbookRefs,
        setAiEnabled,
        clearMissedDeck,
        resetAllStudyProgress,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}
