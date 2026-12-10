import React, { useEffect, useRef, useState } from 'react';
import {
  Code2,
  Image as ImageIcon,
  Loader2,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import type { ChatMessage, ChatSession, EditorLanguage } from '../types';
import { useAuth } from '../contexts/AuthContext';
import {
  addChatMessage,
  createChatSession,
  deleteChatSession,
  logActivity,
  subscribeChatMessages,
  subscribeChatSessions,
} from '../lib/firestoreStore';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AIAssistantViewProps {
  editorCode: string;
  editorLanguage: EditorLanguage;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  onOpenInEditor: (code: string, language: EditorLanguage) => void;
}

const MODES: Array<{ id: ChatSession['mode']; label: string }> = [
  { id: 'general', label: 'Ask Anything' },
  { id: 'explain', label: 'Explain Concept' },
  { id: 'generate', label: 'Generate Code' },
  { id: 'debug', label: 'Debug Code' },
  { id: 'optimize', label: 'Optimize' },
];

const SAMPLE_PROMPTS = [
  'How do hash tables handle collisions?',
  'Explain dynamic programming in detail with memoization vs tabulation',
  'Generate a pic of a binary search tree with values 10, 5, 15, 2, 7',
];

export function AIAssistantView({
  editorCode,
  editorLanguage,
  initialPrompt,
  onClearInitialPrompt,
  onOpenInEditor,
}: AIAssistantViewProps) {
  const { user, getToken, signInWithGoogle } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const activeSessionIdRef = useRef<string | null>(null);
  const [firestoreMessages, setFirestoreMessages] = useState<ChatMessage[]>([]);
  const [localMessages, setLocalMessages] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; content: string }>
  >([]);

  const [mode, setMode] = useState<ChatSession['mode']>('general');
  const [wantsImageMode, setWantsImageMode] = useState(false);
  const [includeEditorContext, setIncludeEditorContext] = useState(false);
  const [input, setInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
  }, [activeSessionId]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!user) {
      setSessions([]);
      setActiveSessionId(null);
      return;
    }
    return subscribeChatSessions(user.uid, (list) => {
      setSessions(list);
      if (list.length > 0 && !activeSessionIdRef.current) {
        setActiveSessionId(list[0].id);
      }
    });
  }, [user]);

  useEffect(() => {
    if (!user || !activeSessionId) {
      setFirestoreMessages([]);
      return;
    }
    return subscribeChatMessages(user.uid, activeSessionId, setFirestoreMessages);
  }, [user, activeSessionId]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      setIncludeEditorContext(true);
      setMode('debug');
      onClearInitialPrompt?.();
      inputRef.current?.focus();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [firestoreMessages, localMessages, streamingContent]);

  const activeMessages =
    user && activeSessionId && firestoreMessages.length > 0 ? firestoreMessages : localMessages;

  const handleNewChat = async () => {
    abortControllerRef.current?.abort();
    setError(null);
    setLastFailedPrompt(null);
    setLocalMessages([]);
    if (user) {
      try {
        const id = await createChatSession(user.uid, 'New Conversation', mode);
        setActiveSessionId(id);
      } catch {
        setActiveSessionId(null);
      }
    } else {
      setActiveSessionId(null);
    }
    inputRef.current?.focus();
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
  };

  const processSseChunkBlock = (
    block: string,
    onChunkText: (chunk: string) => void
  ) => {
    const lines = block.split(/\r?\n/);
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const jsonStr = line.slice(6).trim();
      if (!jsonStr) continue;
      const evt = JSON.parse(jsonStr);
      if (evt.error) throw new Error(evt.error);
      if (evt.chunk) onChunkText(evt.chunk);
    }
  };

  const sendMessage = async (promptText?: string, isRetry = false) => {
    const content = (promptText ?? input).trim();
    if (!content || isStreaming) return;

    setError(null);
    setLastFailedPrompt(null);
    if (!isRetry) {
      setInput('');
    }
    setIsStreaming(true);
    setStreamingContent('');

    const priorHistory = activeMessages
      .filter((m, idx, arr) => {
        // Drop dangling duplicate trailing user turn if retrying the same failed prompt
        if (isRetry && idx === arr.length - 1 && m.role === 'user' && m.content.trim() === content) {
          return false;
        }
        return true;
      })
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    if (!isRetry) {
      const userMsgId = `u_${Date.now()}`;
      setLocalMessages((prev) => [...prev, { id: userMsgId, role: 'user', content }]);
    }

    let targetSessionId = activeSessionId;
    let persistedToFirestore = false;

    if (user) {
      try {
        if (!targetSessionId) {
          targetSessionId = await createChatSession(
            user.uid,
            content.slice(0, 60),
            mode
          );
          setActiveSessionId(targetSessionId);
          activeSessionIdRef.current = targetSessionId;
        }
        if (!isRetry) {
          await addChatMessage({
            uid: user.uid,
            sessionId: targetSessionId,
            role: 'user',
            content,
          });
        }
        persistedToFirestore = true;
      } catch (fsErr) {
        console.warn('Could not persist chat message to Firestore, continuing in-session:', fsErr);
      }
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    let accumulated = '';

    try {
      const historyPayload = [
        ...priorHistory,
        { role: 'user' as const, content },
      ];

      const token = await getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyPayload,
          mode,
          language: editorLanguage,
          codeContext: includeEditorContext ? editorCode : undefined,
          wantsImage: wantsImageMode,
        }),
      });

      if (!response.ok || !response.body) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || 'AI assistant failed to respond.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() || '';

        for (const block of blocks) {
          processSseChunkBlock(block, (chunk) => {
            accumulated += chunk;
            setStreamingContent(accumulated);
          });
        }
      }

      if (buffer.trim()) {
        processSseChunkBlock(buffer, (chunk) => {
          accumulated += chunk;
          setStreamingContent(accumulated);
        });
      }

      if (accumulated.trim()) {
        setLocalMessages((prev) => [
          ...prev,
          { id: `a_${Date.now()}`, role: 'assistant', content: accumulated },
        ]);

        if (user && targetSessionId && persistedToFirestore) {
          try {
            await addChatMessage({
              uid: user.uid,
              sessionId: targetSessionId,
              role: 'assistant',
              content: accumulated,
            });
            await logActivity({
              uid: user.uid,
              type: 'ai',
              title: `AI Chat: ${content.slice(0, 60)}`,
              detail: `${mode} mode`,
            });
          } catch (fsErr) {
            console.warn('Failed to persist assistant reply to Firestore:', fsErr);
          }
        }
      } else {
        setLastFailedPrompt(content);
        setError('No response received from AI. Please click Retry.');
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (accumulated.trim()) {
          setLocalMessages((prev) => [
            ...prev,
            { id: `a_${Date.now()}`, role: 'assistant', content: accumulated },
          ]);
        }
      } else {
        setLastFailedPrompt(content);
        setError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
      }
    } finally {
      abortControllerRef.current = null;
      setStreamingContent('');
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-slate-50 dark:bg-[#090D16]">
      {/* Conversation History Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111E]">
        <div className="p-3 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Conversation</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {!user && (
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
              <p>Sign in with Google to save conversation history across sessions.</p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
              >
                Sign in now
              </button>
            </div>
          )}

          {sessions.map((session) => {
            const active = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                className={`flex items-center justify-between gap-1 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-600/20 dark:text-indigo-300 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setLocalMessages([]);
                    setActiveSessionId(session.id);
                  }}
                  className="flex-1 text-left truncate cursor-pointer"
                >
                  {session.title}
                </button>
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteChatSession(user.uid, session.id);
                      if (activeSessionId === session.id) {
                        setActiveSessionId(null);
                        setLocalMessages([]);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="Delete session"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Chat Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mode & Context Bar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1422] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setWantsImageMode(false);
                }}
                className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  !wantsImageMode && mode === m.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setWantsImageMode((prev) => !prev);
                setMode('generate');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                wantsImageMode
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Generate Pic</span>
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeEditorContext}
              onChange={(e) => setIncludeEditorContext(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <Code2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Include active editor ({editorLanguage})</span>
          </label>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {activeMessages.length === 0 && !streamingContent && (
              <div className="py-10 space-y-5">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm font-semibold">
                    <Sparkles className="w-4 h-4" />
                    <span>CodeMate AI Assistant</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Ask any question below
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
                    Type your own question in the input box below—whether it is about coding,
                    debugging, algorithms, math, or any topic you are studying.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Try an example or write your own below:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="text-left px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-indigo-500/60 text-xs text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white text-sm leading-relaxed'
                      : 'w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <MarkdownRenderer content={msg.content} onOpenInEditor={onOpenInEditor} />
                  )}
                </div>
              </div>
            ))}

            {streamingContent ? (
              <div className="flex justify-start">
                <div className="w-full max-w-[90%] rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80">
                  <MarkdownRenderer content={streamingContent} onOpenInEditor={onOpenInEditor} />
                </div>
              </div>
            ) : (
              isStreaming && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 text-xs text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )
            )}

            {error && (
              <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300 flex flex-wrap items-center justify-between gap-2">
                <span>{error}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    disabled={isStreaming}
                    onClick={() => void sendMessage(lastFailedPrompt, true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input Composer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1422]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="max-w-3xl mx-auto flex items-end gap-3"
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder={
                wantsImageMode
                  ? 'Describe the picture details (objects, colors, layout, labels, style)...'
                  : 'Ask any question or ask to generate a pic... (Enter to send, Shift+Enter for new line)'
              }
              className="flex-1 resize-none rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={handleStopStreaming}
                className="h-10 px-4 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
