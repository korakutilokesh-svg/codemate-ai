import { spawn } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

export interface SandboxExecutionRequest {
  language: 'python' | 'c' | 'cpp' | 'javascript';
  code: string;
  stdin?: string;
}

export interface SandboxExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  runtimeMs: number;
  timedOut: boolean;
}

const MAX_OUTPUT_BYTES = 64 * 1024;
const EXECUTION_TIMEOUT_MS = 4000;
const COMPILE_TIMEOUT_MS = 8000;

function runIsolatedProcess(
  command: string,
  args: string[],
  cwd: string,
  stdinData: string,
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; exitCode: number; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      env: {
        PATH: '/usr/local/bin:/usr/bin:/bin',
        LANG: 'C.UTF-8',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: false,
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += chunk.toString('utf8').slice(0, MAX_OUTPUT_BYTES - stdout.length);
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += chunk.toString('utf8').slice(0, MAX_OUTPUT_BYTES - stderr.length);
      }
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: stderr || err.message,
        exitCode: 1,
        timedOut,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: timedOut
          ? `${stderr}\nExecution timed out after ${timeoutMs / 1000}s.`
          : stderr,
        exitCode: typeof code === 'number' ? code : 1,
        timedOut,
      });
    });

    if (stdinData) {
      child.stdin.write(stdinData);
    }
    child.stdin.end();
  });
}

export async function executeInIsolatedSandbox(
  req: SandboxExecutionRequest
): Promise<SandboxExecutionResult> {
  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codemate-sandbox-'));
  const startedAt = Date.now();

  try {
    if (req.language === 'python') {
      const filePath = path.join(sandboxDir, 'main.py');
      await fs.writeFile(filePath, req.code, 'utf8');
      const result = await runIsolatedProcess(
        'python3',
        ['-I', filePath],
        sandboxDir,
        req.stdin || '',
        EXECUTION_TIMEOUT_MS
      );
      return {
        ...result,
        runtimeMs: Date.now() - startedAt,
      };
    }

    if (req.language === 'javascript') {
      const filePath = path.join(sandboxDir, 'main.mjs');
      await fs.writeFile(filePath, req.code, 'utf8');
      const result = await runIsolatedProcess(
        'node',
        ['--disallow-code-generation-from-strings', filePath],
        sandboxDir,
        req.stdin || '',
        EXECUTION_TIMEOUT_MS
      );
      return {
        ...result,
        runtimeMs: Date.now() - startedAt,
      };
    }

    if (req.language === 'c' || req.language === 'cpp') {
      const sourceFile = path.join(sandboxDir, req.language === 'c' ? 'main.c' : 'main.cpp');
      const binaryFile = path.join(sandboxDir, 'program');
      await fs.writeFile(sourceFile, req.code, 'utf8');

      const compiler = req.language === 'c' ? 'gcc' : 'g++';
      const compileArgs =
        req.language === 'c'
          ? ['-O1', '-std=c11', sourceFile, '-o', binaryFile, '-lm']
          : ['-O1', '-std=c++17', sourceFile, '-o', binaryFile];

      const compileRes = await runIsolatedProcess(
        compiler,
        compileArgs,
        sandboxDir,
        '',
        COMPILE_TIMEOUT_MS
      );

      if (compileRes.exitCode !== 0) {
        return {
          stdout: '',
          stderr: compileRes.stderr || 'Compilation failed.',
          exitCode: compileRes.exitCode,
          runtimeMs: Date.now() - startedAt,
          timedOut: compileRes.timedOut,
        };
      }

      const runRes = await runIsolatedProcess(
        binaryFile,
        [],
        sandboxDir,
        req.stdin || '',
        EXECUTION_TIMEOUT_MS
      );

      return {
        ...runRes,
        runtimeMs: Date.now() - startedAt,
      };
    }

    return {
      stdout: '',
      stderr: `Unsupported sandbox language: ${req.language}`,
      exitCode: 1,
      runtimeMs: Date.now() - startedAt,
      timedOut: false,
    };
  } finally {
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }
}
