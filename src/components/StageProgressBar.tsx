import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ListOrdered } from 'lucide-react';
import { AccentColor, LectureFlowType } from '../types/curriculum';

export type LectureStageIndex = 0 | 1 | 2 | 3 | 4;

interface StageProgressBarProps {
  activeStage: LectureStageIndex;
  visitedStages: Set<number>;
  showAllStages: boolean;
  flowType?: LectureFlowType;
  accent: AccentColor;
  onSelectStage: (stage: LectureStageIndex) => void;
  onToggleShowAll: () => void;
}

const UNIFIED_STAGE_LABELS = [
  '1. Intro',
  '2. Concepts',
  '3. Example 1',
  '4. Example 2 & Traps',
  '5. Lab & Practice',
];

export const StageProgressBar: React.FC<StageProgressBarProps> = ({
  activeStage,
  visitedStages,
  showAllStages,
  onSelectStage,
  onToggleShowAll,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const syncIndicator = useCallback(() => {
    const activeBtn = tabRefs.current[activeStage];
    if (!activeBtn) return;
    setIndicator((prev) => {
      const nextLeft = activeBtn.offsetLeft;
      const nextWidth = activeBtn.offsetWidth;
      if (prev.ready && prev.left === nextLeft && prev.width === nextWidth) {
        return prev;
      }
      return { left: nextLeft, width: nextWidth, ready: true };
    });
  }, [activeStage]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, showAllStages]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(el);
    window.addEventListener('resize', syncIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncIndicator);
    };
  }, [syncIndicator]);

  return (
    <div
      className="sticky -top-px z-30 -mx-4 border-b bg-[var(--bg-page)] px-4 pt-px sm:-mx-6 sm:px-6"
      style={{
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div
          ref={listRef}
          className="relative flex flex-1 items-center gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Lesson stages"
        >
          {UNIFIED_STAGE_LABELS.map((label, idx) => {
            const stageIdx = idx as LectureStageIndex;
            const isActive = !showAllStages && activeStage === stageIdx;
            const isVisited = visitedStages.has(stageIdx) && !isActive;

            return (
              <button
                key={stageIdx}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectStage(stageIdx)}
                className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-3 py-2.5 text-xs font-medium transition-colors"
                style={
                  isActive
                    ? {
                        color: 'var(--text-primary)',
                        fontWeight: 600,
                      }
                    : {
                        color: isVisited ? 'var(--text-secondary)' : 'var(--text-muted)',
                      }
                }
              >
                {label}
              </button>
            );
          })}

          {/* Gliding maroon underline indicator */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full"
            style={{
              backgroundColor: 'var(--accent)',
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
              opacity: !showAllStages && indicator.ready ? 1 : 0,
              transition:
                'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), width 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease',
            }}
          />
        </div>

        <button
          type="button"
          onClick={onToggleShowAll}
          title="Switch between staged view and full-page view"
          className="my-1.5 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition"
          style={
            showAllStages
              ? {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-text)',
                }
              : {
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <ListOrdered className="h-3.5 w-3.5" />
          <span>{showAllStages ? 'Guided Mode' : 'Full Page'}</span>
        </button>
      </div>
    </div>
  );
};
