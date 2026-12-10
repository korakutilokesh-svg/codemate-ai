import type { CodeLanguage, ExecutionOutput } from '../types';

export async function runJavaScriptInWorker(
  code: string,
  stdin = '',
  timeoutMs = 3000
): Promise<ExecutionOutput> {
  const startedAt = performance.now();

  return new Promise((resolve) => {
    const workerSource = `
      self.fetch = undefined;
      self.XMLHttpRequest = undefined;
      self.WebSocket = undefined;
      self.importScripts = undefined;

      const logs = [];
      const errors = [];
      const inputLines = ${JSON.stringify(stdin)}.split(/\\r?\\n/);
      let inputIdx = 0;

      const formatVal = (v) => {
        if (typeof v === 'string') return v;
        try { return JSON.stringify(v); } catch { return String(v); }
      };

      const console = {
        log: (...args) => logs.push(args.map(formatVal).join(' ')),
        info: (...args) => logs.push(args.map(formatVal).join(' ')),
        warn: (...args) => logs.push(args.map(formatVal).join(' ')),
        error: (...args) => errors.push(args.map(formatVal).join(' ')),
      };

      const readline = () => (inputIdx < inputLines.length ? inputLines[inputIdx++] : '');
      const readAllInput = () => ${JSON.stringify(stdin)};

      self.onmessage = function(e) {
        try {
          const fn = new Function('console', 'readline', 'readAllInput', e.data.code);
          fn(console, readline, readAllInput);
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: errors.join('\\n'),
            exitCode: errors.length > 0 ? 1 : 0,
          });
        } catch (err) {
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: (errors.length ? errors.join('\\n') + '\\n' : '') + (err && err.stack ? err.stack : String(err)),
            exitCode: 1,
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    let finished = false;
    const timer = window.setTimeout(() => {
      if (finished) return;
      finished = true;
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: `Execution timed out after ${timeoutMs / 1000}s.`,
        exitCode: 1,
        runtimeMs: Math.round(performance.now() - startedAt),
        timedOut: true,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: event.data.stdout || '',
        stderr: event.data.stderr || '',
        exitCode: event.data.exitCode ?? 0,
        runtimeMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.onerror = (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: err.message || 'Worker execution failed.',
        exitCode: 1,
        runtimeMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.postMessage({ code });
  });
}

export function buildHtmlSandboxDocument(htmlCode: string, cssCode?: string): string {
  const consoleBridge = `
    <script>
      (function() {
        function send(level, args) {
          try {
            window.parent.postMessage({
              source: 'codemate-iframe-console',
              level: level,
              text: Array.prototype.slice.call(args).map(function(a) {
                return typeof a === 'object' ? JSON.stringify(a) : String(a);
              }).join(' ')
            }, '*');
          } catch (e) {}
        }
        var origLog = console.log;
        console.log = function() { send('log', arguments); origLog.apply(console, arguments); };
        console.error = function() { send('error', arguments); };
        window.onerror = function(msg, src, line) { send('error', [msg + ' (line ' + line + ')']); };
      })();
    </script>
  `;

  if (cssCode !== undefined) {
    return `<!doctype html><html><head><meta charset="utf-8"><style>${cssCode}</style>${consoleBridge}</head><body>${htmlCode}</body></html>`;
  }

  if (htmlCode.includes('<head>')) {
    return htmlCode.replace('<head>', `<head>${consoleBridge}`);
  }
  return `<!doctype html><html><head><meta charset="utf-8">${consoleBridge}</head><body>${htmlCode}</body></html>`;
}

export async function runSqlInBrowser(sqlQuery: string, seedSql?: string): Promise<ExecutionOutput> {
  const startedAt = performance.now();
  try {
    const initSqlJsModule = (await import('sql.js')).default;
    const SQL = await initSqlJsModule({
      locateFile: () => '/wasm/sql-wasm.wasm',
    });
    const db = new SQL.Database();
    if (seedSql) {
      db.run(seedSql);
    }
    const results = db.exec(sqlQuery);
    db.close();

    const formatted = results.map((res) => ({
      columns: res.columns,
      values: res.values.map((row) =>
        row.map((cell) => (cell instanceof Uint8Array ? `<blob ${cell.length}B>` : cell))
      ),
    }));

    const textSummary =
      formatted.length === 0
        ? 'Query executed successfully (0 rows returned).'
        : formatted
            .map((t) => `${t.columns.join(' | ')}\n${t.values.map((r) => r.join(' | ')).join('\n')}`)
            .join('\n\n');

    return {
      stdout: textSummary,
      stderr: '',
      exitCode: 0,
      runtimeMs: Math.round(performance.now() - startedAt),
      sqlTables: formatted,
    };
  } catch (err: unknown) {
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : 'SQL execution failed.',
      exitCode: 1,
      runtimeMs: Math.round(performance.now() - startedAt),
    };
  }
}

export async function runJavaSubsetInWorker(
  javaCode: string,
  stdin = ''
): Promise<ExecutionOutput> {
  const startedAt = performance.now();
  try {
    // Transpile core introductory Java syntax into isolated JS and execute inside the sandboxed Web Worker
    const stripped = javaCode
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*import\s+[\w.*]+;\s*$/gm, '');

    if (/import\s+java\.(net|io\.File|nio|sql|awt|swing)/.test(javaCode)) {
      return {
        stdout: '',
        stderr:
          'Browser Java Sandbox supports core language features (classes, static methods, loops, arrays, Strings, Math, System.out). Desktop I/O and networking packages require a full local JDK.',
        exitCode: 1,
        runtimeMs: Math.round(performance.now() - startedAt),
      };
    }

    let js = stripped
      .replace(/public\s+class\s+\w+\s*\{/, '')
      .replace(/\}\s*$/, '')
      .replace(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{/, 'function main() {')
      .replace(/public\s+static\s+(?:int|double|float|long|boolean|String|void)\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (_m, name, params) => {
        const cleanParams = params
          .split(',')
          .map((p: string) => p.trim().split(/\s+/).pop() || '')
          .filter(Boolean)
          .join(', ');
        return `function ${name}(${cleanParams}) {`;
      })
      .replace(/\bSystem\.out\.println\s*\(/g, 'console.log(')
      .replace(/\bSystem\.out\.print\s*\(/g, '__printInline(')
      .replace(/\b(?:int|long|double|float|boolean|char|String)\[\]\s+(\w+)\s*=\s*\{([^}]*)\}/g, 'let $1 = [$2]')
      .replace(/\b(?:int|long|double|float|boolean|char|String)\[\]\s+(\w+)\s*=\s*new\s+\w+\[([^\]]+)\]/g, 'let $1 = new Array($2).fill(0)')
      .replace(/\b(?:final\s+)?(?:int|long|double|float|boolean|char|String)\s+(\w+)\s*=/g, 'let $1 =')
      .replace(/\b(?:int|long|double|float|boolean|char|String)\s+(\w+)\s*;/g, 'let $1;')
      .replace(/\.length\(\)/g, '.length')
      .replace(/\.equals\(([^)]+)\)/g, ' === ($1)');

    const wrapped = `
      let __inlineBuf = '';
      function __printInline(val) { __inlineBuf += String(val); }
      ${js}
      if (typeof main === 'function') main();
      if (__inlineBuf.length > 0) console.log(__inlineBuf);
    `;

    return await runJavaScriptInWorker(wrapped, stdin);
  } catch (err: unknown) {
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : 'Java execution error.',
      exitCode: 1,
      runtimeMs: Math.round(performance.now() - startedAt),
    };
  }
}

export async function executeCode(params: {
  language: CodeLanguage;
  code: string;
  extraCss?: string;
  stdin?: string;
  authToken?: string | null;
  seedSql?: string;
}): Promise<ExecutionOutput> {
  const { language, code, extraCss, stdin = '', authToken, seedSql } = params;

  if (language === 'html') {
    const docHtml = buildHtmlSandboxDocument(code, extraCss);
    return {
      stdout: 'Rendered HTML preview in isolated sandbox.',
      stderr: '',
      exitCode: 0,
      runtimeMs: 4,
      htmlPreview: docHtml,
    };
  }

  if (language === 'css') {
    const sampleHtml = `
      <div class="preview-shell">
        <div class="card">
          <span class="kicker">CSS Preview</span>
          <h2>Styled Component Surface</h2>
          <p>Edit CSS rules in the editor to test typography, layout, spacing, and transitions live.</p>
          <button class="btn">Primary Action</button>
        </div>
      </div>
    `;
    const docHtml = buildHtmlSandboxDocument(sampleHtml, code);
    return {
      stdout: 'Rendered CSS stylesheet against live DOM preview.',
      stderr: '',
      exitCode: 0,
      runtimeMs: 4,
      htmlPreview: docHtml,
    };
  }

  if (language === 'sql') {
    return runSqlInBrowser(code, seedSql);
  }

  if (language === 'javascript') {
    return runJavaScriptInWorker(code, stdin);
  }

  if (language === 'java') {
    return runJavaSubsetInWorker(code, stdin);
  }

  // Python, C, C++ run inside isolated ephemeral server sandbox child processes
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch('/api/execute', {
    method: 'POST',
    headers,
    body: JSON.stringify({ language, code, stdin }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Code execution failed.');
  }
  return data as ExecutionOutput;
}
