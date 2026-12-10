export function cleanDisplayTag(tag: string | undefined, showTextbookRefs: boolean): string | null {
  if (!tag) return null;
  const cleaned = tag
    .replace(/[✨🔥🎓⚡🙋]/gu, '')
    .replace(/\bBlock\s+\d+\s*·\s*/gi, '')
    .replace(/\bUnit\s+\d+\s*·\s*/gi, '')
    .replace(/Syllabus\s+/gi, '')
    .replace(/\s*\/\s*11th\s+§[\d.–-]+/gi, '')
    .replace(/\s*\(Authentic Exam Style\)/gi, '')
    .replace(/\s*·\s*Authentic Exam Style/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  if (!showTextbookRefs) {
    const withoutSections = cleaned
      .replace(/§[\d.–-]+/g, '')
      .replace(/\bAnton\b[^·)]*/gi, '')
      .replace(/\(\s*\)/g, '')
      .replace(/^\s*·\s*|\s*·\s*$/g, '')
      .replace(/·\s*·/g, '·')
      .trim();
    if (!withoutSections) return null;
    return withoutSections;
  }

  return cleaned;
}

export function cleanFormalBadge(badge: string, showTextbookRefs: boolean): string {
  if (showTextbookRefs) return badge;
  const trimmed = badge.trim();
  if (!trimmed) return '';

  // Keep Lesson 4.1's 10 vector space axiom bucket badges intact
  if (/^Bucket\s+\d+\s+of\s+\d+/i.test(trimmed)) {
    return trimmed;
  }

  // Extract conceptual nicknames from specific parentheticals before stripping ref parens
  let working = trimmed
    .replace(/^\s*\d+\.\d+\s+/, '')
    .replace(/\((Plus\/Minus,\s*Shrink\/Extend,\s*Half-is-Enough)\)/gi, (_m, g1) => ` · ${g1}`);

  // Remove parenthetical textbook / theorem / section / page / formula / table citations
  working = working.replace(
    /\([^)]*(?:§|pp?\.|Anton\b|11th\s+ed\.|Theorems?|Thms?\.?|Definitions?|Defs?\.?|Formulas?|Eqs?\.?|Tables?|Examples?|Exs?\.?|Corollar(?:y|ies))[^)]*\)/gi,
    ''
  );

  // Split by '&' or '·' and filter out pure citation tokens
  const isPureRefPart = (part: string): boolean => {
    const p = part.trim();
    if (!p) return true;
    return /^(?:(?:Anton|11th\s+ed\.?|Definitions?|Defs?\.?|Theorems?|Thms?\.?|Corollar(?:y|ies)|Formulas?|Eqs?\.?|Tables?|Examples?|Exs?\.?|Parts?|TF|Section|§)[\s\d.()a-zA-Z–—,-]*)$/i.test(
      p
    ) &&
      /(?:Definitions?|Defs?\.?|Theorems?|Thms?\.?|Corollar(?:y|ies)|Formulas?|Eqs?\.?|Tables?|Examples?|Exs?\.?|§|Anton|\d+\.\d+)/i.test(
        p
      );
  };

  const segments = working
    .split(/\s*[&·]\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !isPureRefPart(s));

  const joined = segments.join(' · ').replace(/\s+/g, ' ').trim();
  if (!joined) return '';
  // Guard against leftover bare numbers/punctuation
  if (/^[\d.,\s–—()-]+$/.test(joined)) return '';
  return joined;
}

function stripCitationsFromProse(prose: string, isStart: boolean): string {
  let out = prose;

  // 1. Named theorem bold headers: **Theorem 3.2.4 (Cauchy–Schwarz):** -> **Cauchy–Schwarz:**
  out = out.replace(
    /\*\*(?:Anton\s+)?(?:§[\d.]+\s*)?(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Definitions?|Defs?\.?)\s+[\d.()a-zA-Z–—-]+\s*(?:\(([^)]+)\)|[—–-]\s*([^*:]+))\s*:\*\*/gi,
    (_m, p1, p2) => `**${(p1 || p2).trim()}:**`
  );

  // 2. Bare bold theorem/definition/Anton prefixes: **Theorem 3.2.1:** -> ''
  out = out.replace(
    /\*\*(?:Anton\s+)?(?:§[\d.]+\s*)?(?:Theorems?|Thms?\.?|Definitions?|Defs?\.?|Corollar(?:y|ies)|Formulas?|Eqs?\.?|Tables?|Examples?|Exs?\.?|TF)\s*[\d.()a-zA-Z–—,\s&-]*:\*\*\s*/gi,
    ''
  );

  // 3. Parenthetical textbook/theorem/equation/page/section citations
  out = out.replace(
    /\s*\((?:see\s+|via\s+|by\s+|from\s+|cf\.\s+)?(?:Anton\b|11th\s+ed\.|Theorems?\s+\d|Thms?\.?\s+\d|Definitions?\s+\d|Defs?\.?\s+\d|Corollar(?:y|ies)\s+\d|Formulas?\s*\(?\d|Eqs?\.?\s*\(?\d|Tables?\s+\d|Examples?\s+\d|Exs?\.?\s+\d|TF\s*\(?[a-z]|§\s*\d|pp?\.\s*\d)[^)]*\)/gi,
    ''
  );

  // 4. Table & margin note replacements
  out = out
    .replace(/\bAnton\s+Table\s+1\b/gi, 'the alphabet code')
    .replace(/\b(?:Anton\s+)?Table\s+2\b/gi, 'the mod-26 reciprocal table')
    .replace(/\bAnton\s+Table\s+\d+\b/gi, 'the reference table')
    .replace(/\bAnton(?:'s)?\s+p\.\s*\d+\s+margin\s+note\b/gi, 'Note');

  // 5. Sentence-initial "By Theorem X.Y.Z, ..." / "Via Formula (10), ..."
  out = out.replace(
    /(^|[.!?]\s+)(?:By|Via|From|Using|Per)\s+(?:Anton\s+)?(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Definitions?|Defs?\.?|Formulas?|Eqs?\.?)\s*\(?\d[\d.()a-zA-Z–—-]*\)?(?:\s*(?:&|and)\s*(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Formulas?|Eqs?\.?)?\s*\(?\d[\d.()a-zA-Z–—-]*\)?)*,?\s+([a-z])/g,
    (_m, prefix, nextChar) => `${prefix}${nextChar.toUpperCase()}`
  );
  out = out.replace(
    /(^|[.!?]\s+)(?:By|Via|From|Using|Per)\s+(?:Anton\s+)?(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Definitions?|Defs?\.?|Formulas?|Eqs?\.?)\s*\(?\d[\d.()a-zA-Z–—-]*\)?(?:\s*(?:&|and)\s*(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Formulas?|Eqs?\.?)?\s*\(?\d[\d.()a-zA-Z–—-]*\)?)*,?\s+/gi,
    (_m, prefix) => prefix
  );

  // 6. Mid-sentence "by Theorem X.Y.Z" / "via Formula (10)" / "in §4.2"
  out = out.replace(
    /\s+(?:by|via|from|per|in)\s+(?:Anton\s+)?(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Definitions?|Defs?\.?|Formulas?|Eqs?\.?|Section|§)\s*\(?\d[\d.()a-zA-Z–—-]*\)?(?:\s*(?:&|and)\s*(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Formulas?|Eqs?\.?)?\s*\(?\d[\d.()a-zA-Z–—-]*\)?)*/gi,
    ''
  );

  // 7. Standalone subject theorem/formula citations like "Theorem 4.2.1 requires"
  out = out
    .replace(
      /\bTheorem\s+4\.2\.1\b/gi,
      'The Subspace Test'
    )
    .replace(
      /\b(?:Theorems?|Thms?\.?|Corollar(?:y|ies)|Definitions?|Defs?\.?|Formulas?|Eqs?\.?)\s*\(?\d+\.\d+(?:\.\d+)?[a-z()–-]*\)?(?:\s*(?:&|and)\s*\(?\d+\.\d+(?:\.\d+)?[a-z()–-]*\)?)*/gi,
      'this rule'
    )
    .replace(/\bFormula\s*\(\d+\)/gi, 'this formula')
    .replace(/\bAnton\s*§[\d.–-]+/gi, '')
    .replace(/\bAnton(?:'s)?\s+/gi, '')
    .replace(/§[\d.–-]+/g, '')
    .replace(/\bpp?\.\s*\d+(?:[–-]\d+)?/gi, '');

  // Clean up spacing & punctuation artifacts while preserving boundary whitespace around math spans
  out = out
    .replace(/\(\s*\)/g, '')
    .replace(/[ \t]+([,.;:!?])/g, (_m, p) => p)
    .replace(/,\s*,/g, ',')
    .replace(/ {2,}/g, ' ');

  if (isStart) {
    out = out.replace(/^\s*[,;·]\s*/, '');
  }

  return out;
}

export function stripTextbookCitations(text: string, showTextbookRefs: boolean): string {
  if (showTextbookRefs || !text) return text;

  const DOLLAR = String.fromCharCode(36);
  const DDOLLAR = DOLLAR + DOLLAR;
  const parts: string[] = [];
  let i = 0;
  let proseStart = 0;
  const n = text.length;

  while (i < n) {
    if (text[i] === '\\' && text[i + 1] === DOLLAR) {
      i += 2;
      continue;
    }
    if (text[i] === DOLLAR && text[i + 1] === DOLLAR) {
      const end = text.indexOf(DDOLLAR, i + 2);
      if (end !== -1) {
        if (i > proseStart) {
          parts.push(stripCitationsFromProse(text.slice(proseStart, i), proseStart === 0));
        }
        parts.push(text.slice(i, end + 2));
        i = end + 2;
        proseStart = i;
        continue;
      }
    }
    if (text[i] === DOLLAR) {
      let end = i + 1;
      let found = -1;
      while (end < n) {
        if (text[end] === '\\') {
          end += 2;
          continue;
        }
        if (text[end] === DOLLAR) {
          found = end;
          break;
        }
        end += 1;
      }
      if (found !== -1) {
        if (i > proseStart) {
          parts.push(stripCitationsFromProse(text.slice(proseStart, i), proseStart === 0));
        }
        parts.push(text.slice(i, found + 1));
        i = found + 1;
        proseStart = i;
        continue;
      }
    }
    i += 1;
  }

  if (proseStart < n) {
    parts.push(stripCitationsFromProse(text.slice(proseStart), proseStart === 0));
  }

  return parts.join('').replace(/ {2,}/g, ' ').trim();
}
