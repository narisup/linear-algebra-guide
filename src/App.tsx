import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Menu, Settings } from 'lucide-react';
import { ThemeProvider } from './theme/themeContext';
import { SettingsProvider } from './settings/settingsContext';
import { ActiveRoute } from './types/curriculum';
import { findLecture, findUnit } from './data/curriculum';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { LectureView } from './components/LectureView';
import { UnitSummaryView } from './components/UnitSummaryView';
import { PracticeQuizView } from './components/PracticeQuizView';
import { MissedQuestionsView } from './components/MissedQuestionsView';
import { SettingsModal } from './components/SettingsModal';
import { FormulaSheetDrawer, FormulaTabId } from './components/FormulaSheetDrawer';

export const LAST_LESSON_STORAGE_KEY = 'la_guide_last_lesson_v1';

function AppShell() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>({ type: 'home' });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const isHome = activeRoute.type === 'home';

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
          onNavigate={setActiveRoute}
          onOpenFormulas={() => setFormulaOpen(true)}
        />
      );
    }
    if (activeRoute.type === 'practice') {
      return <PracticeQuizView initialUnitIds={activeRoute.initialUnitIds} />;
    }
    if (activeRoute.type === 'missed') {
      return <MissedQuestionsView onNavigate={setActiveRoute} />;
    }
    if (activeRoute.type === 'summary') {
      const unit = findUnit(activeRoute.unitId);
      if (unit) {
        return (
          <UnitSummaryView
            key={unit.id}
            unit={unit}
            onNavigate={setActiveRoute}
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
            onNavigate={setActiveRoute}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        );
      }
    }
    return (
      <HomeView
        onNavigate={setActiveRoute}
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
          onSelectRoute={setActiveRoute}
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
          {renderContent()}
        </main>
      </div>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <FormulaSheetDrawer
        key={activeFormulaTab}
        isOpen={formulaOpen}
        onClose={() => setFormulaOpen(false)}
        defaultTab={activeFormulaTab}
      />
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
