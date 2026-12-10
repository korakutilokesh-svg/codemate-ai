# CodeMate AI

All-in-one AI-powered coding education and development workspace combining a Monaco online code editor, streaming Gemini AI coding mentor, line-by-line code explainer, multi-file project management, structured programming tutorials, and a graded coding practice arena.

## Features

- **Home & Workspace Shell**: Responsive dark and light theme support, clean sidebar navigation, and one-click Google Sign-In.
- **AI Coding Assistant**: Real-time streaming conversational assistant powered by Google Gemini (`@google/genai`), with mode presets (General, Explain, Generate, Debug, Optimize), persistent chat sessions, syntax-highlighted code blocks, Copy buttons, and direct **Open in Editor** export.
- **Online Code Editor**: VS Code-inspired Monaco Editor supporting Python, JavaScript, C, C++, Java, HTML, and CSS with stdin input, execution terminal, live sandboxed HTML/CSS preview, file download, and automatic cloud saves.
- **AI Code Explainer**: Structured code walkthrough returning a plain-language summary, line-by-line explanations, bug/debugging recommendations, Big-O time/space complexity, and improved code suggestions.
- **My Projects**: Create, rename, search, filter, and delete multi-file workspaces with nested file paths and automatic cloud synchronization.
- **Learn Programming**: Interactive curriculum for Python, JavaScript, C, C++, Java, HTML, CSS, and SQL (powered by in-browser SQLite WebAssembly) with runnable examples, practice exercises, check-in quizzes, and progress tracking.
- **Coding Practice**: Beginner, Intermediate, and Advanced algorithmic problems with multi-language starter code, visible and hidden test cases, runtime timing, and submission tracking.

## Architecture & Security

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, `@monaco-editor/react`, `sql.js` (WebAssembly SQLite), Firebase Auth & Firestore.
- **Backend**: Express + TypeScript (`server.ts`) with `express-rate-limit` protecting AI and sandbox routes, Firebase Admin ID token verification, and server-side Gemini API integration (`GEMINI_API_KEY` never exposed to the browser).
- **Isolated Execution**:
  - HTML/CSS execute inside `<iframe sandbox="allow-scripts">`
  - JavaScript and Java subset execute inside isolated browser Web Workers
  - SQL executes inside client-side `sql.js` WebAssembly
  - Python, C, and C++ execute inside ephemeral, scrubbed-environment child processes (`src/server/sandboxRunner.ts`) with strict execution timeouts and output size caps.

## Local Setup & Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Set `GEMINI_API_KEY` in your environment (or AI Studio **Settings > Secrets**).

3. **Run development server (port 3000)**:
   ```bash
   npm run dev
   ```

4. **Type-check & production build**:
   ```bash
   npm run lint
   npm run build
   npm start
   ```
