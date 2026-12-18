import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Calculator, ListChecks, RotateCcw, Search, X } from 'lucide-react';
import { ActiveRoute } from '../types/curriculum';
import { CORE_UNITS, SPECIAL_TOPIC_UNITS, findLecture, searchCurriculum } from '../data/curriculum';
import { useMissedQuestions } from '../utils/missedQuestionsStore';
import { PROGRESS_RESET_EVENT, useSettings } from '../settings/settingsContext';
import { HeroTransformPreview } from './HeroTransformPreview';

interface HomeViewProps {
  onNavigate: (route: ActiveRoute) => void;
  onOpenFormulas: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

function readLastLessonId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem('la_guide_last_lesson_v1');
  } catch {
    return null;
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenFormulas,
  searchInputRef,
}) => {
  const [query, setQuery] = useState('');
  const [lastLessonId, setLastLessonId] = useState<string | null>(() => readLastLessonId());
  const missedEntries = useMissedQuestions();
  const { settings } = useSettings();

  useEffect(() => {
    const onReset = () => setLastLessonId(readLastLessonId());
    window.addEventListener(PROGRESS_RESET_EVENT, onReset);
    return () => window.removeEventListener(PROGRESS_RESET_EVENT, onReset);
  }, []);

  const lastVisited = useMemo(
    () => (lastLessonId ? findLecture(lastLessonId) : null),
    [lastLessonId]
  );
  const searchResults = useMemo(() => searchCurriculum(query), [query]);

  const renderUnitCard = (unit: (typeof CORE_UNITS)[number]) => (
    <div
      key={unit.id}
      className="flex flex-col justify-between rounded-lg border p-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span
            className="font-mono text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-text)' }}
          >
            {unit.unitCode ?? `Unit ${unit.number}`}
          </span>
          <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {unit.sections}
          </span>
        </div>

        <h2 className="text-base font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          {unit.title}
        </h2>
        {unit.overviewDescription && (
          <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {unit.overviewDescription}
          </p>
        )}

        <ul className="mt-3.5 space-y-1.5 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          {unit.lectures.map((lec) => (
            <li key={lec.id}>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'lecture', lectureId: lec.id })}
                className="group flex w-full items-baseline justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition hover:bg-[var(--bg-elevated)]"
              >
                <span className="min-w-0 flex-1">
                  <span
                    className="mr-2 font-mono text-xs font-medium"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {lec.numberLabel}
                  </span>
                  <span className="font-medium group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                    {lec.title}
                  </span>
                  {settings.showTextbookRefs && lec.antonSectionRef && (
                    <span className="ml-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      ({lec.antonSectionRef})
                    </span>
                  )}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 opacity-0 transition group-hover:opacity-100"
                  style={{ color: 'var(--accent-text)' }}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex justify-end border-t pt-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => onNavigate({ type: 'summary', unitId: unit.id })}
          className="text-xs font-medium transition hover:underline"
          style={{ color: 'var(--text-muted)' }}
        >
          Unit summary &amp; review →
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-10 pb-20">
      {/* Header & Instant Topic Search */}
      <header className="space-y-5 pt-2">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1 space-y-4">
            <div className="space-y-2">
              <h1
                className="text-3xl font-semibold tracking-tight sm:text-4xl"
                style={{ color: 'var(--text-primary)' }}
              >
                Linear Algebra
              </h1>
              <p className="max-w-xl text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                An interactive visual guide to undergraduate linear algebra.
              </p>
            </div>

            {lastVisited && (
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'lecture', lectureId: lastVisited.lecture.id })}
                  className="inline-flex max-w-full items-center gap-2 rounded-lg border px-3.5 py-2 text-left text-xs transition hover:border-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>Continue where you left off</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
                  <span className="font-mono font-semibold" style={{ color: 'var(--accent-text)' }}>
                    {lastVisited.lecture.numberLabel}
                  </span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {lastVisited.lecture.title}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="shrink-0 self-center md:self-auto">
            <HeroTransformPreview />
          </div>
        </div>

        <div className="relative max-w-2xl">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                if (query) setQuery('');
                e.currentTarget.blur();
              }
            }}
            placeholder="Search topics, theorems, or terms... e.g., RREF, null space, Gram–Schmidt"
            className={`w-full rounded-lg border py-3 pl-10 text-sm transition focus:outline-none ${
              query ? 'pr-10' : 'pr-20'
            }`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: query.trim() ? 'var(--accent)' : 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <kbd
                className="rounded border px-1.5 py-0.5 font-mono leading-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                ⌘K
              </kbd>
              <kbd
                className="rounded border px-1.5 py-0.5 font-mono leading-none"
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

        {query.trim() && (
          <div
            className="max-w-2xl rounded-lg border p-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {searchResults.length === 0 ? (
              <div className="px-3 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                No lessons matched &ldquo;{query}&rdquo;. Try another term like eigenvalue, dot product, or basis.
              </div>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {searchResults.slice(0, 8).map(({ unit, lecture, matchedTerm }) => (
                  <li key={lecture.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate({ type: 'lecture', lectureId: lecture.id })}
                      className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition hover:bg-[var(--bg-elevated)]"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                          <span className="mr-2 font-mono text-xs" style={{ color: 'var(--accent-text)' }}>
                            {lecture.numberLabel}
                          </span>
                          {lecture.title}
                        </div>
                        <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                          {unit.unitCode ?? `Unit ${unit.number}`}: {unit.title}
                          {matchedTerm ? ` · ${matchedTerm}` : ''}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>

      {/* Units 1–6 Grid */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Core Curriculum
          </h2>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Units 1–6
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">{CORE_UNITS.map(renderUnitCard)}</div>
      </section>

      {/* Special Topics Grid */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Special Topics
          </h2>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Applications &amp; Extensions
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">{SPECIAL_TOPIC_UNITS.map(renderUnitCard)}</div>
      </section>

      {/* Study Tools Row */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Study Tools
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'drills' })}
            className="flex items-start gap-3 rounded-lg border p-4 text-left transition hover:border-[var(--accent-border)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Calculator className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Computational Drills
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Infinite offline procedural problems with exact fraction checking.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'practice' })}
            className="flex items-start gap-3 rounded-lg border p-4 text-left transition hover:border-[var(--accent-border)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <ListChecks className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Practice Quiz Builder
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Select units, question count, and timed or untimed mode.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenFormulas}
            className="flex items-start gap-3 rounded-lg border p-4 text-left transition hover:border-[var(--accent-border)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Formula Reference
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Key identities, subspace tables, and common pitfalls by unit.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'missed' })}
            className="flex items-start justify-between gap-3 rounded-lg border p-4 text-left transition hover:border-[var(--accent-border)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Missed Questions
                </div>
                <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Review problems you missed in lessons or quizzes.
                </div>
              </div>
            </div>
            {missedEntries.length > 0 && (
              <span
                className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold"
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
      </section>

      {/* Editor's Note */}
      <footer
        className="border-t pt-8"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-2xl space-y-3 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          <h2
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            EDITOR&apos;S NOTE
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Made by a first-year linear algebra student studying for finals who got tired of learning from static textbooks and dry lecture slides with barely any visuals. Play around with the 2D/3D labs as you go, then lock in each topic with the worked examples and practice MCQs.
          </p>
          <p>
            <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Disclaimer:
            </span>{' '}
            This is an independent, student-built passion project loosely following a standard introductory textbook, so it may not match every university syllabus. Spot a bug or typo? Email{' '}
            <a
              href="mailto:nicksoldatenkov07@gmail.com"
              className="underline decoration-[var(--border-strong)] underline-offset-2 transition hover:text-[var(--text-primary)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              nicksoldatenkov07@gmail.com
            </a>{' '}
            or open an issue on GitHub. Thanks for using the site.
          </p>
          <p className="pt-1 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
            — Nick ·{' '}
            <a
              href="https://github.com/narisup"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--border-strong)] underline-offset-2 transition hover:text-[var(--text-primary)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              github.com/narisup
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};
