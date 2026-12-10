import React, { useState } from 'react';
import { useCanvasPalette } from '../theme/canvasPalette';
import { toFraction } from '../visualizers/canvasUtils';

export interface CellHighlight {
  bg?: string;
  color?: string;
  border?: string;
  muted?: boolean;
  dimmed?: boolean;
  strikethrough?: boolean;
}

interface BracketedMatrixInputProps {
  label?: string;
  values: (number | string)[][];
  onChange?: (r: number, c: number, numValue: number) => void;
  augmented?: boolean;
  step?: number;
  min?: number;
  max?: number;
  cellWidthClass?: string;
  highlightCell?: (r: number, c: number) => CellHighlight | undefined;
  onCellHover?: (r: number, c: number) => void;
  onCellLeave?: () => void;
  onCellClick?: (r: number, c: number) => void;
  footer?: React.ReactNode;
}

const MatrixNumericCell: React.FC<{
  value: number | string;
  onCommit: (num: number) => void;
  step: number;
  min?: number;
  max?: number;
  widthClass: string;
  highlight?: CellHighlight;
  onHover?: () => void;
  onLeave?: () => void;
}> = ({ value, onCommit, step, min, max, widthClass, highlight, onHover, onLeave }) => {
  const palette = useCanvasPalette();
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const displayVal = typeof value === 'number' ? String(Number(value.toFixed(4))) : value;

  return (
    <input
      type="number"
      step={step}
      min={min}
      max={max}
      value={focused ? draft : displayVal}
      onFocus={() => {
        setFocused(true);
        setDraft(displayVal);
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = parseFloat(draft);
        if (Number.isFinite(parsed)) {
          const clamped =
            min !== undefined && parsed < min
              ? min
              : max !== undefined && parsed > max
                ? max
                : parsed;
          onCommit(clamped);
        }
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed)) {
          const clamped =
            min !== undefined && parsed < min
              ? min
              : max !== undefined && parsed > max
                ? max
                : parsed;
          onCommit(clamped);
        }
      }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className={`${widthClass} h-8 rounded border px-1 text-center font-mono text-xs font-semibold transition-all duration-150 focus:outline-none`}
      style={{
        backgroundColor: highlight?.bg ?? palette.surface,
        borderColor: highlight?.border ?? palette.border,
        color: highlight?.color ?? palette.text,
        opacity: highlight?.dimmed ? 0.32 : highlight?.muted ? 0.55 : 1,
        textDecoration: highlight?.strikethrough ? 'line-through' : undefined,
      }}
    />
  );
};

export const BracketedMatrixInput: React.FC<BracketedMatrixInputProps> = ({
  label,
  values,
  onChange,
  augmented = false,
  step = 1,
  min,
  max,
  cellWidthClass = 'w-14 sm:w-16',
  highlightCell,
  onCellHover,
  onCellLeave,
  onCellClick,
  footer,
}) => {
  const palette = useCanvasPalette();
  const numCols = values[0]?.length ?? 0;

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <div className="inline-flex items-center gap-2">
        {label && (
          <span
            className="font-mono text-xs font-semibold whitespace-nowrap"
            style={{ color: palette.textMuted }}
          >
            {label}
          </span>
        )}
        <div className="inline-flex items-stretch">
          <div
            className="w-2 self-stretch rounded-l-[2px] border-y-2 border-l-2"
            style={{ borderColor: palette.textMuted }}
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1.5 px-1.5 py-1">
            {values.map((row, r) => (
              <div key={r} className="flex items-center gap-1.5">
                {row.map((val, c) => {
                  const hl = highlightCell?.(r, c);
                  const showDivider = augmented && c === numCols - 1 && numCols > 1;
                  const cellNode = onChange ? (
                    <MatrixNumericCell
                      value={val}
                      onCommit={(num) => onChange(r, c, num)}
                      step={step}
                      min={min}
                      max={max}
                      widthClass={cellWidthClass}
                      highlight={hl}
                      onHover={onCellHover ? () => onCellHover(r, c) : undefined}
                      onLeave={onCellLeave}
                    />
                  ) : (
                    <div
                      onMouseEnter={onCellHover ? () => onCellHover(r, c) : undefined}
                      onMouseLeave={onCellLeave}
                      onClick={onCellClick ? () => onCellClick(r, c) : undefined}
                      className={`${cellWidthClass} flex h-8 items-center justify-center rounded border px-1 font-mono text-xs font-semibold transition-all duration-150 ${
                        onCellClick || onCellHover ? 'cursor-pointer' : ''
                      }`}
                      style={{
                        backgroundColor: hl?.bg ?? palette.surface,
                        borderColor: hl?.border ?? palette.border,
                        color: hl?.color ?? palette.text,
                        opacity: hl?.dimmed ? 0.32 : hl?.muted ? 0.55 : 1,
                        textDecoration: hl?.strikethrough ? 'line-through' : undefined,
                      }}
                    >
                      {typeof val === 'number' ? toFraction(val) : val}
                    </div>
                  );

                  return (
                    <React.Fragment key={c}>
                      {showDivider && (
                        <div
                          className="mx-0.5 h-6 w-px shrink-0"
                          style={{ backgroundColor: palette.borderStrong }}
                          aria-hidden="true"
                        />
                      )}
                      {cellNode}
                    </React.Fragment>
                  );
                })}
              </div>
            ))}
          </div>
          <div
            className="w-2 self-stretch rounded-r-[2px] border-y-2 border-r-2"
            style={{ borderColor: palette.textMuted }}
            aria-hidden="true"
          />
        </div>
      </div>
      {footer && (
        <div className="font-mono text-[11px]" style={{ color: palette.textMuted }}>
          {footer}
        </div>
      )}
    </div>
  );
};
