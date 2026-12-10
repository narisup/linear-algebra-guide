import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const ts = require('typescript');
const katex = require('katex');

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function stripTextCommands(math) {
  // Strip \text{...} / \textbf{...} so plain English prose words inside \text{} aren't flagged
  return math.replace(/\\text(?:bf|it|sf|tt)?\{[^{}]*\}/g, ' ');
}

function findStrayLatexTokens(math) {
  const cleaned = stripTextCommands(math);
  const re =
    /(?:^|[^\\a-zA-Z])(mathbb|mathbf|sqrt|oplus|lambda|theta|alpha|beta|phi|overline|operatorname|imes|rac\{|ight[\(\)\[\]\|\\]|ightarrow|cdot|left|right|times|frac|begin\{|end\{)\b/g;
  const bad = [];
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    bad.push(m[1]);
  }
  // Also catch unescaped glued tokens without word boundary like "mathbbR", "2imes2", "sqrt3", "mathbfu", "ight)"
  const gluedRe = /(?:^|[^\\a-zA-Z])(mathbb[A-Z]|mathbf[a-zA-Z]|2?imes\d|rac\{|ight[\(\)\[\]\|]|ightarrow|sqrt\d|oplus)/g;
  let gm;
  while ((gm = gluedRe.exec(cleaned)) !== null) {
    bad.push(gm[1]);
  }
  return [...new Set(bad)];
}

const files = walkFiles(SRC_DIR);
const errors = [];
let formulaCount = 0;

// 1. Strict Final Exam Scope Checks (No Cramer's Rule, No QR Decomposition / §6.3 Ex. 9, No Unscheduled Topics)
const bannedFinalTopicsRe =
  /\bcramer(?:'|’)?s?\s+rule|\bcramer\b|\bqr[\s-]+(?:decomposition|factorization)|legendre\s+polynomial|change\s+of\s+basis|least[\s-]+squares/i;
const dataDirPrefix = path.join(SRC_DIR, 'data') + path.sep;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  if (file.startsWith(dataDirPrefix)) {
    const lines = content.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (bannedFinalTopicsRe.test(line)) {
        errors.push(`[SCOPE VIOLATION - EXCLUDED FINAL TOPIC] ${rel}:${i + 1} -> ${line.trim()}`);
      }
    });
  }
}

// Ensure §6.3 Gram-Schmidt lecture in unitPost1.ts & exam banks never mention Example 9
const gsCode = fs.readFileSync(path.join(SRC_DIR, 'data', 'unitPost1.ts'), 'utf8');
const gsLecMatch = gsCode.match(/id:\s*'lec-post-4'[\s\S]*/);
if (gsLecMatch && /\bExample\s*9\b/i.test(gsLecMatch[0])) {
  errors.push('[SCOPE VIOLATION - §6.3 EXAMPLE 9] unitPost1.ts lec-post-4 must omit Example 9.');
}

// 2. Sidebar checkbox check
const sidebarCode = fs.readFileSync(path.join(SRC_DIR, 'components', 'Sidebar.tsx'), 'utf8');
if (/type=["']checkbox["']|CheckSquare/.test(sidebarCode)) {
  errors.push('[UI CHECK] Sidebar.tsx must NOT contain checkboxes.');
}

// 3. Unit accent alignment check
const expectedAccents = [
  ['unit1SystemsMatrices.ts', 'amber'],
  ['unit2Determinants.ts', 'amber'],
  ['unit1.ts', 'cyan'],
  ['unit2.ts', 'violet'],
  ['unit3.ts', 'emerald'],
  ['unit4.ts', 'amber'],
  ['unitPost1.ts', 'rose'],
  ['unitPost2.ts', 'rose'],
];
for (const [uf, acc] of expectedAccents) {
  const code = fs.readFileSync(path.join(SRC_DIR, 'data', uf), 'utf8');
  if (!new RegExp(`accent:\\s*'${acc}'`).test(code)) {
    errors.push(`[ACCENT MISMATCH] ${uf} expected accent: '${acc}'`);
  }
}

// 4. AST-based Runtime LaTeX / KaTeX + Escaped-Token Audit across ALL src/ files
const directLatexProps = new Set([
  'math',
  'formula',
  'tex',
  'algebra',
  'addFormula',
  'scaleFormula',
  'setDesc',
]);
const plainTextProps = new Set([
  'heading',
  'badge',
  'visualCue',
]);

function validateStringNode(rel, line, propName, str) {
  if (rel.endsWith('MathTex.tsx')) return;

  // Catch ASCII control chars (\t, \f, \r, \b, etc.) eaten by non-raw JS strings
  if (/[\x00-\x09\x0b-\x1f]/.test(str)) {
    errors.push(
      `[CONTROL CHAR / EATEN ESCAPE] ${rel}:${line} (${propName || '-'}) -> ${JSON.stringify(str.slice(0, 120))}`
    );
  }

  if (directLatexProps.has(propName)) {
    if (str.includes('$')) {
      errors.push(`[DIRECT LATEX HAS $] ${rel}:${line} (${propName}) -> "${str.slice(0, 60)}"`);
    }
    formulaCount++;
    try {
      katex.renderToString(str, { displayMode: true, throwOnError: true, strict: 'ignore' });
    } catch (err) {
      errors.push(`[KATEX DIRECT ERROR] ${rel}:${line}: ${err.message} | "${str.slice(0, 120)}"`);
    }
    const stray = findStrayLatexTokens(str);
    if (stray.length) {
      errors.push(`[UNESCAPED TOKEN IN MATH] ${rel}:${line}: [${stray.join(', ')}] in "${str.slice(0, 120)}"`);
    }
    return;
  }

  if (plainTextProps.has(propName) && str.includes('$')) {
    errors.push(`[UNRENDERED $ IN PLAIN FIELD] ${rel}:${line} (${propName}) -> "${str.slice(0, 100)}"`);
  }

  // Validate $...$ and $$...$$ inside RichMath prose fields, plus raw LaTeX outside math in data files
  const isDataFile = rel.replace(/\\/g, '/').startsWith('src/data/');
  const proseChunks = [];
  if (str.includes('$')) {
    let i = 0;
    let proseStart = 0;
    while (i < str.length) {
      if (str[i] === '\\' && str[i + 1] === '$') {
        i += 2;
        continue;
      }
      if (str[i] === '$' && str[i + 1] === '$') {
        const end = str.indexOf('$$', i + 2);
        if (end === -1) {
          errors.push(`[UNCLOSED $$] ${rel}:${line} near "${str.slice(i, i + 50)}"`);
          proseStart = str.length;
          break;
        }
        if (i > proseStart) proseChunks.push(str.slice(proseStart, i));
        const expr = str.slice(i + 2, end).trim();
        formulaCount++;
        try {
          katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: 'ignore' });
        } catch (err) {
          errors.push(`[KATEX $$ ERROR] ${rel}:${line}: ${err.message} | "${expr}"`);
        }
        const stray = findStrayLatexTokens(expr);
        if (stray.length) {
          errors.push(`[UNESCAPED TOKEN IN $$] ${rel}:${line}: [${stray.join(', ')}] in "$$${expr}$$"`);
        }
        i = end + 2;
        proseStart = i;
        continue;
      }
      if (str[i] === '$') {
        let end = i + 1;
        let found = -1;
        while (end < str.length) {
          if (str[end] === '\\') {
            end += 2;
            continue;
          }
          if (str[end] === '$') {
            found = end;
            break;
          }
          end++;
        }
        if (found === -1) {
          errors.push(`[UNCLOSED $] ${rel}:${line} near "${str.slice(i, i + 50)}"`);
          proseStart = str.length;
          break;
        }
        if (i > proseStart) proseChunks.push(str.slice(proseStart, i));
        const rawExpr = str.slice(i + 1, found);
        if (rawExpr.includes('\n')) {
          errors.push(`[MULTILINE INLINE $] ${rel}:${line} near "${rawExpr.slice(0, 60)}"`);
        }
        const expr = rawExpr.trim();
        formulaCount++;
        try {
          katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: 'ignore' });
        } catch (err) {
          errors.push(`[KATEX $ ERROR] ${rel}:${line}: ${err.message} | "${expr}"`);
        }
        const stray = findStrayLatexTokens(expr);
        if (stray.length) {
          errors.push(`[UNESCAPED TOKEN IN $] ${rel}:${line}: [${stray.join(', ')}] in "$${expr}$"`);
        }
        i = found + 1;
        proseStart = i;
        continue;
      }
      i++;
    }
    if (proseStart < str.length) proseChunks.push(str.slice(proseStart));
  } else if (isDataFile) {
    proseChunks.push(str);
  }

  if (isDataFile) {
    for (const chunk of proseChunks) {
      const rawCmdMatch = chunk.match(/\\(cos|sin|tan)\b/);
      if (rawCmdMatch) {
        errors.push(
          `[RAW LATEX OUTSIDE MATH] ${rel}:${line} (${propName || '-'}): "\\${rawCmdMatch[1]}" outside $...$ in "${chunk.trim().slice(0, 80)}"`
        );
      }
    }
  }
}

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const srcText = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(
    file,
    srcText,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );

  function visit(node) {
    let propName = '';
    if (node.parent && ts.isPropertyAssignment(node.parent) && node.parent.initializer === node) {
      propName = node.parent.name.getText(sf);
    } else if (
      node.parent &&
      ts.isJsxExpression(node.parent) &&
      node.parent.parent &&
      ts.isJsxAttribute(node.parent.parent)
    ) {
      propName = node.parent.parent.name.getText(sf);
    } else if (node.parent && ts.isJsxAttribute(node.parent) && node.parent.initializer === node) {
      propName = node.parent.name.getText(sf);
    }

    if (ts.isTaggedTemplateExpression(node)) {
      const isRaw = node.tag.getText(sf) === 'String.raw';
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      if (ts.isNoSubstitutionTemplateLiteral(node.template)) {
        const rawSlice = srcText.slice(node.template.getStart(sf) + 1, node.template.getEnd() - 1);
        validateStringNode(rel, line, propName, isRaw ? rawSlice : node.template.text);
      } else if (ts.isTemplateExpression(node.template) && propName === 'tex') {
        const t = node.template;
        const chunks = [
          srcText.slice(t.head.getStart(sf) + 1, t.head.getEnd() - 2),
          ...t.templateSpans.map((s) =>
            srcText.slice(s.literal.getStart(sf) + 1, s.literal.getEnd() - (ts.isTemplateTail(s.literal) ? 1 : 2))
          ),
        ];
        const sim = chunks.join('1');
        validateStringNode(rel, line, 'tex', sim);
      }
      return;
    }

    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (node.parent && ts.isTaggedTemplateExpression(node.parent)) return;
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      validateStringNode(rel, line, propName, node.text);
    } else if (ts.isTemplateExpression(node)) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const chunks = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)];
      for (const ch of chunks) {
        if (/[\x00-\x09\x0b-\x1f]/.test(ch)) {
          errors.push(`[CONTROL CHAR TPL] ${rel}:${line} (${propName || '-'}) -> ${JSON.stringify(ch.slice(0, 100))}`);
        }
      }
    }

    ts.forEachChild(node, visit);
  }
  visit(sf);
}

// 5. Verify 5-Stage Guided Lecture structure, 3-Flow assignment, Pinned Formulas & Zero-Prerequisite Flow C checks
const expectedFlows = {
  'lec-1-1': 'rules-first',
  'lec-1-2': 'rules-first',
  'lec-1-3': 'rules-first',
  'lec-1-4': 'rules-first',
  'lec-1-5': 'rules-first',
  'lec-1-6': 'rules-first',
  'lec-2-1': 'rules-first',
  'lec-2-2': 'rules-first',
  'lec-2-3': 'rules-first',
  'lec-14-15': 'rules-first',
  'lec-16': 'rules-first',
  'lec-17-18': 'rules-first',
  'lec-19-20': 'rules-first',
  'lec-21-22': 'rules-first',
  'lec-23': 'rules-first',
  'lec-24': 'rules-first',
  'lec-25': 'rules-first',
  'lec-26': 'rules-first',
  'lec-27': 'rules-first',
  'lec-post-1': 'rules-first',
  'lec-post-2': 'rules-first',
  'lec-post-3': 'rules-first',
  'lec-post-4': 'rules-first',
  'lec-post-5': 'rules-first',
  'lec-post-6': 'rules-first',
  'lec-post-7': 'rules-first',
};
const seenFlows = {};
const unitDataFiles = [
  'unit1SystemsMatrices.ts',
  'unit2Determinants.ts',
  'unit1.ts',
  'unit2.ts',
  'unit3.ts',
  'unit4.ts',
  'unitPost1.ts',
  'unitPost2.ts',
];
let lectureCount = 0;
let quickRecallCount = 0;
let summaryMcqCount = 0;
for (const uf of unitDataFiles) {
  const code = fs.readFileSync(path.join(SRC_DIR, 'data', uf), 'utf8');
  const stage1Matches = [...code.matchAll(/\bstage1Hook:\s*\{/g)].length;
  const stage2Matches = [...code.matchAll(/\bstage2Theory:\s*\{/g)].length;
  const stage3Matches = [...code.matchAll(/\bstage3Walkthrough1:\s*\{/g)].length;
  const stage4Matches = [...code.matchAll(/\bstage4Walkthrough2:\s*\{/g)].length;
  const stage5Matches = [...code.matchAll(/\bstage5Lab:\s*\{/g)].length;
  const qrBlockMatches = [...code.matchAll(/\bquickRecall:\s*\[/g)].length;
  const qfBlockMatches = [...code.matchAll(/\bquickFormulas:\s*\[/g)].length;
  const aiPromptsMatches = [...code.matchAll(/\baiStarterPrompts:\s*\[/g)].length;
  if (
    stage1Matches === 0 ||
    stage1Matches !== stage2Matches ||
    stage1Matches !== stage3Matches ||
    stage1Matches !== stage4Matches ||
    stage1Matches !== stage5Matches ||
    stage1Matches !== qrBlockMatches ||
    stage1Matches !== qfBlockMatches ||
    stage1Matches !== aiPromptsMatches
  ) {
    errors.push(
      `[STRUCTURE MISMATCH] ${uf}: stage1=${stage1Matches}, stage2=${stage2Matches}, stage3=${stage3Matches}, stage4=${stage4Matches}, stage5=${stage5Matches}, quickRecall=${qrBlockMatches}, quickFormulas=${qfBlockMatches}, aiStarterPrompts=${aiPromptsMatches}`
    );
  }
  lectureCount += stage1Matches;

  const lecFlowRegex = /id:\s*'(lec-[^']+)'[\s\S]*?flowType:\s*'(rules-first|visual-discovery|concrete-discovery)'/g;
  let fm;
  while ((fm = lecFlowRegex.exec(code)) !== null) {
    seenFlows[fm[1]] = fm[2];
  }

  const summarySplit = code.split(/\bsummary:\s*\{/);
  if (summarySplit.length === 2) {
    quickRecallCount += [...summarySplit[0].matchAll(/\bcorrect:\s*'[A-E]'/g)].length;
    summaryMcqCount += [...summarySplit[1].matchAll(/\bcorrect:\s*'[A-E]'/g)].length;
  } else {
    errors.push(`[SUMMARY CHECK] ${uf} missing summary block.`);
  }
}
for (const [lecId, expFlow] of Object.entries(expectedFlows)) {
  if (seenFlows[lecId] !== expFlow) {
    errors.push(`[FLOW MISMATCH] ${lecId}: expected '${expFlow}', got '${seenFlows[lecId] || 'MISSING'}'`);
  }
}
if (lectureCount !== 26) {
  errors.push(`[LECTURE COUNT] Expected 26 lectures across Units 1–6 & Special Topics, found ${lectureCount}`);
}

const lectureViewCode = fs.readFileSync(path.join(SRC_DIR, 'components', 'LectureView.tsx'), 'utf8');
const pinnedCardMounts = [...lectureViewCode.matchAll(/<PinnedFormulasCard\b/g)].length;
if (pinnedCardMounts !== 3) {
  errors.push(`[PINNED FORMULAS] Expected 3 <PinnedFormulasCard mounts in LectureView.tsx (Stages 3, 4, 5), found ${pinnedCardMounts}`);
}

const flowCLecPattern = /id:\s*'(lec-1-1|lec-14-15|lec-17-18|lec-21-22|lec-post-7)'[\s\S]*?stage3Walkthrough1:\s*\{([\s\S]*?)\n\s{6}\},\s*\n\s{6}(?:stage2Theory|stage4Walkthrough2):/g;
for (const uf of ['unit1SystemsMatrices.ts', 'unit1.ts', 'unit2.ts', 'unitPost2.ts']) {
  const code = fs.readFileSync(path.join(SRC_DIR, 'data', uf), 'utf8');
  let cm;
  while ((cm = flowCLecPattern.exec(code)) !== null) {
    const [, lecId, w1Block] = cm;
    for (const forbidden of ['Theorem 1.2.', 'Theorem 5.', 'Theorem 10.14.', 'Formula (10)', '\\operatorname{Arg}']) {
      if (w1Block.includes(forbidden)) {
        errors.push(`[PREREQUISITE LEAK] ${lecId} stage3Walkthrough1 references '${forbidden}' before formal theory stage.`);
      }
    }
  }
}

// 6. Verify Final Exam & Midterm banks + sourceRef
const midtermCode = fs.readFileSync(path.join(SRC_DIR, 'data', 'midterm.ts'), 'utf8');
const mtIds = [...midtermCode.matchAll(/id:\s*'(mt-\d+)'/g)].map((x) => x[1]);
const mtSourceRefs = [...midtermCode.matchAll(/\bsourceRef:\s*'/g)].length;
if (mtIds.length !== 15 || mtSourceRefs !== 15) {
  errors.push(`[MIDTERM COUNT] Expected 15 midterm questions with sourceRef, found ${mtIds.length}/${mtSourceRefs}`);
}

const finalCode = fs.readFileSync(path.join(SRC_DIR, 'data', 'finalExamBank.ts'), 'utf8');
const finNewIds = [...finalCode.matchAll(/id:\s*'(fin-b[13]-\d+)'/g)].map((x) => x[1]);
const finNewSourceRefs = [...finalCode.matchAll(/\bsourceRef:\s*'/g)].length;
if (finNewIds.length !== 21 || finNewSourceRefs !== 21) {
  errors.push(`[FINAL BANK COUNT] Expected 21 new Block 1+3 questions (+ 9 Block 2 = 30 total), found ${finNewIds.length}/${finNewSourceRefs}`);
}

// 7. Pass 2 Editorial & Architecture Hygiene Checks
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (!/<title>Linear Algebra — Interactive Guide<\/title>/.test(indexHtml)) {
  errors.push('[PASS 2 BRANDING] index.html <title> must be "Linear Algebra — Interactive Guide".');
}

const geminiCode = fs.readFileSync(path.join(SRC_DIR, 'services', 'geminiService.ts'), 'utf8');
if (
  !geminiCode.includes("'gemini-3.5-flash-lite'") ||
  geminiCode.includes('gemini-3.8-flash') ||
  geminiCode.includes('gemini-2.5-flash')
) {
  errors.push('[PASS 2 GEMINI] geminiService.ts must use gemini-3.5-flash-lite and remove old model defaults.');
}

const curriculumCode = fs.readFileSync(path.join(SRC_DIR, 'data', 'curriculum.ts'), 'utf8');
if (
  !curriculumCode.includes('UNIT_1_MATRICES') ||
  !curriculumCode.includes('UNIT_2_DETERMINANTS') ||
  curriculumCode.includes('unitPre1')
) {
  errors.push('[PASS 2 CURRICULUM] curriculum.ts must wire UNIT_1_MATRICES & UNIT_2_DETERMINANTS without unitPre1.');
}

const bannedJargonRe =
  /Math 1ZC3|McMaster|Term Test|Test #2|Midterm 2|Syllabus\s*§|Authentic Exam|Exam Q\d+|Exam Problem|Battle Plan|CRITICAL EXAM|\bFATAL\b|✨|🔥/u;
for (const file of files) {
  const rel = path.relative(ROOT, file);
  if (rel.endsWith('citationUtils.ts')) continue;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (bannedJargonRe.test(line)) {
      errors.push(`[PASS 2 JARGON HYGIENE] ${rel}:${idx + 1} contains banned course/hype jargon -> ${line.trim()}`);
    }
  });
}

const chromeFiles = [
  'src/App.tsx',
  'src/components/Sidebar.tsx',
  'src/components/HomeView.tsx',
  'src/components/SettingsModal.tsx',
  'src/components/StageProgressBar.tsx',
  'src/components/LectureView.tsx',
  'src/components/UnitSummaryView.tsx',
  'src/components/PracticeQuizView.tsx',
  'src/components/MissedQuestionsView.tsx',
  'src/components/FormulaSheetDrawer.tsx',
  'src/components/AskProfDrawer.tsx',
  'src/components/FormalTheoryPanel.tsx',
  'src/components/WhiteboardWalkthrough.tsx',
  'src/components/LabChallengesPanel.tsx',
  'src/components/PinnedFormulasCard.tsx',
  'src/components/MCQWidget.tsx',
];
const bannedChromeRe = /Math 1ZC3|Final Exam Whiteboard|Midterm 2|Block [123]\b|✨|🔥/u;
for (const relChrome of chromeFiles) {
  const full = path.join(ROOT, relChrome);
  if (!fs.existsSync(full)) {
    errors.push(`[PASS 1 MISSING FILE] Expected ${relChrome} to exist.`);
    continue;
  }
  const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (bannedChromeRe.test(line)) {
      errors.push(`[PASS 1 UI HYGIENE] ${relChrome}:${idx + 1} contains banned course/emoji chrome -> ${line.trim()}`);
    }
  });
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED with errors:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `VERIFICATION PASSED! AST-checked ${files.length} source files, ${lectureCount} 5-stage lectures, ${formulaCount} KaTeX expressions, ${quickRecallCount} quick-recall MCQs, ${summaryMcqCount} summary MCQs, ${finNewIds.length + 9} final exam simulator questions, 0 LaTeX escape/parse errors, 0 scope violations.`
);
