import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  AlertCircle,
  Check,
  Copy,
  Cpu,
  Gauge,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import type { EditorLanguage, ExplainResult } from '../types';
import { ensureMonacoConfigured } from '../lib/monacoSetup';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

ensureMonacoConfigured();

interface CodeExplainerViewProps {
  initialCode?: string;
  initialLanguage?: EditorLanguage;
  onApplyToEditor: (code: string, language: EditorLanguage) => void;
}

const DEFAULT_SNIPPET = `def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`;

export function CodeExplainerView({
  initialCode,
  initialLanguage,
  onApplyToEditor,
}: CodeExplainerViewProps) {
  const { theme } = useTheme();
  const { getToken } = useAuth();

  const [language, setLanguage] = useState<EditorLanguage>(initialLanguage || 'python');
  const [code, setCode] = useState(initialCode || DEFAULT_SNIPPET);
  const [focus, setFocus] = useState('Line-by-line walkthrough, bugs, Big-O complexity, and optimizations');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExplainResult | null>(null);
  const [copiedImproved, setCopiedImproved] = useState(false);

  useEffect(() => {
    if (initialCode) setCode(initialCode);
    if (initialLanguage) setLanguage(initialLanguage);
  }, [initialCode, initialLanguage]);

  const handleAnalyze = async () => {
    if (!code.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers,
        body: JSON.stringify({ code, language, focus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }
      setResult(data as ExplainResult);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to analyze code.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyImproved = async () => {
    if (!result?.improvedCode?.code) return;
    try {
      await navigator.clipboard.writeText(result.improvedCode.code);
      setCopiedImproved(true);
      setTimeout(() => setCopiedImproved(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            AI Code Explainer &amp; Complexity Analyzer
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Paste any code snippet for a line-by-line walkthrough, bug audit, Big-O analysis, and optimization.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as EditorLanguage)}
            aria-label="Code language"
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white"
          >
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="cpp">C++</option>
            <option value="c">C</option>
            <option value="java">Java</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
          </select>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !code.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? 'Analyzing...' : 'Explain & Analyze'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Code */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Source Code</span>
              <span className="font-mono text-slate-500">{language}</span>
            </div>
            <div className="h-[340px]">
              <Editor
                height="100%"
                language={language}
                value={code}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                onChange={(val) => setCode(val ?? '')}
                options={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 13,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 12, bottom: 12 },
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Analysis Focus
            </label>
            <select
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="Line-by-line walkthrough, bugs, Big-O complexity, and optimizations">
                Complete Analysis (Summary + Line-by-Line + Bugs + Big-O + Refactor)
              </option>
              <option value="Beginner-friendly plain English explanation">
                Simple Beginner Explanation
              </option>
              <option value="Memory safety, edge cases, and potential runtime errors">
                Error Detection &amp; Edge Cases
              </option>
              <option value="Time and space complexity optimization">
                Complexity &amp; Performance Optimization
              </option>
            </select>
          </div>
        </div>

        {/* Right: Structured Explanation Results */}
        <div className="lg:col-span-7 space-y-5">
          {error && (
            <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {!result && !loading && !error && (
            <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-center space-y-2">
              <Cpu className="w-8 h-8 text-indigo-500 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Ready to inspect your code
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Click Explain &amp; Analyze to generate a line-by-line breakdown, error audit, time and
                space complexity metrics, and an improved implementation.
              </p>
            </div>
          )}

          {loading && (
            <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 flex items-center justify-center gap-3 text-sm text-slate-600 dark:text-slate-300">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              <span>Running Gemini code analysis...</span>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-5">
              {/* Summary & Complexity */}
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                    Summary
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {result.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Gauge className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Time Complexity</span>
                    </div>
                    <div className="text-base font-bold font-mono text-indigo-600 dark:text-indigo-400">
                      {result.timeComplexity.notation}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {result.timeComplexity.explanation}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Gauge className="w-3.5 h-3.5 text-violet-500" />
                      <span>Space Complexity</span>
                    </div>
                    <div className="text-base font-bold font-mono text-violet-600 dark:text-violet-400">
                      {result.spaceComplexity.notation}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {result.spaceComplexity.explanation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Errors & Debugging */}
              {result.errorsAndDebugging && result.errorsAndDebugging.length > 0 && (
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Error Detection &amp; Debugging Suggestions
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.errorsAndDebugging.map((item, idx) => (
                      <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <AlertCircle
                            className={`w-3.5 h-3.5 ${
                              item.severity === 'error'
                                ? 'text-rose-500'
                                : item.severity === 'warning'
                                ? 'text-amber-500'
                                : 'text-indigo-500'
                            }`}
                          />
                          <span className="uppercase text-[11px] font-mono text-slate-500">
                            {item.severity}
                          </span>
                          <span className="text-slate-900 dark:text-white">{item.title}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.explanation}
                        </p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                          Suggestion: {item.fix}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Line-by-Line Breakdown */}
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Line-by-Line Explanation
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {result.lineByLine.map((line, i) => (
                    <div key={i} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                          L{line.lineNumber}
                        </span>
                        <code className="font-mono text-xs text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded overflow-x-auto">
                          {line.codeSnippet}
                        </code>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 pl-7 leading-relaxed">
                        {line.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improved Code */}
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
                <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Improved &amp; Optimized Code
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {result.improvedCode.improvementsSummary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyImproved}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {copiedImproved ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedImproved ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyToEditor(result.improvedCode.code, language)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Open in Editor</span>
                    </button>
                  </div>
                </div>
                <pre className="p-4 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{result.improvedCode.code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
