import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  ChatMessage,
  ChatSession,
  CodeLanguage,
  EditorLanguage,
  ProblemSubmission,
  Project,
  ProjectFile,
  UserActivity,
  UserProgress,
} from '../types';

function toDate(val: unknown): Date | undefined {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return undefined;
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export async function syncUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Developer').slice(0, 120);
    const email = (user.email || 'user@codemate.local').slice(0, 254);
    const photoURL = user.photoURL ? user.photoURL.slice(0, 512) : undefined;

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        ...(photoURL ? { photoURL } : {}),
        preferredLanguage: 'python',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        ...(photoURL ? { photoURL } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeProjects(
  uid: string,
  onData: (projects: Project[]) => void
): () => void {
  const colPath = `users/${uid}/projects`;
  const q = query(collection(db, 'users', uid, 'projects'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items: Project[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          name: data.name,
          description: data.description || '',
          language: data.language,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
          lastOpenedAt: toDate(data.lastOpenedAt),
        };
      });
      items.sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export function getDefaultStarterForLanguage(language: EditorLanguage): {
  fileName: string;
  content: string;
} {
  switch (language) {
    case 'python':
      return {
        fileName: 'main.py',
        content: `def greet(name: str) -> str:\n    return f"Hello, {name}! Welcome to CodeMate AI."\n\nif __name__ == "__main__":\n    print(greet("Developer"))\n`,
      };
    case 'javascript':
      return {
        fileName: 'index.js',
        content: `function fibonacci(n) {\n  const seq = [0, 1];\n  for (let i = 2; i < n; i++) {\n    seq.push(seq[i - 1] + seq[i - 2]);\n  }\n  return seq.slice(0, n);\n}\n\nconsole.log("Fibonacci(8):", fibonacci(8));\n`,
      };
    case 'c':
      return {
        fileName: 'main.c',
        content: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello from C11 isolated sandbox!\\n");\n    return 0;\n}\n`,
      };
    case 'cpp':
      return {
        fileName: 'main.cpp',
        content: `#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> nums = {2, 4, 6, 8};\n    int sum = 0;\n    for (int n : nums) sum += n;\n    std::cout << "Sum: " << sum << std::endl;\n    return 0;\n}\n`,
      };
    case 'java':
      return {
        fileName: 'Main.java',
        content: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java!");\n        for (int i = 1; i <= 5; i++) {\n            System.out.println("Step " + i + " squared = " + (i * i));\n        }\n    }\n}\n`,
      };
    case 'html':
      return {
        fileName: 'index.html',
        content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <style>\n    body { font-family: system-ui, sans-serif; padding: 2rem; background: #0f172a; color: #f8fafc; }\n    .card { max-width: 420px; padding: 1.5rem; border-radius: 12px; background: #1e293b; border: 1px solid #334155; }\n    button { background: #4f46e5; color: #fff; border: none; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <h2>Interactive Web Sandbox</h2>\n    <p>Edit HTML, CSS, and JavaScript live.</p>\n    <button onclick="console.log('Button clicked at ' + new Date().toLocaleTimeString())">Test Event</button>\n  </div>\n</body>\n</html>\n`,
      };
    case 'css':
      return {
        fileName: 'styles.css',
        content: `body {\n  font-family: system-ui, sans-serif;\n  background: #f8fafc;\n  color: #0f172a;\n  padding: 2rem;\n}\n.card {\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  border-radius: 12px;\n  padding: 1.5rem;\n  max-width: 420px;\n}\n.btn {\n  background: #4f46e5;\n  color: #ffffff;\n  border: none;\n  padding: 0.6rem 1.2rem;\n  border-radius: 8px;\n}\n`,
      };
  }
}

export async function createProject(params: {
  uid: string;
  name: string;
  description: string;
  language: EditorLanguage;
  initialFiles?: Array<{ path: string; name: string; language: ProjectFile['language']; content: string }>;
}): Promise<{ projectId: string }> {
  const projectId = makeId('proj');
  const projectPath = `users/${params.uid}/projects/${projectId}`;
  try {
    const batch = writeBatch(db);
    const projectRef = doc(db, 'users', params.uid, 'projects', projectId);
    batch.set(projectRef, {
      ownerId: params.uid,
      name: params.name.trim().slice(0, 100),
      description: params.description.trim().slice(0, 400),
      language: params.language,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastOpenedAt: serverTimestamp(),
    });

    const starter = getDefaultStarterForLanguage(params.language);
    const filesToCreate =
      params.initialFiles && params.initialFiles.length > 0
        ? params.initialFiles
        : [
            {
              path: starter.fileName,
              name: starter.fileName,
              language: params.language,
              content: starter.content,
            },
          ];

    for (const f of filesToCreate) {
      const fileId = makeId('file');
      const fileRef = doc(db, 'users', params.uid, 'projects', projectId, 'files', fileId);
      batch.set(fileRef, {
        ownerId: params.uid,
        projectId,
        path: f.path.slice(0, 160),
        name: f.name.slice(0, 80),
        language: f.language,
        content: f.content.slice(0, 200000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    await logActivity({
      uid: params.uid,
      type: 'project',
      title: `Created project ${params.name.trim().slice(0, 80)}`,
      detail: `${params.language.toUpperCase()} workspace`,
    });
    return { projectId };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, projectPath);
  }
}

export async function renameProject(
  uid: string,
  projectId: string,
  name: string,
  description: string
): Promise<void> {
  const path = `users/${uid}/projects/${projectId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      name: name.trim().slice(0, 100),
      description: description.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function touchProjectOpened(uid: string, projectId: string): Promise<void> {
  const path = `users/${uid}/projects/${projectId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
      lastOpenedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteProject(uid: string, projectId: string): Promise<void> {
  const path = `users/${uid}/projects/${projectId}`;
  try {
    const filesSnap = await getDocs(
      query(collection(db, 'users', uid, 'projects', projectId, 'files'), where('ownerId', '==', uid))
    );
    const batch = writeBatch(db);
    filesSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'projects', projectId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeProjectFiles(
  uid: string,
  projectId: string,
  onData: (files: ProjectFile[]) => void
): () => void {
  const colPath = `users/${uid}/projects/${projectId}/files`;
  const q = query(
    collection(db, 'users', uid, 'projects', projectId, 'files'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const files: ProjectFile[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          projectId: data.projectId,
          path: data.path,
          name: data.name,
          language: data.language,
          content: data.content,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      files.sort((a, b) => a.path.localeCompare(b.path));
      onData(files);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export async function createProjectFile(params: {
  uid: string;
  projectId: string;
  path: string;
  language: ProjectFile['language'];
  content?: string;
}): Promise<string> {
  const fileId = makeId('file');
  const cleanPath = params.path.trim().replace(/^\/+/, '').slice(0, 160);
  const name = cleanPath.split('/').pop() || cleanPath;
  const docPath = `users/${params.uid}/projects/${params.projectId}/files/${fileId}`;
  try {
    await setDoc(doc(db, 'users', params.uid, 'projects', params.projectId, 'files', fileId), {
      ownerId: params.uid,
      projectId: params.projectId,
      path: cleanPath,
      name: name.slice(0, 80),
      language: params.language,
      content: (params.content ?? '').slice(0, 200000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return fileId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function saveProjectFile(params: {
  uid: string;
  projectId: string;
  fileId: string;
  content: string;
  path?: string;
  language?: ProjectFile['language'];
}): Promise<void> {
  const docPath = `users/${params.uid}/projects/${params.projectId}/files/${params.fileId}`;
  try {
    const updates: Record<string, unknown> = {
      content: params.content.slice(0, 200000),
      updatedAt: serverTimestamp(),
    };
    if (params.path) {
      const cleanPath = params.path.trim().replace(/^\/+/, '').slice(0, 160);
      updates.path = cleanPath;
      updates.name = (cleanPath.split('/').pop() || cleanPath).slice(0, 80);
    }
    if (params.language) {
      updates.language = params.language;
    }
    await updateDoc(
      doc(db, 'users', params.uid, 'projects', params.projectId, 'files', params.fileId),
      updates
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

export async function deleteProjectFile(
  uid: string,
  projectId: string,
  fileId: string
): Promise<void> {
  const docPath = `users/${uid}/projects/${projectId}/files/${fileId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'projects', projectId, 'files', fileId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}

export function subscribeChatSessions(
  uid: string,
  onData: (sessions: ChatSession[]) => void
): () => void {
  const colPath = `users/${uid}/chatSessions`;
  const q = query(collection(db, 'users', uid, 'chatSessions'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatSession[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          title: data.title,
          mode: data.mode,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      list.sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export async function createChatSession(
  uid: string,
  title: string,
  mode: ChatSession['mode'] = 'general'
): Promise<string> {
  const sessionId = makeId('chat');
  const docPath = `users/${uid}/chatSessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'chatSessions', sessionId), {
      ownerId: uid,
      title: title.trim().slice(0, 140) || 'New conversation',
      mode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return sessionId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function deleteChatSession(uid: string, sessionId: string): Promise<void> {
  const docPath = `users/${uid}/chatSessions/${sessionId}`;
  try {
    const msgsSnap = await getDocs(
      query(collection(db, 'users', uid, 'chatSessions', sessionId, 'messages'), where('ownerId', '==', uid))
    );
    const batch = writeBatch(db);
    msgsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'chatSessions', sessionId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}

export function subscribeChatMessages(
  uid: string,
  sessionId: string,
  onData: (messages: ChatMessage[]) => void
): () => void {
  const colPath = `users/${uid}/chatSessions/${sessionId}/messages`;
  const q = query(
    collection(db, 'users', uid, 'chatSessions', sessionId, 'messages'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          sessionId: data.sessionId,
          role: data.role,
          content: data.content,
          createdAt: toDate(data.createdAt),
        };
      });
      list.sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export async function addChatMessage(params: {
  uid: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
}): Promise<void> {
  const msgId = makeId('msg');
  const docPath = `users/${params.uid}/chatSessions/${params.sessionId}/messages/${msgId}`;
  try {
    await setDoc(
      doc(db, 'users', params.uid, 'chatSessions', params.sessionId, 'messages', msgId),
      {
        ownerId: params.uid,
        sessionId: params.sessionId,
        role: params.role,
        content: params.content.slice(0, 32000),
        createdAt: serverTimestamp(),
      }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export function subscribeProgress(
  uid: string,
  onData: (progressMap: Record<string, UserProgress>) => void
): () => void {
  const colPath = `users/${uid}/progress`;
  const q = query(collection(db, 'users', uid, 'progress'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, UserProgress> = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        map[d.id] = {
          id: d.id,
          ownerId: data.ownerId,
          courseId: data.courseId,
          completedLessonIds: Array.isArray(data.completedLessonIds) ? data.completedLessonIds : [],
          quizCorrectCount: data.quizCorrectCount || 0,
          quizTotalCount: data.quizTotalCount || 0,
          updatedAt: toDate(data.updatedAt),
        };
      });
      onData(map);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export async function saveCourseProgress(params: {
  uid: string;
  courseId: CodeLanguage;
  completedLessonIds: string[];
  quizCorrectCount: number;
  quizTotalCount: number;
  activityTitle?: string;
}): Promise<void> {
  const docPath = `users/${params.uid}/progress/${params.courseId}`;
  const ref = doc(db, 'users', params.uid, 'progress', params.courseId);
  try {
    const snap = await getDoc(ref);
    const payload = {
      ownerId: params.uid,
      courseId: params.courseId,
      completedLessonIds: params.completedLessonIds.slice(0, 50),
      quizCorrectCount: Math.max(0, Math.min(200, params.quizCorrectCount)),
      quizTotalCount: Math.max(0, Math.min(200, params.quizTotalCount)),
      updatedAt: serverTimestamp(),
    };
    if (!snap.exists()) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, {
        completedLessonIds: payload.completedLessonIds,
        quizCorrectCount: payload.quizCorrectCount,
        quizTotalCount: payload.quizTotalCount,
        updatedAt: serverTimestamp(),
      });
    }
    if (params.activityTitle) {
      await logActivity({
        uid: params.uid,
        type: 'lesson',
        title: params.activityTitle,
        detail: `${params.courseId.toUpperCase()} course`,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export function subscribeSubmissions(
  uid: string,
  onData: (submissions: ProblemSubmission[]) => void
): () => void {
  const colPath = `users/${uid}/submissions`;
  const q = query(collection(db, 'users', uid, 'submissions'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list: ProblemSubmission[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          problemId: data.problemId,
          language: data.language,
          code: data.code,
          status: data.status,
          passedCount: data.passedCount,
          totalCount: data.totalCount,
          runtimeMs: data.runtimeMs,
          createdAt: toDate(data.createdAt),
        };
      });
      list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export async function saveSubmission(params: {
  uid: string;
  problemId: string;
  problemTitle: string;
  language: ProblemSubmission['language'];
  code: string;
  status: ProblemSubmission['status'];
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
}): Promise<void> {
  const subId = makeId('sub');
  const docPath = `users/${params.uid}/submissions/${subId}`;
  try {
    await setDoc(doc(db, 'users', params.uid, 'submissions', subId), {
      ownerId: params.uid,
      problemId: params.problemId,
      language: params.language,
      code: params.code.slice(0, 64000),
      status: params.status,
      passedCount: params.passedCount,
      totalCount: params.totalCount,
      runtimeMs: Math.max(0, Math.min(60000, Math.round(params.runtimeMs))),
      createdAt: serverTimestamp(),
    });
    await logActivity({
      uid: params.uid,
      type: 'practice',
      title: `${params.status}: ${params.problemTitle}`,
      detail: `${params.passedCount}/${params.totalCount} tests · ${params.language}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export function subscribeActivities(
  uid: string,
  onData: (activities: UserActivity[]) => void
): () => void {
  const colPath = `users/${uid}/activities`;
  const q = query(collection(db, 'users', uid, 'activities'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list: UserActivity[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          type: data.type,
          title: data.title,
          detail: data.detail || '',
          createdAt: toDate(data.createdAt),
        };
      });
      list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      onData(list.slice(0, 20));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colPath)
  );
}

export async function logActivity(params: {
  uid: string;
  type: UserActivity['type'];
  title: string;
  detail: string;
}): Promise<void> {
  const actId = makeId('act');
  const docPath = `users/${params.uid}/activities/${actId}`;
  try {
    await setDoc(doc(db, 'users', params.uid, 'activities', actId), {
      ownerId: params.uid,
      type: params.type,
      title: params.title.slice(0, 140),
      detail: params.detail.slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}
