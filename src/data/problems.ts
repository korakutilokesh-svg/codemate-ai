import type { PracticeProblem } from '../types';
import { PART1_PROBLEMS } from './problemBank/part1';
import { PART2_PROBLEMS } from './problemBank/part2';
import { PART3_PROBLEMS } from './problemBank/part3';

export const PRACTICE_CONCEPTS = [
  'Arrays & Loops',
  'Strings & Two Pointers',
  'Hash Maps & Frequency',
  'Math & Number Theory',
  'Sorting & Binary Search',
  'Stacks & Queues',
  'Sliding Window & Recursion',
  'Dynamic Programming',
  'Matrix & Grid Algorithms',
  'Bit Manipulation & Greedy',
] as const;

const RESERVED_IDENTIFIERS = new Set([
  'def', 'class', 'return', 'import', 'from', 'if', 'elif', 'else', 'for', 'while',
  'in', 'is', 'and', 'or', 'not', 'break', 'continue', 'pass', 'global', 'nonlocal',
  'lambda', 'yield', 'async', 'await', 'try', 'except', 'finally', 'raise', 'with',
  'as', 'assert', 'del', 'true', 'false', 'none', 'null', 'undefined', 'void', 'int',
  'char', 'float', 'double', 'long', 'short', 'bool', 'auto', 'const', 'let', 'var',
  'function', 'new', 'delete', 'switch', 'case', 'default', 'struct', 'enum', 'union',
  'typedef', 'static', 'extern', 'register', 'volatile', 'sizeof', 'signed', 'unsigned',
]);

function extractIdentifierWords(title: string): string[] {
  const words = title
    .replace(/[^a-zA-Z0-9\s]+/g, ' ')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return words.length > 0 ? words : ['solution'];
}

export function getProblemFunctionName(
  problem: Pick<PracticeProblem, 'id' | 'title'>,
  language: 'python' | 'javascript' | 'cpp' | 'c'
): string {
  const words = extractIdentifierWords(problem.title);

  if (language === 'python' || language === 'c') {
    let snake = words.join('_');
    if (/^[0-9]/.test(snake) || RESERVED_IDENTIFIERS.has(snake)) {
      snake = `fn_${snake}`;
    }
    return snake;
  }

  let camel =
    words[0] +
    words
      .slice(1)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('');
  if (/^[0-9]/.test(camel) || RESERVED_IDENTIFIERS.has(camel)) {
    camel = `fn${camel.charAt(0).toUpperCase()}${camel.slice(1)}`;
  }
  return camel;
}

export function getProblemFunctionStub(
  problem: Pick<PracticeProblem, 'id' | 'title'>,
  language: 'python' | 'javascript' | 'cpp' | 'c'
): string {
  const fnName = getProblemFunctionName(problem, language);
  switch (language) {
    case 'python':
      return `def ${fnName}():\n    \n`;
    case 'javascript':
      return `function ${fnName}() {\n    \n}\n`;
    case 'cpp':
      return `void ${fnName}() {\n    \n}\n`;
    case 'c':
      return `void ${fnName}(void) {\n    \n}\n`;
  }
}

export const PRACTICE_PROBLEMS: PracticeProblem[] = [
  ...PART1_PROBLEMS,
  ...PART2_PROBLEMS,
  ...PART3_PROBLEMS,
];
