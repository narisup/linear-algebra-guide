import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ListChecks, RotateCcw, Search, X } from 'lucide-react';
import { ActiveRoute } from '../types/curriculum';
import { CORE_UNITS, SPECIAL_TOPIC_UNITS, findLecture, searchCurriculum } from '../data/curriculum';
import { useMissedQuestions } from '../utils/missedQuestionsStore';
import { PROGRESS_RESET_EVENT, useSettings } from '../settings/settingsContext';
import { HeroTransformPreview } from './HeroTransformPreview';

interface HomeViewProps {
  onNavigate: (route: ActiveRoute) => void;
  onOpenFormulas: () => void;
}

function readLastLessonId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem('la_guide_last_lesson_v1');
  } catch {
    return null;
  }
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onOpenFormulas }) => {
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
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, theorems, or terms... e.g., RREF, null space, Gram–Schmidt"
            className="w-full rounded-lg border py-3 pl-10 pr-10 text-sm transition focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: query.trim() ? 'var(--accent)' : 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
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
        <div className="grid gap-3 sm:grid-cols-3">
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

      {/* Low-emphasis About Card */}
      <footer
        className="rounded-lg border px-5 py-4 text-xs leading-relaxed"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mb-1 font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
          About
        </div>
        <p>
          This project started as a personal undergraduate linear algebra study notebook and grew into an interactive visual guide. Each topic pairs geometric intuition and step-by-step worked examples with live 2D and 3D diagrams.
        </p>
      </footer>
    </div>
  );
};
