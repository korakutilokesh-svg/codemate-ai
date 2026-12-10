export type NavView =
  | 'home'
  | 'dashboard'
  | 'assistant'
  | 'editor'
  | 'explainer'
  | 'projects'
  | 'learn'
  | 'practice';

export type CodeLanguage =
  | 'python'
  | 'javascript'
  | 'c'
  | 'cpp'
  | 'java'
  | 'html'
  | 'css'
  | 'sql';

export type EditorLanguage = 'python' | 'javascript' | 'c' | 'cpp' | 'java' | 'html' | 'css';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferredLanguage?: CodeLanguage;
}

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  language: EditorLanguage;
  createdAt?: Date;
  updatedAt?: Date;
  lastOpenedAt?: Date;
}

export interface ProjectFile {
  id: string;
  ownerId: string;
  projectId: string;
  path: string;
  name: string;
  language: EditorLanguage | 'markdown' | 'json';
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ChatSession {
  id: string;
  ownerId: string;
  title: string;
  mode: 'general' | 'explain' | 'debug' | 'generate' | 'optimize';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ChatMessage {
  id: string;
  ownerId: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: Date;
}

export interface UserProgress {
  id: string;
  ownerId: string;
  courseId: string;
  completedLessonIds: string[];
  quizCorrectCount: number;
  quizTotalCount: number;
  updatedAt?: Date;
}

export interface ProblemSubmission {
  id: string;
  ownerId: string;
  problemId: string;
  language: 'python' | 'javascript' | 'c' | 'cpp' | 'java';
  code: string;
  status: 'Passed' | 'Failed' | 'Error';
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  createdAt?: Date;
}

export interface UserActivity {
  id: string;
  ownerId: string;
  type: 'project' | 'practice' | 'lesson' | 'ai';
  title: string;
  detail: string;
  createdAt?: Date;
}

export interface ExecutionOutput {
  stdout: string;
  stderr: string;
  exitCode: number;
  runtimeMs: number;
  timedOut?: boolean;
  htmlPreview?: string;
  sqlTables?: Array<{
    columns: string[];
    values: Array<Array<string | number | null>>;
  }>;
}

export interface ExplainResult {
  summary: string;
  lineByLine: Array<{
    lineNumber: number;
    codeSnippet: string;
    explanation: string;
  }>;
  errorsAndDebugging: Array<{
    severity: string;
    title: string;
    explanation: string;
    fix: string;
  }>;
  timeComplexity: {
    notation: string;
    explanation: string;
  };
  spaceComplexity: {
    notation: string;
    explanation: string;
  };
  improvedCode: {
    code: string;
    improvementsSummary: string;
  };
}

export interface LessonQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  concepts: string[];
  exampleTitle: string;
  exampleCode: string;
  exercisePrompt: string;
  exerciseStarter: string;
  exerciseHint: string;
  quiz: LessonQuizQuestion;
}

export interface Course {
  id: CodeLanguage;
  name: string;
  tagline: string;
  level: string;
  lessons: CourseLesson[];
}

export interface PracticeTestCase {
  label: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface PracticeProblem {
  id: string;
  title: string;
  concept: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  topic: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: Array<{
    input: string;
    output: string;
    explanation: string;
  }>;
  starterCode: Record<'python' | 'javascript' | 'cpp' | 'c', string>;
  testCases: PracticeTestCase[];
}
