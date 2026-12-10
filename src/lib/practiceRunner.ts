export type PracticeLanguage = 'python' | 'javascript' | 'cpp' | 'c';

/**
 * Wraps bare user function definitions (`def my_fn():`, `function myFn()`, `void myFn()`)
 * with an invocation harness at execution time so the editor stays strictly focused on the
 * problem-specific function definition without `if __name__ == "__main__"` or boilerplate.
 */
export function preparePracticeCodeForExecution(
  language: PracticeLanguage,
  code: string,
  fnName: string
): string {
  const trimmed = code.trim();
  if (!trimmed || !fnName) return code;

  const escaped = fnName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  if (language === 'python') {
    const hasFnDef = new RegExp(`^\\s*def\\s+${escaped}\\s*\\(`, 'm').test(code);
    const hasTopLevelInvoke =
      new RegExp(`^${escaped}\\s*\\(`, 'm').test(code) ||
      /^\s*if\s+__name__\s*==/m.test(code);

    if (hasFnDef && !hasTopLevelInvoke) {
      return `${code}\n\n__codemate_out = ${fnName}()\nif __codemate_out is not None:\n    print(__codemate_out)\n`;
    }
    return code;
  }

  if (language === 'javascript') {
    const hasFnDef = new RegExp(`^\\s*function\\s+${escaped}\\s*\\(`, 'm').test(code);
    const hasTopLevelInvoke = new RegExp(`^${escaped}\\s*\\(`, 'm').test(code);

    if (hasFnDef && !hasTopLevelInvoke) {
      return `${code}\n\nconst __codemateOut = ${fnName}();\nif (__codemateOut !== undefined) console.log(typeof __codemateOut === 'object' ? JSON.stringify(__codemateOut) : __codemateOut);\n`;
    }
    return code;
  }

  if (language === 'cpp') {
    const hasMain = /\bint\s+main\s*\(/.test(code);
    const hasFnDef = new RegExp(`\\b${escaped}\\s*\\(`).test(code);
    if (!hasMain && hasFnDef) {
      const headers: string[] = [];
      const standardHeaders = [
        '<iostream>',
        '<vector>',
        '<string>',
        '<algorithm>',
        '<cmath>',
        '<map>',
        '<set>',
        '<unordered_map>',
        '<unordered_set>',
        '<stack>',
        '<queue>',
        '<sstream>',
      ];
      for (const h of standardHeaders) {
        if (!code.includes(h)) headers.push(`#include ${h}`);
      }
      const usingStd = /using\s+namespace\s+std\s*;/.test(code) ? '' : 'using namespace std;\n';
      const prefix = `${headers.join('\n')}${headers.length ? '\n' : ''}${usingStd}`;
      return `${prefix}${code}\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    ${fnName}();\n    return 0;\n}\n`;
    }
    return code;
  }

  if (language === 'c') {
    const hasMain = /\bint\s+main\s*\(/.test(code);
    const hasFnDef = new RegExp(`\\b${escaped}\\s*\\(`).test(code);
    if (!hasMain && hasFnDef) {
      const headers: string[] = [];
      for (const h of ['<stdio.h>', '<stdlib.h>', '<string.h>', '<math.h>', '<ctype.h>']) {
        if (!code.includes(h)) headers.push(`#include ${h}`);
      }
      const prefix = `${headers.join('\n')}${headers.length ? '\n' : ''}`;
      return `${prefix}${code}\n\nint main(void) {\n    ${fnName}();\n    return 0;\n}\n`;
    }
    return code;
  }

  return code;
}
