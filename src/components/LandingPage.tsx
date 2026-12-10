import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  FolderGit2,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  Trophy,
} from 'lucide-react';
import type { CodeLanguage, NavView } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface LandingPageProps {
  onNavigate: (view: NavView, language?: CodeLanguage) => void;
}

const LANGUAGES: Array<{
  id: CodeLanguage;
  name: string;
  runtime: string;
  focus: string;
}> = [
  { id: 'python', name: 'Python', runtime: 'Isolated Sandbox · 3.11', focus: 'Algorithms, scripting & data structures' },
  { id: 'javascript', name: 'JavaScript', runtime: 'Web Worker · ES2024', focus: 'Closures, async logic & DOM interactivity' },
  { id: 'cpp', name: 'C++', runtime: 'GCC C++17 Sandbox', focus: 'STL containers, competitive coding & speed' },
  { id: 'c', name: 'C', runtime: 'GCC C11 Sandbox', focus: 'Pointers, arrays & memory discipline' },
  { id: 'java', name: 'Java', runtime: 'Sandbox Evaluator', focus: 'Object-oriented patterns & static typing' },
  { id: 'html', name: 'HTML', runtime: 'Sandboxed Frame', focus: 'Semantic landmarks & accessible forms' },
  { id: 'css', name: 'CSS', runtime: 'Live DOM Preview', focus: 'Flexbox, Grid & tokenized theming' },
  { id: 'sql', name: 'SQL', runtime: 'SQLite WebAssembly', focus: 'Joins, aggregations & query planning' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Write or Import Code',
    description:
      'Start from a blank Monaco workspace, open a multi-file project, or load an example directly from a language tutorial.',
  },
  {
    step: '02',
    title: 'Run in Isolated Sandboxes',
    description:
      'Execute Python, C, and C++ in scrubbed ephemeral processes, JavaScript and Java in Web Workers, HTML/CSS in sandboxed frames, and SQL in WebAssembly.',
  },
  {
    step: '03',
    title: 'Inspect & Debug with Gemini',
    description:
      'Ask the conversational AI assistant for fixes or run the Code Explainer for line-by-line breakdowns and Big-O complexity.',
  },
  {
    step: '04',
    title: 'Track Practice & Projects',
    description:
      'Submit solutions against hidden test cases, save project files automatically, and monitor course progress from your dashboard.',
  },
];

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, signInWithGoogle } = useAuth();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#090D16]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="28" height="28" rx="7" fill="#4F46E5" />
              <path
                d="M11 9.5L6.5 14L11 18.5M17 9.5L21.5 14L17 18.5M15.2 8L12.8 20"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>CodeMate AI</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#languages" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Languages
            </a>
            <a href="#workflow" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Workflow
            </a>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Curriculum
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-indigo-600 dark:text-indigo-400">
              Interactive IDE · AI Code Mentor · Practice Arena
            </p>
            <h1
              className="font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
            >
              Write, debug, and master code in one unified workspace.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              CodeMate AI brings together a Monaco code editor, isolated multi-language execution,
              line-by-line Gemini explanations, structured courses, and graded algorithmic practice.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse Tutorials</span>
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-4 py-2.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Sign in with Google
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  8
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Languages &amp; Tracks
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  100%
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Isolated Execution
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  24/7
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  AI Code Mentor
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 aspect-video lg:aspect-auto lg:h-full">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_codemate_studio_1796291275353.jpg"
                  alt="CodeMate AI developer workstation displaying multi-pane syntax-highlighted code"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-slate-200">
                  <Code2 className="w-10 h-10 text-indigo-400 mb-3" />
                  <p className="text-sm font-medium">CodeMate AI Engineering Workspace</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview (Asymmetric Bento Grid) */}
      <section id="features" className="border-t border-slate-200 dark:border-slate-800/80 py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for learning, debugging, and shipping real projects
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Every module shares context across your session so you can jump from a concept question
              directly into Monaco Editor or a graded test suite.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="md:col-span-4 text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-500/60 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Terminal className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                  Launch Editor
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1.5">
                Monaco Online Code Editor &amp; Multi-Language Sandbox
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Write Python, JavaScript, C, C++, Java, HTML, and CSS with IntelliSense, custom stdin,
                live Web previews, terminal error diagnostics, file downloads, and automatic cloud project saving.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="md:col-span-2 text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-500/60 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-950/80 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                  Ask Assistant
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1.5">
                AI Coding Assistant
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Stream real-time answers, debug stack traces, and send generated snippets straight to your editor.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('explainer')}
              className="md:col-span-2 text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-500/60 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                  Analyze Code
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1.5">
                AI Code Explainer
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Get line-by-line walkthroughs, bug detection, time/space Big-O metrics, and refactored code.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="md:col-span-2 text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-500/60 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <FolderGit2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                  My Projects
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1.5">
                Multi-File Projects
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Organize files and nested folders, search workspaces, and auto-save changes in real time.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="md:col-span-2 text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-500/60 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Trophy className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                  Solve Problems
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1.5">
                Coding Practice Arena
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Challenge yourself across Beginner, Intermediate, and Advanced problems with automated test suites.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Supported Languages */}
      <section id="languages" className="border-t border-slate-200 dark:border-slate-800/80 py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Eight core languages, structured from basics to systems
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Select any language to open its guided curriculum and runnable exercises.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View full curriculum
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onNavigate('learn', lang.id)}
                className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-indigo-500/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-base font-semibold text-slate-900 dark:text-white">
                    {lang.name}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-2">
                  {lang.runtime}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang.focus}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="border-t border-slate-200 dark:border-slate-800/80 py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              How CodeMate AI fits your study and build workflow
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 space-y-3"
              >
                <div className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {item.step}.
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-800 dark:text-slate-200">CodeMate AI</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Coding Education &amp; Development Platform</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Code Editor
            </button>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
