import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { MIDTERM_QUESTIONS, UNITS } from '../data/curriculum';
import { MCQOption } from '../types/curriculum';
import { RichMath } from './MathTex';

type ExamPhase = 'setup' | 'active' | 'review';
type ReviewFilter = 'all' | 'incorrect' | 'flagged';

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const TimedMidtermView: React.FC = () => {
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [durationMinutes, setDurationMinutes] = useState<number>(60); // 0 = untimed
  const [customMinutes, setCustomMinutes] = useState<string>('60');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, MCQOption['label']>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(3600);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const totalQ = MIDTERM_QUESTIONS.length;
  const currentQ = MIDTERM_QUESTIONS[currentIdx];

  // Timer tick during active exam
  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (durationMinutes > 0) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setPhase('review');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, durationMinutes]);

  const startExam = () => {
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setSecondsLeft(durationMinutes * 60);
    setConfirmSubmit(false);
    setReviewFilter('all');
    setPhase('active');
  };

  const answeredCount = useMemo(
    () => MIDTERM_QUESTIONS.filter((q) => answers[q.id] !== undefined).length,
    [answers]
  );

  const score = useMemo(
    () => MIDTERM_QUESTIONS.filter((q) => answers[q.id] === q.correct).length,
    [answers]
  );

  const unitBreakdown = useMemo(() => {
    return UNITS.map((u) => {
      const qs = MIDTERM_QUESTIONS.filter((q) => q.unitId === u.id);
      const ok = qs.filter((q) => answers[q.id] === q.correct).length;
      return { unit: u, total: qs.length, correct: ok };
    });
  }, [answers]);

  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-4xl space-y-6 pb-12">
        <div className="rounded-2xl border border-violet-500/30 bg-whiteboard-panel p-6 shadow-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-300">
            <Clock className="h-3.5 w-3.5" /> McMaster Math 1ZC3 Simulator
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Timed Mini-Midterm (Term Test #2 Practice)
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            15 authentic A–E multiple-choice questions covering Units 1–4 (§5.1–5.5, §10.1–10.3, §3.1–3.5, §4.1–4.2) plus MATLAB checks.
          </p>

          <div className="mt-6 space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Configure Timer
            </div>
            <div className="flex flex-wrap gap-2">
              {[30, 45, 60, 90, 0].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    setDurationMinutes(mins);
                    setCustomMinutes(String(mins));
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    durationMinutes === mins
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {mins === 0 ? 'Untimed Practice' : `${mins} Minutes`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="text-slate-400" htmlFor="custom-mins">
                Custom minutes (1–180):
              </label>
              <input
                id="custom-mins"
                type="number"
                min={1}
                max={180}
                value={customMinutes}
                onChange={(e) => {
                  setCustomMinutes(e.target.value);
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val) && val >= 1 && val <= 180) {
                    setDurationMinutes(val);
                  }
                }}
                className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-cyan-300 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-400">
              • Full Scantron A–E navigator · Flag questions for review · Instant worked solutions after submit
            </div>
            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" /> Start Timed Mini-Midterm
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'active') {
    const isLow = durationMinutes > 0 && secondsLeft < 600 && secondsLeft >= 180;
    const isCritical = durationMinutes > 0 && secondsLeft < 180;

    return (
      <div className="mx-auto max-w-6xl space-y-5 pb-12">
        {/* Sticky exam bar */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/95 px-4 py-3 shadow-xl backdrop-blur">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
              Math 1ZC3 Mini-Midterm
            </div>
            <div className="text-xs text-slate-400">
              Answered <span className="font-mono font-bold text-cyan-300">{answeredCount}</span> / {totalQ}
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-mono text-sm font-bold ${
              isCritical
                ? 'animate-pulse border-rose-500/60 bg-rose-500/20 text-rose-300'
                : isLow
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-slate-900 text-cyan-300'
            }`}
          >
            <Clock className="h-4 w-4" />
            {durationMinutes === 0 ? `Elapsed ${formatTimer(elapsedSeconds)}` : formatTimer(secondsLeft)}
          </div>

          <button
            type="button"
            onClick={() => {
              if (answeredCount < totalQ) setConfirmSubmit(true);
              else setPhase('review');
            }}
            className="rounded-xl border border-emerald-500/50 bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30"
          >
            Submit Exam
          </button>
        </div>

        {confirmSubmit && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                You still have <strong>{totalQ - answeredCount}</strong> unanswered question(s). Submit anyway?
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={() => setPhase('review')}
                className="rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Question Card */}
          <div className="rounded-2xl border border-slate-800 bg-board-850/95 p-5 shadow-xl lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                  Question {currentIdx + 1} of {totalQ}
                </span>
                {currentQ.tag && (
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-300">
                    {currentQ.tag}
                  </span>
                )}
                {currentQ.isMatlab && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] text-amber-300">
                    <Terminal className="h-3 w-3" /> MATLAB
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                  flagged[currentQ.id]
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/50'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {flagged[currentQ.id] ? 'Flagged' : 'Flag for Review'}
              </button>
            </div>

            <div className="mb-5 text-base font-medium text-slate-100">
              <RichMath text={currentQ.prompt} />
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = answers[currentQ.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.label }))
                    }
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-md shadow-cyan-500/10'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:bg-slate-900'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/30 text-cyan-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <div className="min-w-0 flex-1">
                      <RichMath text={opt.text} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 disabled:opacity-40"
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === totalQ - 1}
                onClick={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="rounded-2xl border border-slate-800 bg-board-850/95 p-4 shadow-xl lg:col-span-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Question Navigator
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {MIDTERM_QUESTIONS.map((q, idx) => {
                const isCur = idx === currentIdx;
                const isAns = answers[q.id] !== undefined;
                const isFlg = !!flagged[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`relative flex h-10 items-center justify-center rounded-lg border font-mono text-xs font-bold transition ${
                      isCur
                        ? 'border-cyan-400 bg-cyan-500/25 text-white ring-2 ring-cyan-400/30'
                        : isAns
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {idx + 1}
                    {isFlg && (
                      <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-emerald-500/40 bg-emerald-500/20" /> Answered ({answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-slate-700 bg-slate-900" /> Unanswered ({totalQ - answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Flagged for review
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Review Phase
  const pct = Math.round((score / totalQ) * 100);
  const filteredQs = MIDTERM_QUESTIONS.map((q, idx) => ({ q, idx })).filter(({ q }) => {
    if (reviewFilter === 'incorrect') return answers[q.id] !== q.correct;
    if (reviewFilter === 'flagged') return !!flagged[q.id];
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Score Summary */}
      <section className="rounded-2xl border border-slate-800 bg-whiteboard-panel p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Exam Complete · Worked Solution Review
              </span>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                Score: {score} / {totalQ} ({pct}%)
              </h1>
              <p className="text-xs text-slate-400">
                Time elapsed: {formatTimer(elapsedSeconds)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
          >
            <RotateCcw className="h-4 w-4" /> Retake Mini-Midterm
          </button>
        </div>

        {/* Unit Mastery Breakdown */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {unitBreakdown.map(({ unit, total, correct }) => {
            const p = total > 0 ? Math.round((correct / total) * 100) : 0;
            return (
              <div key={unit.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <div className="text-[11px] font-bold uppercase text-slate-400">
                  Unit {unit.number}
                </div>
                <div className="truncate text-xs font-semibold text-white">{unit.shortTitle}</div>
                <div className="mt-2 flex items-center justify-between font-mono text-xs text-cyan-300">
                  <span>
                    {correct} / {total}
                  </span>
                  <span>{p}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-cyan-400" style={{ width: `${p}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {(
          [
            { id: 'all', label: `All Questions (${totalQ})` },
            {
              id: 'incorrect',
              label: `Incorrect / Unanswered (${MIDTERM_QUESTIONS.filter((q) => answers[q.id] !== q.correct).length})`,
            },
            {
              id: 'flagged',
              label: `Flagged (${MIDTERM_QUESTIONS.filter((q) => !!flagged[q.id]).length})`,
            },
          ] as { id: ReviewFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setReviewFilter(tab.id)}
            className={`rounded-xl border px-3.5 py-2 font-semibold transition ${
              reviewFilter === tab.id
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Full Worked Solutions */}
      <div className="space-y-4">
        {filteredQs.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-sm text-slate-400">
            No questions match this filter!
          </div>
        ) : (
          filteredQs.map(({ q, idx }) => {
            const userAns = answers[q.id];
            const ok = userAns === q.correct;
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-5 ${
                  ok
                    ? 'border-emerald-500/30 bg-emerald-950/10'
                    : 'border-rose-500/35 bg-rose-950/10'
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-white">
                      Q{idx + 1}
                    </span>
                    {q.tag && <span className="text-xs text-slate-400">{q.tag}</span>}
                    {q.sourceRef && (
                      <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                        {q.sourceRef}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {ok ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" /> Correct ({q.correct})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400">
                        <XCircle className="h-4 w-4" /> Your answer: {userAns ?? 'None'} · Correct: {q.correct}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mb-3 text-sm font-medium text-slate-100">
                  <RichMath text={q.prompt} />
                </div>

                <div className="mb-3 grid gap-1.5 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isCorr = opt.label === q.correct;
                    const isPicked = opt.label === userAns;
                    return (
                      <div
                        key={opt.label}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                          isCorr
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-100'
                            : isPicked
                            ? 'border-rose-500/50 bg-rose-500/15 text-rose-100'
                            : 'border-slate-800/80 bg-slate-950/40 text-slate-400'
                        }`}
                      >
                        <span className="font-mono font-bold">{opt.label}.</span>
                        <RichMath text={opt.text} />
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs text-slate-200">
                  <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    Worked Solution
                  </div>
                  <RichMath text={q.solution} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
