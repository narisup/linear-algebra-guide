import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  ChevronDown,
  ChevronRight,
  Layers,
  ListChecks,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { ActiveRoute, UnitData } from '../types/curriculum';
import { CORE_UNITS, SPECIAL_TOPIC_UNITS, searchCurriculum } from '../data/curriculum';
import { useMissedQuestions } from '../utils/missedQuestionsStore';

interface SidebarProps {
  activeRoute: ActiveRoute;
  onSelectRoute: (route: ActiveRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  searchFocusSignal?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onSelectRoute,
  mobileOpen,
  onCloseMobile,
  searchFocusSignal = 0,
}) => {
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState('');
  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const missedEntries = useMissedQuestions();

  useEffect(() => {
    if (searchFocusSignal === 0) return;
    const rafId = window.requestAnimationFrame(() => {
      const target = mobileOpen ? mobileSearchRef.current : desktopSearchRef.current;
      target?.focus();
      target?.select();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [searchFocusSignal, mobileOpen]);

  const searchResults = useMemo(() => searchCurriculum(query), [query]);

  const toggleUnit = (unitId: string) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  const handleNav = (route: ActiveRoute) => {
    onSelectRoute(route);
    onCloseMobile();
  };

  const renderUnit = (unit: UnitData) => {
    const isCollapsed = !!collapsedUnits[unit.id];
    const isSummaryActive = activeRoute.type === 'summary' && activeRoute.unitId === unit.id;

    return (
      <div key={unit.id} className="space-y-0.5">
        <button
          type="button"
          onClick={() => toggleUnit(unit.id)}
          className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition hover:bg-[var(--bg-elevated)]"
        >
          <div className="min-w-0 flex-1">
            <div
              className="font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--accent-text)' }}
            >
              {unit.unitCode ?? `Unit ${unit.number}`}
            </div>
            <div
              className="whitespace-normal text-xs font-semibold leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {unit.shortTitle}
            </div>
          </div>
          {isCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          )}
        </button>

        {!isCollapsed && (
          <div
            className="ml-2.5 space-y-0.5 border-l pl-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {unit.lectures.map((lec) => {
              const isActive = activeRoute.type === 'lecture' && activeRoute.lectureId === lec.id;
              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => handleNav({ type: 'lecture', lectureId: lec.id })}
                  className="flex w-full items-baseline gap-2 rounded-md border-l-2 px-2 py-1.5 text-left text-xs transition hover:bg-[var(--bg-elevated)]"
                  style={
                    isActive
                      ? {
                          borderLeftColor: 'var(--accent)',
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--text-primary)',
                          fontWeight: 600,
                        }
                      : {
                          borderLeftColor: 'transparent',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <span
                    className="mt-0.5 shrink-0 font-mono text-[11px]"
                    style={{ color: isActive ? 'var(--accent-text)' : 'var(--text-muted)' }}
                  >
                    {lec.numberLabel}
                  </span>
                  <span className="whitespace-normal leading-snug">{lec.title}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleNav({ type: 'summary', unitId: unit.id })}
              className="flex w-full items-center gap-2 rounded-md border-l-2 px-2 py-1 text-left text-[11px] transition hover:bg-[var(--bg-elevated)]"
              style={
                isSummaryActive
                  ? {
                      borderLeftColor: 'var(--accent)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                    }
                  : {
                      borderLeftColor: 'transparent',
                      color: 'var(--text-muted)',
                    }
              }
            >
              <Layers className="h-3 w-3 shrink-0" />
              <span>Unit Summary</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderSidebarContent = (inputRef: React.RefObject<HTMLInputElement>) => (
    <div
      className="flex h-full flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Clickable Site Brand -> Home */}
      <div
        className="flex items-center justify-between border-b px-4 py-3.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => handleNav({ type: 'home' })}
          className="text-left transition hover:opacity-80"
        >
          <div className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Linear Algebra
          </div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Interactive Guide
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1 lg:hidden"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Compact Sidebar Topic Search */}
      <div className="border-b px-3 py-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                if (query) setQuery('');
                e.currentTarget.blur();
              }
            }}
            placeholder="Search topics..."
            className={`w-full rounded-md border py-1.5 pl-8 text-xs focus:outline-none ${
              query ? 'pr-7' : 'pr-14'
            }`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: query ? 'var(--accent)' : 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Clear topic filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5 text-[10px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <kbd
                className="rounded border px-1 py-0.5 font-mono leading-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                ⌘K
              </kbd>
              <kbd
                className="rounded border px-1 py-0.5 font-mono leading-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                /
              </kbd>
            </span>
          )}
        </div>
      </div>

      {/* Scrollable Curriculum Tree OR Instant Filter Results */}
      <nav className="flex-1 space-y-2.5 overflow-y-auto px-2.5 py-3">
        {query.trim() ? (
          searchResults.length === 0 ? (
            <p className="px-2 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
              No matching topics.
            </p>
          ) : (
            <div className="space-y-1">
              {searchResults.map(({ unit, lecture }) => (
                <button
                  key={lecture.id}
                  type="button"
                  onClick={() => {
                    setQuery('');
                    handleNav({ type: 'lecture', lectureId: lecture.id });
                  }}
                  className="block w-full rounded-md px-2.5 py-2 text-left transition hover:bg-[var(--bg-elevated)]"
                >
                  <div className="whitespace-normal text-xs font-medium leading-snug" style={{ color: 'var(--text-primary)' }}>
                    <span className="mr-1.5 font-mono text-[11px]" style={{ color: 'var(--accent-text)' }}>
                      {lecture.numberLabel}
                    </span>
                    {lecture.title}
                  </div>
                  <div className="whitespace-normal text-[10px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                    {unit.title}
                  </div>
                </button>
              ))}
            </div>
          )
        ) : (
          <>
            <div className="space-y-2">{CORE_UNITS.map(renderUnit)}</div>

            {/* Subtle Horizontal Divider */}
            <div className="border-t pt-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <div
                className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Special Topics
              </div>
              <div className="space-y-2">{SPECIAL_TOPIC_UNITS.map(renderUnit)}</div>
            </div>
          </>
        )}
      </nav>

      {/* Bottom Study Tools */}
      <div className="space-y-1.5 border-t p-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => handleNav({ type: 'drills' })}
          className="flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-left text-xs font-medium transition hover:bg-[var(--bg-elevated)]"
          style={
            activeRoute.type === 'drills'
              ? {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--text-primary)',
                }
              : {
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <Calculator className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <span>Computational Drills</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav({ type: 'practice' })}
          className="flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-left text-xs font-medium transition hover:bg-[var(--bg-elevated)]"
          style={
            activeRoute.type === 'practice'
              ? {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--text-primary)',
                }
              : {
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <ListChecks className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <span>Practice Quiz Builder</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav({ type: 'missed' })}
          className="flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs font-medium transition hover:bg-[var(--bg-elevated)]"
          style={
            activeRoute.type === 'missed'
              ? {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--text-primary)',
                }
              : {
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <span className="flex items-center gap-2.5">
            <RotateCcw className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <span>Missed Questions</span>
          </span>
          {missedEntries.length > 0 && (
            <span
              className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
              }}
            >
              {missedEntries.length}
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[280px] shrink-0 lg:block">
        {renderSidebarContent(desktopSearchRef)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw]">
            {renderSidebarContent(mobileSearchRef)}
          </aside>
        </div>
      )}
    </>
  );
};
