import { useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { ActiveRoute } from './types/curriculum';
import { ALL_LECTURES, findLecture, findUnit } from './data/curriculum';
import { Sidebar } from './components/Sidebar';
import { LectureView } from './components/LectureView';
import { UnitSummaryView } from './components/UnitSummaryView';
import { TimedMidtermView } from './components/TimedMidtermView';

export function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>({
    type: 'lecture',
    lectureId: ALL_LECTURES[0].id,
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeRoute]);

  const renderContent = () => {
    if (activeRoute.type === 'midterm') {
      return <TimedMidtermView />;
    }
    if (activeRoute.type === 'summary') {
      const unit = findUnit(activeRoute.unitId);
      if (unit) return <UnitSummaryView key={unit.id} unit={unit} onNavigate={setActiveRoute} />;
    }
    if (activeRoute.type === 'lecture') {
      const found = findLecture(activeRoute.lectureId);
      if (found) {
        return (
          <LectureView
            unit={found.unit}
            lecture={found.lecture}
            onNavigate={setActiveRoute}
          />
        );
      }
    }
    return null;
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0b0f17] text-slate-100">
      <Sidebar
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex items-center justify-between border-b border-slate-800 bg-[#080c13] px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200"
          >
            <Menu className="h-4 w-4 text-cyan-400" /> Lectures
          </button>
          <span className="text-xs font-bold text-slate-200">
            Math 1ZC3 · Midterm 2
          </span>
        </header>

        <main
          ref={mainRef}
          className="bg-chalk-grid flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8"
        >
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
