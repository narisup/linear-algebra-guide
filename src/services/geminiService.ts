import { MCQOption, MCQQuestion } from '../types/curriculum';

export const GEMINI_STORAGE_KEY = 'linalg_gemini_key';
const LEGACY_STORAGE_KEY = 'math1zc3_gemini_key';
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const GEMINI_MODEL = DEFAULT_GEMINI_MODEL;
export const GEMINI_MODEL_STORAGE_KEY = 'la_guide_gemini_model';
const API_KEY_EVENT = 'linalg-ai-key-changed';

export function normalizeGeminiModelId(raw?: string): string {
  const cleaned = (raw ?? '').trim().replace(/^models\//i, '');
  return cleaned || DEFAULT_GEMINI_MODEL;
}

export function getStoredGeminiModel(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(GEMINI_MODEL_STORAGE_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function getEffectiveGeminiModel(): string {
  return normalizeGeminiModelId(getStoredGeminiModel() || DEFAULT_GEMINI_MODEL);
}

export function saveStoredGeminiModel(model: string): void {
  if (typeof window === 'undefined') return;
  const normalized = model.trim().replace(/^models\//i, '');
  if (normalized && normalized !== DEFAULT_GEMINI_MODEL) {
    window.localStorage.setItem(GEMINI_MODEL_STORAGE_KEY, normalized);
  } else {
    window.localStorage.removeItem(GEMINI_MODEL_STORAGE_KEY);
  }
  window.dispatchEvent(new Event(API_KEY_EVENT));
}

export function getStoredApiKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (
      window.localStorage.getItem(GEMINI_STORAGE_KEY)?.trim() ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY)?.trim() ||
      ''
    );
  } catch {
    return '';
  }
}

export function getEnvApiKey(): string {
  const envVal = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return envVal?.trim() ?? '';
}

export function getEffectiveApiKey(): string {
  return getStoredApiKey() || getEnvApiKey();
}

export function getApiKeySource(): 'local' | 'env' | 'none' {
  if (getStoredApiKey()) return 'local';
  if (getEnvApiKey()) return 'env';
  return 'none';
}

export function saveStoredApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = key.trim();
  if (trimmed) {
    window.localStorage.setItem(GEMINI_STORAGE_KEY, trimmed);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } else {
    window.localStorage.removeItem(GEMINI_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  }
  window.dispatchEvent(new Event(API_KEY_EVENT));
}

export function clearStoredApiKey(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(GEMINI_STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  window.dispatchEvent(new Event(API_KEY_EVENT));
}

export function subscribeApiKeyChanges(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(API_KEY_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(API_KEY_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

/**
 * Repairs accidental single-backslash JSON escapes inside LaTeX strings
 * (e.g. "\frac" parsed by JSON as form-feed + "rac", "\times" as tab + "imes").
 */
export function repairLatexControlChars(input: string): string {
  return input
    .replace(/\x0c(?=[a-zA-Z])/g, '\\f')
    .replace(/\x09(?=[a-zA-Z])/g, '\\t')
    .replace(/\x0d(?=[a-zA-Z])/g, '\\r')
    .replace(/\x08(?=[a-zA-Z])/g, '\\b');
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiContent {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface GenerateContentResponse {
  candidates?: {
    content?: {
      parts?: GeminiPart[];
      role?: string;
    };
    finishReason?: string;
  }[];
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

async function callGeminiGenerateContent(params: {
  apiKey: string;
  modelId?: string;
  systemInstruction?: string;
  contents: GeminiContent[];
  responseMimeType?: string;
  maxOutputTokens?: number;
}): Promise<string> {
  const cleanKey = params.apiKey.trim();
  const modelId = normalizeGeminiModelId(params.modelId ?? getEffectiveGeminiModel());
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const generationConfig: {
    temperature: number;
    responseMimeType?: string;
    maxOutputTokens?: number;
  } = {
    temperature: 0.4,
  };
  if (params.responseMimeType) {
    generationConfig.responseMimeType = params.responseMimeType;
  }
  if (params.maxOutputTokens) {
    generationConfig.maxOutputTokens = params.maxOutputTokens;
  }

  const bodyPayload: Record<string, unknown> = {
    contents: params.contents,
    generationConfig,
  };
  if (params.systemInstruction) {
    bodyPayload.systemInstruction = {
      parts: [{ text: params.systemInstruction }],
    };
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyPayload),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Network error';
    throw new Error(
      `Unable to reach Gemini API (${reason}). Check your network connection and try again.`
    );
  }

  if (!response.ok) {
    const rawErr = await response.text().catch(() => '');
    let apiMessage = '';
    if (rawErr) {
      try {
        const errData = JSON.parse(rawErr) as GenerateContentResponse;
        apiMessage = errData?.error?.message?.trim() ?? '';
      } catch {
        apiMessage = rawErr.trim();
      }
    }
    throw new Error(
      apiMessage ||
        `Gemini API error (HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}).`
    );
  }

  const data = (await response.json()) as GenerateContentResponse;
  if (data?.error?.message) {
    throw new Error(data.error.message.trim());
  }

  const primaryText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof primaryText === 'string' && primaryText.trim()) {
    return primaryText;
  }

  const fallbackParts = data.candidates?.[0]?.content?.parts;
  if (Array.isArray(fallbackParts)) {
    const joined = fallbackParts
      .filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text ?? '')
      .join('');
    if (joined.trim()) {
      return joined;
    }
  }

  const blockReason = data.promptFeedback?.blockReason || data.candidates?.[0]?.finishReason;
  if (blockReason && blockReason !== 'STOP') {
    throw new Error(
      `Gemini did not return text (reason: ${blockReason}). Please rephrase and try again.`
    );
  }
  throw new Error('Gemini returned an empty response. Please try again.');
}

export async function testGeminiConnection(
  overrideKey?: string,
  overrideModel?: string
): Promise<{ latencyMs: number }> {
  const key = (overrideKey ?? getEffectiveApiKey()).trim();
  if (!key) {
    throw new Error('Please enter a Gemini API key first.');
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  await callGeminiGenerateContent({
    apiKey: key,
    modelId: overrideModel ? normalizeGeminiModelId(overrideModel) : undefined,
    contents: [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }],
    maxOutputTokens: 16,
  });
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { latencyMs: Math.max(1, Math.round(t1 - t0)) };
}

export interface LectureTutorContext {
  unitNumber: number;
  unitTitle: string;
  lectureTitle: string;
  numberLabel: string;
  sectionRef: string;
  activeStageLabel: string;
  formulas: { label: string; math: string; rule?: string }[];
  examTraps: string[];
}

export interface TutorConversationTurn {
  role: 'user' | 'prof';
  text: string;
}

export async function askProfessorTutor(params: {
  question: string;
  context: LectureTutorContext;
  history?: TutorConversationTurn[];
}): Promise<{ reply: string }> {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }

  const formulaLines = params.context.formulas
    .map((f) => `- ${f.label}: ${f.math}${f.rule ? ` (${f.rule})` : ''}`)
    .join('\n');
  const trapLines = params.context.examTraps.map((t) => `- ${t}`).join('\n');

  const systemInstruction = [
    'You are a clear, approachable, and helpful undergraduate linear algebra TA.',
    `Current Topic Context: Unit ${params.context.unitNumber} (${params.context.unitTitle}) — ${params.context.numberLabel}: "${params.context.lectureTitle}".`,
    `Reader's Active Stage: ${params.context.activeStageLabel}.`,
    'Key Equations & Rules:',
    formulaLines,
    'Common Pitfalls for This Topic:',
    trapLines,
    'Tone, Pedagogy & Formatting Rules:',
    '1. Use a warm, clear, approachable tone—like a concise, friendly TA. Jump straight into a thorough answer without cheesy greetings, roleplay, or filler praise (never say "Welcome to office hours!", "Pull up a chair", "That is a fantastic question", or similar).',
    '2. Lead with intuitive geometric or structural reasoning before walking through the algebra step by step, keeping paragraphs concise and easy to scan. Flag common sign errors or theorem pitfalls where helpful.',
    String.raw`3. Format ALL mathematical expressions in clean KaTeX using single-dollar delimiters for inline math (e.g. $A\mathbf{x} = \lambda\mathbf{x}$) and double-dollar delimiters on their own lines for display equations (e.g. $$p(\lambda) = \det(\lambda I - A) = 0$$).`,
    '4. TOPIC SCOPE: Stay strictly inside standard introductory linear algebra covered in this guide (Systems & Matrices, Determinants, Euclidean Vectors & Geometry, Vector Spaces & Linear Structure, Basis/Dimension/Gram–Schmidt/Fundamental Spaces, Eigenvalues/Diagonalization/Markov Chains, Complex Numbers, and Hill Ciphers). Omit Cramer’s Rule, QR Decomposition, Change of Basis, and Least Squares unless asked to contrast briefly.',
  ].join('\n');

  const contents: GeminiContent[] = [
    ...(params.history ?? []).map((turn) => ({
      role: (turn.role === 'prof' ? 'model' : 'user') as 'user' | 'model',
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: params.question }],
    },
  ];

  const rawReply = await callGeminiGenerateContent({
    apiKey,
    systemInstruction,
    contents,
    maxOutputTokens: 4096,
  });

  return {
    reply: repairLatexControlChars(rawReply).trim(),
  };
}

export async function generatePracticeMCQ(params: {
  unitId: string;
  unitNumber: number;
  scopeTitle: string;
  sectionRef: string;
  formulas: string[];
  existingPrompts: string[];
}): Promise<MCQQuestion> {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }

  const recentSample = params.existingPrompts
    .slice(-6)
    .map((p, i) => `${i + 1}. ${p.slice(0, 140)}`)
    .join('\n');

  const systemInstruction = [
    'You write crisp, well-checked undergraduate linear algebra multiple-choice questions (5 options A–E).',
    'Verify all arithmetic and algebra carefully so there is NO ambiguity and EXACTLY ONE option among A–E is mathematically correct.',
    'Design realistic distractors targeting genuine sign errors or conceptual misconceptions.',
    String.raw`Format ALL math expressions inside prompt, options.text, hint, and solution with $...$ (or $$...$$ in prompt/solution). Since output is JSON, double-escape every LaTeX backslash in JSON strings (for example "\\frac{1}{2}", "\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}", "\\mathbf{u}").`,
    'TOPIC SCOPE: Cover ONLY topics in this guide (Systems & Matrices, Determinants, Vectors & Geometry, Vector Spaces/Subspaces/Span/Independence, Basis/Dimension/Fundamental Spaces/Gram–Schmidt, Eigenvalues/Diagonalization/Markov Chains, Complex Numbers, and Hill Ciphers). Omit Cramer’s Rule, QR Decomposition, Change of Basis, and Least Squares.',
    'Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra keys):',
    '{ "prompt": string, "options": [{ "label": "A", "text": string }, { "label": "B", "text": string }, { "label": "C", "text": string }, { "label": "D", "text": string }, { "label": "E", "text": string }], "correct": "A" | "B" | "C" | "D" | "E", "hint": string, "solution": string }',
  ].join('\n');

  const userPrompt = [
    `Generate ONE fresh, conceptual or computational 5-option (A–E) multiple-choice question for: ${params.scopeTitle}.`,
    `Relevant formulas: ${params.formulas.join(' ; ')}`,
    'Make sure it tests a distinct scenario or numbers from these existing questions:',
    recentSample,
  ].join('\n');

  const rawOutput = await callGeminiGenerateContent({
    apiKey,
    systemInstruction,
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    responseMimeType: 'application/json',
    maxOutputTokens: 2048,
  });

  const rawText = rawOutput
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  let parsed: {
    prompt: string;
    options: { label: string; text: string }[];
    correct: string;
    hint: string;
    solution: string;
  };
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Could not parse structured JSON question from Gemini. Please try again.');
  }

  const labels: MCQOption['label'][] = ['A', 'B', 'C', 'D', 'E'];
  const normalizedOptions: MCQOption[] = labels.map((lbl, idx) => {
    const match =
      parsed.options?.find((o) => o.label?.toUpperCase() === lbl) ?? parsed.options?.[idx];
    return {
      label: lbl,
      text: repairLatexControlChars(match?.text ?? `Option ${lbl}`).trim(),
    };
  });

  const corrUpper = (parsed.correct ?? 'A').toUpperCase() as MCQOption['label'];
  const validCorrect: MCQOption['label'] = labels.includes(corrUpper) ? corrUpper : 'A';

  return {
    id: `ai-mcq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    unitId: params.unitId,
    sourceRef: `Section ${params.sectionRef}`,
    tag: 'AI Practice',
    prompt: repairLatexControlChars(parsed.prompt ?? '').trim(),
    options: normalizedOptions,
    correct: validCorrect,
    hint: repairLatexControlChars(parsed.hint ?? '').trim(),
    solution: repairLatexControlChars(parsed.solution ?? '').trim(),
  };
}
