import type { PracticeProblem } from '../../types';
import { buildProblem, parseLines, parseNums, type ProblemSpec } from './builder';

function makeArrProblem(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (nums: number[]) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Arrays & Loops',
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat,
    inputs,
    solve: (raw) => solve(parseNums(raw)),
  });
}

function makeArrKProblem(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  inputFormat: string,
  outputFormat: string,
  inputs: string[],
  solve: (nums: number[], k: number) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Arrays & Loops',
    difficulty,
    topic,
    description,
    inputFormat,
    outputFormat,
    inputs,
    solve: (raw) => {
      const lines = parseLines(raw);
      return solve(parseNums(lines[0]), Number((lines[1] || '0').trim()));
    },
  });
}

function makeStrProblem(
  id: string,
  title: string,
  concept: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (s: string) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept,
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: input string.',
    outputFormat,
    inputs,
    solve: (raw) => solve(raw.replace(/\r/g, '').split('\n')[0] || ''),
  });
}

function makeTwoStrProblem(
  id: string,
  title: string,
  concept: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (a: string, b: string) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept,
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: first string.\nLine 2: second string.',
    outputFormat,
    inputs,
    solve: (raw) => {
      const [a = '', b = ''] = parseLines(raw);
      return solve(a, b);
    },
  });
}

// ============================================================================
// 1. ARRAYS & LOOPS (54 distinct problems)
// ============================================================================
const ARRAYS_PROBLEMS: PracticeProblem[] = [
  makeArrProblem(
    'arr-sum-max',
    'Array Sum & Maximum',
    'Beginner',
    'Traversal',
    'Given a space-separated list of integers, print two integers `sum max`: the total sum and the maximum value.',
    'Two space-separated integers `sum max`.',
    ['4 2 9 1 5', '-5 -2 -9', '42'],
    (a) => `${a.reduce((s, x) => s + x, 0)} ${Math.max(...a)}`
  ),
  makeArrProblem(
    'arr-min-max-diff',
    'Array Range Span (Max - Min)',
    'Beginner',
    'Min & Max',
    'Given space-separated integers, compute the difference between the maximum and minimum elements.',
    'Single integer max - min.',
    ['3 10 4 1 8', '-7 -2 -15 0', '5 5 5'],
    (a) => `${Math.max(...a) - Math.min(...a)}`
  ),
  makeArrProblem(
    'arr-even-odd-count',
    'Count Even and Odd Numbers',
    'Beginner',
    'Parity Counting',
    'Given space-separated integers, print `evenCount oddCount` separated by a space.',
    'Two integers `evenCount oddCount`.',
    ['1 2 3 4 5 6', '2 4 8 10', '-3 -1 0 7'],
    (a) => {
      const even = a.filter((x) => Math.abs(x) % 2 === 0).length;
      return `${even} ${a.length - even}`;
    }
  ),
  makeArrProblem(
    'arr-positive-negative-zero',
    'Count Positives, Negatives, and Zeroes',
    'Beginner',
    'Classification',
    'Given space-separated integers, print `pos neg zero` counts.',
    'Three space-separated integers.',
    ['-2 0 3 5 -1 0', '1 2 3', '-5 -4 -1'],
    (a) => {
      let p = 0, n = 0, z = 0;
      for (const x of a) x > 0 ? p++ : x < 0 ? n++ : z++;
      return `${p} ${n} ${z}`;
    }
  ),
  makeArrProblem(
    'arr-second-largest',
    'Second Largest Distinct Element',
    'Beginner',
    'Linear Scan',
    'Find the second largest distinct integer in the array, or print `-1` if fewer than 2 distinct values exist.',
    'Single integer or -1.',
    ['12 35 1 10 34 1', '7 7 7', '10 10 5 2'],
    (a) => {
      const uniq = Array.from(new Set(a)).sort((x, y) => y - x);
      return `${uniq.length >= 2 ? uniq[1] : -1}`;
    }
  ),
  makeArrProblem(
    'arr-second-smallest',
    'Second Smallest Distinct Element',
    'Beginner',
    'Linear Scan',
    'Find the second smallest distinct integer in the array, or print `-1` if fewer than 2 distinct values exist.',
    'Single integer or -1.',
    ['8 2 5 2 9 4', '3 3', '-10 -20 -5 0'],
    (a) => {
      const uniq = Array.from(new Set(a)).sort((x, y) => x - y);
      return `${uniq.length >= 2 ? uniq[1] : -1}`;
    }
  ),
  makeArrProblem(
    'arr-reverse-order',
    'Reverse Array Elements',
    'Beginner',
    'Two Pointers',
    'Print the given space-separated integers in reverse order.',
    'Space-separated reversed integers.',
    ['1 2 3 4 5', '10 20 30', '9'],
    (a) => [...a].reverse().join(' ')
  ),
  makeArrProblem(
    'arr-check-sorted-nondec',
    'Check Non-Decreasing Order',
    'Beginner',
    'Order Verification',
    'Print `YES` if the array is sorted in non-decreasing order (`a[i] <= a[i+1]`), otherwise `NO`.',
    '`YES` or `NO`.',
    ['1 2 2 5 9', '5 3 4 8', '10'],
    (a) => (a.every((v, i) => i === 0 || a[i - 1] <= v) ? 'YES' : 'NO')
  ),
  makeArrProblem(
    'arr-check-strictly-inc',
    'Check Strictly Increasing Array',
    'Beginner',
    'Order Verification',
    'Print `YES` if every element is strictly greater than the previous one, otherwise `NO`.',
    '`YES` or `NO`.',
    ['1 3 5 9', '1 2 2 3', '-5 -1 0 4'],
    (a) => (a.every((v, i) => i === 0 || a[i - 1] < v) ? 'YES' : 'NO')
  ),
  makeArrProblem(
    'arr-prefix-sums',
    'Running Prefix Sums',
    'Beginner',
    'Prefix Sums',
    'Compute the running prefix sums of the array and print them space-separated.',
    'Space-separated prefix sums.',
    ['1 2 3 4', '3 -1 4 -2', '10'],
    (a) => {
      let s = 0;
      return a.map((x) => (s += x)).join(' ');
    }
  ),
  makeArrProblem(
    'arr-suffix-sums',
    'Suffix Sums Array',
    'Beginner',
    'Suffix Sums',
    'For each index `i`, compute the sum of elements from index `i` to the end and print the resulting list.',
    'Space-separated suffix sums.',
    ['1 2 3 4', '5 -2 7', '8'],
    (a) => {
      const res = new Array<number>(a.length);
      let s = 0;
      for (let i = a.length - 1; i >= 0; i--) {
        s += a[i];
        res[i] = s;
      }
      return res.join(' ');
    }
  ),
  makeArrProblem(
    'arr-running-maximum',
    'Prefix Running Maximum',
    'Beginner',
    'Prefix Scan',
    'For each position `i`, print the maximum value among the first `i + 1` elements.',
    'Space-separated running maximums.',
    ['3 1 5 2 8 4', '-4 -1 -7 0', '6'],
    (a) => {
      let best = -Infinity;
      return a.map((x) => (best = Math.max(best, x))).join(' ');
    }
  ),
  makeArrProblem(
    'arr-count-above-average',
    'Count Elements Strictly Above Average',
    'Beginner',
    'Statistics',
    'Count how many elements in the array are strictly greater than the arithmetic mean of all elements.',
    'Single integer count.',
    ['1 2 3 4 5', '10 10 10', '2 8 10 20'],
    (a) => {
      const avg = a.reduce((s, x) => s + x, 0) / a.length;
      return `${a.filter((x) => x > avg).length}`;
    }
  ),
  makeArrProblem(
    'arr-sum-even-indices',
    'Sum at Even vs Odd Indices',
    'Beginner',
    'Index Traversal',
    'Print `evenIndexSum oddIndexSum` where indices are 0-based.',
    'Two space-separated integers.',
    ['10 20 30 40 50', '1 2 3 4', '7'],
    (a) => {
      let e = 0, o = 0;
      a.forEach((v, i) => (i % 2 === 0 ? (e += v) : (o += v)));
      return `${e} ${o}`;
    }
  ),
  makeArrProblem(
    'arr-swap-adjacent',
    'Swap Adjacent Pairs',
    'Beginner',
    'In-Place Swap',
    'Swap every pair of adjacent elements `(0,1), (2,3), ...`. If length is odd, leave the last element unchanged.',
    'Space-separated integers after swaps.',
    ['1 2 3 4 5', '10 20 30 40', '7'],
    (a) => {
      const b = [...a];
      for (let i = 0; i + 1 < b.length; i += 2) {
        [b[i], b[i + 1]] = [b[i + 1], b[i]];
      }
      return b.join(' ');
    }
  ),
  makeArrProblem(
    'arr-move-zeroes',
    'Move Zeroes to End',
    'Intermediate',
    'Two Pointers',
    'Move all `0` values to the end while preserving the relative order of all non-zero elements.',
    'Space-separated integers.',
    ['0 1 0 3 12', '0 0 5', '4 8 2'],
    (a) => [...a.filter((x) => x !== 0), ...a.filter((x) => x === 0)].join(' ')
  ),
  makeArrProblem(
    'arr-move-negatives-front',
    'Partition Negatives Before Non-Negatives',
    'Intermediate',
    'Stable Partition',
    'Reorder the array so all negative integers appear before non-negative integers while preserving relative order inside each group.',
    'Space-separated integers.',
    ['3 -1 0 -5 4 -2', '1 2 3', '-3 -1 -2'],
    (a) => [...a.filter((x) => x < 0), ...a.filter((x) => x >= 0)].join(' ')
  ),
  makeArrProblem(
    'arr-even-before-odd',
    'Stable Partition Even Before Odd',
    'Intermediate',
    'Stable Partition',
    'Move all even numbers before all odd numbers while preserving relative order inside each parity group.',
    'Space-separated integers.',
    ['3 2 4 1 5 8', '1 3 5', '2 4 6'],
    (a) => [...a.filter((x) => Math.abs(x) % 2 === 0), ...a.filter((x) => Math.abs(x) % 2 === 1)].join(' ')
  ),
  makeArrKProblem(
    'arr-rotate-right-k',
    'Rotate Array Right by K',
    'Intermediate',
    'Modular Indexing',
    'Given an array on line 1 and integer `k` on line 2, rotate elements right by `k` steps.',
    'Line 1: space-separated integers.\nLine 2: non-negative integer k.',
    'Space-separated rotated integers.',
    ['1 2 3 4 5 6 7\n3', '-1 -100 3 99\n2', '1 2 3\n5'],
    (a, k) => {
      const s = k % a.length;
      return s === 0 ? a.join(' ') : [...a.slice(-s), ...a.slice(0, a.length - s)].join(' ');
    }
  ),
  makeArrKProblem(
    'arr-rotate-left-k',
    'Rotate Array Left by K',
    'Intermediate',
    'Modular Indexing',
    'Given an array on line 1 and integer `k` on line 2, rotate elements left by `k` steps.',
    'Line 1: space-separated integers.\nLine 2: non-negative integer k.',
    'Space-separated rotated integers.',
    ['1 2 3 4 5\n2', '10 20 30\n4', '7 8\n0'],
    (a, k) => {
      const s = k % a.length;
      return [...a.slice(s), ...a.slice(0, s)].join(' ');
    }
  ),
  makeArrKProblem(
    'arr-count-greater-x',
    'Count Elements Strictly Greater Than X',
    'Beginner',
    'Threshold Filtering',
    'Given space-separated integers on line 1 and threshold `x` on line 2, print how many elements are strictly greater than `x`.',
    'Line 1: integers.\nLine 2: integer x.',
    'Single integer count.',
    ['2 7 4 9 1 8\n5', '1 2 3\n10', '-5 -1 0 3\n-2'],
    (a, x) => `${a.filter((v) => v > x).length}`
  ),
  makeArrKProblem(
    'arr-first-last-index',
    'First and Last Index of Target',
    'Beginner',
    'Linear Search',
    'Given integers on line 1 and target `x` on line 2, print `firstIdx lastIdx` (0-based), or `-1 -1` if absent.',
    'Line 1: integers.\nLine 2: target x.',
    'Two space-separated indices.',
    ['5 2 8 2 9 2\n2', '1 4 7\n3', '6 6 6\n6'],
    (a, x) => `${a.indexOf(x)} ${a.lastIndexOf(x)}`
  ),
  makeArrKProblem(
    'arr-remove-target',
    'Remove All Occurrences of X',
    'Beginner',
    'Array Filtering',
    'Remove all occurrences of integer `x` from the array and print remaining elements, or `EMPTY` if none remain.',
    'Line 1: integers.\nLine 2: integer x.',
    'Space-separated remaining integers or EMPTY.',
    ['3 2 2 3 4\n3', '5 5 5\n5', '1 2 3\n9'],
    (a, x) => {
      const rem = a.filter((v) => v !== x);
      return rem.length > 0 ? rem.join(' ') : 'EMPTY';
    }
  ),
  makeArrProblem(
    'arr-max-consecutive-ones',
    'Maximum Consecutive 1s',
    'Beginner',
    'Streak Counting',
    'Given a space-separated binary array of `0` and `1`, find the maximum number of consecutive `1`s.',
    'Single integer streak length.',
    ['1 1 0 1 1 1', '1 0 1 1 0 1', '0 0 0'],
    (a) => {
      let cur = 0, best = 0;
      for (const x of a) {
        cur = x === 1 ? cur + 1 : 0;
        best = Math.max(best, cur);
      }
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-longest-equal-run',
    'Longest Run of Equal Elements',
    'Beginner',
    'Run-Length Scan',
    'Find the length of the longest contiguous subarray consisting of identical values.',
    'Single integer length.',
    ['1 2 2 2 3 3 1', '5 5 5 5', '1 2 3 4'],
    (a) => {
      let cur = 1, best = 1;
      for (let i = 1; i < a.length; i++) {
        cur = a[i] === a[i - 1] ? cur + 1 : 1;
        best = Math.max(best, cur);
      }
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-equilibrium-index',
    'Equilibrium Index of Array',
    'Intermediate',
    'Prefix & Suffix Balance',
    'Find the first 0-based index `i` where the sum of elements strictly to its left equals the sum strictly to its right, or `-1` if none exists.',
    'Single integer index or -1.',
    ['1 7 3 6 5 6', '1 2 3', '2 1 -1'],
    (a) => {
      const total = a.reduce((s, x) => s + x, 0);
      let left = 0;
      for (let i = 0; i < a.length; i++) {
        if (left === total - left - a[i]) return `${i}`;
        left += a[i];
      }
      return '-1';
    }
  ),
  makeArrProblem(
    'arr-leaders',
    'Leaders in an Array',
    'Intermediate',
    'Right-to-Left Scan',
    'An element is a leader if it is strictly greater than all elements to its right (the rightmost element is always a leader). Print all leaders in left-to-right order.',
    'Space-separated leader elements.',
    ['16 17 4 3 5 2', '1 2 3 4', '10 5 2'],
    (a) => {
      const out: number[] = [];
      let maxR = -Infinity;
      for (let i = a.length - 1; i >= 0; i--) {
        if (a[i] > maxR) {
          out.push(a[i]);
          maxR = a[i];
        }
      }
      return out.reverse().join(' ');
    }
  ),
  makeArrProblem(
    'arr-missing-1-to-n',
    'Missing Number in 0..N',
    'Beginner',
    'Arithmetic Formula',
    'Given `n` distinct integers taken from `0, 1, ..., n`, find and print the single missing integer.',
    'Single missing integer.',
    ['3 0 1', '9 6 4 2 3 5 7 0 1', '0 1'],
    (a) => {
      const n = a.length;
      return `${(n * (n + 1)) / 2 - a.reduce((s, x) => s + x, 0)}`;
    }
  ),
  makeArrProblem(
    'arr-deduplicate-sorted',
    'Remove Duplicates From Sorted Array',
    'Beginner',
    'Two Pointers',
    'Given a sorted array, print the unique elements in ascending order separated by spaces.',
    'Space-separated unique integers.',
    ['1 1 2 2 3 4 4 5', '0 0 0', '-3 -1 -1 0 2 2'],
    (a) => Array.from(new Set(a)).join(' ')
  ),
  makeArrProblem(
    'arr-adjacent-max-diff',
    'Maximum Absolute Adjacent Difference',
    'Beginner',
    'Neighbor Scan',
    'Find the maximum absolute difference `|a[i] - a[i+1]|` between any two adjacent elements. Print `0` if length is 1.',
    'Single non-negative integer.',
    ['2 9 3 14 6', '5 5 5', '-4 6 -1'],
    (a) => {
      let best = 0;
      for (let i = 1; i < a.length; i++) best = Math.max(best, Math.abs(a[i] - a[i - 1]));
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-alternating-signs',
    'Check Alternating Sign Sequence',
    'Beginner',
    'Parity & Sign',
    'Given non-zero integers, print `YES` if positive and negative signs strictly alternate at every adjacent step, otherwise `NO`.',
    '`YES` or `NO`.',
    ['1 -2 3 -4 5', '-3 2 -1 -4', '7'],
    (a) => (a.every((v, i) => i === 0 || (v > 0) !== (a[i - 1] > 0)) ? 'YES' : 'NO')
  ),
  makeArrProblem(
    'arr-peak-index',
    'Find First Peak Element Index',
    'Intermediate',
    'Neighbor Comparison',
    'Print the first 0-based index `i` such that `a[i]` is not smaller than its neighbors (boundary ends compare against one neighbor).',
    '0-based peak index.',
    ['1 2 3 1', '1 2 1 3 5 6 4', '10 5 2'],
    (a) => {
      for (let i = 0; i < a.length; i++) {
        const l = i === 0 || a[i] >= a[i - 1];
        const r = i === a.length - 1 || a[i] >= a[i + 1];
        if (l && r) return `${i}`;
      }
      return '0';
    }
  ),
  makeArrProblem(
    'arr-product-except-self',
    'Product of Array Except Self',
    'Intermediate',
    'Prefix & Suffix Products',
    'For each index `i`, compute the product of all elements except `a[i]` without using division.',
    'Space-separated product integers.',
    ['1 2 3 4', '-1 1 0 -3 3', '2 5'],
    (a) => {
      const n = a.length;
      const res = new Array<number>(n).fill(1);
      let pre = 1;
      for (let i = 0; i < n; i++) {
        res[i] = pre;
        pre *= a[i];
      }
      let suf = 1;
      for (let i = n - 1; i >= 0; i--) {
        res[i] *= suf;
        suf *= a[i];
      }
      return res.map((x) => (Object.is(x, -0) ? 0 : x)).join(' ');
    }
  ),
  makeArrProblem(
    'arr-stock-single-profit',
    'Best Time to Buy & Sell Stock (One Trade)',
    'Beginner',
    'Prefix Minimum',
    'Given daily stock prices, find the maximum profit from one buy followed later by one sell. Print `0` if no profit is possible.',
    'Single non-negative integer profit.',
    ['7 1 5 3 6 4', '7 6 4 3 1', '2 10 1 8'],
    (a) => {
      let minP = Infinity, best = 0;
      for (const p of a) {
        minP = Math.min(minP, p);
        best = Math.max(best, p - minP);
      }
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-stock-multi-profit',
    'Best Time to Buy & Sell Stock (Unlimited Trades)',
    'Intermediate',
    'Incremental Profit',
    'Given daily stock prices, compute the maximum total profit allowing multiple non-overlapping buy/sell transactions.',
    'Single non-negative integer profit.',
    ['7 1 5 3 6 4', '1 2 3 4 5', '7 6 4 3 1'],
    (a) => {
      let profit = 0;
      for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1]) profit += a[i] - a[i - 1];
      return `${profit}`;
    }
  ),
  makeArrProblem(
    'arr-container-most-water',
    'Container With Most Water',
    'Intermediate',
    'Two Pointers',
    'Given non-negative bar heights, find two bars forming a container with the x-axis that holds the maximum amount of water `(j - i) * min(h[i], h[j])`.',
    'Single integer max area.',
    ['1 8 6 2 5 4 8 3 7', '1 1', '4 3 2 1 4'],
    (a) => {
      let l = 0, r = a.length - 1, best = 0;
      while (l < r) {
        best = Math.max(best, (r - l) * Math.min(a[l], a[r]));
        a[l] < a[r] ? l++ : r--;
      }
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-trapping-rain-water',
    'Trapping Rain Water',
    'Advanced',
    'Two Pointers',
    'Given non-negative elevation heights of unit-width bars, compute how much water can be trapped after raining.',
    'Single integer trapped units.',
    ['0 1 0 2 1 0 1 3 2 1 2 1', '4 2 0 3 2 5', '3 2 1'],
    (a) => {
      let l = 0, r = a.length - 1, lm = 0, rm = 0, water = 0;
      while (l < r) {
        if (a[l] <= a[r]) {
          lm = Math.max(lm, a[l]);
          water += lm - a[l++];
        } else {
          rm = Math.max(rm, a[r]);
          water += rm - a[r--];
        }
      }
      return `${water}`;
    }
  ),
  makeArrProblem(
    'arr-dutch-national-flag',
    'Sort 0s, 1s, and 2s (Dutch Flag)',
    'Intermediate',
    'Three-Way Partition',
    'Given an array containing only `0`, `1`, and `2`, sort it in-place in ascending order and print the result.',
    'Space-separated sorted integers.',
    ['2 0 2 1 1 0', '2 0 1', '1 2 0 0 2 1'],
    (a) => [...a].sort((x, y) => x - y).join(' ')
  ),
  makeArrProblem(
    'arr-wave-array',
    'Rearrange Into Wave Array',
    'Intermediate',
    'Sorting & Swapping',
    'Sort the array in ascending order, then swap adjacent pairs `(0,1), (2,3), ...` so `a[0] >= a[1] <= a[2] >= a[3]...`.',
    'Space-separated wave array.',
    ['1 2 3 4 5', '10 5 6 3 2 20 100 80', '4 9 1'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      for (let i = 0; i + 1 < s.length; i += 2) [s[i], s[i + 1]] = [s[i + 1], s[i]];
      return s.join(' ');
    }
  ),
  makeArrProblem(
    'arr-next-permutation',
    'Next Lexicographical Permutation',
    'Advanced',
    'Permutation Algorithm',
    'Given an array of integers, rearrange them into the next lexicographically greater permutation (or sorted ascending order if already at the largest).',
    'Space-separated integers.',
    ['1 2 3', '3 2 1', '1 1 5'],
    (a) => {
      const b = [...a];
      let i = b.length - 2;
      while (i >= 0 && b[i] >= b[i + 1]) i--;
      if (i >= 0) {
        let j = b.length - 1;
        while (b[j] <= b[i]) j--;
        [b[i], b[j]] = [b[j], b[i]];
      }
      let l = i + 1, r = b.length - 1;
      while (l < r) {
        [b[l], b[r]] = [b[r], b[l]];
        l++;
        r--;
      }
      return b.join(' ');
    }
  ),
  makeArrProblem(
    'arr-min-abs-pair-diff',
    'Minimum Absolute Difference Between Any Pair',
    'Intermediate',
    'Sorting & Scanning',
    'Given at least two integers, find the minimum absolute difference `|a[i] - a[j]|` across all distinct pairs `i != j`.',
    'Single non-negative integer.',
    ['4 2 1 3', '3 8 -10 23 19 -4 -14 27', '5 5 9'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      let best = Infinity;
      for (let i = 1; i < s.length; i++) best = Math.min(best, s[i] - s[i - 1]);
      return `${best}`;
    }
  ),
  makeArrKProblem(
    'arr-count-pairs-sum',
    'Count Pairs With Sum K',
    'Intermediate',
    'Pair Counting',
    'Given integers on line 1 and target `k` on line 2, count pairs `(i, j)` with `i < j` such that `a[i] + a[j] == k`.',
    'Line 1: integers.\nLine 2: target k.',
    'Single integer pair count.',
    ['1 5 7 -1 5\n6', '1 1 1 1\n2', '2 4 6\n15'],
    (a, k) => {
      let cnt = 0;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === k) cnt++;
      return `${cnt}`;
    }
  ),
  makeArrKProblem(
    'arr-count-pairs-diff',
    'Count Pairs With Difference K',
    'Intermediate',
    'Pair Counting',
    'Given integers on line 1 and non-negative `k` on line 2, count index pairs `i < j` where `|a[i] - a[j]| == k`.',
    'Line 1: integers.\nLine 2: integer k.',
    'Single integer count.',
    ['1 2 2 1\n1', '1 3\n3', '3 2 1 5 4\n2'],
    (a, k) => {
      let cnt = 0;
      for (let i = 0; i < a.length; i++) {
        for (let j = i + 1; j < a.length; j++) if (Math.abs(a[i] - a[j]) === k) cnt++;
      }
      return `${cnt}`;
    }
  ),
  makeArrProblem(
    'arr-squares-sorted',
    'Squares of a Sorted Array',
    'Beginner',
    'Two Pointers',
    'Given a sorted array (possibly with negatives), print the squares of each number in non-decreasing sorted order.',
    'Space-separated squared integers.',
    ['-4 -1 0 3 10', '-7 -3 2 3 11', '-5 -2 -1'],
    (a) => a.map((x) => x * x).sort((x, y) => x - y).join(' ')
  ),
  makeArrProblem(
    'arr-pivot-sum-balance',
    'Split Array Equal Left and Right Product Check',
    'Intermediate',
    'Prefix Scan',
    'Count how many split positions `0 <= i < n - 1` exist such that the prefix sum `0..i` is strictly greater than the suffix sum `i+1..n-1`.',
    'Single integer valid split count.',
    ['10 4 -8 7', '2 3 1 0', '5 5'],
    (a) => {
      const total = a.reduce((s, x) => s + x, 0);
      let left = 0, valid = 0;
      for (let i = 0; i < a.length - 1; i++) {
        left += a[i];
        if (left > total - left) valid++;
      }
      return `${valid}`;
    }
  ),
  makeArrProblem(
    'arr-max-triplet-product',
    'Maximum Product of Three Numbers',
    'Intermediate',
    'Extreme Values',
    'Given at least 3 integers, find the maximum product achievable by multiplying any three elements.',
    'Single integer maximum product.',
    ['1 2 3 4', '-10 -10 5 2', '-4 -3 -2 -1'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      const n = s.length;
      return `${Math.max(s[n - 1] * s[n - 2] * s[n - 3], s[0] * s[1] * s[n - 1])}`;
    }
  ),
  makeArrProblem(
    'arr-longest-mountain',
    'Longest Mountain Subarray',
    'Advanced',
    'State Scanning',
    'Find the length of the longest contiguous mountain (strictly increasing to a peak then strictly decreasing, minimum length 3). Print `0` if none exists.',
    'Single integer length.',
    ['2 1 4 7 3 2 5', '2 2 2', '0 1 2 3 4 5 4 3 2 1 0'],
    (a) => {
      let best = 0;
      for (let i = 1; i < a.length - 1; i++) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) {
          let l = i - 1, r = i + 1;
          while (l > 0 && a[l - 1] < a[l]) l--;
          while (r < a.length - 1 && a[r + 1] < a[r]) r++;
          best = Math.max(best, r - l + 1);
        }
      }
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-first-missing-positive',
    'Smallest Missing Positive Integer',
    'Advanced',
    'Cyclic Marking',
    'Given an unsorted integer array, find the smallest strictly positive integer (`>= 1`) missing from the array.',
    'Single positive integer.',
    ['3 4 -1 1', '1 2 0', '7 8 9 11 12'],
    (a) => {
      const s = new Set(a);
      let x = 1;
      while (s.has(x)) x++;
      return `${x}`;
    }
  ),
  makeArrProblem(
    'arr-max-distance-same',
    'Maximum Distance Between Same Elements',
    'Beginner',
    'Index Tracking',
    'Find the maximum index difference `j - i` for any value appearing at both `i` and `j`. Print `0` if all elements are unique.',
    'Single non-negative integer.',
    ['3 2 1 2 1 4 5 8 6 7 4 2', '1 2 3 4', '7 1 7'],
    (a) => {
      const first = new Map<number, number>();
      let best = 0;
      a.forEach((v, i) => {
        if (!first.has(v)) first.set(v, i);
        else best = Math.max(best, i - first.get(v)!);
      });
      return `${best}`;
    }
  ),
  makeArrProblem(
    'arr-monotonic-check',
    'Check Monotonic Array',
    'Beginner',
    'Order Check',
    'Print `YES` if the array is either entirely non-increasing or entirely non-decreasing, otherwise `NO`.',
    '`YES` or `NO`.',
    ['1 2 2 3', '6 5 4 4', '1 3 2'],
    (a) => {
      const inc = a.every((v, i) => i === 0 || a[i - 1] <= v);
      const dec = a.every((v, i) => i === 0 || a[i - 1] >= v);
      return inc || dec ? 'YES' : 'NO';
    }
  ),
  makeArrProblem(
    'arr-replace-greatest-right',
    'Replace With Greatest Element on Right',
    'Beginner',
    'Reverse Traversal',
    'Replace every element with the greatest element among the elements to its right, and replace the last element with `-1`.',
    'Space-separated integers.',
    ['17 18 5 4 6 1', '400', '5 4 3 2 1'],
    (a) => {
      const res = new Array<number>(a.length);
      let mx = -1;
      for (let i = a.length - 1; i >= 0; i--) {
        res[i] = mx;
        mx = Math.max(mx, a[i]);
      }
      return res.join(' ');
    }
  ),
  makeArrProblem(
    'arr-max-circular-subarray',
    'Maximum Circular Subarray Sum',
    'Advanced',
    'Kadane Variant',
    'Given a circular integer array, find the maximum possible non-empty subarray sum (subarrays may wrap from end to start).',
    'Single integer maximum sum.',
    ['5 -3 5', '1 -2 3 -2', '-3 -2 -3'],
    (a) => {
      let total = 0, curMax = 0, maxSum = a[0], curMin = 0, minSum = a[0];
      for (const x of a) {
        curMax = Math.max(curMax + x, x);
        maxSum = Math.max(maxSum, curMax);
        curMin = Math.min(curMin + x, x);
        minSum = Math.min(minSum, curMin);
        total += x;
      }
      return `${maxSum > 0 ? Math.max(maxSum, total - minSum) : maxSum}`;
    }
  ),
  makeArrProblem(
    'arr-candy-slope',
    'Minimum Candies by Neighbor Ratings',
    'Advanced',
    'Two-Pass Greedy',
    'Children stand in a line with integer ratings. Each gets at least 1 candy, and children with a higher rating than an adjacent neighbor get strictly more candies. Print the minimum total candies needed.',
    'Single integer total candies.',
    ['1 0 2', '1 2 2', '1 3 4 5 2'],
    (a) => {
      const c = new Array<number>(a.length).fill(1);
      for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1]) c[i] = c[i - 1] + 1;
      for (let i = a.length - 2; i >= 0; i--) if (a[i] > a[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
      return `${c.reduce((s, x) => s + x, 0)}`;
    }
  ),
  makeArrKProblem(
    'arr-subarray-sum-count',
    'Count Subarrays Summing to K',
    'Intermediate',
    'Prefix Sum Map',
    'Given integers on line 1 and target `k` on line 2, count the total number of contiguous subarrays whose sum equals `k`.',
    'Line 1: integers.\nLine 2: target integer k.',
    'Single integer count.',
    ['1 1 1\n2', '1 2 3\n3', '1 -1 0\n0'],
    (a, k) => {
      const map = new Map<number, number>([[0, 1]]);
      let sum = 0, ans = 0;
      for (const x of a) {
        sum += x;
        ans += map.get(sum - k) || 0;
        map.set(sum, (map.get(sum) || 0) + 1);
      }
      return `${ans}`;
    }
  ),
];

// ============================================================================
// 2. STRINGS & TWO POINTERS (54 distinct problems)
// ============================================================================
const STRINGS_PROBLEMS: PracticeProblem[] = [
  makeStrProblem('str-count-vowels', 'Vowel Counter', 'Strings & Two Pointers', 'Beginner', 'Character Scanning',
    'Count the total number of vowels (`a, e, i, o, u`, case-insensitive) in the input string.',
    'Single integer vowel count.', ['Programming', 'Education', 'rhythm'],
    (s) => `${(s.match(/[aeiou]/gi) || []).length}`
  ),
  makeStrProblem('str-count-consonants', 'Consonant Counter', 'Strings & Two Pointers', 'Beginner', 'Character Scanning',
    'Count the number of alphabetic consonant letters (excluding vowels, digits, spaces, and punctuation).',
    'Single integer consonant count.', ['Hello World!', 'AEIOU', 'CodeMate2026'],
    (s) => `${(s.match(/[b-df-hj-np-tv-z]/gi) || []).length}`
  ),
  makeStrProblem('str-reverse-string', 'Reverse String', 'Strings & Two Pointers', 'Beginner', 'Two Pointers',
    'Reverse the given string character by character and print the result.',
    'Reversed string.', ['CodeMate', 'racecar', 'hello world'],
    (s) => s.split('').reverse().join('')
  ),
  makeStrProblem('str-valid-palindrome', 'Alphanumeric Palindrome', 'Strings & Two Pointers', 'Beginner', 'Two Pointers',
    'Print `true` if the string is a palindrome ignoring case and non-alphanumeric characters, else `false`.',
    '`true` or `false`.', ['A man, a plan, a canal: Panama', 'race a car', 'z'],
    (s) => {
      const c = s.toLowerCase().replace(/[^a-z0-9]/g, '');
      return c === c.split('').reverse().join('') ? 'true' : 'false';
    }
  ),
  makeStrProblem('str-palindrome-one-delete', 'Valid Palindrome After At Most One Deletion', 'Strings & Two Pointers', 'Intermediate', 'Two Pointers',
    'Given a lowercase string, print `YES` if it can become a palindrome after deleting at most one character, otherwise `NO`.',
    '`YES` or `NO`.', ['abca', 'aba', 'abc'],
    (s) => {
      const isPal = (l: number, r: number) => {
        while (l < r) if (s[l++] !== s[r--]) return false;
        return true;
      };
      let l = 0, r = s.length - 1;
      while (l < r) {
        if (s[l] !== s[r]) return isPal(l + 1, r) || isPal(l, r - 1) ? 'YES' : 'NO';
        l++; r--;
      }
      return 'YES';
    }
  ),
  makeStrProblem('str-reverse-words-order', 'Reverse Word Order', 'Strings & Two Pointers', 'Intermediate', 'Token Parsing',
    'Reverse the order of words in a sentence and join them with a single space (trimming extra spaces).',
    'Reversed sentence.', ['the sky is blue', '  hello   world  ', 'codemate'],
    (s) => s.trim().split(/\s+/).reverse().join(' ')
  ),
  makeStrProblem('str-reverse-each-word', 'Reverse Each Word In-Place', 'Strings & Two Pointers', 'Beginner', 'Word Splitting',
    'Reverse the characters of every whitespace-separated word while keeping the original word order.',
    'Sentence with each word reversed.', ["Let's take CodeMate", 'God Ding', 'one'],
    (s) => s.trim().split(/\s+/).map((w) => w.split('').reverse().join('')).join(' ')
  ),
  makeStrProblem('str-count-words', 'Word Count in Sentence', 'Strings & Two Pointers', 'Beginner', 'Whitespace Parsing',
    'Count how many whitespace-separated words appear in the line.',
    'Single integer word count.', ['Learn Python and C++ today', '   spaced   out  ', 'single'],
    (s) => `${s.trim() ? s.trim().split(/\s+/).length : 0}`
  ),
  makeStrProblem('str-longest-word', 'Longest Word Length', 'Strings & Two Pointers', 'Beginner', 'Word Scanning',
    'Find and print the length of the longest space-separated word in the sentence.',
    'Single integer length.', ['The quick brown fox jumps', 'AI coding assistant', 'hi'],
    (s) => `${Math.max(...s.trim().split(/\s+/).map((w) => w.length))}`
  ),
  makeStrProblem('str-title-case', 'Convert Sentence to Title Case', 'Strings & Two Pointers', 'Beginner', 'Case Formatting',
    'Capitalize the first letter of each space-separated word and lowercase all remaining letters of each word.',
    'Title-cased sentence.', ['hELLO wORLD from codemate', 'cODE mATE ai', 'python'],
    (s) => s.trim().split(/\s+/).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')
  ),
  makeStrProblem('str-toggle-case', 'Toggle Upper and Lower Case', 'Strings & Two Pointers', 'Beginner', 'ASCII Conversion',
    'Flip every lowercase letter to uppercase and every uppercase letter to lowercase, leaving other characters unchanged.',
    'Case-toggled string.', ['CodeMate123', 'Hello World!', 'aBcDeF'],
    (s) => s.split('').map((c) => (c >= 'a' && c <= 'z' ? c.toUpperCase() : c >= 'A' && c <= 'Z' ? c.toLowerCase() : c)).join('')
  ),
  makeStrProblem('str-run-length-encode', 'Run-Length String Compression', 'Strings & Two Pointers', 'Intermediate', 'Grouping',
    'Compress consecutive repeating characters into `<char><count>` (e.g., `aaabbc` -> `a3b2c1`).',
    'Compressed string.', ['aaabbc', 'abcd', 'zzzzz'],
    (s) => {
      let out = '', i = 0;
      while (i < s.length) {
        let j = i;
        while (j < s.length && s[j] === s[i]) j++;
        out += `${s[i]}${j - i}`;
        i = j;
      }
      return out;
    }
  ),
  makeStrProblem('str-run-length-decode', 'Run-Length Decompression', 'Strings & Two Pointers', 'Intermediate', 'Parsing',
    'Expand a run-length encoded string like `a3b2c1` back to `aaabbc`.',
    'Decompressed string.', ['a3b2c1', 'x10y1', 'm4'],
    (s) => {
      let out = '', i = 0;
      while (i < s.length) {
        const ch = s[i++];
        let num = '';
        while (i < s.length && s[i] >= '0' && s[i] <= '9') num += s[i++];
        out += ch.repeat(Number(num));
      }
      return out;
    }
  ),
  makeStrProblem('str-remove-consecutive-dups', 'Deduplicate Consecutive Characters', 'Strings & Two Pointers', 'Beginner', 'Two Pointers',
    'Collapse runs of consecutive identical characters into a single character (e.g., `aabbba` -> `aba`).',
    'Collapsed string.', ['aabbba', 'hellooo', 'abcd'],
    (s) => s.split('').filter((c, i) => i === 0 || c !== s[i - 1]).join('')
  ),
  makeStrProblem('str-snake-to-camel', 'Convert snake_case to camelCase', 'Strings & Two Pointers', 'Beginner', 'Formatting',
    'Convert an underscore-separated `snake_case` identifier into `camelCase`.',
    'camelCase identifier.', ['user_first_name', 'max_subarray_sum', 'total'],
    (s) => s.split('_').map((p, i) => (i === 0 ? p.toLowerCase() : p[0].toUpperCase() + p.slice(1).toLowerCase())).join('')
  ),
  makeStrProblem('str-camel-to-snake', 'Convert camelCase to snake_case', 'Strings & Two Pointers', 'Beginner', 'Formatting',
    'Convert a `camelCase` identifier into lowercase `snake_case`.',
    'snake_case identifier.', ['userFirstName', 'maxSubarraySum', 'count'],
    (s) => s.replace(/([A-Z])/g, '_$1').toLowerCase()
  ),
  makeStrProblem('str-pangram-check', 'Check English Pangram', 'Strings & Two Pointers', 'Beginner', 'Alphabet Coverage',
    'Print `YES` if the string contains every English letter `a` through `z` (case-insensitive), otherwise `NO`.',
    '`YES` or `NO`.', ['The quick brown fox jumps over the lazy dog', 'Hello World', 'Pack my box with five dozen liquor jugs'],
    (s) => (new Set(s.toLowerCase().replace(/[^a-z]/g, '')).size === 26 ? 'YES' : 'NO')
  ),
  makeStrProblem('str-digits-sum', 'Sum of Digits Inside String', 'Strings & Two Pointers', 'Beginner', 'Digit Extraction',
    'Extract every individual digit character (`0`-`9`) from the string and print their sum.',
    'Single integer sum.', ['a1b2c3', 'abc', '99 bottles 1'],
    (s) => `${s.split('').reduce((acc, c) => (c >= '0' && c <= '9' ? acc + Number(c) : acc), 0)}`
  ),
  makeStrProblem('str-extract-integers-sum', 'Sum of Multi-Digit Numbers in String', 'Strings & Two Pointers', 'Intermediate', 'Token Parsing',
    'Find all contiguous multi-digit non-negative integers inside the string and print their total sum.',
    'Single integer sum.', ['a12b34c5', 'no numbers', '100cats and 25dogs'],
    (s) => `${(s.match(/\d+/g) || []).reduce((acc, n) => acc + Number(n), 0)}`
  ),
  makeStrProblem('str-reverse-vowels', 'Reverse Only Vowels in String', 'Strings & Two Pointers', 'Intermediate', 'Two Pointers',
    'Reverse only the vowels (`a,e,i,o,u`, case-insensitive) of the string while keeping all other characters in place.',
    'String with vowels reversed.', ['hello', 'leetcode', 'CodeMate'],
    (s) => {
      const vSet = new Set('aeiouAEIOU');
      const arr = s.split('');
      let l = 0, r = arr.length - 1;
      while (l < r) {
        while (l < r && !vSet.has(arr[l])) l++;
        while (l < r && !vSet.has(arr[r])) r--;
        [arr[l], arr[r]] = [arr[r], arr[l]];
        l++; r--;
      }
      return arr.join('');
    }
  ),
  makeStrProblem('str-reverse-only-letters', 'Reverse Only Letters', 'Strings & Two Pointers', 'Beginner', 'Two Pointers',
    'Reverse all English letters in the string while keeping digits and punctuation at their original indices.',
    'Modified string.', ['ab-cd', 'a-bC-dEf-ghIj', 'Test1ng-Leet=code-Q!'],
    (s) => {
      const isAlpha = (c: string) => /[a-zA-Z]/.test(c);
      const arr = s.split('');
      let l = 0, r = arr.length - 1;
      while (l < r) {
        while (l < r && !isAlpha(arr[l])) l++;
        while (l < r && !isAlpha(arr[r])) r--;
        [arr[l], arr[r]] = [arr[r], arr[l]];
        l++; r--;
      }
      return arr.join('');
    }
  ),
  makeStrProblem('str-caesar-cipher', 'Caesar Cipher Shift (+3)', 'Strings & Two Pointers', 'Beginner', 'Character Shifting',
    'Shift every lowercase letter forward by 3 positions wrapping around `z -> c` and uppercase similarly. Keep non-letters unchanged.',
    'Encrypted string.', ['xyz', 'Hello, World!', 'abc123'],
    (s) => s.replace(/[a-zA-Z]/g, (ch) => {
      const base = ch >= 'a' ? 97 : 65;
      return String.fromCharCode(((ch.charCodeAt(0) - base + 3) % 26) + base);
    })
  ),
  makeStrProblem('str-longest-palindromic-sub', 'Longest Palindromic Substring Length', 'Strings & Two Pointers', 'Intermediate', 'Expand Around Center',
    'Find the length of the longest contiguous palindromic substring inside the given string.',
    'Single integer length.', ['babad', 'cbbd', 'forgeeksskeegfor'],
    (s) => {
      let best = 1;
      const expand = (l: number, r: number) => {
        while (l >= 0 && r < s.length && s[l] === s[r]) {
          best = Math.max(best, r - l + 1);
          l--; r++;
        }
      };
      for (let i = 0; i < s.length; i++) {
        expand(i, i);
        expand(i, i + 1);
      }
      return `${best}`;
    }
  ),
  makeStrProblem('str-count-palindromic-subs', 'Count Palindromic Substrings', 'Strings & Two Pointers', 'Intermediate', 'Expand Around Center',
    'Count how many non-empty substrings in the given string are palindromes.',
    'Single integer count.', ['abc', 'aaa', 'abba'],
    (s) => {
      let cnt = 0;
      const expand = (l: number, r: number) => {
        while (l >= 0 && r < s.length && s[l] === s[r]) {
          cnt++; l--; r++;
        }
      };
      for (let i = 0; i < s.length; i++) {
        expand(i, i);
        expand(i, i + 1);
      }
      return `${cnt}`;
    }
  ),
  makeTwoStrProblem('str-is-subsequence', 'Check Subsequence', 'Strings & Two Pointers', 'Beginner', 'Two Pointers',
    'Print `true` if string `s` (line 1) is a subsequence of string `t` (line 2), otherwise `false`.',
    '`true` or `false`.', ['abc\nahbgdc', 'axc\nahbgdc', 'ace\nabcde'],
    (s, t) => {
      let i = 0;
      for (let j = 0; j < t.length && i < s.length; j++) if (s[i] === t[j]) i++;
      return i === s.length ? 'true' : 'false';
    }
  ),
  makeTwoStrProblem('str-string-rotation-check', 'Check String Rotation', 'Strings & Two Pointers', 'Beginner', 'Rotation Check',
    'Print `YES` if string 2 can be obtained by rotating string 1, otherwise `NO`.',
    '`YES` or `NO`.', ['abcde\ncdeab', 'abcde\nabced', 'waterbottle\nerbottlewat'],
    (a, b) => (a.length === b.length && (a + a).includes(b) ? 'YES' : 'NO')
  ),
  makeTwoStrProblem('str-find-first-substr', 'First Substring Occurrence Index', 'Strings & Two Pointers', 'Beginner', 'Pattern Matching',
    'Given `haystack` (line 1) and `needle` (line 2), print the 0-based index of the first occurrence of `needle`, or `-1`.',
    '0-based index or -1.', ['sadbutsad\nsad', 'leetcode\nleeto', 'mississippi\nissip'],
    (h, n) => `${h.indexOf(n)}`
  ),
  makeTwoStrProblem('str-count-pattern-occurrences', 'Count Non-Overlapping Substring Matches', 'Strings & Two Pointers', 'Beginner', 'Pattern Scanning',
    'Count how many non-overlapping times pattern `p` (line 2) occurs in text `s` (line 1).',
    'Integer match count.', ['abababa\naba', 'aaaaa\naa', 'hello\nxyz'],
    (s, p) => {
      let cnt = 0, idx = 0;
      while ((idx = s.indexOf(p, idx)) !== -1) {
        cnt++;
        idx += p.length;
      }
      return `${cnt}`;
    }
  ),
  makeTwoStrProblem('str-longest-common-prefix', 'Longest Common Prefix of Two Strings', 'Strings & Two Pointers', 'Beginner', 'Prefix Matching',
    'Given two strings on separate lines, print their longest common prefix (or `NONE` if they share no prefix).',
    'Common prefix or NONE.', ['flower\nflow', 'dog\nracecar', 'interview\ninternal'],
    (a, b) => {
      let i = 0;
      while (i < a.length && i < b.length && a[i] === b[i]) i++;
      return i > 0 ? a.slice(0, i) : 'NONE';
    }
  ),
  makeTwoStrProblem('str-merge-alternately', 'Merge Strings Alternately', 'Strings & Two Pointers', 'Beginner', 'Two Pointers',
    'Merge two strings by alternating characters starting with line 1, appending remaining characters from the longer string.',
    'Merged string.', ['abc\npqr', 'ab\npqrs', 'abcd\npq'],
    (a, b) => {
      let out = '';
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (i < a.length) out += a[i];
        if (i < b.length) out += b[i];
      }
      return out;
    }
  ),
  makeTwoStrProblem('str-backspace-compare', 'Backspace String Compare', 'Strings & Two Pointers', 'Intermediate', 'Two Pointers',
    'Given two strings where `#` acts as a backspace erasing the previous character, print `true` if both resolve to the same text, else `false`.',
    '`true` or `false`.', ['ab#c\nad#c', 'ab##\nc#d#', 'a#c\nb'],
    (a, b) => {
      const build = (s: string) => {
        const st: string[] = [];
        for (const ch of s) ch === '#' ? st.pop() : st.push(ch);
        return st.join('');
      };
      return build(a) === build(b) ? 'true' : 'false';
    }
  ),
  makeTwoStrProblem('str-gcd-of-strings', 'Greatest Common Divisor of Strings', 'Strings & Two Pointers', 'Intermediate', 'Pattern Periodicity',
    'Given two strings `s1` and `s2`, print the largest string `x` that divides both (`s = x + x + ...`), or `NONE`.',
    'GCD string or NONE.', ['ABCABC\nABC', 'ABABAB\nABAB', 'LEET\nCODE'],
    (a, b) => {
      if (a + b !== b + a) return 'NONE';
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
      return a.slice(0, gcd(a.length, b.length));
    }
  ),
  makeTwoStrProblem('str-add-binary', 'Binary String Addition', 'Strings & Two Pointers', 'Beginner', 'Two Pointers & Carry',
    'Given two binary strings on separate lines, print their sum as a binary string.',
    'Binary sum string.', ['11\n1', '1010\n1011', '0\n0'],
    (a, b) => (BigInt('0b' + a) + BigInt('0b' + b)).toString(2)
  ),
  makeTwoStrProblem('str-add-big-integers', 'Add Two Large Numeric Strings', 'Strings & Two Pointers', 'Intermediate', 'Digit-by-Digit Carry',
    'Given two non-negative integers as strings (possibly hundreds of digits long), print their exact decimal sum.',
    'Exact decimal sum string.', ['11\n123', '456\n77', '99999999999999999999\n1'],
    (a, b) => (BigInt(a) + BigInt(b)).toString()
  ),
  makeStrProblem('str-roman-to-int', 'Roman Numeral to Integer', 'Strings & Two Pointers', 'Intermediate', 'Symbol Mapping',
    'Convert a valid uppercase Roman numeral string into its integer value.',
    'Single integer value.', ['III', 'LVIII', 'MCMXCIV'],
    (s) => {
      const m: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      let ans = 0;
      for (let i = 0; i < s.length; i++) {
        ans += i + 1 < s.length && m[s[i]] < m[s[i + 1]] ? -m[s[i]] : m[s[i]];
      }
      return `${ans}`;
    }
  ),
  makeStrProblem('str-excel-column-number', 'Spreadsheet Column Title to Number', 'Strings & Two Pointers', 'Beginner', 'Base-26 Encoding',
    'Given an uppercase spreadsheet column title (`A` -> 1, `Z` -> 26, `AA` -> 27), print its column number.',
    'Positive integer.', ['A', 'AB', 'ZY'],
    (s) => {
      let n = 0;
      for (const ch of s) n = n * 26 + (ch.charCodeAt(0) - 64);
      return `${n}`;
    }
  ),
  makeStrProblem('str-integer-to-excel', 'Column Number to Spreadsheet Title', 'Strings & Two Pointers', 'Beginner', 'Base-26 Decoding',
    'Given a positive column number `n`, print its corresponding Excel column title (`1 -> A`, `28 -> AB`).',
    'Uppercase column title.', ['1', '28', '701'],
    (s) => {
      let n = Number(s.trim()), out = '';
      while (n > 0) {
        n--;
        out = String.fromCharCode(65 + (n % 26)) + out;
        n = Math.floor(n / 26);
      }
      return out;
    }
  ),
  makeStrProblem('str-count-and-say-next', 'Count and Say Next Term', 'Strings & Two Pointers', 'Intermediate', 'Run-Length Iteration',
    'Given a digit string representing a term in the Count-and-Say sequence, print the next term read aloud (e.g., `1211` -> `111221`).',
    'Next digit string.', ['1', '21', '1211'],
    (s) => {
      let out = '', i = 0;
      while (i < s.length) {
        let j = i;
        while (j < s.length && s[j] === s[i]) j++;
        out += `${j - i}${s[i]}`;
        i = j;
      }
      return out;
    }
  ),
  makeStrProblem('str-is-valid-ipv4', 'Validate IPv4 Address Format', 'Strings & Two Pointers', 'Intermediate', 'String Validation',
    'Print `VALID` if the input is a valid IPv4 address (four dot-separated decimals `0..255` with no leading zeros), else `INVALID`.',
    '`VALID` or `INVALID`.', ['192.168.1.1', '192.168.01.1', '256.1.1.1'],
    (s) => {
      const parts = s.split('.');
      if (parts.length !== 4) return 'INVALID';
      const ok = parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255);
      return ok ? 'VALID' : 'INVALID';
    }
  ),
  makeStrProblem('str-longest-prefix-suffix', 'Longest Proper Prefix Equal to Suffix', 'Strings & Two Pointers', 'Advanced', 'KMP Prefix Table',
    'Given a string `s`, print the length of the longest proper prefix (strictly shorter than `s`) that is also a suffix of `s`.',
    'Single integer length.', ['ababab', 'aaaa', 'abcd'],
    (s) => {
      const lps = new Array<number>(s.length).fill(0);
      for (let i = 1, len = 0; i < s.length;) {
        if (s[i] === s[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
      }
      return `${lps[s.length - 1]}`;
    }
  ),
  makeStrProblem('str-min-chars-palindrome-front', 'Minimum Characters Added at Front for Palindrome', 'Strings & Two Pointers', 'Advanced', 'Two Pointers / KMP',
    'Find the minimum number of characters that must be prepended to the start of the string to make it a palindrome.',
    'Single non-negative integer.', ['abc', 'aacecaaa', 'aba'],
    (s) => {
      const rev = s.split('').reverse().join('');
      const combo = `${s}#${rev}`;
      const lps = new Array<number>(combo.length).fill(0);
      for (let i = 1, len = 0; i < combo.length;) {
        if (combo[i] === combo[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
      }
      return `${s.length - lps[combo.length - 1]}`;
    }
  ),
  makeStrProblem('str-repeated-substring-pattern', 'Repeated Substring Pattern Check', 'Strings & Two Pointers', 'Intermediate', 'String Periodicity',
    'Print `YES` if the string can be constructed by repeating one of its proper substrings multiple times, else `NO`.',
    '`YES` or `NO`.', ['abab', 'aba', 'abcabcabcabc'],
    (s) => ((s + s).slice(1, -1).includes(s) ? 'YES' : 'NO')
  ),
  makeStrProblem('str-longest-valid-camel-split', 'Count Capitalized Words in CamelCase', 'Strings & Two Pointers', 'Beginner', 'Word Counting',
    'Given a camelCase string where the first word is lowercase and each subsequent word starts with an uppercase letter, print total word count.',
    'Integer word count.', ['saveChangesInTheEditor', 'one', 'helloWorldCode'],
    (s) => `${1 + (s.match(/[A-Z]/g) || []).length}`
  ),
  makeStrProblem('str-alternating-binary-flips', 'Minimum Flips for Alternating Binary String', 'Strings & Two Pointers', 'Intermediate', 'Pattern Distance',
    'Given a binary string of `0`s and `1`s, find the minimum number of character flips required to make all adjacent characters different (`0101...` or `1010...`).',
    'Single integer minimum flips.', ['0100', '10', '1111'],
    (s) => {
      let c0 = 0, c1 = 0;
      for (let i = 0; i < s.length; i++) {
        if (s[i] !== (i % 2 === 0 ? '0' : '1')) c0++;
        else c1++;
      }
      return `${Math.min(c0, c1)}`;
    }
  ),
  makeStrProblem('str-truncate-k-words', 'Keep First Word and Reverse Remaining', 'Strings & Two Pointers', 'Beginner', 'Word Manipulation',
    'Given space-separated words, keep the first word unchanged and reverse the character order of every subsequent word.',
    'Transformed space-separated words.', ['code practice makes perfect', 'single', 'hello world'],
    (s) => s.trim().split(/\s+/).map((w, i) => (i === 0 ? w : w.split('').reverse().join(''))).join(' ')
  ),
  makeStrProblem('str-sort-characters-ascii', 'Sort Characters Alphabetically', 'Strings & Two Pointers', 'Beginner', 'Character Sorting',
    'Sort all characters in the given string in ascending ASCII order and print the resulting string.',
    'Sorted string.', ['codemate', 'zyxwv', 'dbca'],
    (s) => s.split('').sort().join('')
  ),
  makeStrProblem('str-balanced-halves-vowels', 'Equal Vowels in Both Halves', 'Strings & Two Pointers', 'Beginner', 'Split & Count',
    'Given an even-length string, print `true` if the first half and second half contain the same number of vowels, else `false`.',
    '`true` or `false`.', ['book', 'textbook', 'AbCdEfGh'],
    (s) => {
      const countV = (sub: string) => (sub.match(/[aeiou]/gi) || []).length;
      const mid = s.length / 2;
      return countV(s.slice(0, mid)) === countV(s.slice(mid)) ? 'true' : 'false';
    }
  ),
  makeTwoStrProblem('str-compare-versions', 'Compare Dotted Version Numbers', 'Strings & Two Pointers', 'Intermediate', 'Version Parsing',
    'Compare two version strings `v1` and `v2` (e.g., `1.01` vs `1.001`). Print `1` if `v1 > v2`, `-1` if `v1 < v2`, or `0` if equal.',
    '`-1`, `0`, or `1`.', ['1.01\n1.001', '1.0\n1.0.0', '0.1\n1.1'],
    (a, b) => {
      const p1 = a.split('.').map(Number), p2 = b.split('.').map(Number);
      for (let i = 0; i < Math.max(p1.length, p2.length); i++) {
        const x = p1[i] || 0, y = p2[i] || 0;
        if (x > y) return '1';
        if (x < y) return '-1';
      }
      return '0';
    }
  ),
  makeTwoStrProblem('str-edit-distance-one', 'Check One Edit Away', 'Strings & Two Pointers', 'Intermediate', 'Two Pointers',
    'Print `YES` if two strings differ by at most 1 single-character insert, delete, or replace operation, else `NO`.',
    '`YES` or `NO`.', ['pale\nple', 'pales\npale', 'pale\nbake'],
    (a, b) => {
      if (Math.abs(a.length - b.length) > 1) return 'NO';
      if (a.length > b.length) [a, b] = [b, a];
      let i = 0, j = 0, diff = false;
      while (i < a.length && j < b.length) {
        if (a[i] !== b[j]) {
          if (diff) return 'NO';
          diff = true;
          if (a.length === b.length) i++;
        } else i++;
        j++;
      }
      return 'YES';
    }
  ),
  makeStrProblem('str-count-balanced-rl', 'Split String into Maximum Balanced LR Parts', 'Strings & Two Pointers', 'Beginner', 'Greedy Balance',
    'Given a balanced string of `L` and `R` characters, print the maximum number of non-empty balanced substrings it can be split into.',
    'Single integer count.', ['RLRRLLRLRL', 'RLRRRLLRLL', 'LLLLRRRR'],
    (s) => {
      let bal = 0, cnt = 0;
      for (const c of s) {
        bal += c === 'R' ? 1 : -1;
        if (bal === 0) cnt++;
      }
      return `${cnt}`;
    }
  ),
  makeStrProblem('str-multiply-digits-string', 'Multiply All Non-Zero Digits', 'Strings & Two Pointers', 'Beginner', 'Digit Processing',
    'Multiply all non-zero digit characters (`1`..`9`) in the string (print `0` if no non-zero digits exist).',
    'Integer product.', ['a2b3c4', '10502', 'no-digits'],
    (s) => {
      const ds = (s.match(/[1-9]/g) || []).map(Number);
      return ds.length === 0 ? '0' : `${ds.reduce((p, x) => p * x, 1)}`;
    }
  ),
  makeStrProblem('str-longest-substring-two-distinct', 'Longest Substring With At Most 2 Distinct Chars', 'Strings & Two Pointers', 'Advanced', 'Two Pointers',
    'Given a string, find the length of the longest contiguous substring that contains at most 2 distinct characters.',
    'Single integer length.', ['eceba', 'ccaabbb', 'abcdef'],
    (s) => {
      const map = new Map<string, number>();
      let l = 0, best = 0;
      for (let r = 0; r < s.length; r++) {
        map.set(s[r], (map.get(s[r]) || 0) + 1);
        while (map.size > 2) {
          const cnt = map.get(s[l])! - 1;
          cnt === 0 ? map.delete(s[l]) : map.set(s[l], cnt);
          l++;
        }
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    }
  ),
  makeTwoStrProblem('str-minimum-window-subsequence-len', 'Check Rotational Equality Ignoring Case', 'Strings & Two Pointers', 'Beginner', 'Case-Insensitive Rotation',
    'Print `YES` if string 2 is a case-insensitive cyclic rotation of string 1, else `NO`.',
    '`YES` or `NO`.', ['CodeMate\nmatecode', 'Python\nthonpy', 'Java\nAvaj'],
    (a, b) => {
      const x = a.toLowerCase(), y = b.toLowerCase();
      return x.length === y.length && (x + x).includes(y) ? 'YES' : 'NO';
    }
  ),
  makeStrProblem('str-shortest-palindrome-prefix-check', 'Check All Characters Unique', 'Strings & Two Pointers', 'Beginner', 'Character Set',
    'Print `YES` if no character appears more than once in the string, otherwise `NO`.',
    '`YES` or `NO`.', ['abcdef', 'programming', 'CodeMate'],
    (s) => (new Set(s).size === s.length ? 'YES' : 'NO')
  ),
];

// ============================================================================
// 3. HASH MAPS & FREQUENCY (52 distinct problems)
// ============================================================================
const HASHMAP_PROBLEMS: PracticeProblem[] = [
  makeArrKProblem('hm-two-sum-indices', 'Two Sum Indices', 'Beginner', 'Hash Maps',
    'Given integers on line 1 and target on line 2, print the 0-based indices `i j` (`i < j`) of the unique pair summing to target.',
    'Line 1: integers.\nLine 2: target.', 'Two indices `i j`.',
    ['2 7 11 15\n9', '3 2 4\n6', '-3 4 3 90\n0'],
    (a, target) => {
      const seen = new Map<number, number>();
      for (let i = 0; i < a.length; i++) {
        const need = target - a[i];
        if (seen.has(need)) return `${seen.get(need)} ${i}`;
        seen.set(a[i], i);
      }
      return '-1 -1';
    }
  ),
  makeTwoStrProblem('hm-valid-anagram', 'Valid Anagram Check', 'Hash Maps & Frequency', 'Beginner', 'Frequency Map',
    'Print `true` if string 2 is an anagram of string 1, else `false`.',
    '`true` or `false`.', ['anagram\nnagaram', 'rat\ncar', 'ab\na'],
    (a, b) => (a.split('').sort().join('') === b.split('').sort().join('') ? 'true' : 'false')
  ),
  makeStrProblem('hm-first-unique-char', 'First Unique Character Index', 'Hash Maps & Frequency', 'Intermediate', 'Frequency Counting',
    'Find the 0-based index of the first character appearing only once in the string, or `-1` if none.',
    '0-based index or -1.', ['leetcode', 'aabb', 'loveleetcode'],
    (s) => {
      const cnt = new Map<string, number>();
      for (const c of s) cnt.set(c, (cnt.get(c) || 0) + 1);
      for (let i = 0; i < s.length; i++) if (cnt.get(s[i]) === 1) return `${i}`;
      return '-1';
    }
  ),
  makeStrProblem('hm-most-frequent-char', 'Most Frequent Character', 'Hash Maps & Frequency', 'Beginner', 'Frequency Map',
    'Find the character that occurs most frequently in the string (tie-break by earliest first appearance).',
    'Single character.', ['mississippi', 'aabbbcc', 'xyz'],
    (s) => {
      const cnt = new Map<string, number>();
      for (const c of s) cnt.set(c, (cnt.get(c) || 0) + 1);
      let bestC = s[0], bestN = 0;
      for (const c of s) {
        if ((cnt.get(c) || 0) > bestN) {
          bestN = cnt.get(c)!;
          bestC = c;
        }
      }
      return bestC;
    }
  ),
  buildProblem({
    id: 'hm-majority-element',
    title: 'Majority Element (> N/2)',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Frequency Majority',
    description: 'Find the element that appears strictly more than `n / 2` times in the array.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: 'Single majority integer.',
    inputs: ['3 2 3', '2 2 1 1 1 2 2', '9'],
    solve: (raw) => {
      const a = parseNums(raw);
      let cand = a[0], count = 0;
      for (const x of a) {
        if (count === 0) cand = x;
        count += x === cand ? 1 : -1;
      }
      return `${cand}`;
    },
  }),
  buildProblem({
    id: 'hm-single-number-unique',
    title: 'Find Single Non-Duplicate Integer',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Uniqueness Map',
    description: 'Every integer in the array appears twice except for one. Find and print the single unique integer.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: 'Single unique integer.',
    inputs: ['4 1 2 1 2', '2 2 1', '99'],
    solve: (raw) => `${parseNums(raw).reduce((acc, x) => acc ^ x, 0)}`,
  }),
  buildProblem({
    id: 'hm-contains-duplicate',
    title: 'Contains Duplicate Check',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Hash Set',
    description: 'Print `true` if any integer appears at least twice in the array, otherwise `false`.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 2 3 1', '1 2 3 4', '1 1 1 3 3 4 3 2 4 2'],
    solve: (raw) => {
      const a = parseNums(raw);
      return new Set(a).size !== a.length ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'hm-count-distinct',
    title: 'Count Distinct Elements',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Hash Set',
    description: 'Count how many distinct integers are present in the input list.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: 'Integer count of unique values.',
    inputs: ['1 2 2 3 3 3', '5 5 5', '-1 0 1 -1'],
    solve: (raw) => `${new Set(parseNums(raw)).size}`,
  }),
  buildProblem({
    id: 'hm-intersection-arrays',
    title: 'Unique Intersection of Two Arrays',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Set Intersection',
    description: 'Given two integer arrays on lines 1 and 2, print their unique common elements sorted in ascending order (or `NONE`).',
    inputFormat: 'Line 1: array 1.\nLine 2: array 2.',
    outputFormat: 'Sorted unique intersection or NONE.',
    inputs: ['1 2 2 1\n2 2', '4 9 5\n9 4 9 8 4', '1 2\n3 4'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const s2 = new Set(parseNums(l2));
      const inter = Array.from(new Set(parseNums(l1).filter((x) => s2.has(x)))).sort((a, b) => a - b);
      return inter.length > 0 ? inter.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'hm-union-sorted',
    title: 'Sorted Union of Two Arrays',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Set Union',
    description: 'Given two integer lists on lines 1 and 2, print all unique elements present in either list in ascending order.',
    inputFormat: 'Line 1: array 1.\nLine 2: array 2.',
    outputFormat: 'Sorted unique union integers.',
    inputs: ['1 2 3\n2 3 4', '5 1 5\n1 9', '0\n0'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      return Array.from(new Set([...parseNums(l1), ...parseNums(l2)])).sort((a, b) => a - b).join(' ');
    },
  }),
  buildProblem({
    id: 'hm-symmetric-difference',
    title: 'Symmetric Difference of Two Arrays',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Set Difference',
    description: 'Print unique integers that appear in either array 1 or array 2, but NOT in both, sorted ascending (or `NONE`).',
    inputFormat: 'Line 1: array 1.\nLine 2: array 2.',
    outputFormat: 'Sorted symmetric difference or NONE.',
    inputs: ['1 2 3\n2 4 6', '1 2\n1 2', '5 1 9\n9 3'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const s1 = new Set(parseNums(l1)), s2 = new Set(parseNums(l2));
      const res = [
        ...Array.from(s1).filter((x) => !s2.has(x)),
        ...Array.from(s2).filter((x) => !s1.has(x)),
      ].sort((a, b) => a - b);
      return res.length > 0 ? res.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'hm-top-k-frequent',
    title: 'Top K Most Frequent Integers',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Frequency Ranking',
    description: 'Given integers on line 1 and `k` on line 2, print the `k` most frequent integers ordered by decreasing frequency (tie-break smaller value first).',
    inputFormat: 'Line 1: integers.\nLine 2: integer k.',
    outputFormat: 'Space-separated k integers.',
    inputs: ['1 1 1 2 2 3\n2', '4 4 1 2 2 3\n2', '7\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const k = Number(l2);
      const freq = new Map<number, number>();
      for (const x of parseNums(l1)) freq.set(x, (freq.get(x) || 0) + 1);
      return Array.from(freq.entries())
        .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0] - b[0]))
        .slice(0, k)
        .map((e) => e[0])
        .join(' ');
    },
  }),
  buildProblem({
    id: 'hm-sort-by-frequency',
    title: 'Sort Array by Frequency Then Value',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Frequency Comparator',
    description: 'Sort elements by increasing frequency; if two values have equal frequency, sort larger value first.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Sorted integers.',
    inputs: ['1 1 2 2 2 3', '2 3 1 3 2', '-1 1 -6 4 5 -6 1 4 1'],
    solve: (raw) => {
      const a = parseNums(raw);
      const freq = new Map<number, number>();
      for (const x of a) freq.set(x, (freq.get(x) || 0) + 1);
      return [...a].sort((x, y) => (freq.get(x)! !== freq.get(y)! ? freq.get(x)! - freq.get(y)! : y - x)).join(' ');
    },
  }),
  makeTwoStrProblem('hm-isomorphic-strings', 'Check Isomorphic Strings', 'Hash Maps & Frequency', 'Intermediate', 'Bijective Map',
    'Print `true` if characters in string 1 can be one-to-one mapped to form string 2 preserving order, else `false`.',
    '`true` or `false`.', ['egg\nadd', 'foo\nbar', 'paper\ntitle'],
    (a, b) => {
      if (a.length !== b.length) return 'false';
      const m1 = new Map<string, string>(), m2 = new Map<string, string>();
      for (let i = 0; i < a.length; i++) {
        if ((m1.has(a[i]) && m1.get(a[i]) !== b[i]) || (m2.has(b[i]) && m2.get(b[i]) !== a[i])) return 'false';
        m1.set(a[i], b[i]); m2.set(b[i], a[i]);
      }
      return 'true';
    }
  ),
  makeTwoStrProblem('hm-word-pattern', 'Word Pattern Bijection', 'Hash Maps & Frequency', 'Intermediate', 'Bijective Map',
    'Given pattern characters on line 1 and space-separated words on line 2, print `true` if words follow the exact bijection pattern, else `false`.',
    '`true` or `false`.', ['abba\ndog cat cat dog', 'abba\ndog cat cat fish', 'aaaa\ndog cat cat dog'],
    (pat, sent) => {
      const words = sent.trim().split(/\s+/);
      if (pat.length !== words.length) return 'false';
      const p2w = new Map<string, string>(), w2p = new Map<string, string>();
      for (let i = 0; i < pat.length; i++) {
        if ((p2w.has(pat[i]) && p2w.get(pat[i]) !== words[i]) || (w2p.has(words[i]) && w2p.get(words[i]) !== pat[i])) return 'false';
        p2w.set(pat[i], words[i]); w2p.set(words[i], pat[i]);
      }
      return 'true';
    }
  ),
  makeTwoStrProblem('hm-ransom-note', 'Ransom Note Construction', 'Hash Maps & Frequency', 'Beginner', 'Supply Counting',
    'Print `true` if string 1 (`ransomNote`) can be built using letters from string 2 (`magazine`) with each letter used at most once.',
    '`true` or `false`.', ['aa\naab', 'aa\nab', 'a\nb'],
    (note, mag) => {
      const cnt = new Map<string, number>();
      for (const c of mag) cnt.set(c, (cnt.get(c) || 0) + 1);
      for (const c of note) {
        if (!cnt.get(c)) return 'false';
        cnt.set(c, cnt.get(c)! - 1);
      }
      return 'true';
    }
  ),
  makeStrProblem('hm-longest-palindrome-len', 'Longest Palindrome Buildable From Letters', 'Hash Maps & Frequency', 'Beginner', 'Parity Frequency',
    'Given uppercase/lowercase letters, print the length of the longest palindrome that can be constructed using those letters.',
    'Integer maximum palindrome length.', ['abccccdd', 'a', 'bb'],
    (s) => {
      const cnt = new Map<string, number>();
      for (const c of s) cnt.set(c, (cnt.get(c) || 0) + 1);
      let len = 0, odd = false;
      for (const v of cnt.values()) {
        len += Math.floor(v / 2) * 2;
        if (v % 2 === 1) odd = true;
      }
      return `${len + (odd ? 1 : 0)}`;
    }
  ),
  makeTwoStrProblem('hm-find-added-letter', 'Find the Extra Added Character', 'Hash Maps & Frequency', 'Beginner', 'Character Difference',
    'String 2 is string 1 shuffled with one extra character inserted. Print that extra character.',
    'Single character.', ['abcd\nabcde', '\ny', 'ae\naea'],
    (a, b) => {
      let x = 0;
      for (const c of a + b) x ^= c.charCodeAt(0);
      return String.fromCharCode(x);
    }
  ),
  makeStrProblem('hm-unique-char-occurrences', 'Unique Frequency Counts Check', 'Hash Maps & Frequency', 'Beginner', 'Frequency Set',
    'Print `true` if no two distinct characters share the same occurrence count, otherwise `false`.',
    '`true` or `false`.', ['abbccc', 'aabb', 'abcabc'],
    (s) => {
      const cnt = new Map<string, number>();
      for (const c of s) cnt.set(c, (cnt.get(c) || 0) + 1);
      return new Set(cnt.values()).size === cnt.size ? 'true' : 'false';
    }
  ),
  buildProblem({
    id: 'hm-longest-consecutive-seq',
    title: 'Longest Consecutive Sequence Length',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Advanced',
    topic: 'Hash Set Expansion',
    description: 'Given an unsorted integer array, find the length of the longest consecutive elements sequence in O(n) average time.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: 'Single integer sequence length.',
    inputs: ['100 4 200 1 3 2', '0 3 7 2 5 8 4 6 0 1', '10 30 50'],
    solve: (raw) => {
      const set = new Set(parseNums(raw));
      let best = 0;
      for (const x of set) {
        if (!set.has(x - 1)) {
          let cur = x;
          while (set.has(cur + 1)) cur++;
          best = Math.max(best, cur - x + 1);
        }
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'hm-group-anagrams-count',
    title: 'Count Distinct Anagram Groups',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Canonical Keys',
    description: 'Given space-separated lowercase words, count how many distinct anagram equivalence groups exist.',
    inputFormat: 'Line 1: space-separated words.',
    outputFormat: 'Integer count of anagram groups.',
    inputs: ['eat tea tan ate nat bat', 'abc cba bac', 'one two three'],
    solve: (raw) => {
      const words = raw.trim().split(/\s+/);
      return `${new Set(words.map((w) => w.split('').sort().join(''))).size}`;
    },
  }),
  buildProblem({
    id: 'hm-first-repeating-integer',
    title: 'First Repeating Element by First Index',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Index Lookup',
    description: 'Find the element that repeats at least twice and has the smallest index of its first occurrence. Print `-1` if all are unique.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: 'First repeating integer or -1.',
    inputs: ['1 5 3 4 3 5 6', '1 2 3 4', '7 8 7 8'],
    solve: (raw) => {
      const a = parseNums(raw);
      const cnt = new Map<number, number>();
      for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);
      for (const x of a) if (cnt.get(x)! > 1) return `${x}`;
      return '-1';
    },
  }),
  buildProblem({
    id: 'hm-duplicate-within-k',
    title: 'Nearby Duplicate Within Distance K',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Last-Seen Index Map',
    description: 'Print `true` if there exist two distinct indices `i` and `j` with `a[i] == a[j]` and `|i - j| <= k`, else `false`.',
    inputFormat: 'Line 1: integers.\nLine 2: non-negative integer k.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 2 3 1\n3', '1 0 1 1\n1', '1 2 3 1 2 3\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const last = new Map<number, number>();
      for (let i = 0; i < a.length; i++) {
        if (last.has(a[i]) && i - last.get(a[i])! <= k) return 'true';
        last.set(a[i], i);
      }
      return 'false';
    },
  }),
  buildProblem({
    id: 'hm-degree-of-array',
    title: 'Smallest Subarray With Same Degree',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Span + Frequency Map',
    description: 'The degree of an array is the maximum frequency of any element. Find the minimum length of a contiguous subarray having the same degree.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Minimum subarray length.',
    inputs: ['1 2 2 3 1', '1 2 2 3 1 4 2', '5'],
    solve: (raw) => {
      const a = parseNums(raw);
      const cnt = new Map<number, number>(), first = new Map<number, number>();
      let deg = 0, minLen = a.length;
      a.forEach((v, i) => {
        if (!first.has(v)) first.set(v, i);
        const c = (cnt.get(v) || 0) + 1;
        cnt.set(v, c);
        if (c > deg) {
          deg = c;
          minLen = i - first.get(v)! + 1;
        } else if (c === deg) {
          minLen = Math.min(minLen, i - first.get(v)! + 1);
        }
      });
      return `${minLen}`;
    },
  }),
  buildProblem({
    id: 'hm-longest-harmonious-subseq',
    title: 'Longest Harmonious Subsequence',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Frequency Pairing',
    description: 'A harmonious array has `max - min == 1`. Find the length of the longest harmonious subsequence (not necessarily contiguous), or `0` if none.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Single integer length.',
    inputs: ['1 3 2 2 5 2 3 7', '1 2 3 4', '1 1 1 1'],
    solve: (raw) => {
      const cnt = new Map<number, number>();
      for (const x of parseNums(raw)) cnt.set(x, (cnt.get(x) || 0) + 1);
      let best = 0;
      for (const [k, v] of cnt.entries()) if (cnt.has(k + 1)) best = Math.max(best, v + cnt.get(k + 1)!);
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'hm-find-disappeared-nums',
    title: 'Find All Disappeared Numbers in 1..N',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Membership Set',
    description: 'Given `n` integers in range `1..n`, print all integers in `1..n` missing from the array in ascending order (or `NONE`).',
    inputFormat: 'Line 1: n integers.',
    outputFormat: 'Missing integers or NONE.',
    inputs: ['4 3 2 7 8 2 3 1', '1 1', '1 2 3'],
    solve: (raw) => {
      const a = parseNums(raw), s = new Set(a);
      const out: number[] = [];
      for (let i = 1; i <= a.length; i++) if (!s.has(i)) out.push(i);
      return out.length > 0 ? out.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'hm-set-mismatch-dup-missing',
    title: 'Set Mismatch (Duplicate and Missing)',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Frequency Set',
    description: 'An array originally held `1..n`, but one number was duplicated and one lost. Print `duplicate missing`.',
    inputFormat: 'Line 1: n integers.',
    outputFormat: 'Two integers `duplicate missing`.',
    inputs: ['1 2 2 4', '1 1', '3 2 3 4 6 5'],
    solve: (raw) => {
      const a = parseNums(raw), seen = new Set<number>();
      let dup = 0;
      for (const x of a) {
        if (seen.has(x)) dup = x;
        seen.add(x);
      }
      for (let i = 1; i <= a.length; i++) if (!seen.has(i)) return `${dup} ${i}`;
      return `${dup} 0`;
    },
  }),
  buildProblem({
    id: 'hm-uncommon-words',
    title: 'Uncommon Words From Two Sentences',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Word Frequency',
    description: 'Print words that appear exactly once across the combined two sentences, sorted alphabetically (or `NONE`).',
    inputFormat: 'Line 1: sentence 1.\nLine 2: sentence 2.',
    outputFormat: 'Sorted uncommon words or NONE.',
    inputs: ['this apple is sweet\nthis apple is sour', 'apple apple\nbanana', 'hello world\nworld hello'],
    solve: (raw) => {
      const words = raw.trim().split(/\s+/);
      const cnt = new Map<string, number>();
      for (const w of words) cnt.set(w, (cnt.get(w) || 0) + 1);
      const out = Array.from(cnt.entries()).filter((e) => e[1] === 1).map((e) => e[0]).sort();
      return out.length > 0 ? out.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'hm-lucky-integer',
    title: 'Largest Lucky Integer (Value == Frequency)',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Frequency Equality',
    description: 'A lucky integer has a frequency equal to its value. Print the largest lucky integer, or `-1` if none exists.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: 'Largest lucky integer or -1.',
    inputs: ['2 2 3 4', '1 2 2 3 3 3', '2 2 2 3 3'],
    solve: (raw) => {
      const cnt = new Map<number, number>();
      for (const x of parseNums(raw)) cnt.set(x, (cnt.get(x) || 0) + 1);
      let best = -1;
      for (const [k, v] of cnt.entries()) if (k === v) best = Math.max(best, k);
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'hm-sum-unique-elements',
    title: 'Sum of Elements Appearing Exactly Once',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Frequency Sum',
    description: 'Compute the sum of all integers that appear exactly once in the array.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Single integer sum.',
    inputs: ['1 2 3 2', '1 1 1 1', '1 2 3 4 5'],
    solve: (raw) => {
      const cnt = new Map<number, number>();
      for (const x of parseNums(raw)) cnt.set(x, (cnt.get(x) || 0) + 1);
      let s = 0;
      for (const [k, v] of cnt.entries()) if (v === 1) s += k;
      return `${s}`;
    },
  }),
  buildProblem({
    id: 'hm-distinct-pairs-sum-k',
    title: 'Distinct Value Pairs Summing to K',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Set Lookup',
    description: 'Count how many unique unordered value pairs `{a, b}` (`a <= b`) exist in the array such that `a + b == k` (using distinct indices).',
    inputFormat: 'Line 1: integers.\nLine 2: target k.',
    outputFormat: 'Integer count of unique value pairs.',
    inputs: ['1 2 3 2 1\n3', '2 2 2\n4', '1 5 7 -1 5\n6'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const cnt = new Map<number, number>();
      for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);
      const used = new Set<string>();
      for (const [x, c] of cnt.entries()) {
        const y = k - x;
        if (x === y ? c >= 2 : cnt.has(y)) {
          used.add(`${Math.min(x, y)},${Math.max(x, y)}`);
        }
      }
      return `${used.size}`;
    },
  }),
  buildProblem({
    id: 'hm-four-sum-pair-count',
    title: 'Count Pairs With Equal Sum Across Arrays',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Sum Frequency Map',
    description: 'Given two integer arrays on lines 1 and 2, count index pairs `(i, j)` such that `a[i] == b[j]`.',
    inputFormat: 'Line 1: array A.\nLine 2: array B.',
    outputFormat: 'Single integer count.',
    inputs: ['1 2 2\n2 2 3', '1 1 1\n1 1', '5 6\n7 8'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const cb = new Map<number, number>();
      for (const x of parseNums(l2)) cb.set(x, (cb.get(x) || 0) + 1);
      return `${parseNums(l1).reduce((s, x) => s + (cb.get(x) || 0), 0)}`;
    },
  }),
  buildProblem({
    id: 'hm-longest-zero-sum-subarray',
    title: 'Longest Subarray With Zero Sum',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Prefix Sum Map',
    description: 'Find the length of the longest contiguous subarray whose elements sum to `0`.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Single integer length.',
    inputs: ['15 -2 2 -8 1 7 10 23', '1 2 3', '1 0 -1'],
    solve: (raw) => {
      const a = parseNums(raw);
      const first = new Map<number, number>([[0, -1]]);
      let sum = 0, best = 0;
      a.forEach((v, i) => {
        sum += v;
        if (first.has(sum)) best = Math.max(best, i - first.get(sum)!);
        else first.set(sum, i);
      });
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'hm-equal-0s-1s-subarray',
    title: 'Longest Contiguous Subarray With Equal 0s and 1s',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Prefix Balance Map',
    description: 'Given a binary array of `0` and `1`, find the maximum length of a contiguous subarray with equal counts of `0` and `1`.',
    inputFormat: 'Line 1: binary integers.',
    outputFormat: 'Single integer max length.',
    inputs: ['0 1 0', '0 1 0 0 1 1 0', '1 1 1'],
    solve: (raw) => {
      const a = parseNums(raw);
      const first = new Map<number, number>([[0, -1]]);
      let bal = 0, best = 0;
      a.forEach((v, i) => {
        bal += v === 1 ? 1 : -1;
        if (first.has(bal)) best = Math.max(best, i - first.get(bal)!);
        else first.set(bal, i);
      });
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'hm-subarray-divisible-by-k',
    title: 'Count Subarrays With Sum Divisible by K',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Advanced',
    topic: 'Modulo Prefix Map',
    description: 'Given integers on line 1 and positive `k` on line 2, count contiguous subarrays whose sum is divisible by `k`.',
    inputFormat: 'Line 1: integers.\nLine 2: positive integer k.',
    outputFormat: 'Single integer count.',
    inputs: ['4 5 0 -2 -3 1\n5', '5\n9', '2 4 6\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const cnt = new Map<number, number>([[0, 1]]);
      let rem = 0, ans = 0;
      for (const x of a) {
        rem = (((rem + x) % k) + k) % k;
        ans += cnt.get(rem) || 0;
        cnt.set(rem, (cnt.get(rem) || 0) + 1);
      }
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'hm-check-array-divisible-pairs',
    title: 'Check All Elements Pairwise Divisible by K',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Advanced',
    topic: 'Remainder Frequency',
    description: 'Given an even-length array on line 1 and positive `k` on line 2, print `YES` if elements can be paired so every pair sum is divisible by `k`, else `NO`.',
    inputFormat: 'Line 1: integers.\nLine 2: integer k.',
    outputFormat: '`YES` or `NO`.',
    inputs: ['1 2 3 4 5 10 6 7 8 9\n5', '1 2 3 4 5 6\n7', '1 2 3 4 5 6\n10'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const rem = new Array<number>(k).fill(0);
      for (const x of a) rem[((x % k) + k) % k]++;
      if (rem[0] % 2 !== 0) return 'NO';
      for (let i = 1; i <= Math.floor(k / 2); i++) {
        if (i === k - i ? rem[i] % 2 !== 0 : rem[i] !== rem[k - i]) return 'NO';
      }
      return 'YES';
    },
  }),
  makeStrProblem('hm-jewels-in-stones', 'Count Jewels in Stones', 'Hash Maps & Frequency', 'Beginner', 'Set Lookup',
    'Given `jewels` and `stones` separated by a space on one line, count how many characters in `stones` are also in `jewels`.',
    'Integer count.', ['aA aAAbbbb', 'z ZZ', 'abc aabbccdd'],
    (s) => {
      const [j, st] = s.split(/\s+/);
      const set = new Set(j);
      return `${st.split('').filter((c) => set.has(c)).length}`;
    }
  ),
  makeStrProblem('hm-morse-unique-words', 'Unique Morse Code Transformations', 'Hash Maps & Frequency', 'Beginner', 'Set Deduplication',
    'Given space-separated lowercase words, convert each word to concatenated International Morse code and print the number of unique encodings.',
    'Integer count of distinct Morse encodings.', ['gin zen gig msg', 'a', 'cab bac abc'],
    (s) => {
      const morse = ['.-','-...','-.-.','-..','.','..-.','--.','....','..','.---','-.-','.-..','--','-.','---','.--.','--.-','.-.','...','-','..-','...-','.--','-..-','-.--','--..'];
      const words = s.trim().split(/\s+/);
      return `${new Set(words.map((w) => w.split('').map((c) => morse[c.charCodeAt(0) - 97]).join(''))).size}`;
    }
  ),
  makeStrProblem('hm-keyboard-row-words', 'Words Typable on One Keyboard Row', 'Hash Maps & Frequency', 'Beginner', 'Character Group Map',
    'Count how many words in the input line can be typed using letters from only a single standard QWERTY keyboard row (case-insensitive).',
    'Integer count.', ['Hello Alaska Dad Peace', 'omk', 'adsdf sfd'],
    (s) => {
      const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
      return `${s.trim().split(/\s+/).filter((w) => rows.some((r) => w.toLowerCase().split('').every((c) => r.includes(c)))).length}`;
    }
  ),
  buildProblem({
    id: 'hm-minimum-index-sum-lists',
    title: 'Common String With Minimum Index Sum',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Index Sum Map',
    description: 'Given two comma-separated lists on lines 1 and 2, find the common string with the smallest sum of indices `i + j` (tie-break alphabetically).',
    inputFormat: 'Line 1: comma-separated words.\nLine 2: comma-separated words.',
    outputFormat: 'Winning string.',
    inputs: ['Shogun,Tapioca Express,Burger King,KFC\nPiatti,The Grill at Torrey Pines,Hungry Hunter Steakhouse,Shogun', 'Shogun,Tapioca Express,Burger King,KFC\nKFC,Shogun,Burger King', 'happy,sad,good\nsad,happy,good'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = l1.split(','), b = l2.split(',');
      const m = new Map<string, number>();
      a.forEach((w, i) => m.set(w, i));
      let bestSum = Infinity, res: string[] = [];
      b.forEach((w, j) => {
        if (m.has(w)) {
          const s = m.get(w)! + j;
          if (s < bestSum) { bestSum = s; res = [w]; }
          else if (s === bestSum) res.push(w);
        }
      });
      return res.sort()[0] || 'NONE';
    },
  }),
  makeTwoStrProblem('hm-count-common-chars', 'Common Characters With Multiplicity', 'Hash Maps & Frequency', 'Beginner', 'Frequency Minimum',
    'Print the characters shared by both strings (counting multiplicity `min(freq1, freq2)`) sorted alphabetically, or `NONE`.',
    'Sorted common characters or NONE.', ['bella\nlabel', 'cool\nlock', 'abc\ndef'],
    (a, b) => {
      const ca = new Map<string, number>(), cb = new Map<string, number>();
      for (const c of a) ca.set(c, (ca.get(c) || 0) + 1);
      for (const c of b) cb.set(c, (cb.get(c) || 0) + 1);
      let out = '';
      for (const c of Array.from(ca.keys()).sort()) {
        const k = Math.min(ca.get(c) || 0, cb.get(c) || 0);
        out += c.repeat(k);
      }
      return out || 'NONE';
    }
  ),
  makeTwoStrProblem('hm-min-steps-anagram', 'Minimum Replacements to Make Anagrams', 'Hash Maps & Frequency', 'Intermediate', 'Frequency Difference',
    'Given two equal-length lowercase strings, print the minimum number of character replacements in string 2 to make it an anagram of string 1.',
    'Single integer count.', ['bab\naba', 'leetcode\npractice', 'anagram\nmangaar'],
    (a, b) => {
      const cnt = new Array<number>(26).fill(0);
      for (const c of a) cnt[c.charCodeAt(0) - 97]++;
      for (const c of b) cnt[c.charCodeAt(0) - 97]--;
      return `${cnt.filter((x) => x > 0).reduce((s, x) => s + x, 0)}`;
    }
  ),
  makeStrProblem('hm-check-almost-equal-freq', 'Equal Frequency After Removing One Char', 'Hash Maps & Frequency', 'Intermediate', 'Frequency Audit',
    'Print `YES` if removing exactly one character from the string leaves all remaining characters with the same frequency, else `NO`.',
    '`YES` or `NO`.', ['abcc', 'aabbcc', 'abc'],
    (s) => {
      for (let i = 0; i < s.length; i++) {
        const sub = s.slice(0, i) + s.slice(i + 1);
        const cnt = new Map<string, number>();
        for (const c of sub) cnt.set(c, (cnt.get(c) || 0) + 1);
        if (new Set(cnt.values()).size <= 1) return 'YES';
      }
      return 'NO';
    }
  ),
  buildProblem({
    id: 'hm-majority-n-by-3',
    title: 'Elements Appearing More Than N/3 Times',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Threshold Frequency',
    description: 'Print all elements appearing strictly more than `floor(n / 3)` times in ascending order, or `NONE`.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Sorted elements or NONE.',
    inputs: ['3 2 3', '1 2', '1 1 1 3 3 2 2 2'],
    solve: (raw) => {
      const a = parseNums(raw), cnt = new Map<number, number>();
      for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);
      const res = Array.from(cnt.entries()).filter((e) => e[1] > Math.floor(a.length / 3)).map((e) => e[0]).sort((x, y) => x - y);
      return res.length > 0 ? res.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'hm-find-all-duplicates',
    title: 'Find All Duplicate Integers',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Duplicate Detection',
    description: 'Print all integers that appear more than once in ascending order, or `NONE` if all are unique.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Sorted duplicates or NONE.',
    inputs: ['4 3 2 7 8 2 3 1', '1 1 2', '1 2 3'],
    solve: (raw) => {
      const cnt = new Map<number, number>();
      for (const x of parseNums(raw)) cnt.set(x, (cnt.get(x) || 0) + 1);
      const res = Array.from(cnt.entries()).filter((e) => e[1] > 1).map((e) => e[0]).sort((x, y) => x - y);
      return res.length > 0 ? res.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'hm-relative-rank-labels',
    title: 'Score Ranking Labels',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Value-to-Rank Map',
    description: 'Given unique athlete scores, print their ranks (`Gold`, `Silver`, `Bronze`, then `4`, `5`, ...) in original order.',
    inputFormat: 'Line 1: unique integer scores.',
    outputFormat: 'Space-separated rank labels.',
    inputs: ['5 4 3 2 1', '10 3 8 9 4', '42'],
    solve: (raw) => {
      const a = parseNums(raw);
      const sorted = [...a].sort((x, y) => y - x);
      const m = new Map<number, string>();
      sorted.forEach((v, i) => m.set(v, i === 0 ? 'Gold' : i === 1 ? 'Silver' : i === 2 ? 'Bronze' : String(i + 1)));
      return a.map((v) => m.get(v)!).join(' ');
    },
  }),
  buildProblem({
    id: 'hm-count-good-pairs',
    title: 'Number of Good Pairs (a[i] == a[j])',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Combinatorial Frequency',
    description: 'Count pairs `(i, j)` with `i < j` and `a[i] == a[j]` using frequency counts.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer count of good pairs.',
    inputs: ['1 2 3 1 1 3', '1 1 1 1', '1 2 3'],
    solve: (raw) => {
      const cnt = new Map<number, number>();
      let ans = 0;
      for (const x of parseNums(raw)) {
        const c = cnt.get(x) || 0;
        ans += c;
        cnt.set(x, c + 1);
      }
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'hm-count-smaller-than-current',
    title: 'Count Numbers Smaller Than Current',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Sorted Rank Map',
    description: 'For each element `a[i]`, print how many elements in the array are strictly smaller than `a[i]`.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Space-separated counts.',
    inputs: ['8 1 2 2 3', '6 5 4 8', '7 7 7'],
    solve: (raw) => {
      const a = parseNums(raw), s = [...a].sort((x, y) => x - y);
      const first = new Map<number, number>();
      s.forEach((v, i) => { if (!first.has(v)) first.set(v, i); });
      return a.map((v) => first.get(v)!).join(' ');
    },
  }),
  buildProblem({
    id: 'hm-max-number-balloons',
    title: 'Maximum Instances of Word "balloon"',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Bottleneck Frequency',
    description: 'Given a lowercase string, print the maximum number of times the word `balloon` can be formed using each letter at most once.',
    inputFormat: 'Line 1: lowercase string.',
    outputFormat: 'Integer instance count.',
    inputs: ['nlaebolko', 'loonbalxballpoon', 'leetcode'],
    solve: (raw) => {
      const cnt: Record<string, number> = {};
      for (const c of raw.trim()) cnt[c] = (cnt[c] || 0) + 1;
      return `${Math.min(cnt['b'] || 0, cnt['a'] || 0, Math.floor((cnt['l'] || 0) / 2), Math.floor((cnt['o'] || 0) / 2), cnt['n'] || 0)}`;
    },
  }),
  buildProblem({
    id: 'hm-destination-city',
    title: 'Destination City Without Outgoing Path',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Directed Graph Outdegree Set',
    description: 'Given comma-separated `from->to` city pairs separated by spaces, find the final destination city with no outgoing path.',
    inputFormat: 'Line 1: space-separated `A->B` tokens.',
    outputFormat: 'Destination city name.',
    inputs: ['London->NewYork NewYork->Lima Lima->SaoPaulo', 'B->C D->B C->A', 'A->Z'],
    solve: (raw) => {
      const pairs = raw.trim().split(/\s+/).map((t) => t.split('->'));
      const sources = new Set(pairs.map((p) => p[0]));
      return pairs.find((p) => !sources.has(p[1]))?.[1] || '';
    },
  }),
  buildProblem({
    id: 'hm-check-all-chars-equal-occ',
    title: 'Check All Characters Have Equal Occurrences',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Frequency Set',
    description: 'Print `true` if every distinct character appearing in the string has the exact same frequency, else `false`.',
    inputFormat: 'Line 1: lowercase string.',
    outputFormat: '`true` or `false`.',
    inputs: ['abacbc', 'aaabb', 'xyz'],
    solve: (raw) => {
      const cnt = new Map<string, number>();
      for (const c of raw.trim()) cnt.set(c, (cnt.get(c) || 0) + 1);
      return new Set(cnt.values()).size === 1 ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'hm-divide-equal-pairs',
    title: 'Divide Array Into Equal Pairs',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Beginner',
    topic: 'Parity Frequency Map',
    description: 'Print `true` if the array can be split into pairs where each pair consists of two equal integers, else `false`.',
    inputFormat: 'Line 1: even-length integer array.',
    outputFormat: '`true` or `false`.',
    inputs: ['3 2 3 2 2 2', '1 2 3 4', '7 7'],
    solve: (raw) => {
      const cnt = new Map<number, number>();
      for (const x of parseNums(raw)) cnt.set(x, (cnt.get(x) || 0) + 1);
      return Array.from(cnt.values()).every((v) => v % 2 === 0) ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'hm-two-out-of-three',
    title: 'Numbers Present in at Least Two of Three Arrays',
    concept: 'Hash Maps & Frequency',
    difficulty: 'Intermediate',
    topic: 'Multi-Set Membership',
    description: 'Given three integer arrays on separate lines, print all integers appearing in at least two of the three arrays in sorted ascending order (or `NONE`).',
    inputFormat: 'Lines 1, 2, 3: space-separated integers.',
    outputFormat: 'Sorted integers or NONE.',
    inputs: ['1 1 3 2\n2 3\n3', '3 1\n2 3\n1 2', '1 2 2\n4 3 3\n5'],
    solve: (raw) => {
      const lines = parseLines(raw);
      const sets = lines.slice(0, 3).map((l) => new Set(parseNums(l)));
      const freq = new Map<number, number>();
      sets.forEach((s) => s.forEach((v) => freq.set(v, (freq.get(v) || 0) + 1)));
      const res = Array.from(freq.entries()).filter((e) => e[1] >= 2).map((e) => e[0]).sort((a, b) => a - b);
      return res.length > 0 ? res.join(' ') : 'NONE';
    },
  }),
];

export const PART1_PROBLEMS: PracticeProblem[] = [
  ...ARRAYS_PROBLEMS,
  ...STRINGS_PROBLEMS,
  ...HASHMAP_PROBLEMS,
];
