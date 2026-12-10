import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  HelpCircle,
  Loader2,
  Play,
} from 'lucide-react';
import type { CodeLanguage, EditorLanguage, ExecutionOutput, UserProgress } from '../types';
import { COURSES, SQL_TUTORIAL_SEED } from '../data/courses';
import { ensureMonacoConfigured } from '../lib/monacoSetup';
import { executeCode } from '../lib/clientExecution';
import { saveCourseProgress } from '../lib/firestoreStore';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

ensureMonacoConfigured();

interface LearnViewProps {
  initialLanguage?: CodeLanguage;
  progressMap: Record<string, UserProgress>;
  onOpenInEditor: (code: string, language: EditorLanguage) => void;
}

export function LearnView({
  initialLanguage,
  progressMap,
  onOpenInEditor,
}: LearnViewProps) {
  const { theme } = useTheme();
  const { user, getToken } = useAuth();

  const [selectedCourseId, setSelectedCourseId] = useState<CodeLanguage>(
    initialLanguage || 'python'
  );
  const [selectedLessonIdx, setSelectedLessonIdx] = useState(0);
  const [exerciseCode, setExerciseCode] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<ExecutionOutput | null>(null);
  const [execError, setExecError] = useState<string | null>(null);

  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [localProgress, setLocalProgress] = useState<Record<string, string[]>>({});
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    if (initialLanguage) {
      setSelectedCourseId(initialLanguage);
      setSelectedLessonIdx(0);
    }
  }, [initialLanguage]);

  const course = COURSES.find((c) => c.id === selectedCourseId) || COURSES[0];
  const lesson = course.lessons[selectedLessonIdx] || course.lessons[0];

  useEffect(() => {
    setExerciseCode(lesson.exerciseStarter);
    setShowHint(false);
    setOutput(null);
    setExecError(null);
    setSelectedQuizOption(null);
    setQuizSubmitted(false);
  }, [lesson.id]);

  const completedIds = user
    ? progressMap[course.id]?.completedLessonIds || []
    : localProgress[course.id] || [];

  const isLessonCompleted = completedIds.includes(lesson.id);

  const handleMarkComplete = async (lessonTitle?: string) => {
    const nextIds = Array.from(new Set([...completedIds, lesson.id]));
    if (user) {
      const existing = progressMap[course.id];
      await saveCourseProgress({
        uid: user.uid,
        courseId: course.id,
        completedLessonIds: nextIds,
        quizCorrectCount: existing?.quizCorrectCount || 0,
        quizTotalCount: existing?.quizTotalCount || 0,
        activityTitle: lessonTitle ? `Completed lesson: ${lessonTitle}` : undefined,
      });
    } else {
      setLocalProgress((prev) => ({ ...prev, [course.id]: nextIds }));
    }
  };

  const handleRunExercise = async (codeToRun: string) => {
    setRunning(true);
    setExecError(null);
    try {
      const token = await getToken();
      const res = await executeCode({
        language: course.id,
        code: codeToRun,
        seedSql: course.id === 'sql' ? SQL_TUTORIAL_SEED : undefined,
        authToken: token,
      });
      setOutput(res);
    } catch (err: unknown) {
      setExecError(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (selectedQuizOption === null) return;
    setQuizSubmitted(true);
    const isCorrect = selectedQuizOption === lesson.quiz.correctIndex;
    if (user) {
      const existing = progressMap[course.id];
      const nextIds = isCorrect
        ? Array.from(new Set([...completedIds, lesson.id]))
        : completedIds;
      await saveCourseProgress({
        uid: user.uid,
        courseId: course.id,
        completedLessonIds: nextIds,
        quizCorrectCount: (existing?.quizCorrectCount || 0) + (isCorrect ? 1 : 0),
        quizTotalCount: (existing?.quizTotalCount || 0) + 1,
        activityTitle: isCorrect ? `Passed quiz: ${lesson.title}` : undefined,
      });
    } else if (isCorrect) {
      setLocalProgress((prev) => ({
        ...prev,
        [course.id]: Array.from(new Set([...(prev[course.id] || []), lesson.id])),
      }));
    }
  };

  const completedCount = completedIds.length;
  const totalLessons = course.lessons.length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 flex flex-col justify-center space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            <BookOpen className="w-4 h-4" />
            <span>Structured Programming Curriculum · 8 Languages</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {course.name}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {course.tagline}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-mono tabular-nums">
              {completedCount} / {totalLessons} lessons completed ({progressPct}%)
            </span>
            <div className="w-44 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 min-h-[160px] bg-slate-900">
          {!coverFailed ? (
            <img
              src="/src/assets/images/cover_algorithms_blueprint_1796291274049.jpg"
              alt="Isometric data structures and algorithms blueprint illustration"
              referrerPolicy="no-referrer"
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-950 to-slate-900 text-indigo-300 text-xs font-mono">
              Curriculum Blueprint
            </div>
          )}
        </div>
      </div>

      {/* Course Language Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 overflow-x-auto">
        {COURSES.map((c) => {
          const active = c.id === course.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCourseId(c.id);
                setSelectedLessonIdx(0);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.id === 'cpp' ? 'C++' : c.id.toUpperCase()}
            </button>
          );
        })}
      </div>

      {/* Syllabus + Lesson Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Lesson List */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 divide-y divide-slate-200 dark:divide-slate-800">
          <div className="p-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Course Lessons
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{course.level}</span>
          </div>
          {course.lessons.map((item, idx) => {
            const done = completedIds.includes(item.id);
            const active = idx === selectedLessonIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedLessonIdx(idx)}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {idx + 1}. {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.duration} · {done ? 'Completed' : 'In progress'}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right: Active Lesson Content, Interactive Sandbox & Quiz */}
        <div className="lg:col-span-8 space-y-6">
          {/* Concept Explanation */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                  Lesson {selectedLessonIdx + 1} · {lesson.duration}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {lesson.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => void handleMarkComplete(lesson.title)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isLessonCompleted
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isLessonCompleted ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lesson.summary}
            </p>

            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {lesson.concepts.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Code Example */}
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Code2 className="w-4 h-4 text-indigo-500" />
                <span>Example: {lesson.exampleTitle}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleRunExercise(lesson.exampleCode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>Run Example</span>
                </button>
                {course.id !== 'sql' && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInEditor(lesson.exampleCode, course.id as EditorLanguage)
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Open in Editor
                  </button>
                )}
              </div>
            </div>
            <pre className="p-4 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{lesson.exampleCode}</code>
            </pre>
          </div>

          {/* Interactive Practice Exercise */}
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Interactive Practice Exercise
                </h4>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {lesson.exercisePrompt}
              </p>
              {showHint && (
                <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-xs font-mono text-indigo-800 dark:text-indigo-200">
                  Hint: {lesson.exerciseHint}
                </div>
              )}
            </div>

            <div className="h-[220px] border-b border-slate-200 dark:border-slate-800">
              <Editor
                height="100%"
                language={course.id === 'cpp' ? 'cpp' : course.id}
                value={exerciseCode}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                onChange={(val) => setExerciseCode(val ?? '')}
                options={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 13,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 10, bottom: 10 },
                }}
              />
            </div>

            <div className="p-4 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {course.id === 'sql'
                  ? 'Runs in real SQLite WebAssembly with preloaded enrollments & courses_meta tables'
                  : 'Runs in isolated sandbox'}
              </span>
              <button
                type="button"
                onClick={() => void handleRunExercise(exerciseCode)}
                disabled={running}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>{running ? 'Running...' : 'Run Exercise'}</span>
              </button>
            </div>

            {(output || execError) && (
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs space-y-3">
                {execError && <div className="text-rose-400">{execError}</div>}
                {output?.stderr && <pre className="text-rose-400 whitespace-pre-wrap">{output.stderr}</pre>}
                {output?.htmlPreview && (
                  <iframe
                    title="Tutorial HTML Preview"
                    sandbox="allow-scripts"
                    srcDoc={output.htmlPreview}
                    className="w-full h-44 rounded bg-white"
                  />
                )}
                {output?.sqlTables && output.sqlTables.length > 0 && (
                  <div className="overflow-x-auto space-y-3">
                    {output.sqlTables.map((tbl, tIdx) => (
                      <table key={tIdx} className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-700 text-indigo-300">
                            {tbl.columns.map((col) => (
                              <th key={col} className="py-1.5 pr-4 font-semibold">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {tbl.values.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="py-1.5 pr-4 tabular-nums text-slate-200">
                                  {cell === null ? 'NULL' : String(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ))}
                  </div>
                )}
                {output?.stdout && !output.htmlPreview && (!output.sqlTables || output.sqlTables.length === 0) && (
                  <pre className="whitespace-pre-wrap text-emerald-300">{output.stdout}</pre>
                )}
              </div>
            )}
          </div>

          {/* Lesson Knowledge Quiz */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-4">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Lesson Check-In Quiz
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-200">{lesson.quiz.question}</p>

            <div className="space-y-2">
              {lesson.quiz.options.map((opt, idx) => {
                const chosen = selectedQuizOption === idx;
                const isCorrect = idx === lesson.quiz.correctIndex;
                let borderClass = 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50';
                if (quizSubmitted) {
                  if (isCorrect) {
                    borderClass = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40';
                  } else if (chosen) {
                    borderClass = 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40';
                  }
                } else if (chosen) {
                  borderClass = 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedQuizOption(idx);
                      setQuizSubmitted(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer ${borderClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => void handleSubmitQuiz()}
                disabled={selectedQuizOption === null}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                Check Answer
              </button>

              {quizSubmitted && (
                <p
                  className={`text-xs font-medium ${
                    selectedQuizOption === lesson.quiz.correctIndex
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {selectedQuizOption === lesson.quiz.correctIndex ? 'Correct! ' : 'Not quite. '}
                  {lesson.quiz.explanation}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
