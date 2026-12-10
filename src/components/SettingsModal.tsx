import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useTheme } from '../theme/themeContext';
import { ProseFontSize, useSettings } from '../settings/settingsContext';
import {
  DEFAULT_GEMINI_MODEL,
  clearStoredApiKey,
  getApiKeySource,
  getStoredApiKey,
  getStoredGeminiModel,
  saveStoredApiKey,
  saveStoredGeminiModel,
  subscribeApiKeyChanges,
  testGeminiConnection,
} from '../services/geminiService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FONT_SIZE_OPTIONS: { id: ProseFontSize; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'default', label: 'Default' },
  { id: 'large', label: 'Large' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { theme, setTheme } = useTheme();
  const {
    settings,
    setFontSize,
    setShowTextbookRefs,
    setAiEnabled,
    clearMissedDeck,
    resetAllStudyProgress,
  } = useSettings();

  const [inputKey, setInputKey] = useState('');
  const [inputModel, setInputModel] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keySource, setKeySource] = useState<'local' | 'env' | 'none'>(() => getApiKeySource());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<
    { ok: true; latencyMs: number } | { ok: false; message: string } | null
  >(null);

  const [confirmAction, setConfirmAction] = useState<'missed' | 'all' | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setInputKey(getStoredApiKey());
      setInputModel(getStoredGeminiModel() || DEFAULT_GEMINI_MODEL);
      setSourceSafely();
    };
    function setSourceSafely() {
      setKeySource(getApiKeySource());
    }
    sync();
    return subscribeApiKeyChanges(sync);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmAction(null);
      setResetNotice(null);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredApiKey(inputKey);
    saveStoredGeminiModel(inputModel);
    setKeySource(getApiKeySource());
    setTestResult(null);
  };

  const handleClearKey = () => {
    clearStoredApiKey();
    setInputKey('');
    setKeySource(getApiKeySource());
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    if (testing) return;
    if (inputKey.trim() !== getStoredApiKey()) {
      saveStoredApiKey(inputKey);
      setKeySource(getApiKeySource());
    }
    saveStoredGeminiModel(inputModel);
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testGeminiConnection(
        inputKey.trim() || undefined,
        inputModel.trim() || DEFAULT_GEMINI_MODEL
      );
      setTestResult({ ok: true, latencyMs: res.latencyMs });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Connection failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-base font-semibold">Settings</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Display, textbook citations, optional AI key, and study progress
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 transition hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-5">
          {/* 1. Theme Selector */}
          <section className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Theme
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className="flex items-center gap-3 rounded-lg border p-3 text-left transition"
                style={{
                  backgroundColor: '#191718',
                  borderColor: theme === 'dark' ? 'var(--accent)' : 'var(--border-subtle)',
                  boxShadow: theme === 'dark' ? '0 0 0 1px var(--accent)' : 'none',
                  color: '#F2EFEF',
                }}
              >
                <div className="flex shrink-0 -space-x-1">
                  <span className="h-5 w-5 rounded-full border border-white/15 bg-[#111011]" />
                  <span className="h-5 w-5 rounded-full border border-white/15 bg-[#9E344B]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold">Charcoal &amp; Maroon</div>
                  <div className="text-[11px] text-[#A39A9E]">Dark (Default)</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className="flex items-center gap-3 rounded-lg border p-3 text-left transition"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderColor: theme === 'light' ? 'var(--accent)' : 'var(--border-subtle)',
                  boxShadow: theme === 'light' ? '0 0 0 1px var(--accent)' : 'none',
                  color: '#1A1819',
                }}
              >
                <div className="flex shrink-0 -space-x-1">
                  <span className="h-5 w-5 rounded-full border border-black/15 bg-[#F5F2EB]" />
                  <span className="h-5 w-5 rounded-full border border-black/15 bg-[#FFFFFF]" />
                  <span className="h-5 w-5 rounded-full border border-black/15 bg-[#7A1E34]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold">Warm Paper</div>
                  <div className="text-[11px] text-[#5C5457]">Light Textbook</div>
                </div>
              </button>
            </div>
          </section>

          {/* 2. Reading Font Size */}
          <section className="space-y-2.5 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Reading Font Size
                </div>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Scales lesson prose and math equations without shifting navigation or canvases.
                </p>
              </div>
            </div>
            <div
              className="inline-flex rounded-lg border p-1"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {FONT_SIZE_OPTIONS.map((opt) => {
                const active = settings.fontSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFontSize(opt.id)}
                    className="rounded-md px-3.5 py-1.5 text-xs font-medium transition"
                    style={
                      active
                        ? { backgroundColor: 'var(--accent)', color: '#FFFFFF' }
                        : { color: 'var(--text-muted)' }
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Textbook References Toggle */}
          <section className="border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Textbook References
                </div>
                <div className="mt-1 text-sm font-medium">Show Anton 11th ed. citations</div>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Displays textbook section numbers and PDF source references alongside theorems and problems.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.showTextbookRefs}
                onClick={() => setShowTextbookRefs(!settings.showTextbookRefs)}
                className="relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition"
                style={{
                  backgroundColor: settings.showTextbookRefs ? 'var(--accent)' : 'var(--bg-page)',
                  borderColor: settings.showTextbookRefs ? 'var(--accent)' : 'var(--border-strong)',
                }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.showTextbookRefs ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* 4. Optional AI Tutor (Experimental) */}
          <section className="space-y-3 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Optional AI Tutor (Experimental)
                </div>
                <div className="mt-1 text-sm font-medium">
                  Enable AI features (Bring Your Own Gemini Key)
                </div>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Turns on the office-hours chat assistant and practice question generator inside lessons. Off by default.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.aiEnabled}
                onClick={() => setAiEnabled(!settings.aiEnabled)}
                className="relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition"
                style={{
                  backgroundColor: settings.aiEnabled ? 'var(--accent)' : 'var(--bg-page)',
                  borderColor: settings.aiEnabled ? 'var(--accent)' : 'var(--border-strong)',
                }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.aiEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {settings.aiEnabled && (
              <form
                onSubmit={handleSaveKey}
                className="space-y-3 rounded-lg border p-4"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label htmlFor="settings-gemini-key" className="font-medium">
                    Google Gemini API Key
                  </label>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium hover:underline"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    <span>Google AI Studio</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="relative">
                  <input
                    id="settings-gemini-key"
                    type={showKey ? 'text' : 'password'}
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    placeholder={
                      keySource === 'env' ? 'Using VITE_GEMINI_API_KEY from environment' : 'AIzaSy...'
                    }
                    autoComplete="off"
                    className="w-full rounded-md border py-2 pl-3 pr-9 font-mono text-xs focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  >
                    {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-gemini-model"
                    className="block text-[11px] font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Model ID (optional)
                  </label>
                  <input
                    id="settings-gemini-model"
                    type="text"
                    value={inputModel}
                    onChange={(e) => setInputModel(e.target.value)}
                    placeholder={DEFAULT_GEMINI_MODEL}
                    autoComplete="off"
                    className="w-full rounded-md border px-3 py-1.5 font-mono text-xs focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-md px-3 py-1.5 text-xs font-medium text-white transition"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      Save Key
                    </button>
                    <button
                      type="button"
                      onClick={handleTestConnection}
                      disabled={testing || (!inputKey.trim() && keySource === 'none')}
                      className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition disabled:opacity-45"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {testing && <Loader2 className="h-3 w-3 animate-spin" />}
                      <span>{testing ? 'Testing...' : 'Test Connection'}</span>
                    </button>
                  </div>

                  {getStoredApiKey() && (
                    <button
                      type="button"
                      onClick={handleClearKey}
                      className="inline-flex items-center gap-1 text-xs hover:underline"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="h-3 w-3" /> Clear Key
                    </button>
                  )}
                </div>

                {testResult && (
                  <div
                    className="flex items-start gap-2 rounded-md border px-3 py-2 text-xs"
                    style={
                      testResult.ok
                        ? {
                            backgroundColor: 'var(--ok-soft)',
                            borderColor: 'var(--ok-border)',
                            color: 'var(--ok-text)',
                          }
                        : {
                            backgroundColor: 'var(--err-soft)',
                            borderColor: 'var(--err-border)',
                            color: 'var(--err-text)',
                          }
                    }
                  >
                    {testResult.ok ? (
                      <>
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>Connected ({testResult.latencyMs} ms)</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="break-words">{testResult.message}</span>
                      </>
                    )}
                  </div>
                )}

                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Stored locally in browser <code className="font-mono">localStorage</code> and sent directly to Google AI Studio.
                </p>
              </form>
            )}
          </section>

          {/* 5. Reset Study Progress */}
          <section className="space-y-3 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Reset Study Progress
            </div>

            <div className="flex flex-wrap gap-2.5">
              {confirmAction === 'missed' ? (
                <div
                  className="flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--err-soft)',
                    borderColor: 'var(--err-border)',
                  }}
                >
                  <span>Clear all missed questions?</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearMissedDeck();
                      setConfirmAction(null);
                      setResetNotice('Missed Questions Deck cleared.');
                    }}
                    className="rounded px-2.5 py-1 font-medium text-white"
                    style={{ backgroundColor: 'var(--err)' }}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded border px-2.5 py-1"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setResetNotice(null);
                    setConfirmAction('missed');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear Missed Questions Deck
                </button>
              )}

              {confirmAction === 'all' ? (
                <div
                  className="flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--err-soft)',
                    borderColor: 'var(--err-border)',
                  }}
                >
                  <span>Reset missed deck &amp; saved generated questions?</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetAllStudyProgress();
                      setConfirmAction(null);
                      setResetNotice('All study progress reset.');
                    }}
                    className="rounded px-2.5 py-1 font-medium text-white"
                    style={{ backgroundColor: 'var(--err)' }}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded border px-2.5 py-1"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setResetNotice(null);
                    setConfirmAction('all');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset All Study Progress
                </button>
              )}
            </div>

            {resetNotice && (
              <p className="text-xs font-medium" style={{ color: 'var(--ok-text)' }}>
                {resetNotice}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
