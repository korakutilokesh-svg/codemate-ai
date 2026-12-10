import type { PracticeProblem } from '../../types';
import { buildProblem, parseLines, parseNums } from './builder';

// ============================================================================
// 7. SLIDING WINDOW & RECURSION (52 distinct problems)
// ============================================================================
const SLIDING_RECURSION_PROBLEMS: PracticeProblem[] = [
  buildProblem({
    id: 'sw-max-sum-window-k',
    title: 'Maximum Sum Subarray of Size K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Fixed Sliding Window',
    description: 'Given integers on line 1 and `k` on line 2, find the maximum sum of any contiguous subarray of length `k`.',
    inputFormat: 'Line 1: space-separated integers.\nLine 2: integer k.',
    outputFormat: 'Single integer max sum.',
    inputs: ['2 1 5 1 3 2\n3', '1 9 -1 -2 7 3 -1 2\n4', '-4 -1 -9\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      let cur = 0;
      for (let i = 0; i < k; i++) cur += a[i];
      let best = cur;
      for (let i = k; i < a.length; i++) { cur += a[i] - a[i - k]; best = Math.max(best, cur); }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-min-sum-window-k',
    title: 'Minimum Sum Subarray of Size K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Fixed Sliding Window',
    description: 'Given integers on line 1 and `k` on line 2, find the minimum sum of any contiguous subarray of length `k`.',
    inputFormat: 'Line 1: integers.\nLine 2: integer k.',
    outputFormat: 'Single integer min sum.',
    inputs: ['2 1 5 1 3 2\n3', '10 -2 -5 4 1\n2', '5 5 5\n3'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      let cur = 0;
      for (let i = 0; i < k; i++) cur += a[i];
      let best = cur;
      for (let i = k; i < a.length; i++) { cur += a[i] - a[i - k]; best = Math.min(best, cur); }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-count-k-avg-threshold',
    title: 'Subarrays of Size K With Average >= Threshold',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Fixed Sliding Window',
    description: 'Line 1 has integers; line 2 has `k threshold`. Count subarrays of size `k` whose average is `>= threshold`.',
    inputFormat: 'Line 1: integers.\nLine 2: `k threshold`.',
    outputFormat: 'Integer count.',
    inputs: ['2 2 2 2 5 5 5 8\n3 4', '11 13 17 23 29 31 7 5 2 3\n3 5', '1 1 1\n2 2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), [k, th] = parseNums(l2);
      let s = 0, cnt = 0;
      for (let i = 0; i < a.length; i++) {
        s += a[i];
        if (i >= k) s -= a[i - k];
        if (i >= k - 1 && s >= k * th) cnt++;
      }
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'sw-max-vowels-substring-k',
    title: 'Maximum Vowels in Substring of Length K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'String Sliding Window',
    description: 'Given lowercase string on line 1 and `k` on line 2, find the maximum number of vowel letters in any substring of length `k`.',
    inputFormat: 'Line 1: string.\nLine 2: integer k.',
    outputFormat: 'Integer max vowels.',
    inputs: ['abciiidef\n3', 'aeiou\n2', 'leetcode\n3'],
    solve: (raw) => {
      const [s, kStr] = parseLines(raw);
      const k = Number(kStr), V = new Set('aeiou');
      let cur = 0, best = 0;
      for (let i = 0; i < s.length; i++) {
        if (V.has(s[i])) cur++;
        if (i >= k && V.has(s[i - k])) cur--;
        if (i >= k - 1) best = Math.max(best, cur);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-max-distinct-subarray-sum-k',
    title: 'Maximum Sum of Distinct Subarrays With Length K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Window + Hash Map',
    description: 'Given integers on line 1 and `k` on line 2, find the maximum sum of any contiguous subarray of length `k` where all `k` elements are distinct (`0` if none).',
    inputFormat: 'Line 1: integers.\nLine 2: k.',
    outputFormat: 'Integer max sum.',
    inputs: ['1 5 4 2 9 9 9\n3', '4 4 4\n3', '1 2 3 4 5\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const freq = new Map<number, number>();
      let sum = 0, best = 0;
      for (let i = 0; i < a.length; i++) {
        sum += a[i];
        freq.set(a[i], (freq.get(a[i]) || 0) + 1);
        if (i >= k) {
          const out = a[i - k];
          sum -= out;
          if (freq.get(out) === 1) freq.delete(out);
          else freq.set(out, freq.get(out)! - 1);
        }
        if (i >= k - 1 && freq.size === k) best = Math.max(best, sum);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-longest-unique-substring',
    title: 'Longest Substring Without Repeating Characters',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Variable Sliding Window',
    description: 'Given a string `s`, find the length of the longest substring without repeating characters.',
    inputFormat: 'Line 1: string.',
    outputFormat: 'Integer max length.',
    inputs: ['abcabcbb', 'pwwkew', 'bbbbb'],
    solve: (raw) => {
      const s = parseLines(raw)[0] || '';
      const last = new Map<string, number>();
      let l = 0, best = 0;
      for (let r = 0; r < s.length; r++) {
        if (last.has(s[r])) l = Math.max(l, last.get(s[r])! + 1);
        last.set(s[r], r);
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-longest-k-distinct-substring',
    title: 'Longest Substring With At Most K Distinct Characters',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Variable Sliding Window',
    description: 'Given string on line 1 and integer `k` on line 2, find the length of the longest substring with at most `k` distinct characters.',
    inputFormat: 'Line 1: string.\nLine 2: k.',
    outputFormat: 'Integer length.',
    inputs: ['eceba\n2', 'aa\n1', 'abaccc\n2'],
    solve: (raw) => {
      const [s, kStr] = parseLines(raw);
      const k = Number(kStr), freq = new Map<string, number>();
      let l = 0, best = 0;
      for (let r = 0; r < s.length; r++) {
        freq.set(s[r], (freq.get(s[r]) || 0) + 1);
        while (freq.size > k) {
          const c = s[l++];
          if (freq.get(c) === 1) freq.delete(c);
          else freq.set(c, freq.get(c)! - 1);
        }
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-char-replacement-k',
    title: 'Longest Repeating Character Replacement',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Variable Sliding Window',
    description: 'Given uppercase string on line 1 and `k` on line 2, you may replace at most `k` characters to maximize the longest uniform substring length.',
    inputFormat: 'Line 1: uppercase string.\nLine 2: k.',
    outputFormat: 'Integer max length.',
    inputs: ['ABAB\n2', 'AABABBA\n1', 'AAAA\n0'],
    solve: (raw) => {
      const [s, kStr] = parseLines(raw);
      const k = Number(kStr), cnt = new Array<number>(26).fill(0);
      let l = 0, mx = 0, best = 0;
      for (let r = 0; r < s.length; r++) {
        mx = Math.max(mx, ++cnt[s.charCodeAt(r) - 65]);
        while (r - l + 1 - mx > k) cnt[s.charCodeAt(l++) - 65]--;
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-max-consecutive-ones-iii',
    title: 'Max Consecutive Ones With At Most K Flips',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Binary Sliding Window',
    description: 'Line 1 has binary digits (`0`/`1`); line 2 has `k`. Find the maximum consecutive `1`s obtainable by flipping at most `k` zeroes.',
    inputFormat: 'Line 1: 0/1 array.\nLine 2: k.',
    outputFormat: 'Integer length.',
    inputs: ['1 1 1 0 0 0 1 1 1 1 0\n2', '0 0 1 1 0 0 1 1 1 0 1 1 0 0 0 1 1 1 1\n3', '0 0 0\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      let l = 0, z = 0, best = 0;
      for (let r = 0; r < a.length; r++) {
        if (a[r] === 0) z++;
        while (z > k) if (a[l++] === 0) z--;
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-longest-ones-delete-one',
    title: 'Longest Ones Subarray After Deleting One Element',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Sliding Window',
    description: 'Given a binary array, delete exactly one element and return the longest non-empty subarray containing only `1`s.',
    inputFormat: 'Line 1: space-separated 0s and 1s.',
    outputFormat: 'Integer max length.',
    inputs: ['1 1 0 1', '0 1 1 1 0 1 1 0 1', '1 1 1'],
    solve: (raw) => {
      const a = parseNums(raw);
      let l = 0, z = 0, best = 0;
      for (let r = 0; r < a.length; r++) {
        if (a[r] === 0) z++;
        while (z > 1) if (a[l++] === 0) z--;
        best = Math.max(best, r - l);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-fruit-into-baskets',
    title: 'Longest Subarray With At Most 2 Distinct Values',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Two-Basket Window',
    description: 'Find the maximum length of a contiguous subarray containing at most 2 distinct integers.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer length.',
    inputs: ['1 2 1', '0 1 2 2', '1 2 3 2 2'],
    solve: (raw) => {
      const a = parseNums(raw), m = new Map<number, number>();
      let l = 0, best = 0;
      for (let r = 0; r < a.length; r++) {
        m.set(a[r], (m.get(a[r]) || 0) + 1);
        while (m.size > 2) {
          const x = a[l++];
          if (m.get(x) === 1) m.delete(x);
          else m.set(x, m.get(x)! - 1);
        }
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-min-size-subarray-sum',
    title: 'Minimum Size Subarray With Sum >= Target',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Shrinking Window',
    description: 'Given positive integers on line 1 and `target` on line 2, find the minimal length of a contiguous subarray whose sum is `>= target`, or `0` if none.',
    inputFormat: 'Line 1: positive integers.\nLine 2: target.',
    outputFormat: 'Integer minimal length.',
    inputs: ['2 3 1 2 4 3\n7', '1 4 4\n4', '1 1 1 1 1\n11'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), target = Number(l2);
      let l = 0, sum = 0, best = Infinity;
      for (let r = 0; r < a.length; r++) {
        sum += a[r];
        while (sum >= target) { best = Math.min(best, r - l + 1); sum -= a[l++]; }
      }
      return `${best === Infinity ? 0 : best}`;
    },
  }),
  buildProblem({
    id: 'sw-subarray-product-less-k',
    title: 'Count Subarrays With Product Strictly Less Than K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Product Sliding Window',
    description: 'Given positive integers on line 1 and `k` on line 2, count contiguous subarrays whose product is strictly `< k`.',
    inputFormat: 'Line 1: positive integers.\nLine 2: integer k.',
    outputFormat: 'Integer count.',
    inputs: ['10 5 2 6\n100', '1 2 3\n0', '1 1 1\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      if (k <= 1) return '0';
      let l = 0, prod = 1, cnt = 0;
      for (let r = 0; r < a.length; r++) {
        prod *= a[r];
        while (prod >= k) prod /= a[l++];
        cnt += r - l + 1;
      }
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'sw-binary-subarrays-with-sum',
    title: 'Binary Subarrays With Exact Sum Goal',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'At-Most-K Window Trick',
    description: 'Given binary array on line 1 and integer `goal` on line 2, count non-empty subarrays whose sum equals `goal`.',
    inputFormat: 'Line 1: 0/1 array.\nLine 2: goal.',
    outputFormat: 'Integer count.',
    inputs: ['1 0 1 0 1\n2', '0 0 0 0 0\n0', '1 1 1\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), g = Number(l2);
      const atMost = (k: number) => {
        if (k < 0) return 0;
        let l = 0, s = 0, c = 0;
        for (let r = 0; r < a.length; r++) {
          s += a[r];
          while (s > k) s -= a[l++];
          c += r - l + 1;
        }
        return c;
      };
      return `${atMost(g) - atMost(g - 1)}`;
    },
  }),
  buildProblem({
    id: 'sw-nice-subarrays-k-odds',
    title: 'Count Nice Subarrays With K Odd Integers',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'At-Most-K Window Trick',
    description: 'Given integers on line 1 and `k` on line 2, count contiguous subarrays containing exactly `k` odd numbers.',
    inputFormat: 'Line 1: integers.\nLine 2: k.',
    outputFormat: 'Integer count.',
    inputs: ['1 1 2 1 1\n3', '2 4 6\n1', '2 2 2 1 2 2 1 2 2 2\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const atMost = (m: number) => {
        if (m < 0) return 0;
        let l = 0, odd = 0, c = 0;
        for (let r = 0; r < a.length; r++) {
          if (Math.abs(a[r]) % 2 === 1) odd++;
          while (odd > m) if (Math.abs(a[l++]) % 2 === 1) odd--;
          c += r - l + 1;
        }
        return c;
      };
      return `${atMost(k) - atMost(k - 1)}`;
    },
  }),
  buildProblem({
    id: 'sw-max-erasure-value',
    title: 'Maximum Sum Unique-Elements Subarray',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Set Sliding Window',
    description: 'Find the maximum sum of any contiguous subarray whose elements are all distinct.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: 'Integer max sum.',
    inputs: ['4 2 4 5 6', '5 2 1 2 5 2 1 2 5', '9 9 9'],
    solve: (raw) => {
      const a = parseNums(raw), seen = new Set<number>();
      let l = 0, sum = 0, best = 0;
      for (const x of a) {
        while (seen.has(x)) { seen.delete(a[l]); sum -= a[l++]; }
        seen.add(x); sum += x; best = Math.max(best, sum);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-equal-substrings-within-budget',
    title: 'Max Substring Length Within Conversion Cost',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Cost Sliding Window',
    description: 'Lines 1 and 2 contain equal-length lowercase strings `s` and `t`; line 3 has `maxCost`. Changing `s[i]` to `t[i]` costs `|s[i]-t[i]|`. Print max convertible substring length.',
    inputFormat: 'Line 1: s.\nLine 2: t.\nLine 3: maxCost.',
    outputFormat: 'Integer max length.',
    inputs: ['abcd\nbcdf\n3', 'abcd\ncdef\n3', 'abcd\nacde\n0'],
    solve: (raw) => {
      const [s, t, cStr] = parseLines(raw);
      const lim = Number(cStr);
      let l = 0, cost = 0, best = 0;
      for (let r = 0; r < s.length; r++) {
        cost += Math.abs(s.charCodeAt(r) - t.charCodeAt(r));
        while (cost > lim) { cost -= Math.abs(s.charCodeAt(l) - t.charCodeAt(l)); l++; }
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-max-points-from-cards',
    title: 'Maximum Points Picking K Cards From Ends',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Complementary Window',
    description: 'Line 1 lists card values; line 2 is `k`. Repeatedly take one card from either end `k` times to maximize total score.',
    inputFormat: 'Line 1: card values.\nLine 2: k.',
    outputFormat: 'Integer max score.',
    inputs: ['1 2 3 4 5 6 1\n3', '2 2 2\n2', '9 7 7 9 7 7 9\n7'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2), total = a.reduce((s, x) => s + x, 0);
      const w = a.length - k;
      if (w === 0) return `${total}`;
      let cur = 0;
      for (let i = 0; i < w; i++) cur += a[i];
      let mn = cur;
      for (let i = w; i < a.length; i++) { cur += a[i] - a[i - w]; mn = Math.min(mn, cur); }
      return `${total - mn}`;
    },
  }),
  buildProblem({
    id: 'sw-find-all-anagrams-indices',
    title: 'Find All Anagram Start Indices in String',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Fixed Frequency Window',
    description: 'Given text `s` (line 1) and pattern `p` (line 2), print all 0-based start indices of `p` anagrams in `s`, or `NONE`.',
    inputFormat: 'Line 1: s.\nLine 2: p.',
    outputFormat: 'Space-separated indices or NONE.',
    inputs: ['cbaebabacd\nabc', 'abab\nab', 'hello\nxyz'],
    solve: (raw) => {
      const [s, p] = parseLines(raw);
      if (p.length > s.length) return 'NONE';
      const cnt = new Array<number>(26).fill(0), cur = new Array<number>(26).fill(0);
      for (const c of p) cnt[c.charCodeAt(0) - 97]++;
      const out: number[] = [];
      for (let i = 0; i < s.length; i++) {
        cur[s.charCodeAt(i) - 97]++;
        if (i >= p.length) cur[s.charCodeAt(i - p.length) - 97]--;
        if (i >= p.length - 1 && cur.every((v, idx) => v === cnt[idx])) out.push(i - p.length + 1);
      }
      return out.length ? out.join(' ') : 'NONE';
    },
  }),
  buildProblem({
    id: 'sw-permutation-in-string',
    title: 'Check If Permutation Exists as Substring',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Fixed Frequency Window',
    description: 'Given short string `s1` (line 1) and longer string `s2` (line 2), print `true` if `s2` contains a permutation of `s1`, else `false`.',
    inputFormat: 'Line 1: s1.\nLine 2: s2.',
    outputFormat: '`true` or `false`.',
    inputs: ['ab\neidbaooo', 'ab\neidboaoo', 'adc\ndcda'],
    solve: (raw) => {
      const [s1, s2] = parseLines(raw);
      if (s1.length > s2.length) return 'false';
      const cnt = new Array<number>(26).fill(0), cur = new Array<number>(26).fill(0);
      for (const c of s1) cnt[c.charCodeAt(0) - 97]++;
      for (let i = 0; i < s2.length; i++) {
        cur[s2.charCodeAt(i) - 97]++;
        if (i >= s1.length) cur[s2.charCodeAt(i - s1.length) - 97]--;
        if (i >= s1.length - 1 && cur.every((v, idx) => v === cnt[idx])) return 'true';
      }
      return 'false';
    },
  }),
  buildProblem({
    id: 'sw-minimum-window-substring',
    title: 'Minimum Window Substring Containing All T Chars',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Advanced',
    topic: 'Variable Window + Counts',
    description: 'Given string `s` (line 1) and `t` (line 2), print the minimum-length substring of `s` containing every character of `t` with multiplicity (or `EMPTY`).',
    inputFormat: 'Line 1: s.\nLine 2: t.',
    outputFormat: 'Minimum substring or EMPTY.',
    inputs: ['ADOBECODEBANC\nABC', 'a\na', 'a\naa'],
    solve: (raw) => {
      const [s, t] = parseLines(raw);
      const need = new Map<string, number>();
      for (const c of t) need.set(c, (need.get(c) || 0) + 1);
      let req = need.size, formed = 0, l = 0, bestLen = Infinity, bestL = 0;
      const win = new Map<string, number>();
      for (let r = 0; r < s.length; r++) {
        const c = s[r];
        win.set(c, (win.get(c) || 0) + 1);
        if (need.has(c) && win.get(c) === need.get(c)) formed++;
        while (l <= r && formed === req) {
          if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
          const ch = s[l++];
          win.set(ch, win.get(ch)! - 1);
          if (need.has(ch) && win.get(ch)! < need.get(ch)!) formed--;
        }
      }
      return bestLen === Infinity ? 'EMPTY' : s.slice(bestL, bestL + bestLen);
    },
  }),
  buildProblem({
    id: 'sw-min-swaps-group-ones',
    title: 'Minimum Swaps to Group All 1s Together (Linear)',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Fixed Window Counting',
    description: 'Given a binary array, find the minimum swaps required to group all `1`s together in any contiguous block.',
    inputFormat: 'Line 1: 0/1 array.',
    outputFormat: 'Integer min swaps.',
    inputs: ['1 0 1 0 1', '0 0 0 1 0', '1 0 1 0 1 0 0 1 1 0 1'],
    solve: (raw) => {
      const a = parseNums(raw), ones = a.reduce((s, x) => s + x, 0);
      if (ones <= 1) return '0';
      let cur = 0, maxOnes = 0;
      for (let i = 0; i < a.length; i++) {
        cur += a[i];
        if (i >= ones) cur -= a[i - ones];
        if (i >= ones - 1) maxOnes = Math.max(maxOnes, cur);
      }
      return `${ones - maxOnes}`;
    },
  }),
  buildProblem({
    id: 'sw-grumpy-owner-satisfaction',
    title: 'Maximize Satisfied Customers With Calm Technique',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Fixed Window Bonus',
    description: 'Line 1: customer counts per minute. Line 2: grumpy flags (`0` calm, `1` grumpy). Line 3: calm spell minutes `X`. Maximize total satisfied customers.',
    inputFormat: 'Line 1: customers.\nLine 2: grumpy 0/1.\nLine 3: X.',
    outputFormat: 'Integer max satisfied.',
    inputs: ['1 0 1 2 1 1 7 5\n0 1 0 1 0 1 0 1\n3', '1\n0\n1', '4 10 10\n1 1 0\n2'],
    solve: (raw) => {
      const [l1, l2, l3] = parseLines(raw);
      const cust = parseNums(l1), grumpy = parseNums(l2), X = Number(l3);
      let base = 0, bonus = 0, maxBonus = 0;
      for (let i = 0; i < cust.length; i++) {
        if (grumpy[i] === 0) base += cust[i];
        else bonus += cust[i];
        if (i >= X && grumpy[i - X] === 1) bonus -= cust[i - X];
        maxBonus = Math.max(maxBonus, bonus);
      }
      return `${base + maxBonus}`;
    },
  }),
  buildProblem({
    id: 'sw-subarrays-k-different-ints',
    title: 'Subarrays With Exactly K Different Integers',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Advanced',
    topic: 'At-Most-K Exact Conversion',
    description: 'Given integers on line 1 and `k` on line 2, count contiguous subarrays containing exactly `k` distinct integers.',
    inputFormat: 'Line 1: integers.\nLine 2: k.',
    outputFormat: 'Integer count.',
    inputs: ['1 2 1 2 3\n2', '1 2 1 3 4\n3', '1 1 1\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      const atMost = (m: number) => {
        const freq = new Map<number, number>();
        let l = 0, c = 0;
        for (let r = 0; r < a.length; r++) {
          freq.set(a[r], (freq.get(a[r]) || 0) + 1);
          while (freq.size > m) {
            const x = a[l++];
            if (freq.get(x) === 1) freq.delete(x);
            else freq.set(x, freq.get(x)! - 1);
          }
          c += r - l + 1;
        }
        return c;
      };
      return `${atMost(k) - atMost(k - 1)}`;
    },
  }),
  buildProblem({
    id: 'sw-max-frequency-k-increments',
    title: 'Frequency of Most Frequent Element After K Increments',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Sort + Sliding Window',
    description: 'Line 1: integers. Line 2: budget `k` of `+1` increments. Print the maximum possible frequency of any element.',
    inputFormat: 'Line 1: integers.\nLine 2: k.',
    outputFormat: 'Integer max frequency.',
    inputs: ['1 2 4\n5', '1 4 8 13\n5', '3 9 6\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1).sort((x, y) => x - y), k = Number(l2);
      let l = 0, sum = 0, best = 0;
      for (let r = 0; r < a.length; r++) {
        sum += a[r];
        while (a[r] * (r - l + 1) - sum > k) sum -= a[l++];
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-count-subarrays-score-less-k',
    title: 'Count Subarrays With Score (Sum * Len) < K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Advanced',
    topic: 'Variable Window',
    description: 'Given positive integers on line 1 and `k` on line 2, count non-empty subarrays whose `sum * length < k`.',
    inputFormat: 'Line 1: positive integers.\nLine 2: k.',
    outputFormat: 'Integer count.',
    inputs: ['2 1 4 3 5\n10', '1 1 1\n5', '5 6 7\n4'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      let l = 0, sum = 0, cnt = 0;
      for (let r = 0; r < a.length; r++) {
        sum += a[r];
        while (l <= r && sum * (r - l + 1) >= k) sum -= a[l++];
        cnt += r - l + 1;
      }
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'sw-defuse-circular-bomb',
    title: 'Defuse Circular Bomb Code',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Circular Window',
    description: 'Given code array (line 1) and key `k` (line 2): replace each element with the sum of next `k` elements if `k > 0`, previous `|k|` elements if `k < 0`, or `0` if `k == 0`.',
    inputFormat: 'Line 1: code array.\nLine 2: k.',
    outputFormat: 'Space-separated decoded array.',
    inputs: ['5 7 1 4\n3', '1 2 3 4\n0', '2 4 9 3\n-2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2), n = a.length;
      if (k === 0) return new Array(n).fill(0).join(' ');
      const res = new Array<number>(n).fill(0);
      for (let i = 0; i < n; i++) {
        let s = 0;
        for (let step = 1; step <= Math.abs(k); step++) {
          const idx = k > 0 ? (i + step) % n : (((i - step) % n) + n) % n;
          s += a[idx];
        }
        res[i] = s;
      }
      return res.join(' ');
    },
  }),
  buildProblem({
    id: 'sw-contains-duplicate-within-k',
    title: 'Check Duplicate Element Within Window K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Window Set',
    description: 'Given integers on line 1 and `k` on line 2, print `true` if two equal elements appear within index distance `<= k`.',
    inputFormat: 'Line 1: integers.\nLine 2: k.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 2 3 1\n3', '1 0 1 1\n1', '1 2 3 1 2 3\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2), win = new Set<number>();
      for (let i = 0; i < a.length; i++) {
        if (win.has(a[i])) return 'true';
        win.add(a[i]);
        if (win.size > k) win.delete(a[i - k]);
      }
      return 'false';
    },
  }),
  buildProblem({
    id: 'sw-substrings-size-three-distinct',
    title: 'Count Good Substrings of Length 3',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Fixed String Window',
    description: 'Count substrings of length 3 in `s` that have all 3 characters distinct.',
    inputFormat: 'Line 1: lowercase string.',
    outputFormat: 'Integer count.',
    inputs: ['xyzzaz', 'aababcabc', 'ab'],
    solve: (raw) => {
      const s = parseLines(raw)[0] || '';
      let c = 0;
      for (let i = 0; i + 2 < s.length; i++) {
        if (s[i] !== s[i + 1] && s[i] !== s[i + 2] && s[i + 1] !== s[i + 2]) c++;
      }
      return `${c}`;
    },
  }),
  buildProblem({
    id: 'sw-min-diff-highest-lowest-k',
    title: 'Minimum Difference Between Highest and Lowest of K Scores',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Sorted Fixed Window',
    description: 'Pick `k` scores from line 1 to minimize `(max - min)` among the chosen `k` scores.',
    inputFormat: 'Line 1: scores.\nLine 2: k.',
    outputFormat: 'Minimum difference.',
    inputs: ['9 4 1 7\n2', '90\n1', '1 5 9 10 12\n3'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1).sort((x, y) => x - y), k = Number(l2);
      let best = Infinity;
      for (let i = 0; i + k - 1 < a.length; i++) best = Math.min(best, a[i + k - 1] - a[i]);
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-longest-nice-binary-subarray',
    title: 'Longest Nice Subarray (Pairwise Bitwise AND Zero)',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Bitmask Sliding Window',
    description: 'Find the maximum length of a contiguous subarray where every pair of distinct elements has bitwise AND equal to `0`.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: 'Integer max length.',
    inputs: ['1 3 8 48 10', '3 1 5 11 13', '1 2 4 8'],
    solve: (raw) => {
      const a = parseNums(raw);
      let l = 0, mask = 0, best = 0;
      for (let r = 0; r < a.length; r++) {
        while ((mask & a[r]) !== 0) mask ^= a[l++];
        mask |= a[r];
        best = Math.max(best, r - l + 1);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'sw-min-recolors-black-blocks',
    title: 'Minimum Recolors to Get K Consecutive Black Blocks',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Fixed String Window',
    description: 'Line 1 has a `B`/`W` string and line 2 has `k`. Find minimum `W -> B` recolors needed to get `k` consecutive `B`s.',
    inputFormat: 'Line 1: string of B/W.\nLine 2: k.',
    outputFormat: 'Integer min recolors.',
    inputs: ['WBBWWBBWBW\n7', 'WBWBBBW\n2', 'BBBB\n4'],
    solve: (raw) => {
      const [s, kStr] = parseLines(raw);
      const k = Number(kStr);
      let w = 0, best = Infinity;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === 'W') w++;
        if (i >= k && s[i - k] === 'W') w--;
        if (i >= k - 1) best = Math.min(best, w);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'rec-factorial',
    title: 'Recursive Factorial',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Recursion Basics',
    description: 'Compute `n!` (`0 <= n <= 20`) recursively.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer n!.',
    inputs: ['5', '0', '12'],
    solve: (raw) => {
      let f = 1n;
      for (let i = 2n; i <= BigInt(raw.trim()); i++) f *= i;
      return f.toString();
    },
  }),
  buildProblem({
    id: 'rec-sum-1-to-n',
    title: 'Recursive Sum of First N Positives',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Recursion Basics',
    description: 'Recursively compute `1 + 2 + ... + n` for `n >= 0`.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer sum.',
    inputs: ['10', '0', '100'],
    solve: (raw) => { const n = Number(raw.trim()); return `${(n * (n + 1)) / 2}`; },
  }),
  buildProblem({
    id: 'rec-power-base-exp',
    title: 'Recursive Integer Power (Base^Exp)',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Divide & Conquer Recursion',
    description: 'Given integers `base` and `exp >= 0`, compute `base ^ exp` recursively.',
    inputFormat: 'Line 1: two integers `base exp`.',
    outputFormat: 'Exact integer result.',
    inputs: ['2 10', '3 5', '7 0'],
    solve: (raw) => { const [b, e] = parseNums(raw).map(BigInt); return (b ** e).toString(); },
  }),
  buildProblem({
    id: 'rec-decimal-to-binary',
    title: 'Recursive Decimal to Binary Conversion',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Recursive Conversion',
    description: 'Convert non-negative integer `n` to its binary representation using recursion.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Binary string.',
    inputs: ['13', '0', '32'],
    solve: (raw) => Number(raw.trim()).toString(2),
  }),
  buildProblem({
    id: 'rec-tower-of-hanoi-moves',
    title: 'Tower of Hanoi Minimum Moves',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Classic Recurrence',
    description: 'Print the minimum number of disk moves required to solve the Tower of Hanoi puzzle for `n` disks (`1 <= n <= 50`).',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Minimum moves.',
    inputs: ['3', '1', '10'],
    solve: (raw) => ((1n << BigInt(raw.trim())) - 1n).toString(),
  }),
  buildProblem({
    id: 'rec-count-all-subsets',
    title: 'Total Subsets Count Including Empty',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Subsets Recursion',
    description: 'Given distinct integers on one line, print the total number of possible subsets `2^n`.',
    inputFormat: 'Line 1: space-separated distinct integers.',
    outputFormat: 'Integer count.',
    inputs: ['1 2 3', '5', '10 20 30 40'],
    solve: (raw) => `${1 << parseNums(raw).length}`,
  }),
  buildProblem({
    id: 'rec-sum-all-subset-sums',
    title: 'Sum of All Subset Sums',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Backtracking / Contribution',
    description: 'Print the sum of the sums of all `2^n` subsets of the given integers.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Single integer.',
    inputs: ['1 2 3', '2 3', '5'],
    solve: (raw) => {
      const a = parseNums(raw), s = a.reduce((acc, x) => acc + x, 0);
      return `${s * (1 << (a.length - 1))}`;
    },
  }),
  buildProblem({
    id: 'rec-subset-sum-exists',
    title: 'Subset Sum Exists',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Backtracking',
    description: 'Line 1 has positive integers; line 2 has `target`. Print `YES` if any subset sums to `target`, else `NO`.',
    inputFormat: 'Line 1: positive integers.\nLine 2: target.',
    outputFormat: '`YES` or `NO`.',
    inputs: ['3 34 4 12 5 2\n9', '3 34 4 12 5 2\n30', '5 10\n0'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), t = Number(l2);
      const dfs = (i: number, rem: number): boolean => rem === 0 ? true : i >= a.length || rem < 0 ? false : dfs(i + 1, rem - a[i]) || dfs(i + 1, rem);
      return dfs(0, t) ? 'YES' : 'NO';
    },
  }),
  buildProblem({
    id: 'rec-count-subsets-target',
    title: 'Count Subsets With Exact Sum K',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Subset Backtracking',
    description: 'Line 1 has non-negative integers; line 2 has target `k`. Count how many subsets sum exactly to `k`.',
    inputFormat: 'Line 1: non-negative integers.\nLine 2: k.',
    outputFormat: 'Integer count.',
    inputs: ['1 2 3 3\n6', '1 1 1 1\n1', '0 0 1\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      let cnt = 0;
      const dfs = (i: number, sum: number) => {
        if (i === a.length) { if (sum === k) cnt++; return; }
        dfs(i + 1, sum + a[i]);
        dfs(i + 1, sum);
      };
      dfs(0, 0);
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'rec-combination-sum-unbounded',
    title: 'Count Unbounded Combinations Summing to Target',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Combination Backtracking',
    description: 'Line 1 has distinct positive candidates; line 2 has `target`. Count unique combinations (ignoring order, unlimited reuse) that sum to `target`.',
    inputFormat: 'Line 1: distinct positives.\nLine 2: target.',
    outputFormat: 'Integer combination count.',
    inputs: ['2 3 6 7\n7', '2 3 5\n8', '2\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), t = Number(l2);
      const dp = new Array<number>(t + 1).fill(0); dp[0] = 1;
      for (const c of a) for (let s = c; s <= t; s++) dp[s] += dp[s - c];
      return `${dp[t]}`;
    },
  }),
  buildProblem({
    id: 'rec-generate-parens-count',
    title: 'Count Well-Formed Parentheses Strings of N Pairs',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Balanced Backtracking',
    description: 'Count how many valid strings can be built using `n` pairs of parentheses `(` and `)`.',
    inputFormat: 'Line 1: integer n (1 <= n <= 12).',
    outputFormat: 'Integer count.',
    inputs: ['3', '1', '4'],
    solve: (raw) => {
      const n = Number(raw.trim());
      let ans = 0;
      const dfs = (o: number, c: number) => {
        if (o === n && c === n) { ans++; return; }
        if (o < n) dfs(o + 1, c);
        if (c < o) dfs(o, c + 1);
      };
      dfs(0, 0);
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'rec-n-queens-solutions-count',
    title: 'N-Queens Distinct Solutions Count',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Advanced',
    topic: 'Backtracking Search',
    description: 'Given board size `n` (`1 <= n <= 10`), print the number of distinct ways to place `n` non-attacking queens on an `n x n` chessboard.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer count of solutions.',
    inputs: ['4', '1', '8'],
    solve: (raw) => {
      const n = Number(raw.trim());
      const cols = new Set<number>(), d1 = new Set<number>(), d2 = new Set<number>();
      let cnt = 0;
      const dfs = (r: number) => {
        if (r === n) { cnt++; return; }
        for (let c = 0; c < n; c++) {
          if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
          cols.add(c); d1.add(r - c); d2.add(r + c);
          dfs(r + 1);
          cols.delete(c); d1.delete(r - c); d2.delete(r + c);
        }
      };
      dfs(0);
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'rec-permutations-count-distinct',
    title: 'Unique Permutations Count With Duplicates',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Permutation Backtracking',
    description: 'Given integers on one line (duplicates possible), count the total number of unique permutations.',
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat: 'Integer count.',
    inputs: ['1 1 2', '1 2 3', '4 4 4'],
    solve: (raw) => {
      const a = parseNums(raw), m = new Map<number, number>();
      a.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
      const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
      let denom = 1;
      for (const c of m.values()) denom *= fact(c);
      return `${fact(a.length) / denom}`;
    },
  }),
  buildProblem({
    id: 'rec-kth-symbol-grammar',
    title: 'Kth Symbol in Binary Grammar Tree',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Recursive Tree',
    description: 'Row 1 is `0`. Each subsequent row replaces `0 -> 01` and `1 -> 10`. Given `n k` (1-indexed), print the `k`-th symbol of row `n`.',
    inputFormat: 'Line 1: `n k`.',
    outputFormat: '`0` or `1`.',
    inputs: ['1 1', '2 2', '4 5'],
    solve: (raw) => {
      const [n, k] = parseNums(raw);
      const f = (row: number, idx: number): number => {
        if (row === 1) return 0;
        const p = f(row - 1, Math.ceil(idx / 2));
        return idx % 2 === 1 ? p : 1 - p;
      };
      return `${f(n, k)}`;
    },
  }),
  buildProblem({
    id: 'rec-palindrome-partition-ways',
    title: 'Count Ways to Partition String Into Palindromes',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Advanced',
    topic: 'String Backtracking',
    description: 'Count the number of ways to partition lowercase string `s` such that every part is a palindrome.',
    inputFormat: 'Line 1: string s.',
    outputFormat: 'Integer partition count.',
    inputs: ['aab', 'a', 'aaa'],
    solve: (raw) => {
      const s = parseLines(raw)[0] || '';
      const isPal = (l: number, r: number) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };
      const dfs = (i: number): number => {
        if (i === s.length) return 1;
        let tot = 0;
        for (let j = i; j < s.length; j++) if (isPal(i, j)) tot += dfs(j + 1);
        return tot;
      };
      return `${dfs(0)}`;
    },
  }),
  buildProblem({
    id: 'rec-binary-watch-valid-times',
    title: 'Count Binary Watch Times With K LEDs On',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Combinatorial Search',
    description: 'A binary watch has 4 hour bits (`0..11`) and 6 minute bits (`0..59`). Given `k` turned-on LEDs, count valid times.',
    inputFormat: 'Line 1: integer k.',
    outputFormat: 'Integer valid time count.',
    inputs: ['1', '0', '9'],
    solve: (raw) => {
      const k = Number(raw.trim());
      const bits = (x: number) => x.toString(2).split('1').length - 1;
      let c = 0;
      for (let h = 0; h < 12; h++) for (let m = 0; m < 60; m++) if (bits(h) + bits(m) === k) c++;
      return `${c}`;
    },
  }),
  buildProblem({
    id: 'rec-letter-combinations-phone',
    title: 'Phone Keypad Letter Combinations Count',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Beginner',
    topic: 'Backtracking Product',
    description: 'Given digits `2-9` (mapping to 3 or 4 letters on a phone keypad), count total possible letter combinations (`0` if empty).',
    inputFormat: 'Line 1: digit string.',
    outputFormat: 'Integer count.',
    inputs: ['23', '79', '2'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      if (!s) return '0';
      const len: Record<string, number> = { '2': 3, '3': 3, '4': 3, '5': 3, '6': 3, '7': 4, '8': 3, '9': 4 };
      return `${s.split('').reduce((p, d) => p * (len[d] || 1), 1)}`;
    },
  }),
  buildProblem({
    id: 'rec-gray-code-sequence',
    title: 'N-Bit Gray Code Sequence',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Recursive Reflection / Bits',
    description: 'Given `n` (`1 <= n <= 5`), print the `2^n` integers of the standard reflected binary Gray code sequence starting at `0`.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Space-separated Gray code integers.',
    inputs: ['2', '1', '3'],
    solve: (raw) => {
      const n = Number(raw.trim()), out: number[] = [];
      for (let i = 0; i < (1 << n); i++) out.push(i ^ (i >> 1));
      return out.join(' ');
    },
  }),
  buildProblem({
    id: 'rec-count-strictly-increasing-digits',
    title: 'Count Numbers of N Digits Strictly Increasing',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Digit Backtracking',
    description: 'Count how many `n`-digit positive integers (`1 <= n <= 9`) have strictly increasing digits from left to right (1..9).',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer count.',
    inputs: ['1', '2', '9'],
    solve: (raw) => {
      const n = Number(raw.trim());
      let ans = 1;
      for (let i = 1; i <= n; i++) ans = (ans * (9 - n + i)) / i;
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'rec-restore-ip-addresses-count',
    title: 'Count Valid IPv4 Addresses Restorable From Digits',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Segment Backtracking',
    description: 'Given a digit string, count how many valid IPv4 addresses (`0-255` per octet, no leading zeros except `0`) can be formed.',
    inputFormat: 'Line 1: digits string.',
    outputFormat: 'Integer valid IP count.',
    inputs: ['25525511135', '0000', '101023'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      let cnt = 0;
      const dfs = (idx: number, parts: number) => {
        if (parts === 4) { if (idx === s.length) cnt++; return; }
        for (let len = 1; len <= 3 && idx + len <= s.length; len++) {
          const seg = s.slice(idx, idx + len);
          if ((seg.length > 1 && seg[0] === '0') || Number(seg) > 255) continue;
          dfs(idx + len, parts + 1);
        }
      };
      dfs(0, 0);
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'rec-lexicographical-1-to-n',
    title: 'Numbers 1 to N in Lexicographical Order',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Trie / DFS Recursion',
    description: 'Given `n`, print integers `1..n` sorted in dictionary (lexicographical) order.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Space-separated integers.',
    inputs: ['13', '2', '20'],
    solve: (raw) => {
      const n = Number(raw.trim()), out: string[] = [];
      for (let i = 1; i <= n; i++) out.push(String(i));
      return out.sort().join(' ');
    },
  }),
  buildProblem({
    id: 'rec-max-split-even-positives',
    title: 'Maximum Split of Positive Even Integers',
    concept: 'Sliding Window & Recursion',
    difficulty: 'Intermediate',
    topic: 'Greedy / Recursive Split',
    description: 'Split even integer `n` into the maximum number of distinct positive even integers summing to `n`, or `-1` if `n` is odd. Print space-separated sorted ascending.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Space-separated even integers or -1.',
    inputs: ['12', '7', '28'],
    solve: (raw) => {
      let n = Number(raw.trim());
      if (n % 2 !== 0) return '-1';
      const out: number[] = [];
      let cur = 2;
      while (cur <= n) { out.push(cur); n -= cur; cur += 2; }
      out[out.length - 1] += n;
      return out.join(' ');
    },
  }),
];

// ============================================================================
// 8. DYNAMIC PROGRAMMING (52 distinct problems)
// ============================================================================
const DP_PROBLEMS: PracticeProblem[] = [
  buildProblem({
    id: 'dp-climbing-stairs',
    title: 'Climbing Stairs Ways',
    concept: 'Dynamic Programming',
    difficulty: 'Beginner',
    topic: '1D Fibonacci DP',
    description: 'You climb `n` steps taking 1 or 2 steps at a time. Print the number of distinct ways to reach the top.',
    inputFormat: 'Line 1: integer n (1 <= n <= 45).',
    outputFormat: 'Integer ways.',
    inputs: ['3', '5', '10'],
    solve: (raw) => {
      const n = Number(raw.trim());
      let a = 1, b = 1;
      for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
      return `${b}`;
    },
  }),
  buildProblem({
    id: 'dp-min-cost-climbing-stairs',
    title: 'Minimum Cost Climbing Stairs',
    concept: 'Dynamic Programming',
    difficulty: 'Beginner',
    topic: '1D Cost DP',
    description: 'Given step costs (you may start at step 0 or 1, and advance 1 or 2 steps), find the minimum cost to reach past the last step.',
    inputFormat: 'Line 1: integer step costs.',
    outputFormat: 'Minimum total cost.',
    inputs: ['10 15 20', '1 100 1 1 1 100 1 1 100 1', '5 10'],
    solve: (raw) => {
      const c = parseNums(raw);
      let a = 0, b = 0;
      for (let i = 2; i <= c.length; i++) [a, b] = [b, Math.min(b + c[i - 1], a + c[i - 2])];
      return `${b}`;
    },
  }),
  buildProblem({
    id: 'dp-house-robber',
    title: 'Non-Adjacent Maximum Sum',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '1D State Transition',
    description: 'Maximize the sum of non-negative elements picked such that no two picked elements are adjacent.',
    inputFormat: 'Line 1: non-negative integers.',
    outputFormat: 'Integer max sum.',
    inputs: ['1 2 3 1', '2 7 9 3 1', '5 10'],
    solve: (raw) => {
      const a = parseNums(raw);
      let p2 = 0, p1 = 0;
      for (const x of a) [p2, p1] = [p1, Math.max(p1, p2 + x)];
      return `${p1}`;
    },
  }),
  buildProblem({
    id: 'dp-house-robber-circular',
    title: 'Circular Non-Adjacent Maximum Sum',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Circular 1D DP',
    description: 'Same as Non-Adjacent Maximum Sum, except the first and last elements are also considered adjacent in a circle.',
    inputFormat: 'Line 1: non-negative integers.',
    outputFormat: 'Integer max sum.',
    inputs: ['2 3 2', '1 2 3 1', '1 2 3'],
    solve: (raw) => {
      const a = parseNums(raw);
      if (a.length === 1) return `${a[0]}`;
      const rob = (arr: number[]) => {
        let p2 = 0, p1 = 0;
        for (const x of arr) [p2, p1] = [p1, Math.max(p1, p2 + x)];
        return p1;
      };
      return `${Math.max(rob(a.slice(0, -1)), rob(a.slice(1)))}`;
    },
  }),
  buildProblem({
    id: 'dp-delete-and-earn',
    title: 'Delete and Earn Maximum Points',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Value-Indexed House Robber',
    description: 'Picking integer `x` earns `x` points (for each copy) and deletes all `x - 1` and `x + 1`. Print maximum points possible.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: 'Integer max points.',
    inputs: ['3 4 2', '2 2 3 3 3 4', '1 1 1'],
    solve: (raw) => {
      const a = parseNums(raw), mx = Math.max(...a), pts = new Array<number>(mx + 1).fill(0);
      a.forEach((x) => (pts[x] += x));
      let p2 = 0, p1 = 0;
      for (const x of pts) [p2, p1] = [p1, Math.max(p1, p2 + x)];
      return `${p1}`;
    },
  }),
  buildProblem({
    id: 'dp-max-subarray-kadane',
    title: 'Maximum Subarray Sum (Kadane)',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Kadane Algorithm',
    description: 'Find the contiguous subarray with the largest sum and print that maximum sum.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer max sum.',
    inputs: ['-2 1 -3 4 -1 2 1 -5 4', '5 4 -1 7 8', '-8 -3 -6 -2 -5'],
    solve: (raw) => {
      const a = parseNums(raw);
      let cur = a[0], best = a[0];
      for (let i = 1; i < a.length; i++) { cur = Math.max(a[i], cur + a[i]); best = Math.max(best, cur); }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-min-subarray-sum',
    title: 'Minimum Contiguous Subarray Sum',
    concept: 'Dynamic Programming',
    difficulty: 'Beginner',
    topic: 'Kadane Minimum',
    description: 'Find the contiguous non-empty subarray with the smallest sum and print that minimum sum.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer min sum.',
    inputs: ['3 -4 2 -3 -1 7 -5', '1 2 3', '-5 -2 4 -10'],
    solve: (raw) => {
      const a = parseNums(raw);
      let cur = a[0], best = a[0];
      for (let i = 1; i < a.length; i++) { cur = Math.min(a[i], cur + a[i]); best = Math.min(best, cur); }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-max-circular-subarray',
    title: 'Maximum Sum Circular Subarray',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Circular Kadane',
    description: 'Find the maximum possible sum of a non-empty subarray in a circular integer array.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer max circular sum.',
    inputs: ['1 -2 3 -2', '5 -3 5', '-3 -2 -3'],
    solve: (raw) => {
      const a = parseNums(raw);
      let tot = 0, curMx = 0, mx = -Infinity, curMn = 0, mn = Infinity;
      for (const x of a) {
        tot += x;
        curMx = Math.max(x, curMx + x); mx = Math.max(mx, curMx);
        curMn = Math.min(x, curMn + x); mn = Math.min(mn, curMn);
      }
      return `${mx > 0 ? Math.max(mx, tot - mn) : mx}`;
    },
  }),
  buildProblem({
    id: 'dp-max-product-subarray',
    title: 'Maximum Product Contiguous Subarray',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Min/Max Track DP',
    description: 'Find a contiguous non-empty subarray that has the largest product and print that product.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer max product.',
    inputs: ['2 3 -2 4', '-2 0 -1', '-2 3 -4'],
    solve: (raw) => {
      const a = parseNums(raw);
      let mx = a[0], mn = a[0], best = a[0];
      for (let i = 1; i < a.length; i++) {
        if (a[i] < 0) [mx, mn] = [mn, mx];
        mx = Math.max(a[i], mx * a[i]);
        mn = Math.min(a[i], mn * a[i]);
        best = Math.max(best, mx);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-buy-sell-stock-cooldown',
    title: 'Best Stock Profit With 1-Day Cooldown',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: 'State Machine DP',
    description: 'Given daily stock prices, maximize profit with unlimited transactions, except after selling you must wait 1 cooldown day before buying again.',
    inputFormat: 'Line 1: prices.',
    outputFormat: 'Integer max profit.',
    inputs: ['1 2 3 0 2', '1', '2 1 4'],
    solve: (raw) => {
      const p = parseNums(raw);
      let hold = -p[0], sold = 0, rest = 0;
      for (let i = 1; i < p.length; i++) {
        const nh = Math.max(hold, rest - p[i]);
        const ns = hold + p[i];
        const nr = Math.max(rest, sold);
        hold = nh; sold = ns; rest = nr;
      }
      return `${Math.max(sold, rest)}`;
    },
  }),
  buildProblem({
    id: 'dp-buy-sell-stock-fee',
    title: 'Best Stock Profit With Transaction Fee',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'State Machine DP',
    description: 'Line 1: daily prices. Line 2: transaction fee charged per completed sale. Print maximum total profit.',
    inputFormat: 'Line 1: prices.\nLine 2: fee.',
    outputFormat: 'Integer max profit.',
    inputs: ['1 3 2 8 4 9\n2', '1 3 7 5 10 3\n3', '5 4 3\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const p = parseNums(l1), fee = Number(l2);
      let hold = -p[0], cash = 0;
      for (let i = 1; i < p.length; i++) {
        cash = Math.max(cash, hold + p[i] - fee);
        hold = Math.max(hold, cash - p[i]);
      }
      return `${cash}`;
    },
  }),
  buildProblem({
    id: 'dp-buy-sell-stock-two-tx',
    title: 'Best Stock Profit With At Most Two Transactions',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: 'Multi-State Stock DP',
    description: 'Given daily stock prices, find the maximum profit achievable with at most 2 non-overlapping buy-sell transactions.',
    inputFormat: 'Line 1: prices.',
    outputFormat: 'Integer max profit.',
    inputs: ['3 3 5 0 0 3 1 4', '1 2 3 4 5', '7 6 4 3 1'],
    solve: (raw) => {
      let b1 = -Infinity, s1 = 0, b2 = -Infinity, s2 = 0;
      for (const p of parseNums(raw)) {
        b1 = Math.max(b1, -p);
        s1 = Math.max(s1, b1 + p);
        b2 = Math.max(b2, s1 - p);
        s2 = Math.max(s2, b2 + p);
      }
      return `${s2}`;
    },
  }),
  buildProblem({
    id: 'dp-coin-change-min',
    title: 'Minimum Coins for Amount',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Unbounded Knapsack',
    description: 'Line 1: coin denominations. Line 2: target amount. Print fewest coins needed, or `-1` if impossible.',
    inputFormat: 'Line 1: coin values.\nLine 2: target amount.',
    outputFormat: 'Minimum coins or -1.',
    inputs: ['1 2 5\n11', '2\n3', '1 5 10\n0'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const coins = parseNums(l1), amt = Number(l2);
      const dp = new Array<number>(amt + 1).fill(Infinity); dp[0] = 0;
      for (let x = 1; x <= amt; x++) for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
      return `${dp[amt] === Infinity ? -1 : dp[amt]}`;
    },
  }),
  buildProblem({
    id: 'dp-coin-change-ways',
    title: 'Coin Change II (Number of Combinations)',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Unbounded Knapsack Counting',
    description: 'Line 1: coin denominations. Line 2: amount. Count the number of combinations summing to amount.',
    inputFormat: 'Line 1: coins.\nLine 2: amount.',
    outputFormat: 'Integer combination count.',
    inputs: ['1 2 5\n5', '2\n3', '10\n10'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const coins = parseNums(l1), amt = Number(l2);
      const dp = new Array<number>(amt + 1).fill(0); dp[0] = 1;
      for (const c of coins) for (let s = c; s <= amt; s++) dp[s] += dp[s - c];
      return `${dp[amt]}`;
    },
  }),
  buildProblem({
    id: 'dp-combination-sum-iv',
    title: 'Ordered Permutations Summing to Target',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Ordered 1D DP',
    description: 'Line 1: distinct positives. Line 2: target. Count ordered sequences that add up to target.',
    inputFormat: 'Line 1: positives.\nLine 2: target.',
    outputFormat: 'Integer count.',
    inputs: ['1 2 3\n4', '9\n3', '1 2\n3'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), t = Number(l2);
      const dp = new Array<number>(t + 1).fill(0); dp[0] = 1;
      for (let s = 1; s <= t; s++) for (const x of a) if (x <= s) dp[s] += dp[s - x];
      return `${dp[t]}`;
    },
  }),
  buildProblem({
    id: 'dp-perfect-squares-min',
    title: 'Least Perfect Squares Summing to N',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '1D Coin-Like DP',
    description: 'Given positive integer `n`, find the least number of perfect square numbers (`1, 4, 9, ...`) that sum to `n`.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Minimum count.',
    inputs: ['12', '13', '1'],
    solve: (raw) => {
      const n = Number(raw.trim()), dp = new Array<number>(n + 1).fill(Infinity);
      dp[0] = 0;
      for (let i = 1; i <= n; i++) for (let j = 1; j * j <= i; j++) dp[i] = Math.min(dp[i], dp[i - j * j] + 1);
      return `${dp[n]}`;
    },
  }),
  buildProblem({
    id: 'dp-integer-break-max-product',
    title: 'Integer Break Into >= 2 Parts Max Product',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Partition DP',
    description: 'Break integer `n >= 2` into the sum of at least two positive integers to maximize their product.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer max product.',
    inputs: ['2', '10', '8'],
    solve: (raw) => {
      const n = Number(raw.trim()), dp = new Array<number>(n + 1).fill(0);
      for (let i = 2; i <= n; i++) for (let j = 1; j < i; j++) dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]));
      return `${dp[n]}`;
    },
  }),
  buildProblem({
    id: 'dp-decode-ways',
    title: 'Decode Digit String to A-Z Ways',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '1D String DP',
    description: '`1->A, ..., 26->Z`. Given a digit string, count total ways to decode it (`0` if invalid).',
    inputFormat: 'Line 1: digit string.',
    outputFormat: 'Integer decode ways.',
    inputs: ['12', '226', '06'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      const dp = new Array<number>(s.length + 1).fill(0); dp[0] = 1;
      for (let i = 1; i <= s.length; i++) {
        if (s[i - 1] !== '0') dp[i] += dp[i - 1];
        if (i >= 2) {
          const v = Number(s.slice(i - 2, i));
          if (v >= 10 && v <= 26) dp[i] += dp[i - 2];
        }
      }
      return `${dp[s.length]}`;
    },
  }),
  buildProblem({
    id: 'dp-longest-increasing-subseq',
    title: 'Longest Increasing Subsequence (LIS) Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Patience / 1D DP',
    description: 'Find the length of the longest strictly increasing subsequence in an integer array.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer LIS length.',
    inputs: ['10 9 2 5 3 7 101 18', '0 1 0 3 2 3', '7 7 7 7'],
    solve: (raw) => {
      const tails: number[] = [];
      for (const x of parseNums(raw)) {
        let l = 0, r = tails.length;
        while (l < r) { const m = (l + r) >> 1; tails[m] < x ? (l = m + 1) : (r = m); }
        tails[l] = x;
      }
      return `${tails.length}`;
    },
  }),
  buildProblem({
    id: 'dp-number-of-lis',
    title: 'Number of Longest Increasing Subsequences',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: '2-Array LIS DP',
    description: 'Count how many strictly increasing subsequences achieve the maximum possible LIS length.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer count.',
    inputs: ['1 3 5 4 7', '2 2 2 2 2', '1 2 4 3 5'],
    solve: (raw) => {
      const a = parseNums(raw), n = a.length;
      const len = new Array<number>(n).fill(1), cnt = new Array<number>(n).fill(1);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < i; j++) if (a[j] < a[i]) {
          if (len[j] + 1 > len[i]) { len[i] = len[j] + 1; cnt[i] = cnt[j]; }
          else if (len[j] + 1 === len[i]) cnt[i] += cnt[j];
        }
      }
      const mx = Math.max(...len);
      return `${cnt.reduce((s, c, i) => s + (len[i] === mx ? c : 0), 0)}`;
    },
  }),
  buildProblem({
    id: 'dp-longest-bitonic-subseq',
    title: 'Longest Bitonic Subsequence Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Forward + Backward LIS',
    description: 'Find the longest subsequence that first strictly increases and then strictly decreases (purely increasing or decreasing allowed).',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer max length.',
    inputs: ['1 11 2 10 4 5 2 1', '1 2 3 4', '4 3 2 1'],
    solve: (raw) => {
      const a = parseNums(raw), n = a.length;
      const inc = new Array<number>(n).fill(1), dec = new Array<number>(n).fill(1);
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (a[j] < a[i]) inc[i] = Math.max(inc[i], inc[j] + 1);
      for (let i = n - 1; i >= 0; i--) for (let j = n - 1; j > i; j--) if (a[j] < a[i]) dec[i] = Math.max(dec[i], dec[j] + 1);
      let best = 0;
      for (let i = 0; i < n; i++) best = Math.max(best, inc[i] + dec[i] - 1);
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-max-sum-increasing-subseq',
    title: 'Maximum Sum Strictly Increasing Subsequence',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Weighted LIS DP',
    description: 'Find the maximum sum of any strictly increasing subsequence of the given array.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: 'Integer max sum.',
    inputs: ['1 101 2 3 100 4 5', '10 5 4 3', '3 4 5 10'],
    solve: (raw) => {
      const a = parseNums(raw), dp = [...a];
      for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + a[i]);
      return `${Math.max(...dp)}`;
    },
  }),
  buildProblem({
    id: 'dp-longest-common-subseq',
    title: 'Longest Common Subsequence (LCS) Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '2D String DP',
    description: 'Given two strings on lines 1 and 2, print the length of their longest common subsequence.',
    inputFormat: 'Line 1: string s1.\nLine 2: string s2.',
    outputFormat: 'Integer LCS length.',
    inputs: ['abcde\nace', 'abc\nabc', 'abc\ndef'],
    solve: (raw) => {
      const [a, b] = parseLines(raw);
      const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
      return `${dp[a.length][b.length]}`;
    },
  }),
  buildProblem({
    id: 'dp-longest-common-substring',
    title: 'Longest Common Contiguous Substring Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '2D String DP',
    description: 'Given two strings on lines 1 and 2, find the length of their longest common contiguous substring.',
    inputFormat: 'Line 1: string s1.\nLine 2: string s2.',
    outputFormat: 'Integer length.',
    inputs: ['ABCDGH\nACDGHR', 'abc\ndef', 'programming\ngrammar'],
    solve: (raw) => {
      const [a, b] = parseLines(raw);
      const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      let best = 0;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; best = Math.max(best, dp[i][j]); }
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-longest-palindromic-subseq',
    title: 'Longest Palindromic Subsequence Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Interval DP',
    description: 'Find the length of the longest palindromic subsequence in string `s`.',
    inputFormat: 'Line 1: string s.',
    outputFormat: 'Integer length.',
    inputs: ['bbbab', 'cbbd', 'racecar'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim(), n = s.length;
      const dp = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      for (let i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (let j = i + 1; j < n; j++) {
          dp[i][j] = s[i] === s[j] ? dp[i + 1][j - 1] + 2 : Math.max(dp[i + 1][j], dp[i][j - 1]);
        }
      }
      return `${dp[0][n - 1]}`;
    },
  }),
  buildProblem({
    id: 'dp-edit-distance',
    title: 'Minimum Edit Distance (Levenshtein)',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: '2D String Transformation',
    description: 'Find the minimum number of insertions, deletions, or replacements to convert word1 (line 1) to word2 (line 2).',
    inputFormat: 'Line 1: word1.\nLine 2: word2.',
    outputFormat: 'Integer min operations.',
    inputs: ['horse\nros', 'intention\nexecution', 'cat\ncut'],
    solve: (raw) => {
      const [a, b] = parseLines(raw);
      const dp = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
      return `${dp[a.length][b.length]}`;
    },
  }),
  buildProblem({
    id: 'dp-distinct-subsequences-count',
    title: 'Count Distinct Occurrences of Subsequence T in S',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: '2D Counting DP',
    description: 'Given strings `s` (line 1) and `t` (line 2), count distinct subsequences of `s` equal to `t`.',
    inputFormat: 'Line 1: s.\nLine 2: t.',
    outputFormat: 'Integer count.',
    inputs: ['rabbbit\nrabbit', 'babgbag\nbag', 'abc\nd'],
    solve: (raw) => {
      const [s, t] = parseLines(raw);
      const dp = new Array<number>(t.length + 1).fill(0); dp[0] = 1;
      for (const c of s) for (let j = t.length; j >= 1; j--) if (c === t[j - 1]) dp[j] += dp[j - 1];
      return `${dp[t.length]}`;
    },
  }),
  buildProblem({
    id: 'dp-shortest-common-supersequence-len',
    title: 'Shortest Common Supersequence Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '2D LCS Extension',
    description: 'Find the length of the shortest string that contains both `s1` and `s2` as subsequences.',
    inputFormat: 'Line 1: s1.\nLine 2: s2.',
    outputFormat: 'Integer length.',
    inputs: ['abac\ncab', 'geek\neke', 'abc\ndef'],
    solve: (raw) => {
      const [a, b] = parseLines(raw);
      const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
      return `${a.length + b.length - dp[a.length][b.length]}`;
    },
  }),
  buildProblem({
    id: 'dp-min-ascii-delete-sum',
    title: 'Minimum ASCII Delete Sum for Equal Strings',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Weighted 2D LCS',
    description: 'Find the minimum ASCII sum of deleted characters to make strings `s1` and `s2` identical.',
    inputFormat: 'Line 1: s1.\nLine 2: s2.',
    outputFormat: 'Integer min ASCII sum.',
    inputs: ['sea\neat', 'delete\nleet', 'ab\nab'],
    solve: (raw) => {
      const [a, b] = parseLines(raw);
      const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i++) dp[i][0] = dp[i - 1][0] + a.charCodeAt(i - 1);
      for (let j = 1; j <= b.length; j++) dp[0][j] = dp[0][j - 1] + b.charCodeAt(j - 1);
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : Math.min(dp[i - 1][j] + a.charCodeAt(i - 1), dp[i][j - 1] + b.charCodeAt(j - 1));
      }
      return `${dp[a.length][b.length]}`;
    },
  }),
  buildProblem({
    id: 'dp-min-insertions-palindrome',
    title: 'Minimum Character Insertions for Palindrome',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: 'Interval String DP',
    description: 'Find the minimum number of character insertions required anywhere to turn string `s` into a palindrome.',
    inputFormat: 'Line 1: string s.',
    outputFormat: 'Integer min insertions.',
    inputs: ['zzazz', 'mbadm', 'leetcode'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim(), n = s.length;
      const dp = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      for (let i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (let j = i + 1; j < n; j++) dp[i][j] = s[i] === s[j] ? dp[i + 1][j - 1] + 2 : Math.max(dp[i + 1][j], dp[i][j - 1]);
      }
      return `${n - dp[0][n - 1]}`;
    },
  }),
  buildProblem({
    id: 'dp-knapsack-01',
    title: '0/1 Knapsack Maximum Value',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '0/1 Knapsack DP',
    description: 'Line 1: item weights. Line 2: item values. Line 3: knapsack capacity `W`. Each item used at most once. Print max total value.',
    inputFormat: 'Line 1: weights.\nLine 2: values.\nLine 3: W.',
    outputFormat: 'Integer max value.',
    inputs: ['1 2 3\n6 10 12\n5', '4 5 1\n1 2 3\n4', '10 20 30\n60 100 120\n50'],
    solve: (raw) => {
      const [l1, l2, l3] = parseLines(raw);
      const w = parseNums(l1), v = parseNums(l2), W = Number(l3);
      const dp = new Array<number>(W + 1).fill(0);
      for (let i = 0; i < w.length; i++) for (let cap = W; cap >= w[i]; cap--) dp[cap] = Math.max(dp[cap], dp[cap - w[i]] + v[i]);
      return `${dp[W]}`;
    },
  }),
  buildProblem({
    id: 'dp-unbounded-knapsack',
    title: 'Unbounded Knapsack Maximum Value',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Unbounded Knapsack DP',
    description: 'Line 1: item weights. Line 2: item values. Line 3: capacity `W`. Each item can be chosen unlimited times. Print max total value.',
    inputFormat: 'Line 1: weights.\nLine 2: values.\nLine 3: W.',
    outputFormat: 'Integer max value.',
    inputs: ['1 3 4 5\n10 40 50 70\n8', '2 4 6\n5 11 13\n10', '5\n10\n4'],
    solve: (raw) => {
      const [l1, l2, l3] = parseLines(raw);
      const w = parseNums(l1), v = parseNums(l2), W = Number(l3);
      const dp = new Array<number>(W + 1).fill(0);
      for (let cap = 1; cap <= W; cap++) for (let i = 0; i < w.length; i++) if (w[i] <= cap) dp[cap] = Math.max(dp[cap], dp[cap - w[i]] + v[i]);
      return `${dp[W]}`;
    },
  }),
  buildProblem({
    id: 'dp-partition-equal-subset-sum',
    title: 'Partition Array Into Two Equal-Sum Subsets',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Subset Sum DP',
    description: 'Print `true` if the positive integer array can be partitioned into two subsets with equal sums, else `false`.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 5 11 5', '1 2 3 5', '2 2 1 1'],
    solve: (raw) => {
      const a = parseNums(raw), tot = a.reduce((s, x) => s + x, 0);
      if (tot % 2 !== 0) return 'false';
      const target = tot / 2, dp = new Array<boolean>(target + 1).fill(false); dp[0] = true;
      for (const x of a) for (let s = target; s >= x; s--) if (dp[s - x]) dp[s] = true;
      return dp[target] ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'dp-target-sum-signs-ways',
    title: 'Target Sum Ways Using + and - Signs',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Subset Sum Counting',
    description: 'Line 1: non-negative integers. Line 2: `target`. Count ways to assign `+` or `-` before each integer so the expression evaluates to `target`.',
    inputFormat: 'Line 1: non-negative integers.\nLine 2: target.',
    outputFormat: 'Integer number of ways.',
    inputs: ['1 1 1 1 1\n3', '1\n1', '1 2 1\n0'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), target = Number(l2), tot = a.reduce((s, x) => s + x, 0);
      if (Math.abs(target) > tot || (tot + target) % 2 !== 0) return '0';
      const goal = (tot + target) / 2, dp = new Array<number>(goal + 1).fill(0); dp[0] = 1;
      for (const x of a) for (let s = goal; s >= x; s--) dp[s] += dp[s - x];
      return `${dp[goal]}`;
    },
  }),
  buildProblem({
    id: 'dp-last-stone-weight-ii',
    title: 'Minimize Difference of Two Subset Sums (Last Stone II)',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Subset Sum Min Diff',
    description: 'Repeatedly smash two stones `x <= y` replacing with `y - x`. Print the smallest possible weight of the last remaining stone (`0` if none).',
    inputFormat: 'Line 1: positive stone weights.',
    outputFormat: 'Minimum remaining weight.',
    inputs: ['2 7 4 1 8 1', '31 26 33 21 40', '1 1'],
    solve: (raw) => {
      const a = parseNums(raw), tot = a.reduce((s, x) => s + x, 0), half = Math.floor(tot / 2);
      const dp = new Array<boolean>(half + 1).fill(false); dp[0] = true;
      for (const x of a) for (let s = half; s >= x; s--) if (dp[s - x]) dp[s] = true;
      for (let s = half; s >= 0; s--) if (dp[s]) return `${tot - 2 * s}`;
      return `${tot}`;
    },
  }),
  buildProblem({
    id: 'dp-rod-cutting-max-revenue',
    title: 'Rod Cutting Maximum Revenue',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Unbounded Partition DP',
    description: 'Given price list where index `i` (0-based) is the price of a piece of length `i + 1` (for rod length `N = prices.length`), print maximum revenue from cutting.',
    inputFormat: 'Line 1: space-separated prices for lengths 1..N.',
    outputFormat: 'Integer max revenue.',
    inputs: ['1 5 8 9 10 17 17 20', '3 5 8 9 10 17 17 20', '2 5 7 8'],
    solve: (raw) => {
      const p = parseNums(raw), n = p.length, dp = new Array<number>(n + 1).fill(0);
      for (let len = 1; len <= n; len++) for (let cut = 1; cut <= len; cut++) dp[len] = Math.max(dp[len], p[cut - 1] + dp[len - cut]);
      return `${dp[n]}`;
    },
  }),
  buildProblem({
    id: 'dp-jump-game-min-jumps',
    title: 'Jump Game Minimum Jumps to End',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Greedy / Jump DP',
    description: '`nums[i]` is max forward jump from index `i`. Print the minimum number of jumps to reach the last index.',
    inputFormat: 'Line 1: non-negative max jumps.',
    outputFormat: 'Integer minimum jumps.',
    inputs: ['2 3 1 1 4', '2 3 0 1 4', '1'],
    solve: (raw) => {
      const a = parseNums(raw);
      let jumps = 0, curEnd = 0, far = 0;
      for (let i = 0; i < a.length - 1; i++) {
        far = Math.max(far, i + a[i]);
        if (i === curEnd) { jumps++; curEnd = far; }
      }
      return `${jumps}`;
    },
  }),
  buildProblem({
    id: 'dp-word-break-check',
    title: 'Word Break Segmentation Check',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Prefix Word DP',
    description: 'Line 1: target string `s`. Line 2: space-separated dictionary words. Print `true` if `s` can be segmented into dictionary words.',
    inputFormat: 'Line 1: s.\nLine 2: words.',
    outputFormat: '`true` or `false`.',
    inputs: ['leetcode\nleet code', 'applepenapple\napple pen', 'catsandog\ncats dog sand and cat'],
    solve: (raw) => {
      const [s, wLine] = parseLines(raw);
      const dict = new Set(wLine.trim().split(/\s+/)), dp = new Array<boolean>(s.length + 1).fill(false);
      dp[0] = true;
      for (let i = 1; i <= s.length; i++) {
        for (let j = 0; j < i; j++) if (dp[j] && dict.has(s.slice(j, i))) { dp[i] = true; break; }
      }
      return dp[s.length] ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'dp-arithmetic-slices-count',
    title: 'Count Arithmetic Subarrays of Length >= 3',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '1D Run DP',
    description: 'Count contiguous subarrays of length `>= 3` that form an arithmetic progression.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer count.',
    inputs: ['1 2 3 4', '1', '1 3 5 7 9'],
    solve: (raw) => {
      const a = parseNums(raw);
      let cur = 0, tot = 0;
      for (let i = 2; i < a.length; i++) {
        if (a[i] - a[i - 1] === a[i - 1] - a[i - 2]) { cur++; tot += cur; }
        else cur = 0;
      }
      return `${tot}`;
    },
  }),
  buildProblem({
    id: 'dp-count-sorted-vowel-strings',
    title: 'Count Lexicographically Sorted Vowel Strings of Length N',
    concept: 'Dynamic Programming',
    difficulty: 'Beginner',
    topic: 'Combinatorics / 5-State DP',
    description: 'Count strings of length `n` consisting only of vowels (`a,e,i,o,u`) that are lexicographically sorted.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer count.',
    inputs: ['1', '2', '33'],
    solve: (raw) => {
      const n = Number(raw.trim());
      return `${((n + 4) * (n + 3) * (n + 2) * (n + 1)) / 24}`;
    },
  }),
  buildProblem({
    id: 'dp-nth-ugly-number',
    title: 'Nth Ugly Number (Factors 2, 3, 5)',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '3-Pointer DP',
    description: 'Find the `n`-th positive integer whose only prime factors are 2, 3, and 5 (`1` is the 1st).',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Single integer.',
    inputs: ['10', '1', '15'],
    solve: (raw) => {
      const n = Number(raw.trim()), dp = [1];
      let i2 = 0, i3 = 0, i5 = 0;
      while (dp.length < n) {
        const nxt = Math.min(dp[i2] * 2, dp[i3] * 3, dp[i5] * 5);
        dp.push(nxt);
        if (nxt === dp[i2] * 2) i2++;
        if (nxt === dp[i3] * 3) i3++;
        if (nxt === dp[i5] * 5) i5++;
      }
      return `${dp[n - 1]}`;
    },
  }),
  buildProblem({
    id: 'dp-unique-bst-catalan',
    title: 'Number of Structurally Unique BSTs With N Nodes',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Interval Tree DP',
    description: 'Given `n` (`1 <= n <= 19`), print how many structurally unique Binary Search Trees store values `1..n`.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer count.',
    inputs: ['3', '1', '5'],
    solve: (raw) => {
      const n = Number(raw.trim()), dp = new Array<number>(n + 1).fill(0);
      dp[0] = 1; dp[1] = 1;
      for (let nodes = 2; nodes <= n; nodes++) {
        for (let root = 1; root <= nodes; root++) dp[nodes] += dp[root - 1] * dp[nodes - root];
      }
      return `${dp[n]}`;
    },
  }),
  buildProblem({
    id: 'dp-matrix-chain-multiplication',
    title: 'Matrix Chain Multiplication Minimum Cost',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: 'Interval DP',
    description: 'Given matrix dimension chain `p[0..n]` where matrix `i` is `p[i-1] x p[i]`, print minimum scalar multiplications to multiply all matrices.',
    inputFormat: 'Line 1: space-separated dimensions.',
    outputFormat: 'Minimum multiplications.',
    inputs: ['40 20 30 10 30', '10 20 30 40 30', '10 20 30'],
    solve: (raw) => {
      const p = parseNums(raw), n = p.length - 1;
      const dp = Array.from({ length: n + 1 }, () => new Array<number>(n + 1).fill(0));
      for (let len = 2; len <= n; len++) {
        for (let i = 1; i <= n - len + 1; i++) {
          const j = i + len - 1;
          dp[i][j] = Infinity;
          for (let k = i; k < j; k++) dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j]);
        }
      }
      return `${dp[1][n]}`;
    },
  }),
  buildProblem({
    id: 'dp-burst-balloons',
    title: 'Burst Balloons Maximum Coins',
    concept: 'Dynamic Programming',
    difficulty: 'Advanced',
    topic: 'Interval DP',
    description: 'Bursting balloon `i` gives `nums[i-1]*nums[i]*nums[i+1]` coins (edges padded with `1`). Print max coins obtainable.',
    inputFormat: 'Line 1: balloon values.',
    outputFormat: 'Integer max coins.',
    inputs: ['3 1 5 8', '1 5', '7'],
    solve: (raw) => {
      const a = [1, ...parseNums(raw), 1], n = a.length;
      const dp = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      for (let len = 2; len < n; len++) {
        for (let l = 0; l + len < n; l++) {
          const r = l + len;
          for (let k = l + 1; k < r; k++) dp[l][r] = Math.max(dp[l][r], a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]);
        }
      }
      return `${dp[0][n - 1]}`;
    },
  }),
  buildProblem({
    id: 'dp-stone-game-score-diff',
    title: 'Predict Winner Two-Player Array Ends Game',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Minimax Interval DP',
    description: 'Two players alternate picking from either end of the array. Print `true` if Player 1 can achieve `score1 >= score2`, else `false`.',
    inputFormat: 'Line 1: scores.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 5 2', '1 5 233 7', '5 3 4 5'],
    solve: (raw) => {
      const a = parseNums(raw), n = a.length;
      const dp = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      for (let i = n - 1; i >= 0; i--) {
        dp[i][i] = a[i];
        for (let j = i + 1; j < n; j++) dp[i][j] = Math.max(a[i] - dp[i + 1][j], a[j] - dp[i][j - 1]);
      }
      return dp[0][n - 1] >= 0 ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'dp-max-alternating-subseq-sum',
    title: 'Maximum Alternating Subsequence Sum',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Parity State DP',
    description: 'Maximize `a[0] - a[1] + a[2] - a[3] + ...` over any non-empty subsequence of the array.',
    inputFormat: 'Line 1: positive integers.',
    outputFormat: 'Integer max alternating sum.',
    inputs: ['4 2 5 3', '5 6 7 8', '6 2 1 2 4 5'],
    solve: (raw) => {
      let even = 0, odd = 0;
      for (const x of parseNums(raw)) [even, odd] = [Math.max(even, odd + x), Math.max(odd, even - x)];
      return `${even}`;
    },
  }),
  buildProblem({
    id: 'dp-wiggle-subsequence-len',
    title: 'Longest Wiggle Subsequence Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Up/Down State DP',
    description: 'Find the length of the longest subsequence where differences between successive elements strictly alternate positive and negative.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer max length.',
    inputs: ['1 7 4 9 2 5', '1 17 5 10 13 15 10 5 16 8', '1 2 3 4 5'],
    solve: (raw) => {
      const a = parseNums(raw);
      let up = 1, down = 1;
      for (let i = 1; i < a.length; i++) {
        if (a[i] > a[i - 1]) up = down + 1;
        else if (a[i] < a[i - 1]) down = up + 1;
      }
      return `${Math.max(up, down)}`;
    },
  }),
  buildProblem({
    id: 'dp-count-palindromic-substrings',
    title: 'Count All Palindromic Substrings',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Expand / Interval DP',
    description: 'Count how many substrings of string `s` are palindromes (single characters count as palindromes).',
    inputFormat: 'Line 1: string s.',
    outputFormat: 'Integer count.',
    inputs: ['abc', 'aaa', 'racecar'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      let cnt = 0;
      const expand = (l: number, r: number) => { while (l >= 0 && r < s.length && s[l--] === s[r++]) cnt++; };
      for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'dp-longest-palindromic-substring-len',
    title: 'Longest Palindromic Contiguous Substring Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Interval / Center Expansion',
    description: 'Find the length of the longest contiguous palindromic substring in `s`.',
    inputFormat: 'Line 1: string s.',
    outputFormat: 'Integer max length.',
    inputs: ['babad', 'cbbd', 'forgeeksskeegfor'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      let best = 1;
      const expand = (l: number, r: number) => {
        while (l >= 0 && r < s.length && s[l] === s[r]) { best = Math.max(best, r - l + 1); l--; r++; }
      };
      for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-min-cost-tickets',
    title: 'Minimum Cost For Travel Tickets (1, 7, 30 Days)',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Calendar 1D DP',
    description: 'Line 1: sorted travel days (1..365). Line 2: three pass costs `cost1 cost7 cost30`. Print minimum dollars to cover all travel days.',
    inputFormat: 'Line 1: travel days.\nLine 2: 3 pass costs.',
    outputFormat: 'Integer minimum cost.',
    inputs: ['1 4 6 7 8 20\n2 7 15', '1 2 3 4 5 6 7 8 9 10 30 31\n2 7 15', '1 10 20\n5 10 20'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const days = new Set(parseNums(l1)), [c1, c7, c30] = parseNums(l2), last = Math.max(...days);
      const dp = new Array<number>(last + 1).fill(0);
      for (let d = 1; d <= last; d++) {
        if (!days.has(d)) dp[d] = dp[d - 1];
        else dp[d] = Math.min(dp[d - 1] + c1, dp[Math.max(0, d - 7)] + c7, dp[Math.max(0, d - 30)] + c30);
      }
      return `${dp[last]}`;
    },
  }),
  buildProblem({
    id: 'dp-domino-tromino-tiling',
    title: 'Domino and Tromino Tiling of 2 x N Board',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Linear Recurrence DP',
    description: 'Count ways to tile a `2 x n` board with `2x1` dominoes and L-shaped trominoes modulo `1000000007`.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer ways mod 10^9+7.',
    inputs: ['3', '1', '5'],
    solve: (raw) => {
      const n = Number(raw.trim()), MOD = 1_000_000_007;
      if (n <= 2) return `${n}`;
      const dp = [1, 1, 2];
      for (let i = 3; i <= n; i++) dp[i] = (2 * dp[i - 1] + dp[i - 3]) % MOD;
      return `${dp[n]}`;
    },
  }),
  buildProblem({
    id: 'dp-count-derangements',
    title: 'Count Derangements of N Elements',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Recurrence DP',
    description: 'Count permutations of `1..n` (`1 <= n <= 20`) where no element appears in its original position (`a[i] != i`).',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer derangements.',
    inputs: ['3', '4', '1'],
    solve: (raw) => {
      const n = Number(raw.trim());
      if (n === 1) return '0';
      let a = 1, b = 0;
      for (let i = 2; i <= n; i++) [a, b] = [b, (i - 1) * (a + b)];
      return `${b}`;
    },
  }),
  buildProblem({
    id: 'dp-friends-pairing-ways',
    title: 'Friends Pairing Problem Ways',
    concept: 'Dynamic Programming',
    difficulty: 'Beginner',
    topic: 'Combinatorial DP',
    description: 'Given `n` friends (`1 <= n <= 20`), each can remain single or pair up with another. Count total pairing configurations.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Integer ways.',
    inputs: ['3', '4', '1'],
    solve: (raw) => {
      const n = Number(raw.trim());
      let a = 1, b = 1;
      for (let i = 2; i <= n; i++) [a, b] = [b, b + (i - 1) * a];
      return `${b}`;
    },
  }),
  buildProblem({
    id: 'dp-paint-house-3-colors',
    title: 'Paint N Houses With 3 Colors Minimum Cost',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Multi-Row State DP',
    description: 'Each line contains `R G B` paint costs for one house. Adjacent houses cannot share a color. Print minimum total paint cost.',
    inputFormat: 'N lines, each with 3 integers `R G B`.',
    outputFormat: 'Minimum total cost.',
    inputs: ['17 2 17\n16 16 5\n14 3 19', '7 6 2', '1 5 3\n2 9 4'],
    solve: (raw) => {
      const rows = parseLines(raw).filter((l) => l.trim()).map(parseNums);
      let dp = [0, 0, 0];
      for (const [r, g, b] of rows) {
        dp = [r + Math.min(dp[1], dp[2]), g + Math.min(dp[0], dp[2]), b + Math.min(dp[0], dp[1])];
      }
      return `${Math.min(...dp)}`;
    },
  }),
  buildProblem({
    id: 'dp-maximal-product-subarray-length-pos',
    title: 'Longest Subarray With Positive Product',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Sign Tracking DP',
    description: 'Find the maximum length of a contiguous subarray where the product of all its elements is strictly positive.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer max length.',
    inputs: ['1 -2 -3 4', '0 1 -2 -3 -4', '-1 -2 -3 0 1'],
    solve: (raw) => {
      let pos = 0, neg = 0, best = 0;
      for (const x of parseNums(raw)) {
        if (x === 0) { pos = 0; neg = 0; }
        else if (x > 0) { pos++; neg = neg > 0 ? neg + 1 : 0; }
        else { const np = neg > 0 ? neg + 1 : 0; neg = pos + 1; pos = np; }
        best = Math.max(best, pos);
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'dp-count-ways-build-good-strings',
    title: 'Count Binary Strings of Length in [low, high]',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '1D Appending DP',
    description: 'Line 1: `low high zeroCount oneCount`. Starting from empty string, append `zeroCount` `0`s or `oneCount` `1`s repeatedly. Count strings of length in `[low, high]` mod `10^9+7`.',
    inputFormat: 'Line 1: `low high zero one`.',
    outputFormat: 'Integer count mod 10^9+7.',
    inputs: ['3 3 1 1', '2 3 1 2', '1 4 2 2'],
    solve: (raw) => {
      const [low, high, z, o] = parseNums(raw), MOD = 1_000_000_007;
      const dp = new Array<number>(high + 1).fill(0); dp[0] = 1;
      let ans = 0;
      for (let i = 1; i <= high; i++) {
        if (i >= z) dp[i] = (dp[i] + dp[i - z]) % MOD;
        if (i >= o) dp[i] = (dp[i] + dp[i - o]) % MOD;
        if (i >= low) ans = (ans + dp[i]) % MOD;
      }
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'dp-min-falling-path-triangle',
    title: 'Minimum Path Sum in Number Triangle',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: 'Top-Down / Bottom-Up Triangle DP',
    description: 'Each line `i` contains `i + 1` integers forming a triangle. Moving down to index `j` or `j + 1`, print the minimum top-to-bottom path sum.',
    inputFormat: 'Rows of the triangle on separate lines.',
    outputFormat: 'Integer minimum sum.',
    inputs: ['2\n3 4\n6 5 7\n4 1 8 3', '-10', '1\n2 3\n4 5 6'],
    solve: (raw) => {
      const tri = parseLines(raw).filter((l) => l.trim()).map(parseNums);
      const dp = [...tri[tri.length - 1]];
      for (let r = tri.length - 2; r >= 0; r--) {
        for (let c = 0; c <= r; c++) dp[c] = tri[r][c] + Math.min(dp[c], dp[c + 1]);
      }
      return `${dp[0]}`;
    },
  }),
  buildProblem({
    id: 'dp-dice-rolls-target-sum',
    title: 'Dice Rolls With Target Sum (Mod 10^9+7)',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '2D Sum DP',
    description: 'Given `n` dice with `k` faces (`1..k`) and `target`, count ways to roll sum `target` modulo `1000000007`.',
    inputFormat: 'Line 1: `n k target`.',
    outputFormat: 'Integer ways mod 10^9+7.',
    inputs: ['1 6 3', '2 6 7', '3 6 10'],
    solve: (raw) => {
      const [n, k, t] = parseNums(raw), MOD = 1_000_000_007;
      let dp = new Array<number>(t + 1).fill(0); dp[0] = 1;
      for (let d = 0; d < n; d++) {
        const ndp = new Array<number>(t + 1).fill(0);
        for (let s = 1; s <= t; s++) for (let f = 1; f <= k && f <= s; f++) ndp[s] = (ndp[s] + dp[s - f]) % MOD;
        dp = ndp;
      }
      return `${dp[t]}`;
    },
  }),
  buildProblem({
    id: 'dp-check-subarray-sum-mult-k',
    title: 'Longest Common Subarray (Numeric) Length',
    concept: 'Dynamic Programming',
    difficulty: 'Intermediate',
    topic: '2D Array DP',
    description: 'Given two integer arrays on lines 1 and 2, print the maximum length of a contiguous subarray appearing in both.',
    inputFormat: 'Line 1: array A.\nLine 2: array B.',
    outputFormat: 'Integer max length.',
    inputs: ['1 2 3 2 1\n3 2 1 4 7', '0 0 0 0 0\n0 0 0 0 0', '1 2 3\n4 5 6'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), b = parseNums(l2);
      const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      let best = 0;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; best = Math.max(best, dp[i][j]); }
      }
      return `${best}`;
    },
  }),
];

// ============================================================================
// 9. MATRIX & GRID ALGORITHMS (48 distinct problems)
// ============================================================================
function parseMatrix(raw: string): number[][] {
  return parseLines(raw).filter((l) => l.trim()).map(parseNums);
}

function makeMat(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (m: number[][]) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Matrix & Grid Algorithms',
    difficulty,
    topic,
    description,
    inputFormat: 'Each line represents one row of space-separated integers.',
    outputFormat,
    inputs,
    solve: (raw) => solve(parseMatrix(raw)),
  });
}

const MATRIX_PROBLEMS: PracticeProblem[] = [
  makeMat('mat-total-sum', 'Sum of All Matrix Elements', 'Beginner', '2D Traversal',
    'Print the total sum of all integers in the matrix.', 'Single integer sum.',
    ['1 2 3\n4 5 6', '-1 2\n3 -4', '10'],
    (m) => `${m.flat().reduce((s, x) => s + x, 0)}`),
  makeMat('mat-row-sums', 'Row Sums of Matrix', 'Beginner', 'Row Aggregation',
    'Print the sum of each row separated by spaces.', 'Space-separated row sums.',
    ['1 2 3\n4 5 6\n7 8 9', '10 -2\n5 5', '4 1 2'],
    (m) => m.map((r) => r.reduce((s, x) => s + x, 0)).join(' ')),
  makeMat('mat-col-sums', 'Column Sums of Matrix', 'Beginner', 'Column Aggregation',
    'Print the sum of each column separated by spaces.', 'Space-separated column sums.',
    ['1 2 3\n4 5 6', '10\n20\n30', '1 -1\n2 -2'],
    (m) => {
      const cols = m[0].length, out = new Array<number>(cols).fill(0);
      for (const r of m) for (let c = 0; c < cols; c++) out[c] += r[c];
      return out.join(' ');
    }),
  makeMat('mat-richest-row-max', 'Maximum Row Sum (Richest Customer)', 'Beginner', 'Row Traversal',
    'Find the largest row sum among all rows in the matrix.', 'Single integer max row sum.',
    ['1 2 3\n3 2 1', '1 5\n7 3\n3 5', '2 8 7\n7 1 3\n1 9 5'],
    (m) => `${Math.max(...m.map((r) => r.reduce((s, x) => s + x, 0)))}`),
  makeMat('mat-diagonal-sum-no-double', 'Matrix Primary and Secondary Diagonal Sum', 'Beginner', 'Square Matrix Diagonals',
    'Given an `N x N` matrix, sum elements on both main diagonals (count center cell once if `N` is odd).', 'Single integer sum.',
    ['1 2 3\n4 5 6\n7 8 9', '1 1 1 1\n1 1 1 1\n1 1 1 1\n1 1 1 1', '5'],
    (m) => {
      const n = m.length;
      let s = 0;
      for (let i = 0; i < n; i++) s += m[i][i] + (i !== n - 1 - i ? m[i][n - 1 - i] : 0);
      return `${s}`;
    }),
  makeMat('mat-transpose', 'Transpose Matrix', 'Beginner', '2D Reindexing',
    'Print the transpose of the `R x C` matrix (rows separated by newlines, integers by spaces).', 'Transposed matrix rows.',
    ['1 2 3\n4 5 6', '1 2\n3 4', '7 8 9'],
    (m) => {
      const R = m.length, C = m[0].length, out: string[] = [];
      for (let c = 0; c < C; c++) out.push(Array.from({ length: R }, (_, r) => m[r][c]).join(' '));
      return out.join('\n');
    }),
  makeMat('mat-rotate-90-clockwise', 'Rotate Square Matrix 90 Degrees Clockwise', 'Intermediate', 'In-Place Matrix Rotation',
    'Rotate an `N x N` matrix 90 degrees clockwise and print its rows.', 'Rotated matrix rows.',
    ['1 2 3\n4 5 6\n7 8 9', '5 1\n2 4', '9'],
    (m) => {
      const n = m.length, out: string[] = [];
      for (let c = 0; c < n; c++) out.push(Array.from({ length: n }, (_, r) => m[n - 1 - r][c]).join(' '));
      return out.join('\n');
    }),
  makeMat('mat-rotate-90-counterclockwise', 'Rotate Square Matrix 90 Degrees Counter-Clockwise', 'Intermediate', 'Matrix Rotation',
    'Rotate an `N x N` matrix 90 degrees counter-clockwise and print its rows.', 'Rotated matrix rows.',
    ['1 2 3\n4 5 6\n7 8 9', '1 2\n3 4', '7'],
    (m) => {
      const n = m.length, out: string[] = [];
      for (let c = n - 1; c >= 0; c--) out.push(Array.from({ length: n }, (_, r) => m[r][c]).join(' '));
      return out.join('\n');
    }),
  makeMat('mat-flip-and-invert-image', 'Flip Horizontally and Invert Binary Image', 'Beginner', 'Row Reversal + XOR',
    'Reverse each row of `0/1` values horizontally, then flip every `0 <-> 1`.', 'Transformed binary matrix.',
    ['1 1 0\n1 0 1\n0 0 0', '1 1 0 0\n1 0 0 1', '0'],
    (m) => m.map((r) => [...r].reverse().map((v) => 1 - v).join(' ')).join('\n')),
  makeMat('mat-spiral-order', 'Spiral Matrix Traversal', 'Intermediate', 'Boundary Shrinking',
    'Print all elements of the matrix visited in clockwise spiral order on one space-separated line.', 'Space-separated spiral order.',
    ['1 2 3\n4 5 6\n7 8 9', '1 2 3 4\n5 6 7 8\n9 10 11 12', '1 2\n3 4'],
    (m) => {
      let top = 0, bot = m.length - 1, left = 0, right = m[0].length - 1;
      const out: number[] = [];
      while (top <= bot && left <= right) {
        for (let c = left; c <= right; c++) out.push(m[top][c]); top++;
        for (let r = top; r <= bot; r++) out.push(m[r][right]); right--;
        if (top <= bot) { for (let c = right; c >= left; c--) out.push(m[bot][c]); bot--; }
        if (left <= right) { for (let r = bot; r >= top; r--) out.push(m[r][left]); left++; }
      }
      return out.join(' ');
    }),
  makeMat('mat-toeplitz-check', 'Check Toeplitz Matrix', 'Beginner', 'Diagonal Consistency',
    'Print `true` if every top-left to bottom-right diagonal has identical elements, else `false`.', '`true` or `false`.',
    ['1 2 3 4\n5 1 2 3\n9 5 1 2', '1 2\n2 2', '7'],
    (m) => {
      for (let r = 1; r < m.length; r++) for (let c = 1; c < m[0].length; c++) if (m[r][c] !== m[r - 1][c - 1]) return 'false';
      return 'true';
    }),
  makeMat('mat-symmetric-check', 'Check Symmetric Square Matrix', 'Beginner', 'Transpose Equality',
    'Print `YES` if `A[i][j] == A[j][i]` for all `i, j`, else `NO`.', '`YES` or `NO`.',
    ['1 2 3\n2 4 5\n3 5 6', '1 2\n3 1', '9'],
    (m) => {
      for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) if (m[i][j] !== m[j][i]) return 'NO';
      return 'YES';
    }),
  makeMat('mat-identity-check', 'Check Identity Matrix', 'Beginner', 'Diagonal Verification',
    'Print `true` if the square matrix is an identity matrix (`1` on main diagonal, `0` elsewhere), else `false`.', '`true` or `false`.',
    ['1 0 0\n0 1 0\n0 0 1', '1 0\n0 2', '1'],
    (m) => m.every((row, r) => row.every((v, c) => v === (r === c ? 1 : 0))) ? 'true' : 'false'),
  makeMat('mat-lucky-saddle-numbers', 'Lucky Numbers in Matrix (Row Min & Col Max)', 'Beginner', 'Row/Col Extrema',
    'Print all distinct integers that are simultaneously the minimum in their row and maximum in their column (ascending), or `NONE`.', 'Space-separated numbers or NONE.',
    ['3 7 8\n9 11 13\n15 16 17', '1 10 4 2\n9 3 8 7\n15 16 17 12', '7 8\n1 2'],
    (m) => {
      const rMin = m.map((r) => Math.min(...r));
      const cMax = m[0].map((_, c) => Math.max(...m.map((r) => r[c])));
      const out: number[] = [];
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[0].length; c++) if (m[r][c] === rMin[r] && m[r][c] === cMax[c]) out.push(m[r][c]);
      return out.length ? out.sort((a, b) => a - b).join(' ') : 'NONE';
    }),
  makeMat('mat-count-negatives-sorted-grid', 'Count Negatives in Row & Column Sorted Grid', 'Beginner', 'Staircase Search',
    'Rows and columns are sorted non-increasing. Count strictly negative integers in O(R + C) time.', 'Integer count.',
    ['4 3 2 -1\n3 2 1 -1\n1 1 -1 -2\n-1 -1 -2 -3', '3 2\n1 0', '-1 -2\n-3 -4'],
    (m) => `${m.flat().filter((x) => x < 0).length}`),
  buildProblem({
    id: 'mat-search-2d-sorted',
    title: 'Search Target in Row/Col Sorted Matrix',
    concept: 'Matrix & Grid Algorithms',
    difficulty: 'Intermediate',
    topic: '2D Binary / Staircase Search',
    description: 'Line 1 is target `T`. Subsequent lines form a matrix with each row and column sorted ascending. Print `true` if `T` exists, else `false`.',
    inputFormat: 'Line 1: target T.\nRemaining lines: sorted matrix rows.',
    outputFormat: '`true` or `false`.',
    inputs: ['5\n1 4 7 11 15\n2 5 8 12 19\n3 6 9 16 22', '20\n1 4 7\n2 5 8', '1\n1 3 5'],
    solve: (raw) => {
      const lines = parseLines(raw).filter((l) => l.trim());
      const t = Number(lines[0]), m = lines.slice(1).map(parseNums);
      let r = 0, c = m[0].length - 1;
      while (r < m.length && c >= 0) {
        if (m[r][c] === t) return 'true';
        m[r][c] > t ? c-- : r++;
      }
      return 'false';
    },
  }),
  makeMat('mat-set-matrix-zeroes', 'Set Entire Row and Column to Zero', 'Intermediate', 'In-Place Matrix Marking',
    'If any cell is `0`, set its entire row and column to `0` and print the resulting matrix.', 'Updated matrix rows.',
    ['1 1 1\n1 0 1\n1 1 1', '0 1 2 0\n3 4 5 2\n1 3 1 5', '1 2\n3 4'],
    (m) => {
      const R = m.length, C = m[0].length;
      const zr = new Set<number>(), zc = new Set<number>();
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (m[r][c] === 0) { zr.add(r); zc.add(c); }
      return m.map((row, r) => row.map((v, c) => (zr.has(r) || zc.has(c) ? 0 : v)).join(' ')).join('\n');
    }),
  makeMat('mat-number-of-islands', 'Number of 4-Directional Islands', 'Intermediate', 'Grid DFS / BFS',
    'Count connected components of `1`s (4-directionally connected) surrounded by `0`s.', 'Integer island count.',
    ['1 1 1 1 0\n1 1 0 1 0\n1 1 0 0 0\n0 0 0 0 0', '1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', '0 0\n0 0'],
    (m) => {
      const R = m.length, C = m[0].length, g = m.map((r) => [...r]);
      let cnt = 0;
      const dfs = (r: number, c: number) => {
        if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] !== 1) return;
        g[r][c] = 0;
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
      };
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 1) { cnt++; dfs(r, c); }
      return `${cnt}`;
    }),
  makeMat('mat-max-area-island', 'Maximum Area of an Island', 'Intermediate', 'Grid DFS',
    'Find the largest connected 4-directional area of `1`s in the binary grid (`0` if no `1` exists).', 'Integer max area.',
    ['0 0 1 0 0\n0 1 1 1 0\n0 0 0 0 0\n1 1 0 0 1', '0 0 0', '1 1\n1 1'],
    (m) => {
      const R = m.length, C = m[0].length, g = m.map((r) => [...r]);
      const dfs = (r: number, c: number): number => (r < 0 || r >= R || c < 0 || c >= C || g[r][c] !== 1 ? 0 : ((g[r][c] = 0), 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)));
      let best = 0;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 1) best = Math.max(best, dfs(r, c));
      return `${best}`;
    }),
  makeMat('mat-island-perimeter', 'Island Perimeter Length', 'Beginner', 'Grid Boundary Counting',
    'Cells with `1` form one island without lakes. Compute the total perimeter of the island.', 'Integer perimeter.',
    ['0 1 0 0\n1 1 1 0\n0 1 0 0\n1 1 0 0', '1', '1 0'],
    (m) => {
      let p = 0;
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[0].length; c++) if (m[r][c] === 1) {
        p += 4;
        if (r > 0 && m[r - 1][c] === 1) p -= 2;
        if (c > 0 && m[r][c - 1] === 1) p -= 2;
      }
      return `${p}`;
    }),
  makeMat('mat-count-enclaves', 'Number of Land Enclaves Away From Boundary', 'Intermediate', 'Boundary Flood Fill',
    'Count `1` cells from which you cannot walk off the grid boundary via 4-directional steps through `1`s.', 'Integer enclave count.',
    ['0 0 0 0\n1 0 1 0\n0 1 1 0\n0 0 0 0', '0 1 1 0\n0 0 1 0\n0 0 1 0\n0 0 0 0', '1 1\n1 1'],
    (m) => {
      const R = m.length, C = m[0].length, g = m.map((r) => [...r]);
      const dfs = (r: number, c: number) => {
        if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] !== 1) return;
        g[r][c] = 0;
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
      };
      for (let r = 0; r < R; r++) { dfs(r, 0); dfs(r, C - 1); }
      for (let c = 0; c < C; c++) { dfs(0, c); dfs(R - 1, c); }
      return `${g.flat().filter((v) => v === 1).length}`;
    }),
  makeMat('mat-rotting-oranges-minutes', 'Rotting Oranges Minimum Minutes', 'Intermediate', 'Multi-Source Grid BFS',
    '`0`=empty, `1`=fresh orange, `2`=rotten orange. Each minute rotten oranges rot 4-adjacent fresh ones. Print minutes until all rot or `-1`.', 'Integer minutes or -1.',
    ['2 1 1\n1 1 0\n0 1 1', '2 1 1\n0 1 1\n1 0 1', '0 2'],
    (m) => {
      const R = m.length, C = m[0].length, g = m.map((r) => [...r]), q: [number, number][] = [];
      let fresh = 0, mins = 0;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (g[r][c] === 2) q.push([r, c]);
        else if (g[r][c] === 1) fresh++;
      }
      while (q.length && fresh > 0) {
        const next: [number, number][] = [];
        for (const [r, c] of q) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] === 1) { g[nr][nc] = 2; fresh--; next.push([nr, nc]); }
          }
        }
        q.length = 0; q.push(...next); mins++;
      }
      return `${fresh === 0 ? mins : -1}`;
    }),
  makeMat('mat-shortest-path-binary-8dir', 'Shortest 8-Directional Clear Path in Binary Matrix', 'Intermediate', 'Shortest Path Grid BFS',
    'Find shortest path length (in cells) from `(0,0)` to `(n-1,n-1)` moving 8-directionally through `0` cells, or `-1`.', 'Integer path length or -1.',
    ['0 1\n1 0', '0 0 0\n1 1 0\n1 1 0', '1 0 0\n1 1 0\n1 1 0'],
    (m) => {
      const n = m.length;
      if (m[0][0] === 1 || m[n - 1][n - 1] === 1) return '-1';
      if (n === 1) return '1';
      const vis = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
      vis[0][0] = true;
      const q: [number, number, number][] = [[0, 0, 1]];
      while (q.length) {
        const [r, c, d] = q.shift()!;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && m[nr][nc] === 0 && !vis[nr][nc]) {
            if (nr === n - 1 && nc === n - 1) return `${d + 1}`;
            vis[nr][nc] = true; q.push([nr, nc, d + 1]);
          }
        }
      }
      return '-1';
    }),
  makeMat('mat-min-path-sum-grid', 'Minimum Path Sum Top-Left to Bottom-Right', 'Intermediate', '2D Grid DP',
    'Moving only right or down, find the path from top-left to bottom-right minimizing the sum of cell values.', 'Integer min path sum.',
    ['1 3 1\n1 5 1\n4 2 1', '1 2 3\n4 5 6', '5'],
    (m) => {
      const R = m.length, C = m[0].length, dp = m.map((r) => [...r]);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (r === 0 && c === 0) continue;
        dp[r][c] += Math.min(r > 0 ? dp[r - 1][c] : Infinity, c > 0 ? dp[r][c - 1] : Infinity);
      }
      return `${dp[R - 1][C - 1]}`;
    }),
  makeMat('mat-unique-paths-obstacles', 'Unique Paths Avoiding Obstacles (Cell = 1)', 'Intermediate', '2D Grid DP',
    '`0` is open and `1` is blocked. Count distinct right/down paths from top-left to bottom-right.', 'Integer path count.',
    ['0 0 0\n0 1 0\n0 0 0', '0 1\n0 0', '1 0\n0 0'],
    (m) => {
      const R = m.length, C = m[0].length;
      if (m[0][0] === 1 || m[R - 1][C - 1] === 1) return '0';
      const dp = Array.from({ length: R }, () => new Array<number>(C).fill(0));
      dp[0][0] = 1;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (m[r][c] === 1 || (r === 0 && c === 0)) continue;
        dp[r][c] = (r > 0 ? dp[r - 1][c] : 0) + (c > 0 ? dp[r][c - 1] : 0);
      }
      return `${dp[R - 1][C - 1]}`;
    }),
  makeMat('mat-count-square-submatrices-ones', 'Count All-Ones Square Submatrices', 'Intermediate', '2D Prefix/Square DP',
    'Count how many square submatrices of any size contain strictly `1`s.', 'Integer count.',
    ['0 1 1 1\n1 1 1 1\n0 1 1 1', '1 0 1\n1 1 0\n1 1 0', '0 0\n0 0'],
    (m) => {
      const R = m.length, C = m[0].length, dp = m.map((r) => [...r]);
      let tot = 0;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (dp[r][c] === 1 && r > 0 && c > 0) dp[r][c] = 1 + Math.min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]);
        tot += dp[r][c];
      }
      return `${tot}`;
    }),
  makeMat('mat-maximal-square-area', 'Maximal All-Ones Square Area', 'Intermediate', '2D Square DP',
    'Find the area of the largest square containing only `1`s in the binary matrix.', 'Integer max area.',
    ['1 0 1 0 0\n1 0 1 1 1\n1 1 1 1 1\n1 0 0 1 0', '0 1\n1 0', '0'],
    (m) => {
      const R = m.length, C = m[0].length, dp = m.map((r) => [...r]);
      let side = 0;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (dp[r][c] === 1 && r > 0 && c > 0) dp[r][c] = 1 + Math.min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]);
        side = Math.max(side, dp[r][c]);
      }
      return `${side * side}`;
    }),
  makeMat('mat-maximal-rectangle-area', 'Maximal All-Ones Rectangle Area', 'Advanced', 'Histogram Stack + Grid',
    'Find the area of the largest rectangle containing only `1`s in the binary matrix.', 'Integer max rectangle area.',
    ['1 0 1 0 0\n1 0 1 1 1\n1 1 1 1 1\n1 0 0 1 0', '0', '1 1\n1 1'],
    (m) => {
      const C = m[0].length, h = new Array<number>(C).fill(0);
      let best = 0;
      for (const row of m) {
        for (let c = 0; c < C; c++) h[c] = row[c] === 1 ? h[c] + 1 : 0;
        const arr = [...h, 0], st: number[] = [];
        for (let i = 0; i < arr.length; i++) {
          while (st.length && arr[st[st.length - 1]] > arr[i]) {
            const ht = arr[st.pop()!], w = st.length ? i - st[st.length - 1] - 1 : i;
            best = Math.max(best, ht * w);
          }
          st.push(i);
        }
      }
      return `${best}`;
    }),
  makeMat('mat-row-with-max-ones', 'Row Index With Maximum Ones', 'Beginner', 'Row Counting',
    'Print `rowIndex maxCount` for the 0-based row with the most `1`s (smallest index on tie).', 'Two integers `row count`.',
    ['0 1\n1 0', '0 0 0\n0 1 1', '0 0\n1 1\n0 0'],
    (m) => {
      let bestIdx = 0, bestCnt = -1;
      m.forEach((row, i) => {
        const c = row.filter((x) => x === 1).length;
        if (c > bestCnt) { bestCnt = c; bestIdx = i; }
      });
      return `${bestIdx} ${bestCnt}`;
    }),
  makeMat('mat-gold-mine-max', 'Gold Mine Collect Maximum Right / Diagonal Moves', 'Intermediate', 'Column-by-Column Grid DP',
    'Start at any row in column 0 and move to `(r-1, c+1)`, `(r, c+1)`, or `(r+1, c+1)`. Print maximum gold collected.', 'Integer max gold.',
    ['1 3 3\n2 1 4\n0 6 4', '1 3 1 5\n2 2 4 1\n5 0 2 3\n0 6 1 2', '10 20'],
    (m) => {
      const R = m.length, C = m[0].length, dp = m.map((r) => [...r]);
      for (let c = C - 2; c >= 0; c--) {
        for (let r = 0; r < R; r++) {
          dp[r][c] += Math.max(dp[r][c + 1], r > 0 ? dp[r - 1][c + 1] : 0, r + 1 < R ? dp[r + 1][c + 1] : 0);
        }
      }
      return `${Math.max(...dp.map((r) => r[0]))}`;
    }),
  makeMat('mat-min-falling-path-sum', 'Minimum Falling Path Sum in Square Matrix', 'Intermediate', '2D Row-Transition DP',
    'Start anywhere in row 0 and fall one row down at column `c-1`, `c`, or `c+1`. Print minimum falling sum.', 'Integer minimum sum.',
    ['2 1 3\n6 5 4\n7 8 9', '-19 57\n-40 -5', '10'],
    (m) => {
      const n = m.length, dp = m.map((r) => [...r]);
      for (let r = 1; r < n; r++) {
        for (let c = 0; c < n; c++) {
          dp[r][c] += Math.min(dp[r - 1][c], c > 0 ? dp[r - 1][c - 1] : Infinity, c + 1 < n ? dp[r - 1][c + 1] : Infinity);
        }
      }
      return `${Math.min(...dp[n - 1])}`;
    }),
  makeMat('mat-boundary-traversal', 'Matrix Outer Boundary Traversal', 'Beginner', 'Edge Simulation',
    'Print the outer boundary elements of the matrix clockwise starting from `(0, 0)` on one line.', 'Space-separated integers.',
    ['1 2 3\n4 5 6\n7 8 9', '1 2 3 4', '1\n2\n3'],
    (m) => {
      const R = m.length, C = m[0].length, out: number[] = [];
      for (let c = 0; c < C; c++) out.push(m[0][c]);
      for (let r = 1; r < R; r++) out.push(m[r][C - 1]);
      if (R > 1) for (let c = C - 2; c >= 0; c--) out.push(m[R - 1][c]);
      if (C > 1) for (let r = R - 2; r >= 1; r--) out.push(m[r][0]);
      return out.join(' ');
    }),
  makeMat('mat-snake-pattern-traversal', 'Print Matrix in Snake (Alternating) Order', 'Beginner', 'Row Alternating Scan',
    'Traverse rows top to bottom: even rows left-to-right, odd rows right-to-left. Print all values space-separated.', 'Space-separated integers.',
    ['1 2 3\n4 5 6\n7 8 9', '10 20\n30 40', '5'],
    (m) => m.flatMap((r, i) => (i % 2 === 0 ? r : [...r].reverse())).join(' ')),
  makeMat('mat-diagonal-traverse-zigzag', 'Diagonal Zigzag Traversal of Matrix', 'Intermediate', 'Diagonal Indexing',
    'Traverse all elements along diagonals (`r + c == d`), alternating up-right (`d` even) and down-left (`d` odd).', 'Space-separated integers.',
    ['1 2 3\n4 5 6\n7 8 9', '1 2\n3 4', '1 2 3'],
    (m) => {
      const R = m.length, C = m[0].length, out: number[] = [];
      for (let d = 0; d <= R + C - 2; d++) {
        const diag: number[] = [];
        for (let r = Math.max(0, d - C + 1); r <= Math.min(R - 1, d); r++) diag.push(m[r][d - r]);
        if (d % 2 === 0) diag.reverse();
        out.push(...diag);
      }
      return out.join(' ');
    }),
  makeMat('mat-largest-local-values-3x3', 'Max Value in Every 3x3 Submatrix', 'Beginner', '2D Convolution Window',
    'Given an `N x N` (`N >= 3`) matrix, compute the `(N-2) x (N-2)` matrix where each cell is the maximum of its 3x3 block.', 'Matrix rows.',
    ['9 9 8 1\n5 6 2 6\n8 2 6 4\n6 2 2 2', '1 1 1\n1 9 1\n1 1 1', '1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16'],
    (m) => {
      const n = m.length, out: string[] = [];
      for (let r = 0; r <= n - 3; r++) {
        const row: number[] = [];
        for (let c = 0; c <= n - 3; c++) {
          let mx = -Infinity;
          for (let i = r; i < r + 3; i++) for (let j = c; j < c + 3; j++) mx = Math.max(mx, m[i][j]);
          row.push(mx);
        }
        out.push(row.join(' '));
      }
      return out.join('\n');
    }),
  makeMat('mat-score-after-flipping-binary', 'Maximize Binary Matrix Row Score by Row/Col Flips', 'Intermediate', 'Bitwise Greedy Matrix',
    'Toggle any rows or columns (`0 <-> 1`) to maximize the sum of rows interpreted as binary numbers.', 'Integer maximum score.',
    ['0 0 1 1\n1 0 1 0\n1 1 0 0', '0', '1 0\n0 1'],
    (m) => {
      const R = m.length, C = m[0].length;
      let ans = R * (1 << (C - 1));
      for (let c = 1; c < C; c++) {
        let ones = 0;
        for (let r = 0; r < R; r++) ones += m[r][0] === m[r][c] ? 1 : 0;
        ans += Math.max(ones, R - ones) * (1 << (C - 1 - c));
      }
      return `${ans}`;
    }),
  makeMat('mat-magic-squares-3x3-count', 'Count 3x3 Lo Shu Magic Squares in Grid', 'Intermediate', '3x3 Sliding Grid',
    'Count how many `3 x 3` contiguous subgrids contain digits `1..9` with all rows, columns, and diagonals summing to 15.', 'Integer count.',
    ['4 3 8 4\n9 5 1 9\n2 7 6 2', '8', '8 1 6\n3 5 7\n4 9 2'],
    (m) => {
      const R = m.length, C = m[0].length;
      if (R < 3 || C < 3) return '0';
      let cnt = 0;
      for (let r = 0; r <= R - 3; r++) for (let c = 0; c <= C - 3; c++) {
        if (m[r + 1][c + 1] !== 5) continue;
        const seen = new Set<number>();
        let ok = true;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          const v = m[r + i][c + j];
          if (v < 1 || v > 9 || seen.has(v)) ok = false;
          seen.add(v);
        }
        if (!ok) continue;
        for (let i = 0; i < 3; i++) {
          if (m[r + i][c] + m[r + i][c + 1] + m[r + i][c + 2] !== 15) ok = false;
          if (m[r][c + i] + m[r + 1][c + i] + m[r + 2][c + i] !== 15) ok = false;
        }
        if (m[r][c] + m[r + 1][c + 1] + m[r + 2][c + 2] !== 15) ok = false;
        if (m[r][c + 2] + m[r + 1][c + 1] + m[r + 2][c] !== 15) ok = false;
        if (ok) cnt++;
      }
      return `${cnt}`;
    }),
  makeMat('mat-valid-every-row-col-1-to-n', 'Check Every Row & Column Contains 1..N', 'Beginner', 'Permutation Grid Check',
    'Print `true` if every row and column of the `N x N` matrix contains all integers `1..N` once, else `false`.', '`true` or `false`.',
    ['1 2 3\n3 1 2\n2 3 1', '1 1 1\n1 2 3\n1 2 3', '1'],
    (m) => {
      const n = m.length;
      for (let i = 0; i < n; i++) {
        const rs = new Set<number>(), cs = new Set<number>();
        for (let j = 0; j < n; j++) {
          if (m[i][j] >= 1 && m[i][j] <= n) rs.add(m[i][j]);
          if (m[j][i] >= 1 && m[j][i] <= n) cs.add(m[j][i]);
        }
        if (rs.size !== n || cs.size !== n) return 'false';
      }
      return 'true';
    }),
  makeMat('mat-check-x-matrix', 'Check X-Matrix Diagonals Non-Zero and Others Zero', 'Beginner', 'Diagonal Condition',
    'Print `true` if all elements on both main diagonals are non-zero and all other elements are zero, else `false`.', '`true` or `false`.',
    ['2 0 0 1\n0 3 1 0\n0 5 2 0\n4 0 0 2', '5 7 0\n0 3 1\n0 5 0', '1 0\n0 1'],
    (m) => {
      const n = m.length;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const diag = r === c || r + c === n - 1;
        if (diag && m[r][c] === 0) return 'false';
        if (!diag && m[r][c] !== 0) return 'false';
      }
      return 'true';
    }),
  makeMat('mat-equal-row-column-pairs', 'Count Equal Row and Column Pairs', 'Intermediate', 'Grid Hashing',
    'Given an `N x N` matrix, count pairs `(r, c)` such that row `r` equals column `c` element-by-element.', 'Integer pair count.',
    ['3 2 1\n1 7 6\n2 7 7', '3 1 2 2\n1 4 4 5\n2 4 2 2\n2 4 2 2', '1 2\n3 4'],
    (m) => {
      const n = m.length, rows = new Map<string, number>();
      for (const r of m) { const k = r.join(','); rows.set(k, (rows.get(k) || 0) + 1); }
      let cnt = 0;
      for (let c = 0; c < n; c++) {
        const k = Array.from({ length: n }, (_, r) => m[r][c]).join(',');
        cnt += rows.get(k) || 0;
      }
      return `${cnt}`;
    }),
  makeMat('mat-odd-cells-submatrix-sum', 'Projection Area of 3D Cubes Grid', 'Beginner', '3D Grid Projections',
    'Each cell `v` represents a stack of `v` 1x1x1 cubes. Print total projection area onto `xy`, `yz`, and `zx` planes.', 'Integer total area.',
    ['1 2\n3 4', '2', '1 0\n0 2'],
    (m) => {
      const n = m.length;
      let area = 0;
      for (let r = 0; r < n; r++) {
        let rMax = 0, cMax = 0;
        for (let c = 0; c < n; c++) {
          if (m[r][c] > 0) area++;
          rMax = Math.max(rMax, m[r][c]);
          cMax = Math.max(cMax, m[c][r]);
        }
        area += rMax + cMax;
      }
      return `${area}`;
    }),
  makeMat('mat-sort-diagonally', 'Sort Each Matrix Diagonal Ascending', 'Intermediate', 'Diagonal Grouping',
    'Sort every top-left to bottom-right diagonal independently in ascending order and print the resulting matrix.', 'Sorted matrix rows.',
    ['3 3 1 1\n2 2 1 2\n1 1 1 2', '11 25 66 1 69 7\n23 55 17 45 15 52\n75 31 36 44 58 8', '5'],
    (m) => {
      const R = m.length, C = m[0].length, d = new Map<number, number[]>();
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (!d.has(r - c)) d.set(r - c, []);
        d.get(r - c)!.push(m[r][c]);
      }
      for (const arr of d.values()) arr.sort((a, b) => b - a);
      return m.map((row, r) => row.map((_, c) => d.get(r - c)!.pop()!).join(' ')).join('\n');
    }),
  makeMat('mat-special-binary-positions', 'Count Special Positions in Binary Matrix', 'Beginner', 'Row/Col Sum 1',
    'A cell `(r, c)` is special if `mat[r][c] == 1` and all other cells in row `r` and column `c` are `0`. Print count.', 'Integer count.',
    ['1 0 0\n0 0 1\n1 0 0', '1 0 0\n0 1 0\n0 0 1', '0 0\n0 0'],
    (m) => {
      const rs = m.map((r) => r.reduce((s, x) => s + x, 0));
      const cs = m[0].map((_, c) => m.reduce((s, r) => s + r[c], 0));
      let cnt = 0;
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[0].length; c++) if (m[r][c] === 1 && rs[r] === 1 && cs[c] === 1) cnt++;
      return `${cnt}`;
    }),
  makeMat('mat-count-servers-communicate', 'Count Communicating Servers in Grid', 'Intermediate', 'Row/Col Counting',
    '`1` denotes a server. Two servers communicate if they share a row or column. Print how many servers communicate with at least one other.', 'Integer count.',
    ['1 0\n0 1', '1 0\n1 1', '1 1 0 0\n0 0 1 0\n0 0 1 0\n0 0 0 1'],
    (m) => {
      const rs = m.map((r) => r.reduce((s, x) => s + x, 0));
      const cs = m[0].map((_, c) => m.reduce((s, r) => s + r[c], 0));
      let cnt = 0;
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[0].length; c++) if (m[r][c] === 1 && (rs[r] > 1 || cs[c] > 1)) cnt++;
      return `${cnt}`;
    }),
  makeMat('mat-difference-ones-zeros-matrix', 'Difference Between Ones and Zeros Matrix', 'Beginner', 'Precomputed Row/Col Counts',
    'For each cell `(i, j)`, compute `onesRow[i] + onesCol[j] - zerosRow[i] - zerosCol[j]` on a `0/1` grid.', 'Output matrix rows.',
    ['0 1 1\n1 0 1\n0 0 1', '1 1 1\n1 1 1', '0'],
    (m) => {
      const R = m.length, C = m[0].length;
      const r1 = m.map((r) => r.reduce((s, x) => s + x, 0));
      const c1 = m[0].map((_, c) => m.reduce((s, r) => s + r[c], 0));
      return m.map((row, r) => row.map((_, c) => 2 * r1[r] + 2 * c1[c] - C - R).join(' ')).join('\n');
    }),
  makeMat('mat-max-increase-keep-skyline', 'Max Increase to Keep City Skyline', 'Intermediate', 'Row/Col Max Bounds',
    'Increase building heights without altering the max height of any row or column. Print maximum total height added.', 'Integer max increase.',
    ['3 0 8 4\n2 4 5 7\n9 2 6 3\n0 3 1 0', '0 0 0\n0 0 0\n0 0 0', '1 5\n3 2'],
    (m) => {
      const rMax = m.map((r) => Math.max(...r));
      const cMax = m[0].map((_, c) => Math.max(...m.map((r) => r[c])));
      let add = 0;
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[0].length; c++) add += Math.min(rMax[r], cMax[c]) - m[r][c];
      return `${add}`;
    }),
  makeMat('mat-nearest-0-distance-bfs', 'Distance to Nearest Zero in Binary Matrix', 'Intermediate', 'Multi-Source Grid BFS',
    'For every cell in the `0/1` grid, compute its Manhattan distance to the nearest `0`.', 'Distance matrix rows.',
    ['0 0 0\n0 1 0\n0 0 0', '0 0 0\n0 1 0\n1 1 1', '1 1\n1 0'],
    (m) => {
      const R = m.length, C = m[0].length;
      const dist = Array.from({ length: R }, () => new Array<number>(C).fill(Infinity));
      const q: [number, number][] = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (m[r][c] === 0) { dist[r][c] = 0; q.push([r, c]); }
      while (q.length) {
        const [r, c] = q.shift()!;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && dist[nr][nc] > dist[r][c] + 1) {
            dist[nr][nc] = dist[r][c] + 1; q.push([nr, nc]);
          }
        }
      }
      return dist.map((r) => r.join(' ')).join('\n');
    }),
  makeMat('mat-longest-increasing-path-grid', 'Longest Strictly Increasing Path in Matrix', 'Advanced', 'Grid DFS + Memoization',
    'Moving 4-directionally to strictly greater neighbors, print the length of the longest increasing path in the grid.', 'Integer max path length.',
    ['9 9 4\n6 6 8\n2 1 1', '3 4 5\n3 2 6\n2 2 1', '1'],
    (m) => {
      const R = m.length, C = m[0].length, memo = Array.from({ length: R }, () => new Array<number>(C).fill(0));
      const dfs = (r: number, c: number): number => {
        if (memo[r][c]) return memo[r][c];
        let best = 1;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && m[nr][nc] > m[r][c]) best = Math.max(best, 1 + dfs(nr, nc));
        }
        return (memo[r][c] = best);
      };
      let ans = 0;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) ans = Math.max(ans, dfs(r, c));
      return `${ans}`;
    }),
];

// ============================================================================
// 10. BIT MANIPULATION & GREEDY (48 distinct problems)
// ============================================================================
const BIT_GREEDY_PROBLEMS: PracticeProblem[] = [
  buildProblem({
    id: 'bit-hamming-weight',
    title: 'Count Set Bits (Hamming Weight)',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Counting',
    description: 'Count the number of `1` bits in the binary representation of non-negative integer `n`.',
    inputFormat: 'Line 1: non-negative integer n.',
    outputFormat: 'Integer bit count.',
    inputs: ['11', '128', '0'],
    solve: (raw) => `${Number(raw.trim()).toString(2).split('1').length - 1}`,
  }),
  buildProblem({
    id: 'bit-check-kth-set',
    title: 'Check If Kth Bit Is Set',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bitwise Masking',
    description: 'Given non-negative integer `n` and 0-based bit index `k`, print `true` if bit `k` is `1`, else `false`.',
    inputFormat: 'Line 1: `n k`.',
    outputFormat: '`true` or `false`.',
    inputs: ['5 0', '5 1', '8 3'],
    solve: (raw) => { const [n, k] = parseNums(raw); return ((n >> k) & 1) === 1 ? 'true' : 'false'; },
  }),
  buildProblem({
    id: 'bit-set-kth-bit',
    title: 'Set Kth Bit of Integer',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bitwise OR',
    description: 'Given `n` and 0-based index `k`, set the `k`-th bit of `n` to `1` and print the resulting integer.',
    inputFormat: 'Line 1: `n k`.',
    outputFormat: 'Integer result.',
    inputs: ['10 2', '5 1', '0 3'],
    solve: (raw) => { const [n, k] = parseNums(raw); return `${n | (1 << k)}`; },
  }),
  buildProblem({
    id: 'bit-clear-kth-bit',
    title: 'Clear Kth Bit of Integer',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bitwise AND NOT',
    description: 'Given `n` and 0-based index `k`, clear the `k`-th bit of `n` to `0` and print the resulting integer.',
    inputFormat: 'Line 1: `n k`.',
    outputFormat: 'Integer result.',
    inputs: ['7 1', '10 3', '5 1'],
    solve: (raw) => { const [n, k] = parseNums(raw); return `${n & ~(1 << k)}`; },
  }),
  buildProblem({
    id: 'bit-toggle-kth-bit',
    title: 'Toggle Kth Bit of Integer',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bitwise XOR',
    description: 'Given `n` and 0-based index `k`, flip the `k`-th bit of `n` and print the resulting integer.',
    inputFormat: 'Line 1: `n k`.',
    outputFormat: 'Integer result.',
    inputs: ['5 1', '5 0', '12 2'],
    solve: (raw) => { const [n, k] = parseNums(raw); return `${n ^ (1 << k)}`; },
  }),
  buildProblem({
    id: 'bit-power-of-four',
    title: 'Power of Four Check',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Masking',
    description: 'Print `true` if integer `n` is a power of 4 (`1, 4, 16, 64, ...`), else `false`.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: '`true` or `false`.',
    inputs: ['16', '5', '1'],
    solve: (raw) => { const n = Number(raw.trim()); return n > 0 && (n & (n - 1)) === 0 && (n & 0x55555555) !== 0 ? 'true' : 'false'; },
  }),
  buildProblem({
    id: 'bit-counting-bits-0-to-n',
    title: 'Counting Set Bits From 0 to N',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit DP',
    description: 'Given `n`, print the number of `1` bits for every integer from `0` to `n` inclusive separated by spaces.',
    inputFormat: 'Line 1: integer n.',
    outputFormat: 'Space-separated `n + 1` integers.',
    inputs: ['2', '5', '0'],
    solve: (raw) => {
      const n = Number(raw.trim()), dp = new Array<number>(n + 1).fill(0);
      for (let i = 1; i <= n; i++) dp[i] = dp[i >> 1] + (i & 1);
      return dp.join(' ');
    },
  }),
  buildProblem({
    id: 'bit-hamming-distance-pair',
    title: 'Hamming Distance Between Two Integers',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'XOR + Popcount',
    description: 'Count the number of bit positions at which two non-negative integers `x` and `y` differ.',
    inputFormat: 'Line 1: `x y`.',
    outputFormat: 'Integer Hamming distance.',
    inputs: ['1 4', '3 1', '7 7'],
    solve: (raw) => { const [x, y] = parseNums(raw); return `${(x ^ y).toString(2).split('1').length - 1}`; },
  }),
  buildProblem({
    id: 'bit-total-hamming-distance',
    title: 'Total Hamming Distance Across All Pairs',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Bitwise Column Contribution',
    description: 'Print the sum of Hamming distances across all pairs `(a[i], a[j])` with `i < j`.',
    inputFormat: 'Line 1: non-negative integers.',
    outputFormat: 'Integer total distance.',
    inputs: ['4 14 2', '4 14 4', '1 2 4'],
    solve: (raw) => {
      const a = parseNums(raw), n = a.length;
      let tot = 0;
      for (let b = 0; b < 31; b++) {
        let ones = 0;
        for (const x of a) if ((x >> b) & 1) ones++;
        tot += ones * (n - ones);
      }
      return `${tot}`;
    },
  }),
  buildProblem({
    id: 'bit-binary-gap-max',
    title: 'Binary Gap Between Adjacent 1 Bits',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Scanning',
    description: 'Find the longest distance between two adjacent `1` bits in the binary representation of positive `n` (`0` if fewer than two `1`s).',
    inputFormat: 'Line 1: positive integer n.',
    outputFormat: 'Integer max gap.',
    inputs: ['22', '8', '5'],
    solve: (raw) => {
      const s = Number(raw.trim()).toString(2);
      let last = -1, best = 0;
      for (let i = 0; i < s.length; i++) if (s[i] === '1') { if (last !== -1) best = Math.max(best, i - last); last = i; }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'bit-number-complement',
    title: 'Bitwise Complement of Positive Integer',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Masking',
    description: 'Flip every bit in the minimal binary representation of positive integer `n` (`5 = 101 -> 010 = 2`).',
    inputFormat: 'Line 1: positive integer n.',
    outputFormat: 'Complement integer.',
    inputs: ['5', '1', '10'],
    solve: (raw) => {
      const n = Number(raw.trim()), bits = n.toString(2).length;
      return `${n ^ ((1 << bits) - 1)}`;
    },
  }),
  buildProblem({
    id: 'bit-alternating-bits-check',
    title: 'Binary Number With Alternating Bits',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Pattern',
    description: 'Print `true` if adjacent bits in `n` always differ (`1010...`), else `false`.',
    inputFormat: 'Line 1: positive integer n.',
    outputFormat: '`true` or `false`.',
    inputs: ['5', '7', '11'],
    solve: (raw) => {
      const n = Number(raw.trim()), x = n ^ (n >> 1);
      return (x & (x + 1)) === 0 ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'bit-single-number-ii-thrice',
    title: 'Single Number Among Triplets',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Bit Counting Mod 3',
    description: 'Every integer appears 3 times except one appearing once. Find that unique integer using bit counting.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Single unique integer.',
    inputs: ['2 2 3 2', '0 1 0 1 0 1 99', '-5 -5 -5 7'],
    solve: (raw) => {
      const a = parseNums(raw);
      let ans = 0;
      for (let b = 0; b < 32; b++) {
        let sum = 0;
        for (const x of a) sum += (x >> b) & 1;
        if (sum % 3 !== 0) ans |= 1 << b;
      }
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'bit-single-number-iii-two-unique',
    title: 'Two Single Numbers Among Pairs',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'XOR Partitioning',
    description: 'Every integer appears twice except two distinct elements appearing once. Print those two unique integers in ascending order.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Two space-separated ascending integers.',
    inputs: ['1 2 1 3 2 5', '-1 0', '9 4 9 7 4 2'],
    solve: (raw) => {
      const a = parseNums(raw), xor = a.reduce((x, y) => x ^ y, 0);
      const diff = xor & -xor;
      let g1 = 0, g2 = 0;
      for (const x of a) (x & diff) !== 0 ? (g1 ^= x) : (g2 ^= x);
      return [g1, g2].sort((x, y) => x - y).join(' ');
    },
  }),
  buildProblem({
    id: 'bit-and-of-range',
    title: 'Bitwise AND of Numbers Range [L, R]',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Common Prefix Bits',
    description: 'Given `L` and `R` (`0 <= L <= R <= 2^31 - 1`), compute `L & (L+1) & ... & R`.',
    inputFormat: 'Line 1: `L R`.',
    outputFormat: 'Single integer.',
    inputs: ['5 7', '0 0', '12 15'],
    solve: (raw) => {
      let [l, r] = parseNums(raw), sh = 0;
      while (l < r) { l >>= 1; r >>= 1; sh++; }
      return `${l << sh}`;
    },
  }),
  buildProblem({
    id: 'bit-min-flips-convert-a-b',
    title: 'Minimum Bit Flips to Convert A to B',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'XOR Counting',
    description: 'Print the minimum number of bit flips required to transform non-negative integer `a` into `b`.',
    inputFormat: 'Line 1: `a b`.',
    outputFormat: 'Integer flips.',
    inputs: ['10 7', '3 4', '8 8'],
    solve: (raw) => { const [a, b] = parseNums(raw); return `${(a ^ b).toString(2).split('1').length - 1}`; },
  }),
  buildProblem({
    id: 'bit-min-flips-a-or-b-eq-c',
    title: 'Minimum Flips for (A OR B) == C',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Bitwise Case Analysis',
    description: 'Given `a b c`, find minimum bit flips in `a` and `b` so `(a | b) == c`.',
    inputFormat: 'Line 1: `a b c`.',
    outputFormat: 'Integer minimum flips.',
    inputs: ['2 6 5', '4 2 7', '1 2 3'],
    solve: (raw) => {
      let [a, b, c] = parseNums(raw), flips = 0;
      while (a > 0 || b > 0 || c > 0) {
        const ba = a & 1, bb = b & 1, bc = c & 1;
        if (bc === 0) flips += ba + bb;
        else if (ba === 0 && bb === 0) flips++;
        a >>= 1; b >>= 1; c >>= 1;
      }
      return `${flips}`;
    },
  }),
  buildProblem({
    id: 'bit-sort-by-number-of-1-bits',
    title: 'Sort Integers by Number of 1 Bits',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Count Comparator',
    description: 'Sort non-negative integers ascending by count of `1` bits in binary (ties broken by numerical value).',
    inputFormat: 'Line 1: non-negative integers.',
    outputFormat: 'Space-separated sorted integers.',
    inputs: ['0 1 2 3 4 5 6 7 8', '1024 512 256 128 64 32 16 8 4 2 1', '10 100 1000'],
    solve: (raw) => {
      const pop = (x: number) => x.toString(2).split('1').length - 1;
      return parseNums(raw).sort((a, b) => (pop(a) !== pop(b) ? pop(a) - pop(b) : a - b)).join(' ');
    },
  }),
  buildProblem({
    id: 'bit-max-xor-two-numbers',
    title: 'Maximum XOR of Two Elements in Array',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Advanced',
    topic: 'Bitwise Prefix / Trie',
    description: 'Find the maximum possible value of `a[i] ^ a[j]` for any two elements in the array.',
    inputFormat: 'Line 1: non-negative integers.',
    outputFormat: 'Integer maximum XOR.',
    inputs: ['3 10 5 25 2 8', '14 70 53 83 49 91 36 80 92 51 66 70', '5'],
    solve: (raw) => {
      const a = parseNums(raw);
      let mx = 0;
      for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) mx = Math.max(mx, a[i] ^ a[j]);
      return `${mx}`;
    },
  }),
  buildProblem({
    id: 'bit-find-original-array-prefix-xor',
    title: 'Recover Original Array From Prefix XOR',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'XOR Inverse',
    description: 'Given `pref` where `pref[i] = arr[0] ^ ... ^ arr[i]`, recover and print `arr`.',
    inputFormat: 'Line 1: prefix XOR integers.',
    outputFormat: 'Space-separated original array.',
    inputs: ['5 2 0 3 1', '13', '1 3 0'],
    solve: (raw) => {
      const p = parseNums(raw);
      return p.map((v, i) => (i === 0 ? v : v ^ p[i - 1])).join(' ');
    },
  }),
  buildProblem({
    id: 'bit-decoded-xored-array',
    title: 'Decode Adjacent-XORed Array Given First Element',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'XOR Chain',
    description: 'Line 1: `encoded` array where `encoded[i] = arr[i] ^ arr[i+1]`. Line 2: `first = arr[0]`. Print original `arr`.',
    inputFormat: 'Line 1: encoded integers.\nLine 2: first.',
    outputFormat: 'Space-separated decoded array.',
    inputs: ['1 2 3\n1', '6 2 7 3\n4', '0 0\n5'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const out = [Number(l2)];
      for (const e of parseNums(l1)) out.push(out[out.length - 1] ^ e);
      return out.join(' ');
    },
  }),
  buildProblem({
    id: 'bit-xor-sum-all-subsets',
    title: 'Sum of All Subset XOR Totals',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Bitwise OR Formula',
    description: 'Compute the sum of XOR totals across all `2^n` subsets of the array.',
    inputFormat: 'Line 1: non-negative integers.',
    outputFormat: 'Integer total sum.',
    inputs: ['1 3', '5 1 6', '3 4 5 6 7 8'],
    solve: (raw) => {
      const a = parseNums(raw);
      const orAll = a.reduce((o, x) => o | x, 0);
      return `${orAll * (1 << (a.length - 1))}`;
    },
  }),
  buildProblem({
    id: 'bit-longest-nice-string-case',
    title: 'Binary Prefix Divisible By 5',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Modular Bit Shifting',
    description: 'Given binary bits `0/1`, for each prefix integer `x_i = (x_{i-1} * 2 + bit[i])`, print `true` or `false` whether `x_i` is divisible by `5`.',
    inputFormat: 'Line 1: space-separated 0s and 1s.',
    outputFormat: 'Space-separated `true`/`false` values.',
    inputs: ['0 1 1', '1 1 1', '0 1 1 1 1 1'],
    solve: (raw) => {
      let cur = 0;
      return parseNums(raw).map((b) => { cur = (cur * 2 + b) % 5; return cur === 0 ? 'true' : 'false'; }).join(' ');
    },
  }),
  buildProblem({
    id: 'bit-minimum-one-bit-operations-zero',
    title: 'Minimum Bit Operations to Make Integer Zero (Gray Inverse)',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Advanced',
    topic: 'Gray Code Inverse',
    description: 'You may flip bit `0` or flip bit `i` only when bit `i-1` is `1` and lower bits are `0`. Print min ops to reduce `n` to `0`.',
    inputFormat: 'Line 1: non-negative integer n.',
    outputFormat: 'Integer minimum operations.',
    inputs: ['3', '6', '9'],
    solve: (raw) => {
      let n = Number(raw.trim()), ans = 0;
      while (n > 0) { ans ^= n; n >>= 1; }
      return `${ans}`;
    },
  }),
  buildProblem({
    id: 'greedy-jump-game-reachable',
    title: 'Jump Game Can Reach Last Index',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Farthest Reach Greedy',
    description: 'Starting at index 0 where `nums[i]` is max forward jump, print `true` if you can reach the last index, else `false`.',
    inputFormat: 'Line 1: non-negative jump lengths.',
    outputFormat: '`true` or `false`.',
    inputs: ['2 3 1 1 4', '3 2 1 0 4', '0'],
    solve: (raw) => {
      const a = parseNums(raw);
      let far = 0;
      for (let i = 0; i < a.length; i++) {
        if (i > far) return 'false';
        far = Math.max(far, i + a[i]);
      }
      return 'true';
    },
  }),
  buildProblem({
    id: 'greedy-gas-station-circle',
    title: 'Circular Gas Station Tour Start Index',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Greedy Reset',
    description: 'Line 1: gas gained at each station. Line 2: fuel cost to next station. Print starting 0-based station index to complete the full circle, or `-1`.',
    inputFormat: 'Line 1: gas.\nLine 2: cost.',
    outputFormat: 'Start index or -1.',
    inputs: ['1 2 3 4 5\n3 4 5 1 2', '2 3 4\n3 4 3', '5\n4'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const gas = parseNums(l1), cost = parseNums(l2);
      let tot = 0, tank = 0, start = 0;
      for (let i = 0; i < gas.length; i++) {
        const diff = gas[i] - cost[i];
        tot += diff; tank += diff;
        if (tank < 0) { start = i + 1; tank = 0; }
      }
      return `${tot >= 0 ? start : -1}`;
    },
  }),
  buildProblem({
    id: 'greedy-candy-children',
    title: 'Minimum Candies Distributed by Rating',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Advanced',
    topic: 'Two-Pass Greedy',
    description: 'Each child gets >= 1 candy, and a child with a strictly higher rating than a neighbor gets more candies. Print minimum total candies.',
    inputFormat: 'Line 1: integer ratings.',
    outputFormat: 'Integer minimum candies.',
    inputs: ['1 0 2', '1 2 2', '1 3 4 5 2'],
    solve: (raw) => {
      const r = parseNums(raw), n = r.length, c = new Array<number>(n).fill(1);
      for (let i = 1; i < n; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
      for (let i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
      return `${c.reduce((s, x) => s + x, 0)}`;
    },
  }),
  buildProblem({
    id: 'greedy-lemonade-change',
    title: 'Lemonade Stand Exact Change Verification',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Cash Register Greedy',
    description: 'Lemonade costs $5. Customers queue paying with `$5`, `$10`, or `$20` bills (in order). Print `true` if you can give exact change to every customer.',
    inputFormat: 'Line 1: bills (`5`, `10`, or `20`).',
    outputFormat: '`true` or `false`.',
    inputs: ['5 5 5 10 20', '5 5 10 10 20', '5 10 5 20'],
    solve: (raw) => {
      let b5 = 0, b10 = 0;
      for (const b of parseNums(raw)) {
        if (b === 5) b5++;
        else if (b === 10) { if (b5 === 0) return 'false'; b5--; b10++; }
        else { if (b10 > 0 && b5 > 0) { b10--; b5--; } else if (b5 >= 3) b5 -= 3; else return 'false'; }
      }
      return 'true';
    },
  }),
  buildProblem({
    id: 'greedy-partition-labels',
    title: 'Partition String Into Maximum Disjoint Parts',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Last-Occurrence Greedy',
    description: 'Partition string `s` into as many parts as possible so each letter appears in at most one part. Print the part lengths space-separated.',
    inputFormat: 'Line 1: lowercase string.',
    outputFormat: 'Space-separated part sizes.',
    inputs: ['ababcbacadefegdehijhklij', 'eccbbbbdec', 'abc'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim(), last = new Map<string, number>();
      for (let i = 0; i < s.length; i++) last.set(s[i], i);
      const out: number[] = [];
      let start = 0, end = 0;
      for (let i = 0; i < s.length; i++) {
        end = Math.max(end, last.get(s[i])!);
        if (i === end) { out.push(end - start + 1); start = i + 1; }
      }
      return out.join(' ');
    },
  }),
  buildProblem({
    id: 'greedy-split-balanced-rl',
    title: 'Split Into Maximum Balanced L-R Strings',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Balance Counter Greedy',
    description: 'Given a string of equal `L` and `R` counts, split it into the maximum number of balanced non-empty substrings.',
    inputFormat: 'Line 1: string of L and R.',
    outputFormat: 'Integer count.',
    inputs: ['RLRRLLRLRL', 'RLRRRLLRLL', 'LLLLRRRR'],
    solve: (raw) => {
      let bal = 0, cnt = 0;
      for (const c of parseLines(raw)[0].trim()) { bal += c === 'R' ? 1 : -1; if (bal === 0) cnt++; }
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'greedy-max-odd-binary-number',
    title: 'Maximum Odd Binary Number From Bits',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Bit Rearrangement Greedy',
    description: 'Rearrange the binary string (containing at least one `1`) to form the largest possible odd binary number.',
    inputFormat: 'Line 1: binary string.',
    outputFormat: 'Maximum odd binary string.',
    inputs: ['010', '0101', '1110'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      const ones = s.split('1').length - 1, zeros = s.length - ones;
      return '1'.repeat(ones - 1) + '0'.repeat(zeros) + '1';
    },
  }),
  buildProblem({
    id: 'greedy-break-palindrome',
    title: 'Break Palindrome Lexicographically Smallest',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Lexicographical Greedy',
    description: 'Change exactly one character in lowercase palindrome `s` to make it NOT a palindrome and lexicographically smallest (`IMPOSSIBLE` if length 1).',
    inputFormat: 'Line 1: palindrome string.',
    outputFormat: 'Modified string or IMPOSSIBLE.',
    inputs: ['abccba', 'a', 'aaa'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      if (s.length <= 1) return 'IMPOSSIBLE';
      const arr = s.split('');
      for (let i = 0; i < Math.floor(s.length / 2); i++) {
        if (arr[i] !== 'a') { arr[i] = 'a'; return arr.join(''); }
      }
      arr[arr.length - 1] = 'b';
      return arr.join('');
    },
  }),
  buildProblem({
    id: 'greedy-min-cost-move-chips',
    title: 'Minimum Cost to Move All Chips to One Stack',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Parity Greedy',
    description: 'Moving a chip by `+-2` costs `0`; moving by `+-1` costs `1`. Given chip positions, print minimum cost to stack all chips together.',
    inputFormat: 'Line 1: chip positions.',
    outputFormat: 'Integer minimum cost.',
    inputs: ['1 2 3', '2 2 2 3 3', '1 1000000000'],
    solve: (raw) => {
      let ev = 0, od = 0;
      for (const x of parseNums(raw)) x % 2 === 0 ? ev++ : od++;
      return `${Math.min(ev, od)}`;
    },
  }),
  buildProblem({
    id: 'greedy-connect-ropes-min-cost',
    title: 'Minimum Cost to Connect Ropes',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Huffman / Min-Sum Greedy',
    description: 'Connecting two ropes of length `a` and `b` costs `a + b` and creates one rope of length `a + b`. Print minimum cost to join all ropes.',
    inputFormat: 'Line 1: positive rope lengths.',
    outputFormat: 'Integer minimum cost.',
    inputs: ['4 3 2 6', '1 2 3', '5'],
    solve: (raw) => {
      const arr = parseNums(raw).sort((a, b) => a - b);
      let cost = 0;
      while (arr.length > 1) {
        const sum = arr.shift()! + arr.shift()!;
        cost += sum;
        arr.push(sum);
        arr.sort((a, b) => a - b);
      }
      return `${cost}`;
    },
  }),
  buildProblem({
    id: 'greedy-min-platforms-station',
    title: 'Minimum Railway Platforms Required',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Sweep-Line Sorting',
    description: 'Line 1: train arrival times (integer minutes). Line 2: departure times. Find minimum platforms needed so no train waits.',
    inputFormat: 'Line 1: arrivals.\nLine 2: departures.',
    outputFormat: 'Integer minimum platforms.',
    inputs: ['900 940 950 1100 1500 1800\n910 1200 1120 1130 1900 2000', '900 1100 1235\n1000 1200 1240', '100 200\n150 250'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const arr = parseNums(l1).sort((a, b) => a - b), dep = parseNums(l2).sort((a, b) => a - b);
      let i = 0, j = 0, cur = 0, mx = 0;
      while (i < arr.length) {
        if (arr[i] <= dep[j]) { cur++; mx = Math.max(mx, cur); i++; }
        else { cur--; j++; }
      }
      return `${mx}`;
    },
  }),
  buildProblem({
    id: 'greedy-reduce-array-half-size',
    title: 'Minimum Set Size to Remove at Least Half',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Frequency Greedy',
    description: 'Choose the smallest set of distinct values whose removal leaves at most half the original array length.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer distinct values count.',
    inputs: ['3 3 3 3 5 5 5 2 2 7', '7 7 7 7 7 7', '1 2 3 4'],
    solve: (raw) => {
      const a = parseNums(raw), m = new Map<number, number>();
      a.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
      const freqs = [...m.values()].sort((x, y) => y - x);
      let rem = 0, cnt = 0;
      for (const f of freqs) { rem += f; cnt++; if (rem * 2 >= a.length) break; }
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'greedy-max-ice-cream-bars',
    title: 'Maximum Ice Cream Bars Within Coins',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Cheapest-First Greedy',
    description: 'Line 1: ice cream bar prices. Line 2: total coins. Find maximum bars purchasable.',
    inputFormat: 'Line 1: prices.\nLine 2: coins.',
    outputFormat: 'Integer max bars.',
    inputs: ['1 3 2 4 1\n7', '10 6 8 7 7 8\n5', '1 6 3 1 2 5\n20'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const prices = parseNums(l1).sort((a, b) => a - b);
      let coins = Number(l2), cnt = 0;
      for (const p of prices) if (p <= coins) { coins -= p; cnt++; } else break;
      return `${cnt}`;
    },
  }),
  buildProblem({
    id: 'greedy-max-units-on-truck',
    title: 'Maximum Units Loaded Onto Truck',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Value-Density Greedy',
    description: 'Line 1: box counts `count:units` space-separated. Line 2: `truckSize` max boxes. Print maximum total units loadable.',
    inputFormat: 'Line 1: `count:units` pairs.\nLine 2: truckSize.',
    outputFormat: 'Integer max units.',
    inputs: ['1:3 2:2 3:1\n4', '5:10 2:5 4:7 3:9\n10', '2:5\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const boxes = l1.trim().split(/\s+/).map((t) => t.split(':').map(Number)).sort((a, b) => b[1] - a[1]);
      let cap = Number(l2), units = 0;
      for (const [cnt, u] of boxes) {
        const take = Math.min(cnt, cap);
        units += take * u; cap -= take;
        if (cap === 0) break;
      }
      return `${units}`;
    },
  }),
  buildProblem({
    id: 'greedy-bag-of-tokens-score',
    title: 'Bag of Tokens Maximum Score',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Two-Pointer Greedy',
    description: 'Line 1: token powers. Line 2: initial `power`. Spend `token` power for `+1` score or spend `1` score to gain `token` power. Print max reachable score.',
    inputFormat: 'Line 1: token values.\nLine 2: initial power.',
    outputFormat: 'Integer max score.',
    inputs: ['100\n50', '200 100\n150', '100 200 300 400\n200'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const t = parseNums(l1).sort((a, b) => a - b);
      let power = Number(l2), l = 0, r = t.length - 1, score = 0, best = 0;
      while (l <= r) {
        if (power >= t[l]) { power -= t[l++]; score++; best = Math.max(best, score); }
        else if (score > 0) { power += t[r--]; score--; }
        else break;
      }
      return `${best}`;
    },
  }),
  buildProblem({
    id: 'greedy-smallest-string-numeric-value',
    title: 'Smallest String With Given Length N and Sum K',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Lexicographical Allocation',
    description: 'Letters `a..z` have values `1..26`. Given `n k`, build the lexicographically smallest lowercase string of length `n` with value sum `k`.',
    inputFormat: 'Line 1: `n k`.',
    outputFormat: 'Lexicographically smallest string.',
    inputs: ['3 27', '5 73', '1 1'],
    solve: (raw) => {
      let [n, k] = parseNums(raw);
      const out = new Array<string>(n).fill('a');
      k -= n;
      for (let i = n - 1; i >= 0 && k > 0; i--) {
        const add = Math.min(25, k);
        out[i] = String.fromCharCode(97 + add);
        k -= add;
      }
      return out.join('');
    },
  }),
  buildProblem({
    id: 'greedy-can-place-flowers',
    title: 'Can Plant N New Flowers Without Adjacency',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Local Greedy Placement',
    description: 'Line 1: `0`/`1` flowerbed (`1` = planted). Line 2: integer `k`. Print `true` if `k` new flowers can be planted without adjacent `1`s.',
    inputFormat: 'Line 1: flowerbed 0/1.\nLine 2: k.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 0 0 0 1\n1', '1 0 0 0 1\n2', '0 0 0\n2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const b = parseNums(l1);
      let k = Number(l2);
      for (let i = 0; i < b.length && k > 0; i++) {
        if (b[i] === 0 && (i === 0 || b[i - 1] === 0) && (i === b.length - 1 || b[i + 1] === 0)) {
          b[i] = 1; k--;
        }
      }
      return k <= 0 ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'greedy-min-moves-convert-string',
    title: 'Minimum 3-Char Moves to Clear All X Characters',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Greedy Window Jump',
    description: 'Given a string of `X` and `O`, one move replaces any 3 consecutive characters with `O`. Print minimum moves needed to turn all characters into `O`.',
    inputFormat: 'Line 1: string of X and O.',
    outputFormat: 'Integer minimum moves.',
    inputs: ['XXX', 'XXOX', 'OOOO'],
    solve: (raw) => {
      const s = parseLines(raw)[0].trim();
      let moves = 0, i = 0;
      while (i < s.length) {
        if (s[i] === 'X') { moves++; i += 3; }
        else i++;
      }
      return `${moves}`;
    },
  }),
  buildProblem({
    id: 'greedy-min-ops-strictly-increasing',
    title: 'Minimum Increment Operations to Make Array Strictly Increasing',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Prefix Greedy',
    description: 'Each operation adds `1` to any element. Print minimum operations needed to make the array strictly increasing.',
    inputFormat: 'Line 1: integers.',
    outputFormat: 'Integer min operations.',
    inputs: ['1 1 1', '1 5 2 4 1', '8'],
    solve: (raw) => {
      const a = parseNums(raw);
      let ops = 0;
      for (let i = 1; i < a.length; i++) if (a[i] <= a[i - 1]) { ops += a[i - 1] + 1 - a[i]; a[i] = a[i - 1] + 1; }
      return `${ops}`;
    },
  }),
  buildProblem({
    id: 'greedy-mice-to-holes-min-time',
    title: 'Assign Mice to Holes Minimum Max Distance',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Beginner',
    topic: 'Sorting Greedy Pairing',
    description: 'Line 1: mice positions. Line 2: equal count of hole positions. Each mouse takes 1 unit per step. Print minimum time for all mice to enter distinct holes.',
    inputFormat: 'Line 1: mice.\nLine 2: holes.',
    outputFormat: 'Integer max step time.',
    inputs: ['4 -4 2\n4 0 5', '-10 2 5\n-5 0 10', '1 2\n1 2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const m = parseNums(l1).sort((a, b) => a - b), h = parseNums(l2).sort((a, b) => a - b);
      let mx = 0;
      for (let i = 0; i < m.length; i++) mx = Math.max(mx, Math.abs(m[i] - h[i]));
      return `${mx}`;
    },
  }),
  buildProblem({
    id: 'greedy-max-coins-you-can-get',
    title: 'Maximum Coins From Sorted Triplet Picks',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Sorting Greedy',
    description: 'Given `3n` coin piles, repeatedly pick 3 piles: Alice takes the largest, you take the second largest, Bob takes the smallest. Print your maximum possible coin total.',
    inputFormat: 'Line 1: 3n integers.',
    outputFormat: 'Integer max coins.',
    inputs: ['2 4 1 2 7 8', '2 4 5', '9 8 7 6 5 1 2 3 4'],
    solve: (raw) => {
      const a = parseNums(raw).sort((x, y) => x - y);
      let sum = 0, n = a.length / 3;
      for (let i = n; i < a.length; i += 2) sum += a[i];
      return `${sum}`;
    },
  }),
  buildProblem({
    id: 'greedy-two-city-scheduling',
    title: 'Two City Scheduling Minimum Cost',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Difference Sorting Greedy',
    description: 'Given `2n` pairs `costA:costB` space-separated, send `n` people to City A and `n` to City B minimizing total travel cost.',
    inputFormat: 'Line 1: `costA:costB` pairs.',
    outputFormat: 'Integer minimum cost.',
    inputs: ['10:20 30:200 400:50 30:20', '259:770 448:54 926:667 184:139 840:118 577:469', '10:50 50:10'],
    solve: (raw) => {
      const costs = raw.trim().split(/\s+/).map((t) => t.split(':').map(Number)).sort((a, b) => (a[0] - a[1]) - (b[0] - b[1]));
      const n = costs.length / 2;
      let tot = 0;
      for (let i = 0; i < n; i++) tot += costs[i][0] + costs[i + n][1];
      return `${tot}`;
    },
  }),
  buildProblem({
    id: 'greedy-min-swaps-equal-binary-strings',
    title: 'Minimum Swaps to Make Two xy Strings Equal',
    concept: 'Bit Manipulation & Greedy',
    difficulty: 'Intermediate',
    topic: 'Parity Pairing Greedy',
    description: 'Lines 1 and 2 have equal-length strings of `x` and `y`. In one swap, swap `s1[i]` with `s2[j]`. Print minimum swaps to make `s1 == s2`, or `-1`.',
    inputFormat: 'Line 1: s1.\nLine 2: s2.',
    outputFormat: 'Integer swaps or -1.',
    inputs: ['xx\nyy', 'xy\nyx', 'xx\nxy'],
    solve: (raw) => {
      const [s1, s2] = parseLines(raw);
      let xy = 0, yx = 0;
      for (let i = 0; i < s1.length; i++) if (s1[i] !== s2[i]) s1[i] === 'x' ? xy++ : yx++;
      if ((xy + yx) % 2 !== 0) return '-1';
      return `${Math.floor(xy / 2) + Math.floor(yx / 2) + (xy % 2) * 2}`;
    },
  }),
];

export const PART3_PROBLEMS: PracticeProblem[] = [
  ...SLIDING_RECURSION_PROBLEMS,
  ...DP_PROBLEMS,
  ...MATRIX_PROBLEMS,
  ...BIT_GREEDY_PROBLEMS,
];
