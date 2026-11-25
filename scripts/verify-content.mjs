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

// 1. Strict Course Scope Checks
const bannedSpanRe = /spanning\s*set|\bspan\s*\(|\bspanned\b|\bspanning\b/i;
const unit4Files = new Set([
  path.join(SRC_DIR, 'data', 'unit4.ts'),
  path.join(SRC_DIR, 'visualizers', 'AxiomTesterVisualizer.tsx'),
  path.join(SRC_DIR, 'visualizers', 'SubspaceSandboxVisualizer.tsx'),
]);
const bannedLinIndepRe = /linear(ly)?\s+independ/i;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (bannedSpanRe.test(line)) {
      errors.push(`[SCOPE VIOLATION - SPANNING] ${rel}:${i + 1} -> ${line.trim()}`);
    }
    if (unit4Files.has(file) && bannedLinIndepRe.test(line)) {
      errors.push(`[SCOPE VIOLATION - UNIT 4 LIN INDEP] ${rel}:${i + 1} -> ${line.trim()}`);
    }
  });
}

// 2. Sidebar checkbox check
const sidebarCode = fs.readFileSync(path.join(SRC_DIR, 'components', 'Sidebar.tsx'), 'utf8');
if (/type=["']checkbox["']|CheckSquare/.test(sidebarCode)) {
  errors.push('[UI CHECK] Sidebar.tsx must NOT contain checkboxes.');
}

// 3. Unit accent alignment check (Unit 1=cyan, Unit 2=violet, Unit 3=emerald, Unit 4=amber)
const expectedAccents = [
  ['unit1.ts', 'cyan'],
  ['unit2.ts', 'violet'],
  ['unit3.ts', 'emerald'],
  ['unit4.ts', 'amber'],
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
  'title',
  'heading',
  'badge',
  'trapTitle',
  'visualCue',
  'bigIdea',
  'visualCaption',
  'takeaway',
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

  // Validate $...$ and $$...$$ inside RichMath prose fields
  if (str.includes('$')) {
    let i = 0;
    while (i < str.length) {
      if (str[i] === '\\' && str[i + 1] === '$') {
        i += 2;
        continue;
      }
      if (str[i] === '$' && str[i + 1] === '$') {
        const end = str.indexOf('$$', i + 2);
        if (end === -1) {
          errors.push(`[UNCLOSED $$] ${rel}:${line} near "${str.slice(i, i + 50)}"`);
          break;
        }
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
          break;
        }
        const expr = str.slice(i + 1, found).trim();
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
        continue;
      }
      i++;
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

// 5. Verify 5-Stage Guided Lecture structure across all 4 unit files
const unitDataFiles = ['unit1.ts', 'unit2.ts', 'unit3.ts', 'unit4.ts'];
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
  if (
    stage1Matches === 0 ||
    stage1Matches !== stage2Matches ||
    stage1Matches !== stage3Matches ||
    stage1Matches !== stage4Matches ||
    stage1Matches !== stage5Matches ||
    stage1Matches !== qrBlockMatches
  ) {
    errors.push(
      `[STRUCTURE MISMATCH] ${uf}: stage1=${stage1Matches}, stage2=${stage2Matches}, stage3=${stage3Matches}, stage4=${stage4Matches}, stage5=${stage5Matches}, quickRecall=${qrBlockMatches}`
    );
  }
  lectureCount += stage1Matches;

  const summarySplit = code.split(/\bsummary:\s*\{/);
  if (summarySplit.length === 2) {
    quickRecallCount += [...summarySplit[0].matchAll(/\bcorrect:\s*'[A-E]'/g)].length;
    summaryMcqCount += [...summarySplit[1].matchAll(/\bcorrect:\s*'[A-E]'/g)].length;
  } else {
    errors.push(`[SUMMARY CHECK] ${uf} missing summary block.`);
  }
}
if (lectureCount !== 10) {
  errors.push(`[LECTURE COUNT] Expected 10 lectures across Units 1-4, found ${lectureCount}`);
}

// 6. Verify Midterm question count (15) & sourceRef
const midtermCode = fs.readFileSync(path.join(SRC_DIR, 'data', 'midterm.ts'), 'utf8');
const mtIds = [...midtermCode.matchAll(/id:\s*'(mt-\d+)'/g)].map((x) => x[1]);
const mtSourceRefs = [...midtermCode.matchAll(/\bsourceRef:\s*'/g)].length;
if (mtIds.length !== 15) {
  errors.push(`[MIDTERM COUNT] Expected 15 midterm questions, found ${mtIds.length}`);
}
if (mtSourceRefs !== 15) {
  errors.push(`[MIDTERM SOURCEREF] Expected 15 sourceRef entries, found ${mtSourceRefs}`);
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED with errors:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `VERIFICATION PASSED! AST-checked ${files.length} source files, ${lectureCount} 5-stage lectures, ${formulaCount} KaTeX expressions, ${quickRecallCount} quick-recall MCQs, ${summaryMcqCount} unit summary MCQs, ${mtIds.length} midterm questions, 0 LaTeX escape/parse errors, 0 scope violations.`
);
