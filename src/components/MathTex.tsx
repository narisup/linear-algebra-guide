import React, { useMemo } from 'react';
import katex from 'katex';
import { useSettings } from '../settings/settingsContext';
import { stripTextbookCitations } from '../utils/citationUtils';

interface MathTexProps {
  tex: string;
  block?: boolean;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = ({ tex, block = false, className = '' }) => {
  const html = useMemo(() => {
    return katex.renderToString(tex, {
      displayMode: block,
      throwOnError: false,
      strict: 'ignore',
    });
  }, [tex, block]);

  if (block) {
    return (
      <div
        className={`math-scroll my-1 overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'inlineMath'; value: string }
  | { type: 'code'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string };

type BlockSegment =
  | { type: 'displayMath'; value: string }
  | { type: 'prose'; value: string };

function splitDisplayMath(input: string): BlockSegment[] {
  const segments: BlockSegment[] = [];
  let i = 0;
  let proseStart = 0;
  const n = input.length;

  while (i < n) {
    if (input[i] === '\\' && input[i + 1] === '$') {
      i += 2;
      continue;
    }
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        if (i > proseStart) {
          segments.push({ type: 'prose', value: input.slice(proseStart, i) });
        }
        segments.push({ type: 'displayMath', value: input.slice(i + 2, end).trim() });
        i = end + 2;
        proseStart = i;
        continue;
      }
    }
    i += 1;
  }

  if (proseStart < n) {
    segments.push({ type: 'prose', value: input.slice(proseStart) });
  }
  return segments;
}

function tokenizeInline(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;
  const n = input.length;

  const pushText = (txt: string) => {
    if (!txt) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === 'text') {
      prev.value += txt;
    } else {
      tokens.push({ type: 'text', value: txt });
    }
  };

  while (i < n) {
    if (input[i] === '\\' && input[i + 1] === '$') {
      pushText('$');
      i += 2;
      continue;
    }

    if (input[i] === '$') {
      let end = i + 1;
      let found = -1;
      while (end < n) {
        if (input[end] === '\\') {
          end += 2;
          continue;
        }
        if (input[end] === '$') {
          found = end;
          break;
        }
        end += 1;
      }
      if (found !== -1) {
        tokens.push({ type: 'inlineMath', value: input.slice(i + 1, found).trim() });
        i = found + 1;
        continue;
      }
    }

    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        tokens.push({ type: 'code', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    if (input[i] === '*' && input[i + 1] === '*') {
      const end = input.indexOf('**', i + 2);
      if (end !== -1) {
        tokens.push({ type: 'bold', value: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (
      input[i] === '*' &&
      input[i + 1] !== '*' &&
      input[i + 1] !== ' ' &&
      input[i + 1] !== undefined
    ) {
      let end = i + 1;
      let found = -1;
      while (end < n) {
        if (input[end] === '\\') {
          end += 2;
          continue;
        }
        if (input[end] === '$') {
          let mEnd = end + 1;
          while (mEnd < n && input[mEnd] !== '$') {
            if (input[mEnd] === '\\') mEnd += 2;
            else mEnd += 1;
          }
          if (mEnd < n) {
            end = mEnd + 1;
            continue;
          }
        }
        if (input[end] === '*' && input[end - 1] !== ' ') {
          found = end;
          break;
        }
        end += 1;
      }
      if (found !== -1 && found > i + 1) {
        tokens.push({ type: 'italic', value: input.slice(i + 1, found) });
        i = found + 1;
        continue;
      }
    }

    pushText(input[i]);
    i += 1;
  }

  return tokens;
}

interface RichMathProps {
  text: string;
  className?: string;
  inline?: boolean;
}

export const RichMath: React.FC<RichMathProps> = ({ text, className = '', inline = false }) => {
  const { settings } = useSettings();
  const effectiveText = useMemo(
    () => stripTextbookCitations(text, settings.showTextbookRefs),
    [text, settings.showTextbookRefs]
  );
  const segments = useMemo(() => splitDisplayMath(effectiveText), [effectiveText]);

  if (inline) {
    const tokens = tokenizeInline(effectiveText);
    return (
      <span className={`leading-relaxed ${className}`}>
        {tokens.map((tok, tIdx) => (
          <InlineTokenView key={tIdx} token={tok} />
        ))}
      </span>
    );
  }

  return (
    <div className={`space-y-3 leading-relaxed ${className}`}>
      {segments.map((seg, sIdx) => {
        if (seg.type === 'displayMath') {
          return (
            <div
              key={sIdx}
              className="math-scroll my-1.5 py-1.5 text-center"
              style={{ color: 'var(--text-primary)' }}
            >
              <MathTex tex={seg.value} block />
            </div>
          );
        }

        const paragraphs = seg.value
          .split('\n\n')
          .map((p) => p.trim())
          .filter(Boolean);

        return (
          <React.Fragment key={sIdx}>
            {paragraphs.map((para, pIdx) => {
              const lines = para.split('\n');
              return (
                <p key={pIdx} className="leading-relaxed">
                  {lines.map((line, lIdx) => {
                    const tokens = tokenizeInline(line);
                    return (
                      <React.Fragment key={lIdx}>
                        {lIdx > 0 && <br />}
                        {tokens.map((tok, tIdx) => (
                          <InlineTokenView key={tIdx} token={tok} />
                        ))}
                      </React.Fragment>
                    );
                  })}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const InlineTokenView: React.FC<{ token: InlineToken }> = ({ token }) => {
  switch (token.type) {
    case 'inlineMath':
      return <MathTex tex={token.value} />;
    case 'code':
      return (
        <code
          className="mx-0.5 rounded border px-1.5 py-0.5 font-mono text-[0.88em]"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--accent-text)',
          }}
        >
          {token.value}
        </code>
      );
    case 'bold':
      return (
        <strong className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          <RichInlineOnly text={token.value} />
        </strong>
      );
    case 'italic':
      return (
        <em className="italic">
          <RichInlineOnly text={token.value} />
        </em>
      );
    default:
      return <>{token.value}</>;
  }
};

const RichInlineOnly: React.FC<{ text: string }> = ({ text }) => {
  const tokens = useMemo(() => tokenizeInline(text), [text]);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === 'inlineMath') return <MathTex key={idx} tex={tok.value} />;
        if (tok.type === 'italic') {
          return (
            <em key={idx} className="italic">
              {tok.value}
            </em>
          );
        }
        if (tok.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {tok.value}
            </strong>
          );
        }
        if (tok.type === 'code') {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded border px-1.5 py-0.5 font-mono text-[0.88em]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-text)',
              }}
            >
              {tok.value}
            </code>
          );
        }
        return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
      })}
    </>
  );
};
