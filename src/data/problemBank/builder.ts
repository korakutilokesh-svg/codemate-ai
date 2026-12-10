import type { PracticeProblem } from '../../types';

export const EMPTY_STARTER = {
  python: '',
  javascript: '',
  cpp: '',
  c: '',
};

export interface ProblemSpec {
  id: string;
  title: string;
  concept: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  topic: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints?: string[];
  inputs: string[];
  solve: (input: string) => string;
  explain?: (input: string, output: string, index: number) => string;
}

export function buildProblem(spec: ProblemSpec): PracticeProblem {
  const outputs = spec.inputs.map((inp) => spec.solve(inp));
  const examples = spec.inputs.slice(0, 2).map((inp, idx) => ({
    input: inp,
    output: outputs[idx],
    explanation: spec.explain
      ? spec.explain(inp, outputs[idx], idx)
      : `For the given input, the computed output is ${outputs[idx]}.`,
  }));

  const testCases = spec.inputs.map((inp, idx) => ({
    label: idx < 2 ? `Sample ${idx + 1}` : `Hidden Case ${idx - 1}`,
    input: inp,
    expectedOutput: outputs[idx],
    isHidden: idx >= 2,
  }));

  return {
    id: spec.id,
    title: spec.title,
    concept: spec.concept,
    difficulty: spec.difficulty,
    topic: spec.topic,
    description: spec.description,
    inputFormat: spec.inputFormat,
    outputFormat: spec.outputFormat,
    constraints: spec.constraints ?? ['1 <= input size <= 50,000'],
    examples,
    starterCode: { ...EMPTY_STARTER },
    testCases,
  };
}

export function parseNums(line: string): number[] {
  const trimmed = line.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/).map(Number);
}

export function parseLines(input: string): string[] {
  return input.replace(/\r/g, '').split('\n');
}
