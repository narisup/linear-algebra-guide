import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { ActiveRoute, AccentColor, UnitData } from '../types/curriculum';
import { UNITS } from '../data/curriculum';

interface SidebarProps {
  activeRoute: ActiveRoute;
  onSelectRoute: (route: ActiveRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const ACCENT_CLASSES: Record<
  AccentColor,
  { dot: string; activeBg: string; activeText: string; unitText: string; border: string }
> = {
  cyan: {
    dot: 'bg-cyan-400',
    activeBg: 'bg-cyan-500/15',
    activeText: 'text-cyan-200',
    unitText: 'text-cyan-400',
    border: 'border-cyan-400',
  },
  emerald: {
    dot: 'bg-emerald-400',
    activeBg: 'bg-emerald-500/15',
    activeText: 'text-emerald-200',
    unitText: 'text-emerald-400',
    border: 'border-emerald-400',
  },
  amber: {
    dot: 'bg-amber-400',
    activeBg: 'bg-amber-500/15',
    activeText: 'text-amber-200',
    unitText: 'text-amber-400',
    border: 'border-amber-400',
  },
  rose: {
    dot: 'bg-rose-400',
    activeBg: 'bg-rose-500/15',
    activeText: 'text-rose-200',
    unitText: 'text-rose-400',
    border: 'border-rose-400',
  },
  violet: {
    dot: 'bg-violet-400',
    activeBg: 'bg-violet-500/15',
    activeText: 'text-violet-200',
    unitText: 'text-violet-400',
    border: 'border-violet-400',
  },
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onSelectRoute,
  mobileOpen,
  onCloseMobile,
}) => {
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});

  const toggleUnit = (unitId: string) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  const handleNav = (route: ActiveRoute) => {
    onSelectRoute(route);
    onCloseMobile();
  };

  const renderUnit = (unit: UnitData) => {
    const isCollapsed = !!collapsedUnits[unit.id];
    const sty = ACCENT_CLASSES[unit.accent];
    const isSummaryActive = activeRoute.type === 'summary' && activeRoute.unitId === unit.id;

    return (
      <div key={unit.id} className="space-y-1">
        <button
          type="button"
          onClick={() => toggleUnit(unit.id)}
          className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left transition hover:bg-slate-800/60"
        >
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${sty.dot}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${sty.unitText}`}>
                Unit {unit.number} · {unit.sections}
              </span>
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              )}
            </div>
            <div className="truncate text-xs font-semibold text-slate-200">{unit.shortTitle}</div>
          </div>
        </button>

        {!isCollapsed && (
          <div className="ml-3 space-y-0.5 border-l border-slate-800 pl-2.5">
            {unit.lectures.map((lec) => {
              const isActive = activeRoute.type === 'lecture' && activeRoute.lectureId === lec.id;
              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => handleNav({ type: 'lecture', lectureId: lec.id })}
                  className={`flex w-full flex-col rounded-lg border-l-2 px-2.5 py-1.5 text-left transition ${
                    isActive
                      ? `${sty.border} ${sty.activeBg} ${sty.activeText}`
                      : 'border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                    {lec.numberLabel} ({lec.sectionRef})
                  </span>
                  <span className="text-xs font-medium leading-snug">{lec.title}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleNav({ type: 'summary', unitId: unit.id })}
              className={`mt-1 flex w-full items-center gap-2 rounded-lg border-l-2 px-2.5 py-1.5 text-left text-xs font-medium transition ${
                isSummaryActive
                  ? `${sty.border} ${sty.activeBg} ${sty.activeText}`
                  : 'border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span>Unit {unit.number} Summary &amp; MCQs</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-800/90 bg-[#080c13]">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-slate-800/90 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300 shadow-inner">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">Math 1ZC3</div>
            <div className="text-[11px] font-medium text-slate-400">
              Midterm 2 Whiteboard
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Units & Lectures */}
      <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {UNITS.map((unit) => renderUnit(unit))}
      </nav>

      {/* Pinned Timed Mini-Midterm Tab at bottom */}
      <div className="border-t border-slate-800/90 p-3">
        <button
          type="button"
          onClick={() => handleNav({ type: 'midterm' })}
          className={`group flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
            activeRoute.type === 'midterm'
              ? 'border-violet-400/70 bg-gradient-to-r from-violet-500/20 to-cyan-500/15 text-white shadow-lg shadow-violet-500/10'
              : 'border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-violet-400/50 hover:bg-slate-800/80'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                activeRoute.type === 'midterm'
                  ? 'bg-violet-500/30 text-violet-200'
                  : 'bg-slate-800 text-violet-300 group-hover:bg-violet-500/20'
              }`}
            >
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <span>Timed Mini-Midterm</span>
                <Sparkles className="h-3 w-3 text-amber-300" />
              </div>
              <div className="text-[11px] text-slate-400">15 Qs · 60 min · A–E</div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-72 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
