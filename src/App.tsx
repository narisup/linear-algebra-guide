import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Menu, Moon, Search, Settings, Sun } from 'lucide-react';
import { ThemeProvider, useTheme } from './theme/themeContext';
import { SettingsProvider } from './settings/settingsContext';
import { ActiveRoute } from './types/curriculum';
import { findLecture, findUnit } from './data/curriculum';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import type { FormulaTabId } from './components/FormulaSheetDrawer';

const LectureView = lazy(() =>
  import('./components/LectureView').then((m) => ({ default: m.LectureView }))
);
const UnitSummaryView = lazy(() =>
  import('./components/UnitSummaryView').then((m) => ({ default: m.UnitSummaryView }))
);
const PracticeQuizView = lazy(() =>
  import('./components/PracticeQuizView').then((m) => ({ default: m.PracticeQuizView }))
);
const DrillsView = lazy(() =>
  import('./components/DrillsView').then((m) => ({ default: m.DrillsView }))
);
const MissedQuestionsView = lazy(() =>
  import('./components/MissedQuestionsView').then((m) => ({ default: m.MissedQuestionsView }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const FormulaSheetDrawer = lazy(() =>
  import('./components/FormulaSheetDrawer').then((m) => ({ default: m.FormulaSheetDrawer }))
);

export const LAST_LESSON_STORAGE_KEY = 'la_guide_last_lesson_v1';

const BASE_TITLE = 'Linear Algebra — Interactive Guide';

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
}

function parseHashRoute(rawHash: string): ActiveRoute {
  const stripped = rawHash.replace(/^#/, '').trim();
  const withSlash = stripped.startsWith('/') ? stripped : `/${stripped}`;
  const normalized = withSlash.replace(/\/+$/, '') || '/';

  if (normalized === '/') {
    return { type: 'home' };
  }
  if (normalized === '/quiz') {
    return { type: 'practice' };
  }
  if (normalized === '/drills') {
    return { type: 'drills', tab: 'compute' };
  }
  if (normalized === '/drills/rref') {
    return { type: 'drills', tab: 'rref' };
  }
  if (normalized === '/drills/tf') {
    return { type: 'drills', tab: 'tf' };
  }
  if (normalized === '/missed') {
    return { type: 'missed' };
  }
  if (normalized.startsWith('/lesson/')) {
    const lectureId = safeDecode(normalized.slice('/lesson/'.length));
    if (lectureId && findLecture(lectureId)) {
      return { type: 'lecture', lectureId };
    }
    return { type: 'home' };
  }
  if (normalized.startsWith('/unit/')) {
    const unitId = safeDecode(normalized.slice('/unit/'.length));
    if (unitId && findUnit(unitId)) {
      return { type: 'summary', unitId };
    }
    return { type: 'home' };
  }
  return { type: 'home' };
}

function routeToHash(route: ActiveRoute): string {
  switch (route.type) {
    case 'home':
      return '#/';
    case 'lecture':
      return `#/lesson/${encodeURIComponent(route.lectureId)}`;
    case 'summary':
      return `#/unit/${encodeURIComponent(route.unitId)}`;
    case 'practice':
      return '#/quiz';
    case 'drills':
      if (route.tab === 'rref') return '#/drills/rref';
      if (route.tab === 'tf') return '#/drills/tf';
      return '#/drills';
    case 'missed':
      return '#/missed';
  }
}

function routesEqual(a: ActiveRoute, b: ActiveRoute): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'lecture' && b.type === 'lecture') return a.lectureId === b.lectureId;
  if (a.type === 'summary' && b.type === 'summary') return a.unitId === b.unitId;
  if (a.type === 'drills' && b.type === 'drills') return (a.tab ?? 'compute') === (b.tab ?? 'compute');
  return true;
}

function getDocumentTitle(route: ActiveRoute): string {
  if (route.type === 'home') return BASE_TITLE;
  if (route.type === 'practice') return 'Practice Quiz Builder — Linear Algebra';
  if (route.type === 'drills') return 'Computational Drills — Linear Algebra';
  if (route.type === 'missed') return 'Missed Questions — Linear Algebra';
  if (route.type === 'summary') {
    const unit = findUnit(route.unitId);
    if (unit) {
      return `${unit.unitCode ?? `Unit ${unit.number}`} Summary: ${unit.shortTitle} — Linear Algebra`;
    }
    return 'Unit Summary — Linear Algebra';
  }
  if (route.type === 'lecture') {
    const found = findLecture(route.lectureId);
    if (found) {
      return `${found.lecture.numberLabel} ${found.lecture.title} — Linear Algebra`;
    }
  }
  return BASE_TITLE;
}

function AppShell() {
  const { theme, setTheme } = useTheme();
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { type: 'home' }
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const homeSearchRef = useRef<HTMLInputElement>(null);
  const isHome = activeRoute.type === 'home';

  const navigateTo = useCallback((nextRoute: ActiveRoute) => {
    setActiveRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const nextHash = routeToHash(nextRoute);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const expectedHash = routeToHash(activeRoute);
    if (window.location.hash !== expectedHash) {
      window.history.replaceState(null, '', expectedHash);
    }
    // Only normalize invalid/empty hash on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      const canonicalHash = routeToHash(parsed);
      if (window.location.hash !== canonicalHash) {
        window.history.replaceState(null, '', canonicalHash);
      }
      setActiveRoute((prev) => (routesEqual(prev, parsed) ? prev : parsed));
      setMobileOpen(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = getDocumentTitle(activeRoute);
    }
  }, [activeRoute]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (settingsOpen) return;
      const isCmdOrCtrlK = (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k';
      const isSlash =
        e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditableTarget(e.target);

      if (!isCmdOrCtrlK && !isSlash) return;

      e.preventDefault();
      setPaletteOpen((open) => !open);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsOpen]);

  const activeFormulaTab = useMemo<FormulaTabId>(() => {
    const unitId =
      activeRoute.type === 'lecture'
        ? findLecture(activeRoute.lectureId)?.unit.id
        : activeRoute.type === 'summary'
        ? activeRoute.unitId
        : undefined;

    if (unitId === 'topic-complex' || unitId === 'topic-crypto') return 'special';
    if (
      unitId === 'unit-1-matrices' ||
      unitId === 'unit-2-determinants' ||
      unitId === 'unit-3-vectors' ||
      unitId === 'unit-4-spaces' ||
      unitId === 'unit-5-basis' ||
      unitId === 'unit-6-eigen'
    ) {
      return unitId;
    }
    return 'unit-1-matrices';
  }, [activeRoute]);

  const breadcrumb = useMemo(() => {
    if (activeRoute.type === 'home') return 'Overview';
    if (activeRoute.type === 'practice') return 'Practice Quiz Builder';
    if (activeRoute.type === 'drills') return 'Computational Drills';
    if (activeRoute.type === 'missed') return 'Missed Questions';
    if (activeRoute.type === 'summary') {
      const unit = findUnit(activeRoute.unitId);
      return unit ? `${unit.unitCode ?? `Unit ${unit.number}`} · Summary` : 'Unit Summary';
    }
    if (activeRoute.type === 'lecture') {
      const found = findLecture(activeRoute.lectureId);
      if (found) {
        return `${found.unit.unitCode ?? `Unit ${found.unit.number}`} · ${found.lecture.numberLabel}`;
      }
    }
    return '';
  }, [activeRoute]);

  useEffect(() => {
    if (activeRoute.type === 'lecture') {
      try {
        window.localStorage.setItem(LAST_LESSON_STORAGE_KEY, activeRoute.lectureId);
      } catch {
        // ignore storage quota errors
      }
    }
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeRoute]);

  const renderContent = () => {
    if (activeRoute.type === 'home') {
      return (
        <HomeView
          onNavigate={navigateTo}
          onOpenFormulas={() => setFormulaOpen(true)}
          searchInputRef={homeSearchRef}
        />
      );
    }
    if (activeRoute.type === 'practice') {
      return <PracticeQuizView initialUnitIds={activeRoute.initialUnitIds} />;
    }
    if (activeRoute.type === 'drills') {
      return <DrillsView initialTab={activeRoute.tab} onNavigate={navigateTo} />;
    }
    if (activeRoute.type === 'missed') {
      return <MissedQuestionsView onNavigate={navigateTo} />;
    }
    if (activeRoute.type === 'summary') {
      const unit = findUnit(activeRoute.unitId);
      if (unit) {
        return (
          <UnitSummaryView
            key={unit.id}
            unit={unit}
            onNavigate={navigateTo}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        );
      }
    }
    if (activeRoute.type === 'lecture') {
      const found = findLecture(activeRoute.lectureId);
      if (found) {
        return (
          <LectureView
            unit={found.unit}
            lecture={found.lecture}
            onNavigate={navigateTo}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        );
      }
    }
    return (
      <HomeView
        onNavigate={navigateTo}
        onOpenFormulas={() => setFormulaOpen(true)}
      />
    );
  };

  return (
    <div
      className="flex h-screen w-full overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-page)',
        color: 'var(--text-primary)',
      }}
    >
      {!isHome && (
        <Sidebar
          activeRoute={activeRoute}
          onSelectRoute={navigateTo}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Top Header */}
        <header
          className="flex items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-6 lg:px-8"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            {isHome ? (
              <span
                className="text-sm font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Linear Algebra
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium lg:hidden"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" />
                  <span>Topics</span>
                </button>
                <span className="truncate text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  {breadcrumb}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Jump to...</span>
              <kbd
                className="hidden rounded border px-1 py-0.5 font-mono text-[10px] leading-none sm:inline-block"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
              <span className="hidden sm:inline">Formula Reference</span>
              <span className="sm:hidden">Formulas</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center rounded-md border p-1.5 transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
              title={theme === 'dark' ? 'Switch to Warm Paper Light' : 'Switch to Charcoal Dark'}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" style={{ color: 'var(--gold-text)' }} />
              ) : (
                <Moon className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition hover:border-[var(--accent-border)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
              aria-label="Open settings"
            >
              <Settings className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10">
          <Suspense
            fallback={
              <div
                className="mx-auto max-w-4xl py-16 text-center text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                Loading view...
              </div>
            }
          >
            {renderContent()}
          </Suspense>
        </main>
      </div>

      <Suspense fallback={null}>
        {paletteOpen && (
          <CommandPalette
            isOpen={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            onNavigate={navigateTo}
            onOpenFormulas={() => setFormulaOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}
        {settingsOpen && (
          <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
        )}
        {formulaOpen && (
          <FormulaSheetDrawer
            key={activeFormulaTab}
            isOpen={formulaOpen}
            onClose={() => setFormulaOpen(false)}
            defaultTab={activeFormulaTab}
            onNavigateLecture={(lectureId) => navigateTo({ type: 'lecture', lectureId })}
          />
        )}
      </Suspense>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <AppShell />
      </SettingsProvider>
    </ThemeProvider>
  );
}

export default App;
