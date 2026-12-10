import React, { useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Layers,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Shuffle,
  Sparkles,
  Terminal,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { PracticeProblem, ProblemSubmission } from '../types';
import {
  getProblemFunctionName,
  getProblemFunctionStub,
  PRACTICE_CONCEPTS,
  PRACTICE_PROBLEMS,
} from '../data/problems';
import { ensureMonacoConfigured } from '../lib/monacoSetup';
import { executeCode, runJavaScriptInWorker } from '../lib/clientExecution';
import { preparePracticeCodeForExecution } from '../lib/practiceRunner';
import { saveSubmission } from '../lib/firestoreStore';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

ensureMonacoConfigured();

interface PracticeViewProps {
  submissions: ProblemSubmission[];
}

type PracticeLanguage = 'python' | 'javascript' | 'cpp' | 'c';

interface TestEvalRow {
  label: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  stderr: string;
  passed: boolean;
  runtimeMs: number;
}

export function PracticeView({ submissions }: PracticeViewProps) {
  const { theme } = useTheme();
  const { user, getToken } = useAuth();

  const [customProblems, setCustomProblems] = useState<PracticeProblem[]>([]);
  const allProblems = useMemo(
    () => [...PRACTICE_PROBLEMS, ...customProblems],
    [customProblems]
  );

  const [selectedConcept, setSelectedConcept] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<
    'All' | 'Beginner' | 'Intermediate' | 'Advanced'
  >('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Start on the first problem of Concept 1 (or user can pick randomly / by concept)
  const [selectedProblemId, setSelectedProblemId] = useState<string>(PRACTICE_PROBLEMS[0].id);
  const [visitedRandomIds, setVisitedRandomIds] = useState<string[]>([PRACTICE_PROBLEMS[0].id]);

  const [language, setLanguage] = useState<PracticeLanguage>('python');
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>({});
  const [evaluating, setEvaluating] = useState(false);
  const [generatingQuestion, setGeneratingQuestion] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evalResults, setEvalResults] = useState<{
    status: 'Passed' | 'Failed' | 'Error';
    passedCount: number;
    totalCount: number;
    runtimeMs: number;
    results: TestEvalRow[];
  } | null>(null);

  // Free-form custom stdin runner
  const [showCustomStdin, setShowCustomStdin] = useState(false);
  const [customStdin, setCustomStdin] = useState('');
  const [customRunOutput, setCustomRunOutput] = useState<{
    stdout: string;
    stderr: string;
    runtimeMs: number;
  } | null>(null);

  // "Create Own Practice Problem" modal
  const [showOwnModal, setShowOwnModal] = useState(false);
  const [ownTitle, setOwnTitle] = useState('');
  const [ownConcept, setOwnConcept] = useState<string>(PRACTICE_CONCEPTS[0]);
  const [ownDifficulty, setOwnDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    'Beginner'
  );
  const [ownDescription, setOwnDescription] = useState('');
  const [ownInput1, setOwnInput1] = useState('');
  const [ownOutput1, setOwnOutput1] = useState('');
  const [ownInput2, setOwnInput2] = useState('');
  const [ownOutput2, setOwnOutput2] = useState('');

  const [coverFailed, setCoverFailed] = useState(false);

  const solvedProblemIds = useMemo(() => {
    const set = new Set<string>();
    submissions.forEach((s) => {
      if (s.status === 'Passed') set.add(s.problemId);
    });
    return set;
  }, [submissions]);

  const orderedConcepts = useMemo(() => {
    const base: string[] = [...PRACTICE_CONCEPTS];
    customProblems.forEach((p) => {
      if (!base.includes(p.concept)) base.push(p.concept);
    });
    return base;
  }, [customProblems]);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProblems.filter((p) => {
      if (selectedConcept !== 'All' && p.concept !== selectedConcept) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.topic.toLowerCase().includes(q) &&
        !p.concept.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allProblems, selectedConcept, difficultyFilter, searchQuery]);

  const groupedByConcept = useMemo(() => {
    return orderedConcepts
      .map((concept, idx) => ({
        concept,
        orderNumber: idx + 1,
        items: filteredProblems.filter((p) => p.concept === concept),
      }))
      .filter((g) => g.items.length > 0);
  }, [orderedConcepts, filteredProblems]);

  const problem =
    filteredProblems.find((p) => p.id === selectedProblemId) ||
    filteredProblems[0] ||
    allProblems[0];

  const activeIndex = filteredProblems.findIndex((p) => p.id === problem.id);

  // Default to problem-specific function definition only (no extra lines or if statements)
  const activeFnName = getProblemFunctionName(problem, language);
  const defaultStub = getProblemFunctionStub(problem, language);
  const editorKey = `${problem.id}:${language}`;
  const currentCode = codeByKey[editorKey] ?? defaultStub;

  const handleSelectProblem = (id: string) => {
    setSelectedProblemId(id);
    setEvalResults(null);
    setEvalError(null);
    setCustomRunOutput(null);
  };

  const handleConceptChange = (nextConcept: string) => {
    setSelectedConcept(nextConcept);
    const matching = allProblems.filter((p) => {
      if (nextConcept !== 'All' && p.concept !== nextConcept) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      return true;
    });
    if (matching.length > 0 && !matching.some((p) => p.id === selectedProblemId)) {
      handleSelectProblem(matching[0].id);
    }
  };

  const handlePickRandomFromPool = () => {
    const pool = filteredProblems.length > 0 ? filteredProblems : allProblems;
    if (pool.length === 0) return;

    // Prioritize unvisited problems in this session so questions do not repeat
    let unvisited = pool.filter((p) => p.id !== problem.id && !visitedRandomIds.includes(p.id));
    if (unvisited.length === 0) {
      unvisited = pool.filter((p) => p.id !== problem.id);
      if (unvisited.length === 0) unvisited = pool;
      setVisitedRandomIds([problem.id]);
    }

    const picked = unvisited[Math.floor(Math.random() * unvisited.length)];
    if (picked) {
      setVisitedRandomIds((prev) => [...prev, picked.id]);
      handleSelectProblem(picked.id);
    }
  };

  const handleGenerateRandomAIQuestion = async () => {
    if (generatingQuestion) return;
    setGeneratingQuestion(true);
    setEvalError(null);
    try {
      const token = await getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/ai/practice-question', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          difficulty: difficultyFilter === 'All' ? 'Any' : difficultyFilter,
          concept: selectedConcept === 'All' ? undefined : selectedConcept,
          excludeTitles: allProblems.map((p) => p.title),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate random question.');
      }

      const id = `ai_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const assignedConcept =
        selectedConcept !== 'All'
          ? selectedConcept
          : orderedConcepts.includes(data.concept)
          ? data.concept
          : PRACTICE_CONCEPTS[0];

      const newProblem: PracticeProblem = {
        id,
        title: data.title || 'Random Challenge',
        concept: assignedConcept,
        difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(data.difficulty)
          ? data.difficulty
          : 'Intermediate',
        topic: data.topic || assignedConcept,
        description: data.description || '',
        inputFormat: data.inputFormat || 'Standard input',
        outputFormat: data.outputFormat || 'Standard output',
        constraints: Array.isArray(data.constraints) ? data.constraints : [],
        examples: Array.isArray(data.examples) ? data.examples : [],
        starterCode: { python: '', javascript: '', cpp: '', c: '' },
        testCases:
          Array.isArray(data.testCases) && data.testCases.length > 0
            ? data.testCases
            : (data.examples || []).map((ex: { input: string; output: string }, i: number) => ({
                label: `Sample ${i + 1}`,
                input: ex.input,
                expectedOutput: ex.output,
              })),
      };

      setCustomProblems((prev) => [...prev, newProblem]);
      setVisitedRandomIds((prev) => [...prev, id]);
      handleSelectProblem(id);
    } catch (err: unknown) {
      setEvalError(err instanceof Error ? err.message : 'Unable to generate a random question.');
    } finally {
      setGeneratingQuestion(false);
    }
  };

  const handleCreateOwnProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownTitle.trim() || !ownDescription.trim() || !ownOutput1.trim()) return;

    const id = `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const testCases = [
      {
        label: 'Test Case 1',
        input: ownInput1,
        expectedOutput: ownOutput1.trim(),
        isHidden: false,
      },
    ];
    if (ownOutput2.trim()) {
      testCases.push({
        label: 'Test Case 2',
        input: ownInput2,
        expectedOutput: ownOutput2.trim(),
        isHidden: false,
      });
    }

    const chosenConcept = ownConcept || PRACTICE_CONCEPTS[0];
    const created: PracticeProblem = {
      id,
      title: ownTitle.trim(),
      concept: chosenConcept,
      difficulty: ownDifficulty,
      topic: 'Own Practice',
      description: ownDescription.trim(),
      inputFormat: 'Custom input read from stdin.',
      outputFormat: 'Exact match against expected output on stdout.',
      constraints: ['User-created practice challenge'],
      examples: testCases.map((tc) => ({
        input: tc.input || '(empty)',
        output: tc.expectedOutput,
        explanation: 'Custom test case.',
      })),
      starterCode: { python: '', javascript: '', cpp: '', c: '' },
      testCases,
    };

    setCustomProblems((prev) => [...prev, created]);
    setSelectedConcept(chosenConcept);
    setDifficultyFilter('All');
    handleSelectProblem(id);
    setShowOwnModal(false);
    setOwnTitle('');
    setOwnDescription('');
    setOwnInput1('');
    setOwnOutput1('');
    setOwnInput2('');
    setOwnOutput2('');
  };

  const handleRunCustomStdin = async () => {
    if (!currentCode.trim()) {
      setEvalError('Write your code in the editor before running.');
      return;
    }
    setEvaluating(true);
    setEvalError(null);
    setEvalResults(null);
    try {
      const token = await getToken();
      const runnableCode = preparePracticeCodeForExecution(language, currentCode, activeFnName);
      const res = await executeCode({
        language,
        code: runnableCode,
        stdin: customStdin,
        authToken: token,
      });
      setCustomRunOutput({
        stdout: res.stdout,
        stderr: res.stderr,
        runtimeMs: res.runtimeMs,
      });
    } catch (err: unknown) {
      setEvalError(err instanceof Error ? err.message : 'Unable to run code.');
    } finally {
      setEvaluating(false);
    }
  };

  const evaluateTests = async (includeHidden: boolean) => {
    if (!currentCode.trim()) {
      setEvalError('Write your solution in the editor before running or submitting.');
      return;
    }

    setEvaluating(true);
    setEvalError(null);
    setCustomRunOutput(null);

    const visibleCases = problem.testCases.filter((t) => !t.isHidden);
    const cases = includeHidden
      ? problem.testCases
      : visibleCases.length > 0
      ? visibleCases
      : problem.testCases;

    try {
      let summary: {
        status: 'Passed' | 'Failed' | 'Error';
        passedCount: number;
        totalCount: number;
        runtimeMs: number;
        results: TestEvalRow[];
      };

      const runnableCode = preparePracticeCodeForExecution(language, currentCode, activeFnName);

      if (language === 'javascript') {
        const rows: TestEvalRow[] = [];
        let totalMs = 0;
        for (const tc of cases) {
          const run = await runJavaScriptInWorker(runnableCode, tc.input);
          totalMs += run.runtimeMs;
          const actual = run.stdout.trim();
          const expected = tc.expectedOutput.trim();
          const passed = run.exitCode === 0 && !run.timedOut && actual === expected;
          rows.push({
            label: tc.label,
            input: tc.input,
            expectedOutput: expected,
            actualOutput: actual,
            stderr: run.stderr,
            passed,
            runtimeMs: run.runtimeMs,
          });
        }
        const passedCount = rows.filter((r) => r.passed).length;
        const hasError = rows.some((r) => r.stderr && !r.passed);
        summary = {
          status: passedCount === rows.length ? 'Passed' : hasError ? 'Error' : 'Failed',
          passedCount,
          totalCount: rows.length,
          runtimeMs: totalMs,
          results: rows,
        };
      } else {
        const token = await getToken();
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch('/api/execute/test', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            language,
            code: runnableCode,
            testCases: cases.map((c) => ({
              label: c.label,
              input: c.input,
              expectedOutput: c.expectedOutput,
            })),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
        summary = data;
      }

      setEvalResults(summary);

      if (includeHidden && user) {
        try {
          await saveSubmission({
            uid: user.uid,
            problemId: problem.id,
            problemTitle: problem.title,
            language,
            code: currentCode,
            status: summary.status,
            passedCount: summary.passedCount,
            totalCount: summary.totalCount,
            runtimeMs: summary.runtimeMs,
          });
        } catch (saveErr) {
          console.warn('Could not persist submission record:', saveErr);
        }
      }
    } catch (err: unknown) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate submission.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Arena Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 flex flex-col justify-center space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            <Trophy className="w-4 h-4" />
            <span>Coding Practice Arena · Concept-Ordered Challenges</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Choose a concept &amp; problem, write your solution, run &amp; submit
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-mono tabular-nums">
              Solved: {solvedProblemIds.size} / {allProblems.length} problems ({orderedConcepts.length} concepts)
            </span>
            <span aria-hidden="true">·</span>
            <span>Languages: Python, JavaScript, C++, C</span>
          </div>
        </div>

        <div className="lg:col-span-4 min-h-[140px] bg-slate-900">
          {!coverFailed ? (
            <img
              src="/src/assets/images/cover_practice_arena_1796291275182.jpg"
              alt="Geometric algorithmic logic gates architectural visual"
              referrerPolicy="no-referrer"
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-indigo-300 text-xs font-mono">
              Practice Arena
            </div>
          )}
        </div>
      </div>

      {/* Single Unified Problem Selector Block (Concept-Ordered, No Screen Clutter) */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Concept Dropdown */}
          <div className="md:col-span-3 space-y-1">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              <span>Concept</span>
            </label>
            <select
              value={selectedConcept}
              onChange={(e) => handleConceptChange(e.target.value)}
              aria-label="Filter by concept"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="All">All Concepts ({allProblems.length} problems)</option>
              {orderedConcepts.map((c, idx) => {
                const count = allProblems.filter((p) => p.concept === c).length;
                const solvedInConcept = allProblems.filter(
                  (p) => p.concept === c && solvedProblemIds.has(p.id)
                ).length;
                return (
                  <option key={c} value={c}>
                    {idx + 1}. {c} ({solvedInConcept}/{count} solved)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Concept-Ordered Problem Dropdown (All Problems in One Block) */}
          <div className="md:col-span-4 space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Problem ({filteredProblems.length} available)
            </label>
            <select
              value={problem.id}
              onChange={(e) => handleSelectProblem(e.target.value)}
              aria-label="Select practice problem"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              {filteredProblems.length === 0 ? (
                <option value={problem.id}>No matching problems</option>
              ) : selectedConcept === 'All' ? (
                groupedByConcept.map((group) => (
                  <optgroup key={group.concept} label={`${group.orderNumber}. ${group.concept}`}>
                    {group.items.map((p, idx) => (
                      <option key={p.id} value={p.id}>
                        {idx + 1}. {p.title} [{p.difficulty}]
                        {solvedProblemIds.has(p.id) ? ' ✓' : ''}
                      </option>
                    ))}
                  </optgroup>
                ))
              ) : (
                filteredProblems.map((p, idx) => (
                  <option key={p.id} value={p.id}>
                    {idx + 1}. {p.title} [{p.difficulty}]
                    {solvedProblemIds.has(p.id) ? ' ✓' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Search Filter inside Single Selector Block */}
          <div className="md:col-span-3 space-y-1">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Filter Problems</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search keyword or topic..."
                aria-label="Filter problems by keyword"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div className="md:col-span-2 space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Difficulty
            </label>
            <select
              value={difficultyFilter}
              onChange={(e) => {
                const nextDiff = e.target.value as 'All' | 'Beginner' | 'Intermediate' | 'Advanced';
                setDifficultyFilter(nextDiff);
                const q = searchQuery.trim().toLowerCase();
                const matching = allProblems.filter((p) => {
                  if (selectedConcept !== 'All' && p.concept !== selectedConcept) return false;
                  if (nextDiff !== 'All' && p.difficulty !== nextDiff) return false;
                  if (
                    q &&
                    !p.title.toLowerCase().includes(q) &&
                    !p.topic.toLowerCase().includes(q) &&
                    !p.concept.toLowerCase().includes(q)
                  ) {
                    return false;
                  }
                  return true;
                });
                if (matching.length > 0 && !matching.some((p) => p.id === selectedProblemId)) {
                  handleSelectProblem(matching[0].id);
                }
              }}
              aria-label="Filter by difficulty"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Sequential + Random + Own Practice Actions inside same block */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => {
                if (activeIndex > 0) handleSelectProblem(filteredProblems[activeIndex - 1].id);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {activeIndex >= 0 ? activeIndex + 1 : 1} / {Math.max(1, filteredProblems.length)}
            </span>
            <button
              type="button"
              disabled={activeIndex < 0 || activeIndex >= filteredProblems.length - 1}
              onClick={() => {
                if (activeIndex >= 0 && activeIndex < filteredProblems.length - 1) {
                  handleSelectProblem(filteredProblems[activeIndex + 1].id);
                }
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePickRandomFromPool}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-indigo-500 transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-indigo-500" />
              <span>Random Question</span>
            </button>

            <button
              type="button"
              onClick={() => void handleGenerateRandomAIQuestion()}
              disabled={generatingQuestion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {generatingQuestion ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{generatingQuestion ? 'Generating...' : 'New Random AI Question'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowOwnModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-emerald-500 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-500" />
              <span>Create Own Practice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Split Problem Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Selected Problem Description & Examples */}
        <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {problem.concept}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  problem.difficulty === 'Beginner'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : problem.difficulty === 'Intermediate'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {problem.difficulty}
              </span>
              <span aria-hidden="true">·</span>
              <span>{problem.topic}</span>
              {solvedProblemIds.has(problem.id) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Solved</span>
                </>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{problem.title}</h3>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {problem.description}
          </p>

          <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Input Format: </span>
              <span className="whitespace-pre-wrap">{problem.inputFormat}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Output Format: </span>
              <span>{problem.outputFormat}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">Examples</h4>
            {problem.examples.map((ex, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 space-y-1.5 text-xs font-mono"
              >
                <div>
                  <span className="text-slate-400">Input: </span>
                  <pre className="inline whitespace-pre-wrap text-slate-900 dark:text-slate-100">
                    {ex.input}
                  </pre>
                </div>
                <div>
                  <span className="text-slate-400">Output: </span>
                  <span className="text-emerald-600 dark:text-emerald-400">{ex.output}</span>
                </div>
                <p className="font-sans text-slate-500 dark:text-slate-400 pt-0.5">
                  {ex.explanation}
                </p>
              </div>
            ))}
          </div>

          {problem.constraints.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">Constraints</h4>
              <ul className="space-y-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                {problem.constraints.map((c, i) => (
                  <li key={i}>• {c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Default Function Stub Editor + Runner */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as PracticeLanguage)}
                  aria-label="Solution language"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100"
                >
                  <option value="python">Python 3</option>
                  <option value="javascript">JavaScript (Worker)</option>
                  <option value="cpp">C++17</option>
                  <option value="c">C11</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    setCodeByKey((prev) => ({
                      ...prev,
                      [editorKey]: defaultStub,
                    }))
                  }
                  title="Reset to default function stub"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Stub</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCodeByKey((prev) => ({ ...prev, [editorKey]: '' }))}
                  title="Clear editor completely"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCustomStdin((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                    showCustomStdin
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Custom Input</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void evaluateTests(false)}
                  disabled={evaluating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  {evaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  <span>Run Sample</span>
                </button>
                <button
                  type="button"
                  onClick={() => void evaluateTests(true)}
                  disabled={evaluating}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  {evaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Submit Solution</span>
                </button>
              </div>
            </div>

            <div className="px-4 py-1.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400">
              Implement <span className="font-mono text-slate-700 dark:text-slate-300">{activeFnName}()</span>. Read input from{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {language === 'python'
                  ? 'input() / sys.stdin.read()'
                  : language === 'javascript'
                  ? 'readline() / readAllInput()'
                  : language === 'cpp'
                  ? 'cin / getline'
                  : 'scanf() / fgets()'}
              </span>{' '}
              and print output to <span className="font-mono text-slate-700 dark:text-slate-300">stdout</span>.
            </div>

            <div className="h-[340px]">
              <Editor
                height="100%"
                language={language === 'cpp' ? 'cpp' : language}
                value={currentCode}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                onChange={(val) =>
                  setCodeByKey((prev) => ({ ...prev, [editorKey]: val ?? '' }))
                }
                options={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 13.5,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 12, bottom: 12 },
                }}
              />
            </div>

            {showCustomStdin && (
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Custom Test Input (stdin)
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleRunCustomStdin()}
                    disabled={evaluating}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run Custom Input</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={customStdin}
                  onChange={(e) => setCustomStdin(e.target.value)}
                  placeholder="Enter custom input lines to test your code..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>

          {evalError && (
            <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
              {evalError}
            </div>
          )}

          {customRunOutput && (
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Custom Run Output
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {customRunOutput.runtimeMs} ms
                </span>
              </div>
              <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 font-mono text-xs whitespace-pre-wrap overflow-x-auto">
                {customRunOutput.stdout || '(no stdout)'}
              </pre>
              {customRunOutput.stderr && (
                <pre className="p-3 rounded-lg bg-rose-950/60 text-rose-300 font-mono text-xs whitespace-pre-wrap overflow-x-auto">
                  {customRunOutput.stderr}
                </pre>
              )}
            </div>
          )}

          {evalResults && (
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {evalResults.status === 'Passed' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  )}
                  <span
                    className={`text-sm font-bold ${
                      evalResults.status === 'Passed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {evalResults.status} ({evalResults.passedCount}/{evalResults.totalCount} test cases)
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Total runtime: {evalResults.runtimeMs} ms
                </span>
              </div>

              <div className="space-y-2.5">
                {evalResults.results.map((r, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {r.label}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          r.passed
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {r.passed ? 'PASS' : 'FAIL'} · {r.runtimeMs} ms
                      </span>
                    </div>
                    <div className="font-mono text-[11px] grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
                      <div>
                        <span className="text-slate-400">Expected: </span>
                        <span className="text-slate-900 dark:text-slate-100">{r.expectedOutput}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Actual: </span>
                        <span className="text-slate-900 dark:text-slate-100">
                          {r.actualOutput || '(empty)'}
                        </span>
                      </div>
                    </div>
                    {r.stderr && (
                      <pre className="text-[11px] font-mono text-rose-600 dark:text-rose-400 whitespace-pre-wrap">
                        {r.stderr}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Own Practice Modal */}
      {showOwnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateOwnProblem}
            className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Create Your Own Practice Problem
              </h3>
              <button
                type="button"
                onClick={() => setShowOwnModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Problem Title
                </label>
                <input
                  type="text"
                  required
                  value={ownTitle}
                  onChange={(e) => setOwnTitle(e.target.value)}
                  placeholder="e.g. Reverse Words"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Difficulty
                </label>
                <select
                  value={ownDifficulty}
                  onChange={(e) =>
                    setOwnDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Concept
              </label>
              <select
                value={ownConcept}
                onChange={(e) => setOwnConcept(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                {orderedConcepts.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Problem Description
              </label>
              <textarea
                rows={3}
                required
                value={ownDescription}
                onChange={(e) => setOwnDescription(e.target.value)}
                placeholder="Describe what the program should read from stdin and print to stdout..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Test 1 Input (stdin)
                </label>
                <textarea
                  rows={2}
                  value={ownInput1}
                  onChange={(e) => setOwnInput1(e.target.value)}
                  placeholder="hello world"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Test 1 Expected Output
                </label>
                <textarea
                  rows={2}
                  required
                  value={ownOutput1}
                  onChange={(e) => setOwnOutput1(e.target.value)}
                  placeholder="world hello"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Test 2 Input (Optional)
                </label>
                <textarea
                  rows={2}
                  value={ownInput2}
                  onChange={(e) => setOwnInput2(e.target.value)}
                  placeholder="optional stdin"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Test 2 Expected Output
                </label>
                <textarea
                  rows={2}
                  value={ownOutput2}
                  onChange={(e) => setOwnOutput2(e.target.value)}
                  placeholder="optional expected output"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowOwnModal(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                Start Practicing
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
