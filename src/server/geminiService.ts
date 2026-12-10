import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_MODEL_NAME = 'gemini-3.1-flash-lite';

// Track temporary per-model cooldown when a model returns 429/RESOURCE_EXHAUSTED
// so consecutive follow-up questions route straight to the healthy fallback model.
const modelCooldownUntil: Record<string, number> = {};

function getErrorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

function isRateLimitError(err: unknown): boolean {
  const raw = getErrorText(err).toUpperCase();
  return (
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('TOO MANY REQUESTS') ||
    raw.includes('RATE LIMIT') ||
    raw.includes('QUOTA')
  );
}

function isTransientError(err: unknown): boolean {
  const raw = getErrorText(err).toUpperCase();
  return (
    isRateLimitError(err) ||
    raw.includes('503') ||
    raw.includes('500') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('HIGH DEMAND') ||
    raw.includes('INTERNAL') ||
    raw.includes('ETIMEDOUT') ||
    raw.includes('ECONNRESET') ||
    raw.includes('FETCH FAILED')
  );
}

function parseRetryDelayMs(err: unknown): number | null {
  const raw = getErrorText(err);
  const match = raw.match(/retry(?:Delay| in)?["':\s]*(\d+(?:\.\d+)?)\s*s/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.min(Math.ceil(seconds * 1000), 6000);
}

function formatGeminiError(err: unknown): string {
  const raw = getErrorText(err);
  const upper = raw.toUpperCase();
  if (upper.includes('API_KEY_INVALID') || upper.includes('PERMISSION_DENIED') || upper.includes('403')) {
    return 'Gemini API key error. Please check your API key in Settings > Secrets.';
  }
  if (upper.includes('503') || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return 'The AI model is temporarily experiencing high demand. Please try sending your question again in a moment.';
  }
  if (isRateLimitError(err)) {
    return 'AI rate limit reached right now. Please wait a few seconds and click Retry, or check your API quota in Settings > Secrets.';
  }
  return raw;
}

async function withModelFallback<T>(
  fn: (model: string) => Promise<T>,
  options?: { canRetry?: () => boolean }
): Promise<T> {
  const now = Date.now();
  const primaryCoolingDown = (modelCooldownUntil[MODEL_NAME] || 0) > now;

  // If primary recently hit 429, lead with FALLBACK_MODEL_NAME (separate quota pool),
  // otherwise lead with primary and fail over immediately to fallback on 429/503.
  const plan = primaryCoolingDown
    ? [FALLBACK_MODEL_NAME, MODEL_NAME, FALLBACK_MODEL_NAME]
    : [MODEL_NAME, FALLBACK_MODEL_NAME, FALLBACK_MODEL_NAME, MODEL_NAME];

  let lastErr: unknown;
  for (let i = 0; i < plan.length; i++) {
    const model = plan[i];
    try {
      return await fn(model);
    } catch (err) {
      lastErr = err;
      const retryAllowed = options?.canRetry ? options.canRetry() : true;
      const rateLimited = isRateLimitError(err);

      if (rateLimited) {
        modelCooldownUntil[model] = Date.now() + 25_000;
      }

      if (i < plan.length - 1 && retryAllowed && isTransientError(err)) {
        const nextModel = plan[i + 1];
        const switchingModels = nextModel !== model;
        const serverHintMs = parseRetryDelayMs(err);
        const baseDelay = switchingModels ? 350 : 900 * Math.pow(2, Math.max(0, i - 1));
        const jitter = Math.floor(Math.random() * 250);
        const delayMs = serverHintMs && !switchingModels ? serverHintMs : Math.min(baseDelay + jitter, 5000);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw new Error(formatGeminiError(err));
    }
  }
  throw new Error(formatGeminiError(lastErr));
}

function getModelThinkingConfig(model: string) {
  if (model === MODEL_NAME) {
    return { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } };
  }
  return {};
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

function buildBoundedHistory(messages: ChatTurn[]) {
  // Collapse consecutive same-role messages (e.g. unanswered user prompts after an error)
  const normalized: ChatTurn[] = [];
  for (const msg of messages) {
    const trimmed = msg.content.trim();
    if (!trimmed) continue;
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === msg.role) {
      normalized[normalized.length - 1] = { role: msg.role, content: trimmed };
    } else {
      normalized.push({ role: msg.role, content: trimmed });
    }
  }

  // Keep up to the latest 10 turns while capping total prompt characters to avoid TPM spikes
  const recent = normalized.slice(-10);
  const maxTurnChars = 4000;
  const maxTotalChars = 20000;
  const bounded: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  let totalChars = 0;

  for (let i = recent.length - 1; i >= 0; i--) {
    const m = recent[i];
    const clipped = m.content.slice(0, maxTurnChars);
    if (bounded.length > 0 && totalChars + clipped.length > maxTotalChars) {
      break;
    }
    totalChars += clipped.length;
    bounded.unshift({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: clipped }],
    });
  }

  return bounded;
}

function isPictureGenerationRequest(prompt: string, wantsImage?: boolean): boolean {
  if (wantsImage) return true;
  const trimmed = prompt.trim();
  if (!trimmed) return false;

  const explicitlyWantsCode =
    /\b(write|give|show)\s+(me\s+)?(the\s+)?(code|program|script|html|css|python|java|c\+\+|javascript)\b/i.test(
      trimmed
    ) ||
    /\b(using|in)\s+(python|turtle|matplotlib|pygame|html|css|canvas|javascript|java|c\+\+)\b/i.test(
      trimmed
    );
  if (explicitlyWantsCode) return false;

  return (
    /\b(generate|create|draw|make|design|render|paint|sketch|produce|give\s+me|show\s+me)\b.{0,45}\b(pic|pics|picture|pictures|image|images|photo|photos|illustration|artwork|diagram|flowchart|architecture|infographic|logo|icon|poster|wallpaper|scene|portrait|cartoon|sketch)\b/i.test(
      trimmed
    ) ||
    /^(pic|picture|image|draw|illustrate|diagram)\s+(of|for|showing|with)\b/i.test(trimmed)
  );
}

function sanitizeSvgMarkup(rawSvg: string): string | null {
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  let svg = match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');

  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox\s*=/i.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg viewBox="0 0 800 500"');
  }
  return svg.slice(0, 24000);
}

async function generateDetailedPictureMarkdown(params: {
  ai: GoogleGenAI;
  messages: ChatTurn[];
  onChunk: (text: string) => void;
}): Promise<string> {
  const recentContext = params.messages
    .slice(-4)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content.slice(0, 800)}`)
    .join('\n');
  const latestPrompt = params.messages[params.messages.length - 1]?.content || '';

  const prompt = [
    'Generate a rich, visually polished, high-detail SVG picture strictly faithful to every detail requested by the user.',
    recentContext ? `Recent conversation context:\n${recentContext}` : '',
    `User picture request:\n${latestPrompt}`,
    'Requirements:',
    '1. Build a complete standalone SVG (`viewBox="0 0 800 500"` width="800" height="500") with clean vector geometry, <defs> gradients/shadows/filters, layered background, midground, and crisp foreground details.',
    '2. Include EVERY detail, object, color, count, text label, relationship, and mood the user asked for.',
    '3. Keep SVG markup clean and compact enough (< 18,000 characters) while maintaining rich artistic or technical diagram quality.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await withModelFallback((model) =>
    params.ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction:
          'You are CodeMate AI Visual Studio. Create rich, detailed, expressive SVG illustrations and technical diagrams tailored precisely to the user prompt.',
        responseMimeType: 'application/json',
        ...getModelThinkingConfig(model),
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Short descriptive title for the generated picture.',
            },
            caption: {
              type: Type.STRING,
              description: 'Brief 1-2 sentence summary of the visual details generated.',
            },
            svg: {
              type: Type.STRING,
              description: 'Complete valid standalone <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">...</svg> markup.',
            },
          },
          required: ['title', 'caption', 'svg'],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text || '{}').trim()) as {
    title?: string;
    caption?: string;
    svg?: string;
  };

  const cleanSvg = sanitizeSvgMarkup(parsed.svg || '');
  if (!cleanSvg) {
    throw new Error('Could not generate valid picture geometry. Please try describing the picture again.');
  }

  const title = (parsed.title || 'Generated Picture').trim();
  const caption = (parsed.caption || '').trim();
  const markdown = [
    `### ${title}`,
    caption,
    `\`\`\`svg-picture\n${cleanSvg}\n\`\`\``,
  ]
    .filter(Boolean)
    .join('\n\n');

  params.onChunk(markdown);
  return markdown;
}

export async function streamCodingChat(params: {
  messages: ChatTurn[];
  mode?: string;
  codeContext?: string;
  language?: string;
  wantsImage?: boolean;
  onChunk: (text: string) => void;
}): Promise<string> {
  const ai = getClient();
  const lastUserTurn = [...params.messages].reverse().find((m) => m.role === 'user');

  if (lastUserTurn && isPictureGenerationRequest(lastUserTurn.content, params.wantsImage)) {
    return generateDetailedPictureMarkdown({
      ai,
      messages: params.messages,
      onChunk: params.onChunk,
    });
  }

  const modeGuidance: Record<string, string> = {
    general:
      'Answer every question the user asks clearly, accurately, and directly—whether it is about programming, debugging, computer science, math, system design, or general topics.',
    explain:
      'Explain the concept, topic, or code clearly, step by step, suitable for students and developers.',
    debug:
      'Identify the root cause of bugs, explain why the error happens, and provide a corrected version.',
    generate:
      'Write clean, idiomatic, well-structured production-quality code with brief usage notes.',
    optimize:
      'Analyze current bottlenecks and provide an optimized implementation with time/space complexity notes.',
  };

  const systemInstruction = [
    'You are CodeMate AI, a helpful, knowledgeable AI coding mentor and general assistant.',
    modeGuidance[params.mode || 'general'] || modeGuidance.general,
    `Always provide high-value substance ("more matter") calibrated to the complexity of the question:
- For SIMPLE or quick factual questions (e.g., a basic syntax lookup, short definition, one-line command, or quick yes/no doubt): keep your answer SHORT, sharp, and concise (2-4 crisp sentences plus a tiny 2-5 line code snippet if useful, and 1 quick practical takeaway—no bloated filler).
- For MEDIUM questions: provide a clear structured explanation with key points, a clean working example, and practical notes.
- For COMPLEX, deep, multi-step, architectural, algorithmic, debugging, comparison, or "explain in detail" questions: generate a LARGE, thorough, comprehensive answer packed with rich substance—organize with clear headings (## / ###), deep step-by-step explanation, internal how-it-works details, complete well-commented code examples, edge cases, time/space complexity & trade-offs, and best practices.`,
    'Always respond specifically to what the user asked. When providing code, format snippets inside fenced markdown code blocks with the language identifier (e.g. ```python).',
    params.language ? `Active workspace language: ${params.language}.` : '',
    params.codeContext
      ? `The user currently has this code open in their editor:\n\`\`\`${params.language || ''}\n${params.codeContext.slice(0, 6000)}\n\`\`\``
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const history = buildBoundedHistory(params.messages);
  let hasEmitted = false;

  return withModelFallback(
    async (model) => {
      const stream = await ai.models.generateContentStream({
        model,
        contents: history,
        config: {
          systemInstruction,
          ...getModelThinkingConfig(model),
        },
      });

      let fullText = '';
      for await (const chunk of stream) {
        const piece = chunk.text || '';
        if (piece) {
          hasEmitted = true;
          fullText += piece;
          params.onChunk(piece);
        }
      }
      return fullText;
    },
    { canRetry: () => !hasEmitted }
  );
}

export interface CodeExplanationResult {
  summary: string;
  lineByLine: Array<{
    lineNumber: number;
    codeSnippet: string;
    explanation: string;
  }>;
  errorsAndDebugging: Array<{
    severity: 'error' | 'warning' | 'tip';
    title: string;
    explanation: string;
    fix: string;
  }>;
  timeComplexity: {
    notation: string;
    explanation: string;
  };
  spaceComplexity: {
    notation: string;
    explanation: string;
  };
  improvedCode: {
    code: string;
    improvementsSummary: string;
  };
}

export async function explainCodeStructured(params: {
  code: string;
  language: string;
  focus?: string;
}): Promise<CodeExplanationResult> {
  const ai = getClient();

  const prompt = [
    `Analyze the following ${params.language} code.`,
    params.focus ? `Focus especially on: ${params.focus}.` : '',
    'Provide a beginner-friendly summary, a line-by-line walkthrough of meaningful lines, any bugs or edge-case issues with debugging fixes, time and space complexity (Big-O), and a cleaner or optimized improved version of the code.',
    'Code:',
    `\`\`\`${params.language}\n${params.code.slice(0, 16000)}\n\`\`\``,
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await withModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
    config: {
      systemInstruction:
        'You are CodeMate AI Code Explainer. Return accurate, grounded technical analysis strictly matching the requested JSON schema.',
      responseMimeType: 'application/json',
      ...getModelThinkingConfig(model),
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: 'Clear, plain-language summary of what the code does.',
          },
          lineByLine: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                lineNumber: { type: Type.INTEGER },
                codeSnippet: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['lineNumber', 'codeSnippet', 'explanation'],
            },
          },
          errorsAndDebugging: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                severity: { type: Type.STRING },
                title: { type: Type.STRING },
                explanation: { type: Type.STRING },
                fix: { type: Type.STRING },
              },
              required: ['severity', 'title', 'explanation', 'fix'],
            },
          },
          timeComplexity: {
            type: Type.OBJECT,
            properties: {
              notation: { type: Type.STRING },
              explanation: { type: Type.STRING },
            },
            required: ['notation', 'explanation'],
          },
          spaceComplexity: {
            type: Type.OBJECT,
            properties: {
              notation: { type: Type.STRING },
              explanation: { type: Type.STRING },
            },
            required: ['notation', 'explanation'],
          },
          improvedCode: {
            type: Type.OBJECT,
            properties: {
              code: { type: Type.STRING },
              improvementsSummary: { type: Type.STRING },
            },
            required: ['code', 'improvementsSummary'],
          },
        },
        required: [
          'summary',
          'lineByLine',
          'errorsAndDebugging',
          'timeComplexity',
          'spaceComplexity',
          'improvedCode',
        ],
      },
    },
    })
  );

  const raw = (response.text || '{}').trim();
  return JSON.parse(raw) as CodeExplanationResult;
}

export interface GeneratedPracticeProblemPayload {
  title: string;
  concept: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  topic: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: Array<{
    input: string;
    output: string;
    explanation: string;
  }>;
  testCases: Array<{
    label: string;
    input: string;
    expectedOutput: string;
    isHidden: boolean;
  }>;
}

const RANDOM_PRACTICE_TOPICS = [
  'Arrays & Loops',
  'Strings & Two Pointers',
  'Hash Maps & Frequency',
  'Math & Number Theory',
  'Sorting & Binary Search',
  'Stacks & Queues',
  'Sliding Window & Recursion',
  'Dynamic Programming',
  'Matrix & Grid Algorithms',
  'Bit Manipulation & Greedy',
];

export async function generateRandomPracticeProblem(params: {
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Any';
  concept?: string;
  excludeTitles?: string[];
}): Promise<GeneratedPracticeProblemPayload> {
  const ai = getClient();
  const difficulty =
    params.difficulty && params.difficulty !== 'Any'
      ? params.difficulty
      : (['Beginner', 'Intermediate', 'Advanced'][Math.floor(Math.random() * 3)] as
          | 'Beginner'
          | 'Intermediate'
          | 'Advanced');
  const chosenConcept =
    params.concept && params.concept !== 'All'
      ? params.concept
      : RANDOM_PRACTICE_TOPICS[Math.floor(Math.random() * RANDOM_PRACTICE_TOPICS.length)];
  const avoidList = (params.excludeTitles || []).slice(-20).join(', ');

  const prompt = [
    `Create a unique ${difficulty} coding practice problem for the concept "${chosenConcept}".`,
    avoidList ? `Do NOT repeat or closely copy any of these titles: ${avoidList}.` : '',
    'Requirements:',
    '1. Input must be read purely from standard input (stdin) and output printed to standard output (stdout).',
    '2. Output must be completely deterministic and exact (no floating-point ambiguity, no trailing whitespace, simple single-value or space/newline-separated output).',
    '3. Double-check every example and every testCase input/expectedOutput by hand so expectedOutput is 100% mathematically accurate.',
    '4. Provide 2 clear examples and 3 testCases (2 public with isHidden=false matching the examples, and 1 hidden edge case with isHidden=true).',
  ]
    .filter(Boolean)
    .join('\n');

  const response = await withModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a competitive programming problem author. Produce crisp, unambiguous stdin/stdout coding problems with 100% verified test cases.',
        responseMimeType: 'application/json',
        ...getModelThinkingConfig(model),
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            topic: { type: Type.STRING },
            description: { type: Type.STRING },
            inputFormat: { type: Type.STRING },
            outputFormat: { type: Type.STRING },
            constraints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  input: { type: Type.STRING },
                  output: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['input', 'output', 'explanation'],
              },
            },
            testCases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  input: { type: Type.STRING },
                  expectedOutput: { type: Type.STRING },
                  isHidden: { type: Type.BOOLEAN },
                },
                required: ['label', 'input', 'expectedOutput', 'isHidden'],
              },
            },
          },
          required: [
            'title',
            'difficulty',
            'topic',
            'description',
            'inputFormat',
            'outputFormat',
            'constraints',
            'examples',
            'testCases',
          ],
        },
      },
    })
  );

  const raw = (response.text || '{}').trim();
  const parsed = JSON.parse(raw) as GeneratedPracticeProblemPayload;
  return {
    ...parsed,
    concept: chosenConcept,
    difficulty,
  };
}

