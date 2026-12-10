import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  FolderGit2,
  MessageSquareCode,
  Trophy,
} from 'lucide-react';
import type {
  NavView,
  ProblemSubmission,
  Project,
  UserActivity,
  UserProgress,
} from '../types';
import { COURSES } from '../data/courses';
import { PRACTICE_PROBLEMS } from '../data/problems';
import { useAuth } from '../contexts/AuthContext';

interface DashboardViewProps {
  projects: Project[];
  progressMap: Record<string, UserProgress>;
  submissions: ProblemSubmission[];
  activities: UserActivity[];
  onNavigate: (view: NavView) => void;
  onOpenProject: (projectId: string) => void;
}

export function DashboardView({
  projects,
  progressMap,
  submissions,
  activities,
  onNavigate,
  onOpenProject,
}: DashboardViewProps) {
  const { user, signInWithGoogle } = useAuth();

  const stats = useMemo(() => {
    const solvedSet = new Set<string>();
    submissions.forEach((s) => {
      if (s.status === 'Passed') solvedSet.add(s.problemId);
    });

    const totalLessons = COURSES.reduce((acc, c) => acc + c.lessons.length, 0);
    const completedLessons = Object.values(progressMap).reduce(
      (acc, p) => acc + p.completedLessonIds.length,
      0
    );

    const quizCorrect = Object.values(progressMap).reduce(
      (acc, p) => acc + p.quizCorrectCount,
      0
    );
    const quizTotal = Object.values(progressMap).reduce(
      (acc, p) => acc + p.quizTotalCount,
      0
    );
    const quizAccuracy = quizTotal > 0 ? Math.round((quizCorrect / quizTotal) * 100) : 0;

    return {
      totalProjects: projects.length,
      problemsSolved: solvedSet.size,
      totalProblems: PRACTICE_PROBLEMS.length,
      completedLessons,
      totalLessons,
      quizAccuracy,
      totalSubmissions: submissions.length,
    };
  }, [projects, progressMap, submissions]);

  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => (b.lastOpenedAt?.getTime() || 0) - (a.lastOpenedAt?.getTime() || 0))
      .slice(0, 5);
  }, [projects]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Greeting & Sign-In Prompt */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {user ? `Welcome back, ${user.displayName || 'Developer'}` : 'Developer Overview'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track your active projects, solved practice challenges, and programming course milestones.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Sign in to Save Progress
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('editor')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Open Editor</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Projects</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.totalProjects}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Manage workspaces</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Problems Solved</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.problemsSolved}
            <span className="text-base font-normal text-slate-400">/{stats.totalProblems}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Open practice arena</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Lessons Completed</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.completedLessons}
            <span className="text-base font-normal text-slate-400">/{stats.totalLessons}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Continue tutorials</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Practice Runs &amp; Quiz Accuracy
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.quizAccuracy}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 pt-1 tabular-nums">
            {stats.totalSubmissions} total code submissions
          </div>
        </div>
      </div>

      {/* Main Content Split: Recently Opened Projects + Course Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recently Opened Projects
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <FolderGit2 className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {user
                  ? 'No saved projects yet. Create one in My Projects or save from the Editor.'
                  : 'Sign in with Google to save and reopen multi-file coding projects.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentProjects.map((p) => (
                <div
                  key={p.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span className="font-mono">{p.language.toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{p.description || 'Workspace project'}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProject(p.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-colors shrink-0 cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Learning Progress by Language */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Learning Progress
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              All courses
            </button>
          </div>
          <div className="p-5 space-y-4">
            {COURSES.map((course) => {
              const completed = progressMap[course.id]?.completedLessonIds.length || 0;
              const total = course.lessons.length;
              const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
              return (
                <div key={course.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {course.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {completed}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Activities & Quick Launch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Activity
            </h3>
          </div>
          {activities.length === 0 ? (
            <div className="p-6 text-xs text-slate-500 dark:text-slate-400">
              Your recent project saves, quiz passes, AI sessions, and problem submissions will appear here.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {act.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {act.detail}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                    {act.createdAt ? act.createdAt.toLocaleDateString() : 'Today'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Quick Tools
          </h3>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <MessageSquareCode className="w-4 h-4 text-indigo-500" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Ask AI Coding Assistant
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Debug errors or generate functions
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Trophy className="w-4 h-4 text-amber-500" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Solve a Practice Problem
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Test solutions against graded cases
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-emerald-500" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Continue Language Tutorials
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Interactive Python, C++, JS &amp; SQL lessons
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
