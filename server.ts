import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { optionalAuth } from './src/server/authMiddleware.ts';
import {
  explainCodeStructured,
  generateRandomPracticeProblem,
  streamCodingChat,
  type ChatTurn,
} from './src/server/geminiService.ts';
import { executeInIsolatedSandbox } from './src/server/sandboxRunner.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

// Serve sql.js WASM binary locally so SQL sandbox works reliably offline
app.get('/wasm/sql-wasm.wasm', (_req: Request, res: Response) => {
  const wasmPath = path.resolve(__dirname, 'node_modules/sql.js/dist/sql-wasm.wasm');
  if (!fs.existsSync(wasmPath)) {
    res.status(404).send('WASM file not found');
    return;
  }
  res.setHeader('Content-Type', 'application/wasm');
  res.sendFile(wasmPath);
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests. Please wait a moment and try again.' },
});

const execLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Execution rate limit reached. Please wait a few seconds.' },
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'CodeMate AI' });
});

// Streaming Gemini AI coding assistant endpoint
app.post('/api/ai/chat', aiLimiter, optionalAuth, async (req: Request, res: Response) => {
  const { messages, mode, codeContext, language, wantsImage } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'messages array is required.' });
    return;
  }

  const sanitizedMessages: ChatTurn[] = messages
    .filter(
      (m: unknown): m is ChatTurn =>
        typeof m === 'object' &&
        m !== null &&
        ((m as ChatTurn).role === 'user' || (m as ChatTurn).role === 'assistant') &&
        typeof (m as ChatTurn).content === 'string' &&
        (m as ChatTurn).content.trim().length > 0
    )
    .slice(-16);

  if (sanitizedMessages.length === 0) {
    res.status(400).json({ error: 'At least one valid message is required.' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  try {
    await streamCodingChat({
      messages: sanitizedMessages,
      mode: typeof mode === 'string' ? mode : 'general',
      codeContext: typeof codeContext === 'string' ? codeContext : undefined,
      language: typeof language === 'string' ? language : undefined,
      wantsImage: Boolean(wantsImage),
      onChunk: (text) => {
        if (!clientClosed && !res.writableEnded) {
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      },
    });
    if (!clientClosed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'AI request failed.';
    console.error('Gemini chat error:', err);
    if (!clientClosed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

// Structured Gemini AI Code Explainer endpoint
app.post('/api/ai/explain', aiLimiter, optionalAuth, async (req: Request, res: Response) => {
  const { code, language, focus } = req.body || {};

  if (typeof code !== 'string' || code.trim().length === 0) {
    res.status(400).json({ error: 'Code snippet is required.' });
    return;
  }
  if (code.length > 32000) {
    res.status(400).json({ error: 'Code snippet exceeds 32,000 character limit.' });
    return;
  }

  const safeLang = typeof language === 'string' && language.trim() ? language.trim() : 'python';

  try {
    const result = await explainCodeStructured({
      code,
      language: safeLang,
      focus: typeof focus === 'string' ? focus : undefined,
    });
    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to analyze code.';
    console.error('Gemini explain error:', err);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
    res.status(status).json({ error: message });
  }
});

// Random AI Practice Question Generator endpoint
app.post('/api/ai/practice-question', aiLimiter, optionalAuth, async (req: Request, res: Response) => {
  const { difficulty, concept, excludeTitles } = req.body || {};
  const allowedDifficulty = ['Beginner', 'Intermediate', 'Advanced', 'Any'].includes(difficulty)
    ? difficulty
    : 'Any';
  const safeConcept = typeof concept === 'string' && concept.trim() ? concept.trim().slice(0, 80) : undefined;
  const safeExclude = Array.isArray(excludeTitles)
    ? excludeTitles.filter((t): t is string => typeof t === 'string').slice(0, 30)
    : [];

  try {
    const generated = await generateRandomPracticeProblem({
      difficulty: allowedDifficulty,
      concept: safeConcept,
      excludeTitles: safeExclude,
    });
    res.json(generated);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate practice question.';
    console.error('Gemini practice question error:', err);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
    res.status(status).json({ error: message });
  }
});

// Isolated Sandbox Execution endpoint for Python, C, C++, and Node JS
app.post('/api/execute', execLimiter, optionalAuth, async (req: Request, res: Response) => {
  const { language, code, stdin } = req.body || {};

  if (!['python', 'c', 'cpp', 'javascript'].includes(language)) {
    res.status(400).json({ error: 'Unsupported execution language.' });
    return;
  }
  if (typeof code !== 'string' || code.trim().length === 0) {
    res.status(400).json({ error: 'Source code cannot be empty.' });
    return;
  }
  if (code.length > 64000) {
    res.status(400).json({ error: 'Source code exceeds maximum size.' });
    return;
  }

  try {
    const result = await executeInIsolatedSandbox({
      language,
      code,
      stdin: typeof stdin === 'string' ? stdin.slice(0, 16000) : '',
    });
    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Sandbox execution failed.';
    res.status(500).json({ error: message });
  }
});

// Batch Test Case Evaluation endpoint for Coding Practice
app.post('/api/execute/test', execLimiter, optionalAuth, async (req: Request, res: Response) => {
  const { language, code, testCases } = req.body || {};

  if (!['python', 'c', 'cpp', 'javascript'].includes(language)) {
    res.status(400).json({ error: 'Unsupported practice test language.' });
    return;
  }
  if (typeof code !== 'string' || code.trim().length === 0) {
    res.status(400).json({ error: 'Source code cannot be empty.' });
    return;
  }
  if (!Array.isArray(testCases) || testCases.length === 0 || testCases.length > 20) {
    res.status(400).json({ error: 'Between 1 and 20 test cases are required.' });
    return;
  }

  try {
    const results = [];
    let totalRuntimeMs = 0;

    for (const tc of testCases) {
      const input = typeof tc?.input === 'string' ? tc.input : '';
      const expected = typeof tc?.expectedOutput === 'string' ? tc.expectedOutput.trim() : '';
      const run = await executeInIsolatedSandbox({
        language,
        code,
        stdin: input,
      });
      totalRuntimeMs += run.runtimeMs;
      const actual = run.stdout.trim();
      const passed = run.exitCode === 0 && !run.timedOut && actual === expected;

      results.push({
        label: typeof tc?.label === 'string' ? tc.label : `Test Case`,
        input,
        expectedOutput: expected,
        actualOutput: actual,
        stderr: run.stderr,
        passed,
        runtimeMs: run.runtimeMs,
        timedOut: run.timedOut,
      });
    }

    const passedCount = results.filter((r) => r.passed).length;
    const hasError = results.some((r) => r.stderr && !r.passed);
    const status = passedCount === results.length ? 'Passed' : hasError ? 'Error' : 'Failed';

    res.json({
      status,
      passedCount,
      totalCount: results.length,
      runtimeMs: totalRuntimeMs,
      results,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Test evaluation failed.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodeMate AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
