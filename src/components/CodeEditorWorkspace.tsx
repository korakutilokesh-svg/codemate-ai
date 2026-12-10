import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Cpu,
  Download,
  FileCode2,
  FilePlus2,
  FolderOpen,
  Loader2,
  MessageSquareCode,
  Play,
  RotateCcw,
  Save,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { EditorLanguage, ExecutionOutput, Project, ProjectFile } from '../types';
import { ensureMonacoConfigured } from '../lib/monacoSetup';
import { executeCode } from '../lib/clientExecution';
import {
  createProject,
  createProjectFile,
  deleteProjectFile,
  getDefaultStarterForLanguage,
  saveProjectFile,
} from '../lib/firestoreStore';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

ensureMonacoConfigured();

interface CodeEditorWorkspaceProps {
  language: EditorLanguage;
  code: string;
  onChangeCode: (nextCode: string) => void;
  onChangeLanguage: (nextLang: EditorLanguage) => void;
  activeProject: Project | null;
  projectFiles: ProjectFile[];
  activeFileId: string | null;
  onSelectFile: (fileId: string) => void;
  onOpenProjectAfterSave: (projectId: string) => void;
  onSendToExplainer: (code: string, language: EditorLanguage) => void;
  onSendToAssistant: (code: string, language: EditorLanguage) => void;
}

const EDITOR_LANGUAGES: Array<{ id: EditorLanguage; label: string; monacoId: string; ext: string }> = [
  { id: 'python', label: 'Python', monacoId: 'python', ext: 'py' },
  { id: 'javascript', label: 'JavaScript', monacoId: 'javascript', ext: 'js' },
  { id: 'cpp', label: 'C++', monacoId: 'cpp', ext: 'cpp' },
  { id: 'c', label: 'C', monacoId: 'c', ext: 'c' },
  { id: 'java', label: 'Java', monacoId: 'java', ext: 'java' },
  { id: 'html', label: 'HTML', monacoId: 'html', ext: 'html' },
  { id: 'css', label: 'CSS', monacoId: 'css', ext: 'css' },
];

function inferLanguageFromPath(filePath: string): ProjectFile['language'] {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) return 'javascript';
  if (lower.endsWith('.cpp') || lower.endsWith('.cc')) return 'cpp';
  if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
  if (lower.endsWith('.java')) return 'java';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.json')) return 'json';
  return 'markdown';
}

export function CodeEditorWorkspace({
  language,
  code,
  onChangeCode,
  onChangeLanguage,
  activeProject,
  projectFiles,
  activeFileId,
  onSelectFile,
  onOpenProjectAfterSave,
  onSendToExplainer,
  onSendToAssistant,
}: CodeEditorWorkspaceProps) {
  const { theme } = useTheme();
  const { user, getToken, signInWithGoogle } = useAuth();

  const [stdin, setStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<ExecutionOutput | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [iframeLogs, setIframeLogs] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [newFilePath, setNewFilePath] = useState('');
  const [showNewFileInput, setShowNewFileInput] = useState(false);

  const [showSaveAsModal, setShowSaveAsModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const autoSaveTimer = useRef<number | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data && event.data.source === 'codemate-iframe-console') {
        const prefix = event.data.level === 'error' ? '[Error] ' : '';
        setIframeLogs((prev) => [...prev.slice(-30), `${prefix}${event.data.text}`]);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Auto-save active project file after 1.5s idle when signed in
  useEffect(() => {
    if (!user || !activeProject || !activeFileId) return;
    const currentFile = projectFiles.find((f) => f.id === activeFileId);
    if (!currentFile || currentFile.content === code) return;

    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = window.setTimeout(async () => {
      try {
        setSaving(true);
        await saveProjectFile({
          uid: user.uid,
          projectId: activeProject.id,
          fileId: activeFileId,
          content: code,
        });
        setSaveMessage('Auto-saved');
      } catch (err) {
        console.error('Auto-save failed:', err);
      } finally {
        setSaving(false);
      }
    }, 1500);

    return () => {
      if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    };
  }, [code, user, activeProject, activeFileId, projectFiles]);

  const activeFile = projectFiles.find((f) => f.id === activeFileId) || null;
  const monacoLanguage =
    activeFile?.language === 'json' || activeFile?.language === 'markdown'
      ? activeFile.language
      : EDITOR_LANGUAGES.find((l) => l.id === language)?.monacoId || 'python';

  const handleRun = async () => {
    setRunning(true);
    setExecError(null);
    setIframeLogs([]);
    try {
      const token = await getToken();
      const extraCss =
        language === 'html'
          ? projectFiles.find((f) => f.language === 'css')?.content
          : undefined;

      const res = await executeCode({
        language,
        code,
        extraCss,
        stdin,
        authToken: token,
      });
      setOutput(res);
    } catch (err: unknown) {
      setExecError(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleManualSave = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (activeProject && activeFileId) {
      setSaving(true);
      try {
        await saveProjectFile({
          uid: user.uid,
          projectId: activeProject.id,
          fileId: activeFileId,
          content: code,
        });
        setSaveMessage('Saved to cloud');
      } finally {
        setSaving(false);
      }
    } else {
      setNewProjectName(`${language.toUpperCase()} Workspace`);
      setNewProjectDesc('Created from CodeMate AI Editor');
      setShowSaveAsModal(true);
    }
  };

  const handleCreateProjectFromScratchpad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newProjectName.trim()) return;
    setSaving(true);
    try {
      const ext = EDITOR_LANGUAGES.find((l) => l.id === language)?.ext || 'txt';
      const fileName = language === 'java' ? 'Main.java' : `main.${ext}`;
      const { projectId } = await createProject({
        uid: user.uid,
        name: newProjectName,
        description: newProjectDesc,
        language,
        initialFiles: [
          {
            path: fileName,
            name: fileName,
            language,
            content: code,
          },
        ],
      });
      setShowSaveAsModal(false);
      setSaveMessage('Project saved');
      onOpenProjectAfterSave(projectId);
    } finally {
      setSaving(false);
    }
  };

  const handleAddFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeProject || !newFilePath.trim()) return;
    const clean = newFilePath.trim().replace(/^\/+/, '');
    const inferred = inferLanguageFromPath(clean);
    const newId = await createProjectFile({
      uid: user.uid,
      projectId: activeProject.id,
      path: clean,
      language: inferred,
      content: '',
    });
    setNewFilePath('');
    setShowNewFileInput(false);
    onSelectFile(newId);
  };

  const handleDownload = () => {
    const ext = EDITOR_LANGUAGES.find((l) => l.id === language)?.ext || 'txt';
    const fileName = activeFile?.name || (language === 'java' ? 'Main.java' : `main.${ext}`);
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleResetStarter = () => {
    const starter = getDefaultStarterForLanguage(language);
    onChangeCode(starter.content);
    setOutput(null);
    setExecError(null);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-slate-50 dark:bg-[#090D16]">
      {/* Editor Toolbar */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1422] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={language}
            onChange={(e) => {
              const nextLang = e.target.value as EditorLanguage;
              onChangeLanguage(nextLang);
              if (!activeProject) {
                onChangeCode(getDefaultStarterForLanguage(nextLang).content);
              }
            }}
            aria-label="Programming language"
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {EDITOR_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>

          {activeProject && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <FolderOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                {activeProject.name}
              </span>
              {activeFile && (
                <>
                  <span>/</span>
                  <span className="font-mono text-slate-600 dark:text-slate-300 truncate max-w-[180px]">
                    {activeFile.path}
                  </span>
                </>
              )}
            </div>
          )}

          {saveMessage && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {saving ? 'Saving...' : saveMessage}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowStdin((s) => !s)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              showStdin
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Input (stdin)
          </button>

          <button
            type="button"
            onClick={() => onSendToExplainer(code, language)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Cpu className="w-3.5 h-3.5 text-indigo-500" />
            <span>Explain Code</span>
          </button>

          <button
            type="button"
            onClick={() => onSendToAssistant(code, language)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <MessageSquareCode className="w-3.5 h-3.5 text-violet-500" />
            <span>Ask AI</span>
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{activeProject ? 'Save' : 'Save Project'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            title="Download file"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onChangeCode('')}
            title="Clear editor"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleResetStarter}
            title="Reset starter template"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Project Files Sidebar (when a project is open) */}
        {activeProject && (
          <div className="w-full lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B] flex flex-col max-h-48 lg:max-h-none overflow-y-auto">
            <div className="px-3 py-2.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Project Files
              </span>
              <button
                type="button"
                onClick={() => setShowNewFileInput((v) => !v)}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                title="New file"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {showNewFileInput && (
              <form onSubmit={handleAddFile} className="p-2 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
                <input
                  type="text"
                  value={newFilePath}
                  onChange={(e) => setNewFilePath(e.target.value)}
                  placeholder="e.g. src/helper.py"
                  className="w-full px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="w-full py-1 text-xs font-medium rounded bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
                >
                  Create File
                </button>
              </form>
            )}

            <div className="p-1.5 space-y-0.5">
              {projectFiles.map((file) => {
                const selected = file.id === activeFileId;
                return (
                  <div
                    key={file.id}
                    className={`flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selected
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-600/20 dark:text-indigo-300 font-medium'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectFile(file.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate font-mono">{file.path}</span>
                    </button>
                    {projectFiles.length > 1 && user && (
                      <button
                        type="button"
                        onClick={() => deleteProjectFile(user.uid, activeProject.id, file.id)}
                        className="p-0.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="Delete file"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Monaco Editor Pane */}
        <div className="flex-1 min-w-0 min-h-[300px] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
          <Editor
            height="100%"
            language={monacoLanguage}
            value={code}
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            onChange={(val) => onChangeCode(val ?? '')}
            options={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13.5,
              lineHeight: 22,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 14, bottom: 14 },
              tabSize: 2,
            }}
          />
        </div>

        {/* Terminal / Preview Pane */}
        <div className="w-full lg:w-[420px] xl:w-[460px] shrink-0 flex flex-col bg-white dark:bg-[#0B101B] min-h-[240px]">
          {showStdin && (
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
              <label
                htmlFor="editor-stdin"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Standard Input (stdin)
              </label>
              <textarea
                id="editor-stdin"
                rows={3}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Enter test input lines passed to your program..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <Terminal className="w-3.5 h-3.5 text-indigo-500" />
              <span>{output?.htmlPreview ? 'Sandboxed Web Preview' : 'Execution Output'}</span>
            </div>
            {output && (
              <div className="flex items-center gap-2 font-mono tabular-nums text-[11px]">
                <span
                  className={
                    output.exitCode === 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }
                >
                  {output.exitCode === 0 ? 'Exit 0 (Success)' : `Exit ${output.exitCode} (Error)`}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">{output.runtimeMs} ms</span>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-auto p-4 font-mono text-xs">
            {execError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 whitespace-pre-wrap">
                {execError}
              </div>
            )}

            {!output && !execError && (
              <div className="text-slate-500 dark:text-slate-400 space-y-2">
                <p>Click Run Code to execute in an isolated sandbox.</p>
                <p className="text-[11px]">
                  Python, C, and C++ execute in isolated temporary workspaces. JavaScript and Java
                  run in Web Workers. HTML and CSS render inside sandboxed iframes.
                </p>
              </div>
            )}

            {output?.htmlPreview && (
              <div className="space-y-3 h-full flex flex-col">
                <iframe
                  title="HTML/CSS Sandbox Preview"
                  sandbox="allow-scripts"
                  srcDoc={output.htmlPreview}
                  className="w-full flex-1 min-h-[220px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white"
                />
                {iframeLogs.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-slate-900 text-slate-200 max-h-28 overflow-y-auto space-y-1">
                    {iframeLogs.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {output && !output.htmlPreview && (
              <div className="space-y-3">
                {output.stdout && (
                  <div>
                    <div className="text-[11px] text-slate-400 mb-1">stdout</div>
                    <pre className="whitespace-pre-wrap text-slate-900 dark:text-slate-100 leading-relaxed">
                      {output.stdout}
                    </pre>
                  </div>
                )}
                {output.stderr && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                    <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 mb-1">
                      stderr
                    </div>
                    <pre className="whitespace-pre-wrap text-rose-700 dark:text-rose-300 leading-relaxed">
                      {output.stderr}
                    </pre>
                  </div>
                )}
                {!output.stdout && !output.stderr && (
                  <p className="text-slate-500 dark:text-slate-400">
                    Program finished with no output.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save As Project Modal */}
      {showSaveAsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateProjectFromScratchpad}
            className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Save as New Project
            </h3>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Project Name
              </label>
              <input
                type="text"
                required
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Description
              </label>
              <input
                type="text"
                value={newProjectDesc}
                onChange={(e) => setNewProjectDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSaveAsModal(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Create & Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
