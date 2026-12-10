import React, { useEffect, useState } from 'react';
import type {
  CodeLanguage,
  EditorLanguage,
  NavView,
  ProblemSubmission,
  Project,
  ProjectFile,
  UserActivity,
  UserProgress,
} from './types';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { SidebarShell } from './components/SidebarShell';
import { DashboardView } from './components/DashboardView';
import { AIAssistantView } from './components/AIAssistantView';
import { CodeEditorWorkspace } from './components/CodeEditorWorkspace';
import { CodeExplainerView } from './components/CodeExplainerView';
import { ProjectsView } from './components/ProjectsView';
import { LearnView } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import {
  getDefaultStarterForLanguage,
  subscribeActivities,
  subscribeProgress,
  subscribeProjectFiles,
  subscribeProjects,
  subscribeSubmissions,
  touchProjectOpened,
} from './lib/firestoreStore';

const VIEW_TITLES: Record<NavView, string> = {
  home: 'Home',
  dashboard: 'Dashboard',
  assistant: 'AI Coding Assistant',
  editor: 'Online Code Editor',
  explainer: 'AI Code Explainer',
  projects: 'My Projects',
  learn: 'Learn Programming',
  practice: 'Coding Practice',
};

function AppRouter() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<NavView>('home');
  const [learnLanguage, setLearnLanguage] = useState<CodeLanguage>('python');

  const [projects, setProjects] = useState<Project[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, UserProgress>>({});
  const [submissions, setSubmissions] = useState<ProblemSubmission[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectFiles, setProjectFiles] = useState<ProjectFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);

  const [editorLanguage, setEditorLanguage] = useState<EditorLanguage>('python');
  const [editorCode, setEditorCode] = useState<string>(
    () => getDefaultStarterForLanguage('python').content
  );

  const [explainerSeed, setExplainerSeed] = useState<{
    code: string;
    language: EditorLanguage;
  } | null>(null);

  const [assistantInitialPrompt, setAssistantInitialPrompt] = useState<string | undefined>(
    undefined
  );

  // Subscribe to user's Firestore data when signed in
  useEffect(() => {
    if (!user) {
      setProjects([]);
      setProgressMap({});
      setSubmissions([]);
      setActivities([]);
      setActiveProjectId(null);
      setProjectFiles([]);
      setActiveFileId(null);
      return;
    }

    const unsubProjects = subscribeProjects(user.uid, setProjects);
    const unsubProgress = subscribeProgress(user.uid, setProgressMap);
    const unsubSubs = subscribeSubmissions(user.uid, setSubmissions);
    const unsubActs = subscribeActivities(user.uid, setActivities);

    return () => {
      unsubProjects();
      unsubProgress();
      unsubSubs();
      unsubActs();
    };
  }, [user]);

  // Subscribe to active project's files
  useEffect(() => {
    if (!user || !activeProjectId) {
      setProjectFiles([]);
      setActiveFileId(null);
      return;
    }

    return subscribeProjectFiles(user.uid, activeProjectId, (files) => {
      setProjectFiles(files);
      if (files.length > 0 && (!activeFileId || !files.some((f) => f.id === activeFileId))) {
        const first = files[0];
        setActiveFileId(first.id);
        setEditorCode(first.content);
        if (first.language !== 'markdown' && first.language !== 'json') {
          setEditorLanguage(first.language);
        }
      }
    });
  }, [user, activeProjectId]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || null;

  const handleNavigate = (view: NavView, lang?: CodeLanguage) => {
    if (view === 'learn' && lang) {
      setLearnLanguage(lang);
    }
    setActiveView(view);
  };

  const handleOpenProject = async (projectId: string) => {
    setActiveProjectId(projectId);
    setActiveFileId(null);
    setActiveView('editor');
    if (user) {
      try {
        await touchProjectOpened(user.uid, projectId);
      } catch {
        // Ignore non-critical timestamp update
      }
    }
  };

  const handleSelectFile = (fileId: string) => {
    const target = projectFiles.find((f) => f.id === fileId);
    if (!target) return;
    setActiveFileId(fileId);
    setEditorCode(target.content);
    if (target.language !== 'markdown' && target.language !== 'json') {
      setEditorLanguage(target.language);
    }
  };

  const handleOpenSnippetInEditor = (code: string, lang: EditorLanguage) => {
    setActiveProjectId(null);
    setActiveFileId(null);
    setEditorLanguage(lang);
    setEditorCode(code);
    setActiveView('editor');
  };

  const handleSendToExplainer = (code: string, lang: EditorLanguage) => {
    setExplainerSeed({ code, language: lang });
    setActiveView('explainer');
  };

  const handleSendToAssistant = (code: string, lang: EditorLanguage) => {
    setAssistantInitialPrompt(`Please review, debug, or optimize my ${lang} code attached from the editor.`);
    setEditorCode(code);
    setEditorLanguage(lang);
    setActiveView('assistant');
  };

  if (activeView === 'home') {
    return <LandingPage onNavigate={handleNavigate} />;
  }

  return (
    <SidebarShell
      activeView={activeView}
      onNavigate={(v) => handleNavigate(v)}
      title={VIEW_TITLES[activeView]}
    >
      {activeView === 'dashboard' && (
        <DashboardView
          projects={projects}
          progressMap={progressMap}
          submissions={submissions}
          activities={activities}
          onNavigate={(v) => handleNavigate(v)}
          onOpenProject={handleOpenProject}
        />
      )}

      {activeView === 'assistant' && (
        <AIAssistantView
          editorCode={editorCode}
          editorLanguage={editorLanguage}
          initialPrompt={assistantInitialPrompt}
          onClearInitialPrompt={() => setAssistantInitialPrompt(undefined)}
          onOpenInEditor={handleOpenSnippetInEditor}
        />
      )}

      {activeView === 'editor' && (
        <CodeEditorWorkspace
          language={editorLanguage}
          code={editorCode}
          onChangeCode={setEditorCode}
          onChangeLanguage={setEditorLanguage}
          activeProject={activeProject}
          projectFiles={projectFiles}
          activeFileId={activeFileId}
          onSelectFile={handleSelectFile}
          onOpenProjectAfterSave={handleOpenProject}
          onSendToExplainer={handleSendToExplainer}
          onSendToAssistant={handleSendToAssistant}
        />
      )}

      {activeView === 'explainer' && (
        <CodeExplainerView
          initialCode={explainerSeed?.code}
          initialLanguage={explainerSeed?.language}
          onApplyToEditor={handleOpenSnippetInEditor}
        />
      )}

      {activeView === 'projects' && (
        <ProjectsView projects={projects} onOpenProject={handleOpenProject} />
      )}

      {activeView === 'learn' && (
        <LearnView
          initialLanguage={learnLanguage}
          progressMap={progressMap}
          onOpenInEditor={handleOpenSnippetInEditor}
        />
      )}

      {activeView === 'practice' && <PracticeView submissions={submissions} />}
    </SidebarShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
