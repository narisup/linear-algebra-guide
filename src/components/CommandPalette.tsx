import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Home,
  Layers,
  ListChecks,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { ActiveRoute } from '../types/curriculum';
import { UNITS } from '../data/curriculum';
import { useTheme } from '../theme/themeContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: ActiveRoute) => void;
  onOpenFormulas: () => void;
  onOpenSettings: () => void;
}

type PaletteCategory = 'Actions' | 'Lessons' | 'Formulas & Theorems' | 'Unit Summaries';

interface PaletteItem {
  id: string;
  category: PaletteCategory;
  title: string;
  subtitle?: string;
  code?: string;
  searchText: string;
  icon: 'lesson' | 'summary' | 'drills' | 'quiz' | 'missed' | 'formulas' | 'theme' | 'settings' | 'home';
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenFormulas,
  onOpenSettings,
}) => {
  const { theme, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [
      {
        id: 'act-drills',
        category: 'Actions',
        title: 'Computational Drills',
        subtitle: 'Offline procedural problems with exact fraction checking',
        searchText: 'computational drills practice problems generator determinant inverse eigenvalues',
        icon: 'drills',
        run: () => onNavigate({ type: 'drills', tab: 'compute' }),
      },
      {
        id: 'act-rref',
        category: 'Actions',
        title: 'Interactive RREF Trainer',
        subtitle: 'Apply elementary row operations step by step',
        searchText: 'rref row reduction gaussian elimination trainer operations swap scale',
        icon: 'drills',
        run: () => onNavigate({ type: 'drills', tab: 'rref' }),
      },
      {
        id: 'act-tf',
        category: 'Actions',
        title: 'True / False Counterexample Drills',
        subtitle: 'Conceptual traps with 2×2 counterexamples and proofs',
        searchText: 'true false traps conceptual counterexample proof theory',
        icon: 'drills',
        run: () => onNavigate({ type: 'drills', tab: 'tf' }),
      },
      {
        id: 'act-quiz',
        category: 'Actions',
        title: 'Practice Quiz Builder',
        subtitle: 'Custom timed or untimed MCQ sets by unit',
        searchText: 'practice quiz builder exam test mcq timed',
        icon: 'quiz',
        run: () => onNavigate({ type: 'practice' }),
      },
      {
        id: 'act-formulas',
        category: 'Actions',
        title: 'Formula Reference',
        subtitle: 'Identities, subspace tables, and pitfalls by unit',
        searchText: 'formula reference cheat sheet identities',
        icon: 'formulas',
        run: () => onOpenFormulas(),
      },
      {
        id: 'act-missed',
        category: 'Actions',
        title: 'Missed Questions',
        subtitle: 'Review missed lesson and quiz problems',
        searchText: 'missed questions deck review',
        icon: 'missed',
        run: () => onNavigate({ type: 'missed' }),
      },
      {
        id: 'act-theme',
        category: 'Actions',
        title: theme === 'dark' ? 'Switch to Warm Paper Light' : 'Switch to Charcoal Dark',
        subtitle: 'Toggle color theme',
        searchText: 'theme dark light mode warm paper charcoal appearance',
        icon: 'theme',
        run: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'act-home',
        category: 'Actions',
        title: 'Curriculum Overview',
        subtitle: 'Return to home page',
        searchText: 'home overview start curriculum',
        icon: 'home',
        run: () => onNavigate({ type: 'home' }),
      },
      {
        id: 'act-settings',
        category: 'Actions',
        title: 'Settings',
        subtitle: 'Font size, textbook refs, optional AI key',
        searchText: 'settings preferences font size api key reset',
        icon: 'settings',
        run: () => onOpenSettings(),
      },
    ];

    for (const unit of UNITS) {
      const unitLabel = unit.unitCode ?? `Unit ${unit.number}`;
      items.push({
        id: `sum-${unit.id}`,
        category: 'Unit Summaries',
        code: unitLabel,
        title: `${unit.title} — Summary`,
        subtitle: unit.overviewDescription,
        searchText: `${unitLabel} ${unit.title} summary review cheat sheet ${unit.overviewDescription ?? ''}`,
        icon: 'summary',
        run: () => onNavigate({ type: 'summary', unitId: unit.id }),
      });

      for (const lec of unit.lectures) {
        items.push({
          id: `lec-${lec.id}`,
          category: 'Lessons',
          code: lec.numberLabel,
          title: lec.title,
          subtitle: `${unitLabel}: ${unit.shortTitle}`,
          searchText: `${lec.numberLabel} ${lec.title} ${unitLabel} ${unit.title} ${lec.bigIdea} ${lec.antonSectionRef ?? ''}`,
          icon: 'lesson',
          run: () => onNavigate({ type: 'lecture', lectureId: lec.id }),
        });

        for (let fi = 0; fi < lec.quickFormulas.length; fi++) {
          const f = lec.quickFormulas[fi];
          items.push({
            id: `qf-${lec.id}-${fi}`,
            category: 'Formulas & Theorems',
            code: lec.numberLabel,
            title: f.label,
            subtitle: lec.title,
            searchText: `${f.label} ${f.rule ?? ''} ${lec.title} ${lec.numberLabel}`,
            icon: 'formulas',
            run: () => onNavigate({ type: 'lecture', lectureId: lec.id }),
          });
        }

        for (let ti = 0; ti < lec.stage2Theory.items.length; ti++) {
          const item = lec.stage2Theory.items[ti];
          items.push({
            id: `th-${lec.id}-${ti}`,
            category: 'Formulas & Theorems',
            code: lec.numberLabel,
            title: item.title,
            subtitle: `${item.badge} · ${lec.title}`,
            searchText: `${item.title} ${item.badge} ${lec.title} ${lec.numberLabel}`,
            icon: 'lesson',
            run: () => onNavigate({ type: 'lecture', lectureId: lec.id }),
          });
        }
      }
    }

    return items;
  }, [onNavigate, onOpenFormulas, onOpenSettings, theme, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Default view: quick actions + first few lessons
      const actions = allItems.filter((i) => i.category === 'Actions');
      const lessons = allItems.filter((i) => i.category === 'Lessons').slice(0, 6);
      return [...actions, ...lessons];
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const matches = allItems.filter((item) => {
      const hay = item.searchText.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });

    // Prioritize exact title hits, then lessons, then actions, then formulas
    const catRank: Record<PaletteCategory, number> = {
      Lessons: 0,
      Actions: 1,
      'Unit Summaries': 2,
      'Formulas & Theorems': 3,
    };

    matches.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(q) ? 0 : 1;
      if (aTitle !== bTitle) return aTitle - bTitle;
      return catRank[a.category] - catRank[b.category];
    });

    return matches.slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIdx(0);
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const activeEl = listRef.current?.querySelector(`[data-palette-idx="${activeIdx}"]`);
    if (activeEl instanceof HTMLElement) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIdx, isOpen]);

  if (!isOpen) return null;

  const execute = (item: PaletteItem) => {
    onClose();
    item.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIdx];
      if (target) execute(target);
    }
  };

  const renderIcon = (icon: PaletteItem['icon']) => {
    const cls = 'h-3.5 w-3.5 shrink-0';
    switch (icon) {
      case 'drills':
        return <Calculator className={cls} style={{ color: 'var(--accent-text)' }} />;
      case 'quiz':
        return <ListChecks className={cls} style={{ color: 'var(--accent-text)' }} />;
      case 'missed':
        return <RotateCcw className={cls} style={{ color: 'var(--accent-text)' }} />;
      case 'formulas':
        return <BookOpen className={cls} style={{ color: 'var(--accent-text)' }} />;
      case 'summary':
        return <Layers className={cls} style={{ color: 'var(--accent-text)' }} />;
      case 'theme':
        return theme === 'dark' ? (
          <Sun className={cls} style={{ color: 'var(--gold-text)' }} />
        ) : (
          <Moon className={cls} style={{ color: 'var(--accent-text)' }} />
        );
      case 'settings':
        return <Settings className={cls} style={{ color: 'var(--text-muted)' }} />;
      case 'home':
        return <Home className={cls} style={{ color: 'var(--text-muted)' }} />;
      default:
        return <ArrowRight className={cls} style={{ color: 'var(--text-muted)' }} />;
    }
  };

  // Group filtered items while preserving global flat index
  let lastCat: PaletteCategory | null = null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onKeyDown={handleKeyDown}
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative z-10 flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Search Bar */}
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to lesson, theorem, formula, or action..."
            className="w-full bg-transparent text-sm focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded p-1"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Clear query"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd
            className="hidden rounded border px-1.5 py-0.5 font-mono text-[10px] sm:inline-block"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No matches for &ldquo;{query}&rdquo;. Try eigenvalues, Gram–Schmidt, RREF, or drills.
            </div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((item, idx) => {
                const showHeader = item.category !== lastCat;
                lastCat = item.category;
                const isActive = idx === activeIdx;

                return (
                  <React.Fragment key={item.id}>
                    {showHeader && (
                      <div
                        className="px-2.5 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wider first:pt-1"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {item.category}
                      </div>
                    )}
                    <button
                      type="button"
                      data-palette-idx={idx}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => execute(item)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors"
                      style={
                        isActive
                          ? {
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--text-primary)',
                            }
                          : {
                              backgroundColor: 'transparent',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {renderIcon(item.icon)}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                            {item.code && (
                              <span
                                className="mr-1.5 font-mono text-[11px] font-semibold"
                                style={{ color: 'var(--accent-text)' }}
                              >
                                {item.code}
                              </span>
                            )}
                            {item.title}
                          </div>
                          {item.subtitle && (
                            <div className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                      {isActive && (
                        <span
                          className="shrink-0 font-mono text-[10px]"
                          style={{ color: 'var(--accent-text)' }}
                        >
                          ↵
                        </span>
                      )}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div
          className="flex items-center justify-between border-t px-4 py-2 text-[11px]"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <span className="font-mono text-[10px]">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
};
