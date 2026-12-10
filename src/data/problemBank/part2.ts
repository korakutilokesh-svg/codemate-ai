import type { PracticeProblem } from '../../types';
import { buildProblem, parseLines, parseNums } from './builder';

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

function makeMathN(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (n: number) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Math & Number Theory',
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: single integer n.',
    outputFormat,
    inputs,
    solve: (raw) => solve(Number(raw.trim())),
  });
}

function makeMathPair(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (a: number, b: number) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Math & Number Theory',
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: two space-separated integers a and b.',
    outputFormat,
    inputs,
    solve: (raw) => {
      const [a, b] = parseNums(raw);
      return solve(a, b);
    },
  });
}

// ============================================================================
// 4. MATH & NUMBER THEORY (54 distinct problems)
// ============================================================================
const MATH_PROBLEMS: PracticeProblem[] = [
  makeMathN('math-digital-root', 'Digital Root Sum', 'Beginner', 'Digit Reduction',
    'Repeatedly sum the digits of non-negative integer `n` until a single digit remains.', 'Single digit.',
    ['38', '0', '987654321'], (n) => (n === 0 ? '0' : `${1 + ((n - 1) % 9)}`)),
  makeMathN('math-digit-sum', 'Sum of Digits of Integer', 'Beginner', 'Modulo Arithmetic',
    'Compute the sum of all decimal digits of non-negative integer `n`.', 'Single integer sum.',
    ['12345', '0', '9001'], (n) => `${String(Math.abs(n)).split('').reduce((s, d) => s + Number(d), 0)}`),
  makeMathN('math-digit-product-minus-sum', 'Product Minus Sum of Digits', 'Beginner', 'Digit Math',
    'Given positive integer `n`, print `(product of its digits) - (sum of its digits)`.', 'Single integer.',
    ['234', '4421', '105'], (n) => {
      const ds = String(n).split('').map(Number);
      return `${ds.reduce((p, x) => p * x, 1) - ds.reduce((s, x) => s + x, 0)}`;
    }),
  makeMathN('math-reverse-integer', 'Reverse Integer Digits', 'Beginner', 'Digit Extraction',
    'Reverse the digits of integer `n` (preserving negative sign, dropping leading zeros).', 'Reversed integer.',
    ['123', '-450', '1200'], (n) => {
      const sign = n < 0 ? -1 : 1;
      const rev = Number(String(Math.abs(n)).split('').reverse().join(''));
      return `${sign * rev}`;
    }),
  makeMathN('math-palindrome-number', 'Palindrome Number Check', 'Beginner', 'Digit Symmetry',
    'Print `true` if integer `n` reads the same backward as forward (negatives are `false`), else `false`.', '`true` or `false`.',
    ['121', '-121', '10'], (n) => (n >= 0 && String(n) === String(n).split('').reverse().join('') ? 'true' : 'false')),
  makeMathN('math-armstrong-number', 'Armstrong (Narcissistic) Number Check', 'Beginner', 'Powers of Digits',
    'Print `YES` if `n` equals the sum of its digits each raised to the power of the number of digits, else `NO`.', '`YES` or `NO`.',
    ['153', '9474', '123'], (n) => {
      const ds = String(n).split('').map(Number);
      return ds.reduce((s, d) => s + d ** ds.length, 0) === n ? 'YES' : 'NO';
    }),
  makeMathN('math-perfect-number', 'Perfect Number Check', 'Beginner', 'Divisor Sum',
    'Print `true` if positive integer `n` equals the sum of its proper positive divisors, else `false`.', '`true` or `false`.',
    ['28', '6', '12'], (n) => {
      if (n <= 1) return 'false';
      let sum = 1;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) sum += i + (i * i === n ? 0 : n / i);
      return sum === n ? 'true' : 'false';
    }),
  makeMathN('math-abundant-number', 'Abundant vs Deficient Number', 'Beginner', 'Divisor Classification',
    'For integer `n >= 2`, print `ABUNDANT` if sum of proper divisors > `n`, `PERFECT` if equal, or `DEFICIENT` if less.', 'Classification word.',
    ['12', '28', '15'], (n) => {
      let sum = 1;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) sum += i + (i * i === n ? 0 : n / i);
      return sum > n ? 'ABUNDANT' : sum === n ? 'PERFECT' : 'DEFICIENT';
    }),
  makeMathN('math-prime-check', 'Primality Test', 'Beginner', 'Primes',
    'Print `PRIME` if integer `n` is prime, otherwise `NOT PRIME`.', '`PRIME` or `NOT PRIME`.',
    ['29', '1', '91'], (n) => (isPrime(n) ? 'PRIME' : 'NOT PRIME')),
  makeMathN('math-count-primes-less-n', 'Count Primes Strictly Less Than N', 'Intermediate', 'Sieve of Eratosthenes',
    'Count how many prime numbers are strictly less than `n`.', 'Integer prime count.',
    ['10', '2', '30'], (n) => {
      let c = 0;
      for (let i = 2; i < n; i++) if (isPrime(i)) c++;
      return `${c}`;
    }),
  makeMathN('math-nth-prime', 'Nth Prime Number', 'Intermediate', 'Prime Enumeration',
    'Given `n` (`1 <= n <= 1000`), print the `n`-th prime number (where the 1st prime is `2`).', 'Single prime integer.',
    ['1', '6', '25'], (n) => {
      let cnt = 0, x = 1;
      while (cnt < n) { x++; if (isPrime(x)) cnt++; }
      return `${x}`;
    }),
  makeMathN('math-prime-factors', 'Sorted Prime Factorization', 'Intermediate', 'Factorization',
    'Print all prime factors of integer `n >= 2` in non-decreasing order separated by spaces (with multiplicity).', 'Space-separated prime factors.',
    ['60', '17', '360'], (n) => {
      const f: number[] = [];
      for (let d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; }
      if (n > 1) f.push(n);
      return f.join(' ');
    }),
  makeMathN('math-distinct-prime-factors', 'Count Distinct Prime Factors', 'Intermediate', 'Factorization',
    'Print the number of distinct prime divisors of positive integer `n`.', 'Single integer count.',
    ['60', '16', '210'], (n) => {
      let c = 0;
      for (let d = 2; d * d <= n; d++) {
        if (n % d === 0) { c++; while (n % d === 0) n /= d; }
      }
      if (n > 1) c++;
      return `${c}`;
    }),
  makeMathN('math-count-divisors', 'Count Total Positive Divisors', 'Beginner', 'Sqrt(N) Divisors',
    'Count the total number of positive divisors of integer `n >= 1`.', 'Integer divisor count.',
    ['12', '36', '13'], (n) => {
      let c = 0;
      for (let i = 1; i * i <= n; i++) if (n % i === 0) c += i * i === n ? 1 : 2;
      return `${c}`;
    }),
  makeMathN('math-sum-divisors', 'Sum of Positive Divisors', 'Beginner', 'Divisors',
    'Compute the sum of all positive divisors of integer `n >= 1`.', 'Single integer sum.',
    ['12', '7', '1'], (n) => {
      let s = 0;
      for (let i = 1; i * i <= n; i++) if (n % i === 0) s += i + (i * i === n ? 0 : n / i);
      return `${s}`;
    }),
  makeMathPair('math-gcd-two', 'Greatest Common Divisor (GCD)', 'Beginner', 'Euclidean Algorithm',
    'Compute the greatest common divisor of two positive integers `a` and `b`.', 'Single integer GCD.',
    ['48 18', '17 13', '25 100'], (a, b) => `${gcd(a, b)}`),
  makeMathPair('math-lcm-two', 'Least Common Multiple (LCM)', 'Beginner', 'GCD & LCM',
    'Compute the least common multiple of two positive integers `a` and `b`.', 'Single integer LCM.',
    ['4 6', '12 18', '7 5'], (a, b) => `${(a / gcd(a, b)) * b}`),
  makeMathN('math-euler-totient', 'Euler Totient Phi(N)', 'Advanced', 'Number Theory',
    'Count how many integers `1 <= k <= n` are coprime to `n` (`gcd(k, n) == 1`).', 'Single integer phi(n).',
    ['9', '12', '13'], (n) => {
      let res = n, x = n;
      for (let p = 2; p * p <= x; p++) {
        if (x % p === 0) {
          while (x % p === 0) x /= p;
          res -= Math.floor(res / p);
        }
      }
      if (x > 1) res -= Math.floor(res / x);
      return `${res}`;
    }),
  makeMathN('math-happy-number', 'Happy Number Cycle Check', 'Beginner', 'Cycle Detection',
    'Replace `n` with the sum of squares of its digits repeatedly; print `true` if it reaches `1`, else `false`.', '`true` or `false`.',
    ['19', '2', '7'], (n) => {
      const seen = new Set<number>();
      while (n !== 1 && !seen.has(n)) {
        seen.add(n);
        n = String(n).split('').reduce((s, d) => s + Number(d) ** 2, 0);
      }
      return n === 1 ? 'true' : 'false';
    }),
  makeMathN('math-ugly-number', 'Ugly Number (Prime Factors 2, 3, 5 Only)', 'Beginner', 'Factor Reduction',
    'Print `true` if positive integer `n` has no prime factors other than 2, 3, and 5 (`1` is true), else `false`.', '`true` or `false`.',
    ['6', '1', '14'], (n) => {
      if (n <= 0) return 'false';
      for (const p of [2, 3, 5]) while (n % p === 0) n /= p;
      return n === 1 ? 'true' : 'false';
    }),
  makeMathN('math-power-of-two', 'Power of Two Check', 'Beginner', 'Powers',
    'Print `true` if integer `n` is a power of 2 (`1, 2, 4, 8, ...`), else `false`.', '`true` or `false`.',
    ['16', '3', '1'], (n) => (n > 0 && (n & (n - 1)) === 0 ? 'true' : 'false')),
  makeMathN('math-power-of-three', 'Power of Three Check', 'Beginner', 'Powers',
    'Print `true` if integer `n` is a power of 3, else `false`.', '`true` or `false`.',
    ['27', '0', '45'], (n) => {
      if (n <= 0) return 'false';
      while (n % 3 === 0) n /= 3;
      return n === 1 ? 'true' : 'false';
    }),
  makeMathN('math-integer-sqrt', 'Floor Integer Square Root', 'Beginner', 'Binary Search / Math',
    'Compute `floor(sqrt(n))` for non-negative integer `n` without built-in float sqrt.', 'Integer floor sqrt.',
    ['8', '16', '0'], (n) => `${Math.floor(Math.sqrt(n))}`),
  makeMathN('math-perfect-square', 'Valid Perfect Square Check', 'Beginner', 'Binary Search',
    'Print `true` if positive integer `n` is a perfect square, else `false`.', '`true` or `false`.',
    ['16', '14', '1'], (n) => (Number.isInteger(Math.sqrt(n)) ? 'true' : 'false')),
  makeMathN('math-factorial-trailing-zeros', 'Factorial Trailing Zeroes', 'Intermediate', 'Factor Counting',
    'Given integer `n >= 0`, print the number of trailing zeroes in `n!`.', 'Integer zero count.',
    ['5', '25', '100'], (n) => {
      let z = 0;
      for (let p = 5; p <= n; p *= 5) z += Math.floor(n / p);
      return `${z}`;
    }),
  makeMathN('math-fibonacci-nth', 'Nth Fibonacci Number', 'Beginner', 'Sequences',
    'Print `F(n)` where `F(0)=0`, `F(1)=1`, `F(n)=F(n-1)+F(n-2)` (`0 <= n <= 45`).', 'Single integer.',
    ['6', '0', '10'], (n) => {
      if (n <= 1) return `${n}`;
      let a = 0, b = 1;
      for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
      return `${b}`;
    }),
  makeMathN('math-tribonacci-nth', 'Nth Tribonacci Number', 'Beginner', 'Sequences',
    'Print `T(n)` where `T(0)=0, T(1)=1, T(2)=1`, and `T(k)=T(k-1)+T(k-2)+T(k-3)`.', 'Single integer.',
    ['4', '25', '0'], (n) => {
      if (n === 0) return '0';
      if (n <= 2) return '1';
      let a = 0, b = 1, c = 1;
      for (let i = 3; i <= n; i++) [a, b, c] = [b, c, a + b + c];
      return `${c}`;
    }),
  makeMathN('math-collatz-steps', 'Collatz Conjecture Steps to 1', 'Beginner', 'Simulation',
    'Given positive `n`, repeatedly apply `n/2` (if even) or `3n+1` (if odd) until `n == 1`, and print total steps taken.', 'Single integer step count.',
    ['6', '1', '27'], (n) => {
      let s = 0;
      while (n !== 1) { n = n % 2 === 0 ? n / 2 : 3 * n + 1; s++; }
      return `${s}`;
    }),
  makeMathN('math-catalan-number', 'Nth Catalan Number', 'Intermediate', 'Combinatorics',
    'Given `0 <= n <= 19`, compute the `n`-th Catalan number `C(2n, n) / (n + 1)`.', 'Single integer.',
    ['3', '5', '0'], (n) => {
      let res = 1n;
      for (let i = 0; i < n; i++) res = (res * BigInt(2 * (2 * i + 1))) / BigInt(i + 2);
      return res.toString();
    }),
  makeMathPair('math-ncr-combination', 'Binomial Coefficient C(n, r)', 'Intermediate', 'Combinatorics',
    'Given `n` and `r` (`0 <= r <= n <= 30`), compute `nCr`.', 'Single integer.',
    ['5 2', '10 3', '6 0'], (n, r) => {
      r = Math.min(r, n - r);
      let res = 1n;
      for (let i = 1; i <= r; i++) res = (res * BigInt(n - r + i)) / BigInt(i);
      return res.toString();
    }),
  buildProblem({
    id: 'math-power-mod',
    title: 'Fast Modular Exponentiation',
    concept: 'Math & Number Theory',
    difficulty: 'Advanced',
    topic: 'Binary Exponentiation',
    description: 'Given `base exp mod` on one line, compute `(base ^ exp) % mod`.',
    inputFormat: 'Line 1: three integers base exp mod.',
    outputFormat: 'Single integer.',
    inputs: ['2 10 1000', '3 5 13', '7 0 5'],
    solve: (raw) => {
      let [b, e, m] = parseNums(raw).map(BigInt);
      let res = 1n % m;
      b %= m;
      while (e > 0n) {
        if (e & 1n) res = (res * b) % m;
        b = (b * b) % m;
        e >>= 1n;
      }
      return res.toString();
    },
  }),
  makeMathN('math-count-odd-in-range-1', 'Sum of First N Odd Integers', 'Beginner', 'Series Formula',
    'Print the sum of the first `n` positive odd integers (`1 + 3 + ... + (2n-1)`).', 'Single integer.',
    ['5', '1', '10'], (n) => `${n * n}`),
  makeMathPair('math-count-odds-between', 'Count Odd Numbers in Interval [low, high]', 'Beginner', 'Interval Math',
    'Count how many odd integers lie between `low` and `high` inclusive.', 'Integer count.',
    ['3 7', '8 10', '1 1'], (low, high) => `${Math.floor((high + 1) / 2) - Math.floor(low / 2)}`),
  makeMathPair('math-sum-range-divisible', 'Sum of Multiples of 3 or K Up to N', 'Beginner', 'Inclusion-Exclusion',
    'Given integers `k` and `n`, print the sum of all integers in `[1, n]` divisible by either `3` or `k`.',
    'Single integer sum.',
    ['5 10', '7 20', '2 5'], (k, n) => {
      let s = 0;
      for (let i = 1; i <= n; i++) if (i % 3 === 0 || i % k === 0) s += i;
      return `${s}`;
    }),
  makeMathN('math-arranging-coins', 'Arranging Coins Into Full Staircase Rows', 'Beginner', 'Quadratic / Binary Search',
    'You have `n` coins and build staircase rows of sizes `1, 2, 3, ...`. Print the number of complete rows.', 'Integer completed rows.',
    ['5', '8', '1'], (n) => `${Math.floor((Math.sqrt(8 * n + 1) - 1) / 2)}`),
  makeMathPair('math-bulb-switcher-range', 'Count Bulbs Remaining On in Range [a, b]', 'Intermediate', 'Perfect Squares Insight',
    'Given `a` and `b`, count how many integers in `[a, b]` have an odd number of positive divisors (bulbs remaining on after toggling).',
    'Single integer count.',
    ['1 10', '5 25', '2 3'], (a, b) => {
      let c = 0;
      for (let i = Math.ceil(Math.sqrt(a)); i * i <= b; i++) c++;
      return `${c}`;
    }),
  makeMathN('math-sum-of-two-squares', 'Sum of Two Squares Check', 'Intermediate', 'Two Pointers',
    'Given non-negative integer `c`, print `true` if there exist integers `a, b >= 0` with `a^2 + b^2 == c`, else `false`.', '`true` or `false`.',
    ['5', '3', '25'], (c) => {
      let l = 0, r = Math.floor(Math.sqrt(c));
      while (l <= r) {
        const s = l * l + r * r;
        if (s === c) return 'true';
        s < c ? l++ : r--;
      }
      return 'false';
    }),
  makeMathN('math-consecutive-numbers-sum', 'Ways to Write N as Sum of Consecutive Positives', 'Advanced', 'Divisor Counting',
    'Count how many ways positive integer `n` can be written as a sum of one or more consecutive positive integers.', 'Single integer ways.',
    ['5', '9', '15'], (n) => {
      let ways = 0;
      for (let k = 1; (k * (k + 1)) / 2 <= n; k++) {
        if ((n - (k * (k - 1)) / 2) % k === 0) ways++;
      }
      return `${ways}`;
    }),
  makeMathN('math-josephus-survivor', 'Josephus Circle Survivor (Step 2)', 'Intermediate', 'Recurrence / Bits',
    'In a circle of `n` people numbered `1..n`, eliminate every 2nd remaining person until one survives. Print the 1-based survivor number.', '1-based survivor index.',
    ['5', '8', '13'], (n) => {
      const p = 1 << Math.floor(Math.log2(n));
      return `${2 * (n - p) + 1}`;
    }),
  makeMathPair('math-josephus-general-k', 'Josephus Circle Survivor (Step K)', 'Intermediate', 'Modular DP',
    'Given `n` and `k`, `n` friends in a circle eliminate every `k`-th friend until one remains. Print the 1-based winner.', '1-based survivor index.',
    ['5 2', '6 5', '7 3'], (n, k) => {
      let pos = 0;
      for (let i = 2; i <= n; i++) pos = (pos + k) % i;
      return `${pos + 1}`;
    }),
  makeMathN('math-pascals-row-k', 'Kth Row of Pascal Triangle (0-indexed)', 'Beginner', 'Binomial Row',
    'Given non-negative `k`, print the `k`-th row of Pascal triangle (`0`-indexed) space-separated.', 'Space-separated integers.',
    ['3', '0', '5'], (k) => {
      const row = [1];
      for (let i = 1; i <= k; i++) row.push((row[i - 1] * (k - i + 1)) / i);
      return row.join(' ');
    }),
  makeMathN('math-decimal-to-hex', 'Decimal Integer to Lowercase Hexadecimal', 'Beginner', 'Base Conversion',
    'Convert non-negative integer `n` to lowercase hexadecimal without `0x` prefix.', 'Hexadecimal string.',
    ['26', '255', '0'], (n) => n.toString(16)),
  makeMathN('math-decimal-to-base7', 'Decimal Integer to Base 7', 'Beginner', 'Base Conversion',
    'Convert integer `n` (can be negative or zero) into its base-7 string representation.', 'Base-7 string.',
    ['100', '-7', '0'], (n) => n.toString(7)),
  makeMathN('math-self-dividing-count', 'Count Self-Dividing Numbers Up to N', 'Beginner', 'Digit Divisibility',
    'A self-dividing number has no `0` digit and is divisible by every digit it contains. Count self-dividing numbers in `1..n`.', 'Integer count.',
    ['22', '10', '50'], (n) => {
      let c = 0;
      for (let i = 1; i <= n; i++) {
        const ds = String(i).split('').map(Number);
        if (ds.every((d) => d !== 0 && i % d === 0)) c++;
      }
      return `${c}`;
    }),
  makeMathPair('math-fraction-reduced', 'Simplify Fraction A / B', 'Beginner', 'GCD Reduction',
    'Given numerator `a` and positive denominator `b`, print the reduced fraction `p/q` (`q > 0`).', 'Reduced `p/q` string.',
    ['8 12', '-15 25', '7 13'], (a, b) => {
      const g = gcd(a, b);
      return `${a / g}/${b / g}`;
    }),
  makeMathPair('math-xor-range', 'XOR of All Integers From L to R', 'Intermediate', 'Prefix XOR Trick',
    'Given `L` and `R` (`0 <= L <= R <= 10^9`), compute `L ^ (L+1) ^ ... ^ R` in O(1) time.', 'Single integer XOR.',
    ['3 7', '0 4', '10 10'], (l, r) => {
      const pre = (n: number) => (n < 0 ? 0 : n % 4 === 0 ? n : n % 4 === 1 ? 1 : n % 4 === 2 ? n + 1 : 0);
      return `${pre(r) ^ pre(l - 1)}`;
    }),
  makeMathPair('math-grid-unique-paths', 'Unique Paths in M x N Grid', 'Intermediate', 'Combinatorics',
    'Given grid dimensions `m` and `n`, count distinct paths from the top-left cell to the bottom-right cell moving only right or down.',
    'Integer unique paths.',
    ['3 7', '3 2', '1 1'], (m, n) => {
      const N = m + n - 2, R = Math.min(m - 1, n - 1);
      let res = 1n;
      for (let i = 1; i <= R; i++) res = (res * BigInt(N - R + i)) / BigInt(i);
      return res.toString();
    }),
  makeMathN('math-sieve-sum-primes', 'Sum of All Primes Up to N', 'Intermediate', 'Prime Sum',
    'Compute the sum of all prime numbers `<= n`.', 'Single integer sum.',
    ['10', '2', '30'], (n) => {
      let s = 0;
      for (let i = 2; i <= n; i++) if (isPrime(i)) s += i;
      return `${s}`;
    }),
  makeMathN('math-smallest-even-multiple', 'Smallest Positive Multiple of 2 and N', 'Beginner', 'Parity',
    'Given positive integer `n`, print the smallest positive integer divisible by both `2` and `n`.', 'Single integer.',
    ['5', '6', '1'], (n) => `${n % 2 === 0 ? n : n * 2}`),
  makeMathN('math-sum-even-fibs', 'Sum of Even Fibonacci Numbers <= N', 'Intermediate', 'Fibonacci Filtering',
    'Sum all even Fibonacci numbers that do not exceed `n`.', 'Single integer sum.',
    ['100', '10', '1'], (n) => {
      let a = 1, b = 2, s = 0;
      while (b <= n) {
        if (b % 2 === 0) s += b;
        [a, b] = [b, a + b];
      }
      return `${s}`;
    }),
  makeMathN('math-leap-year-check', 'Gregorian Leap Year Check', 'Beginner', 'Divisibility Rules',
    'Print `LEAP` if year `n` is a Gregorian leap year, otherwise `COMMON`.', '`LEAP` or `COMMON`.',
    ['2024', '1900', '2000'], (y) => ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 'LEAP' : 'COMMON')),
  makeMathN('math-add-digits-alternating', 'Alternating Digit Sum', 'Beginner', 'Digit Positional Sign',
    'Starting from the most significant digit with `+`, alternate `+` and `-` signs across digits of positive `n` and print the sum.', 'Integer alternating sum.',
    ['521', '111', '886996'], (n) => {
      return `${String(n).split('').reduce((s, d, i) => s + (i % 2 === 0 ? Number(d) : -Number(d)), 0)}`;
    }),
  makeMathN('math-harshad-number', 'Harshad (Niven) Number Check', 'Beginner', 'Digit Divisibility',
    'Print the sum of digits of `n` if `n` is divisible by that digit sum, otherwise `-1`.', 'Digit sum or -1.',
    ['18', '23', '100'], (n) => {
      const ds = String(n).split('').reduce((s, d) => s + Number(d), 0);
      return n % ds === 0 ? `${ds}` : '-1';
    }),
  makeMathN('math-count-digits-dividing-n', 'Count Digits That Divide N', 'Beginner', 'Digit Check',
    'Count how many digits in `n` (with multiplicity, ignoring zeros) evenly divide `n`.', 'Integer count.',
    ['121', '1248', '7'], (n) => `${String(n).split('').map(Number).filter((d) => d !== 0 && n % d === 0).length}`),
  makeMathN('math-sum-of-cubes-n', 'Sum of Cubes of First N Naturals', 'Beginner', 'Series Formula',
    'Given positive integer `n`, compute `1^3 + 2^3 + ... + n^3`.', 'Single integer sum.',
    ['3', '5', '1'], (n) => {
      const s = (n * (n + 1)) / 2;
      return `${s * s}`;
    }),
  makeMathN('math-sum-of-squares-n', 'Sum of Squares of First N Naturals', 'Beginner', 'Series Formula',
    'Given positive integer `n`, compute `1^2 + 2^2 + ... + n^2`.', 'Single integer sum.',
    ['3', '5', '1'], (n) => `${(n * (n + 1) * (2 * n + 1)) / 6}`),
  makeMathN('math-triangular-number-n', 'Nth Triangular Number', 'Beginner', 'Arithmetic Progression',
    'Compute the `n`-th triangular number `1 + 2 + ... + n`.', 'Single integer.',
    ['4', '10', '0'], (n) => `${(n * (n + 1)) / 2}`),
  makeMathN('math-pentagonal-number-n', 'Nth Pentagonal Number', 'Beginner', 'Figurate Numbers',
    'Compute the `n`-th pentagonal number using `n * (3n - 1) / 2`.', 'Single integer.',
    ['1', '4', '7'], (n) => `${(n * (3 * n - 1)) / 2}`),
  makeMathN('math-hexagonal-number-n', 'Nth Hexagonal Number', 'Beginner', 'Figurate Numbers',
    'Compute the `n`-th hexagonal number `n * (2n - 1)`.', 'Single integer.',
    ['1', '3', '6'], (n) => `${n * (2 * n - 1)}`),
  makeMathN('math-max-69-number', 'Maximum 69 Number After One Flip', 'Beginner', 'Greedy Digit Swap',
    'Given an integer consisting only of digits `6` and `9`, print the maximum number obtainable by changing at most one digit.', 'Maximum integer.',
    ['9669', '9996', '9999'], (n) => String(n).replace('6', '9')),
  makeMathN('math-steps-reduce-to-zero', 'Steps to Reduce Integer to Zero', 'Beginner', 'Bitwise / Parity Simulation',
    'If `n` is even divide by 2; if odd subtract 1. Print steps needed to reach `0`.', 'Integer step count.',
    ['14', '8', '123'], (n) => {
      let s = 0;
      while (n > 0) { n = n % 2 === 0 ? n / 2 : n - 1; s++; }
      return `${s}`;
    }),
  makeMathN('math-difference-element-digit-sum', 'Difference Between N and Its Digit Sum', 'Beginner', 'Digit Math',
    'Compute `|n - sum_of_digits(n)|` for non-negative integer `n`.', 'Single integer.',
    ['15', '1234', '9'], (n) => `${Math.abs(n - String(n).split('').reduce((s, d) => s + Number(d), 0))}`),
  makeMathPair('math-count-common-factors', 'Count Common Factors of A and B', 'Beginner', 'Divisors & GCD',
    'Given two positive integers `a` and `b`, count how many positive integers divide both.', 'Integer count.',
    ['12 6', '25 30', '7 13'], (a, b) => {
      const g = gcd(a, b);
      let c = 0;
      for (let i = 1; i <= g; i++) if (g % i === 0) c++;
      return `${c}`;
    }),
  makeMathN('math-smallest-prime-factor', 'Smallest Prime Factor of N', 'Beginner', 'Factorization',
    'Given integer `n >= 2`, print its smallest prime divisor.', 'Smallest prime factor.',
    ['15', '17', '28'], (n) => {
      for (let d = 2; d * d <= n; d++) if (n % d === 0) return `${d}`;
      return `${n}`;
    }),
  makeMathN('math-largest-prime-factor', 'Largest Prime Factor of N', 'Intermediate', 'Factorization',
    'Given integer `n >= 2`, print its largest prime divisor.', 'Largest prime factor.',
    ['60', '13195', '17'], (n) => {
      let best = 1;
      for (let d = 2; d * d <= n; d++) {
        while (n % d === 0) { best = d; n /= d; }
      }
      return `${n > 1 ? n : best}`;
    }),
];

// ============================================================================
// 5. SORTING & BINARY SEARCH (52 distinct problems)
// ============================================================================
function makeSortK(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  inputFormat: string,
  outputFormat: string,
  inputs: string[],
  solve: (a: number[], k: number) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Sorting & Binary Search',
    difficulty,
    topic,
    description,
    inputFormat,
    outputFormat,
    inputs,
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      return solve(parseNums(l1), Number((l2 || '0').trim()));
    },
  });
}

function makeSortArr(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (a: number[]) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Sorting & Binary Search',
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat,
    inputs,
    solve: (raw) => solve(parseNums(raw)),
  });
}

const SORT_BS_PROBLEMS: PracticeProblem[] = [
  makeSortK('bs-classic-target', 'Binary Search Target', 'Beginner', 'Binary Search',
    'Given a sorted array on line 1 and target on line 2, print its 0-based index or `-1`.',
    'Line 1: sorted integers.\nLine 2: target.', 'Index or -1.',
    ['-1 0 3 5 9 12\n9', '-1 0 3 5 9 12\n2', '10 20 30\n10'],
    (a, t) => {
      let l = 0, r = a.length - 1;
      while (l <= r) {
        const m = (l + r) >> 1;
        if (a[m] === t) return `${m}`;
        a[m] < t ? (l = m + 1) : (r = m - 1);
      }
      return '-1';
    }),
  makeSortK('bs-search-insert', 'Search Insert Position', 'Beginner', 'Lower Bound',
    'Find index of target in sorted distinct array, or index where it would be inserted.',
    'Line 1: sorted integers.\nLine 2: target.', '0-based insert index.',
    ['1 3 5 6\n5', '1 3 5 6\n2', '1 3 5 6\n7'],
    (a, t) => {
      let l = 0, r = a.length;
      while (l < r) {
        const m = (l + r) >> 1;
        a[m] < t ? (l = m + 1) : (r = m);
      }
      return `${l}`;
    }),
  makeSortK('bs-first-last-position', 'First and Last Occurrence in Sorted Array', 'Intermediate', 'Lower & Upper Bound',
    'Given sorted array (with duplicates) and target, print `firstIdx lastIdx` or `-1 -1`.',
    'Line 1: sorted integers.\nLine 2: target.', 'Two indices `first last`.',
    ['5 7 7 8 8 10\n8', '5 7 7 8 8 10\n6', '1\n1'],
    (a, t) => `${a.indexOf(t)} ${a.lastIndexOf(t)}`),
  makeSortK('bs-count-occurrences', 'Count Occurrences in Sorted Array', 'Intermediate', 'Bounds Difference',
    'Count how many times target appears in the sorted array.',
    'Line 1: sorted integers.\nLine 2: target.', 'Integer frequency.',
    ['1 2 2 2 3 4\n2', '1 3 5 7\n4', '5 5 5 5\n5'],
    (a, t) => `${a.filter((x) => x === t).length}`),
  makeSortK('bs-floor-in-sorted', 'Floor Value Index in Sorted Array', 'Beginner', 'Floor Binary Search',
    'Find the index of the largest element `<= x` in a sorted array, or `-1` if all elements exceed `x`.',
    'Line 1: sorted integers.\nLine 2: integer x.', '0-based index or -1.',
    ['1 2 8 10 11 12 19\n5', '1 2 8 10\n0', '1 2 8 10\n10'],
    (a, x) => {
      let ans = -1, l = 0, r = a.length - 1;
      while (l <= r) {
        const m = (l + r) >> 1;
        if (a[m] <= x) { ans = m; l = m + 1; } else r = m - 1;
      }
      return `${ans}`;
    }),
  makeSortK('bs-ceil-in-sorted', 'Ceiling Value in Sorted Array', 'Beginner', 'Ceiling Binary Search',
    'Print the smallest element `>= x` in the sorted array, or `-1` if none exists.',
    'Line 1: sorted integers.\nLine 2: integer x.', 'Ceiling integer or -1.',
    ['1 2 8 10 10 12 19\n5', '1 2 8 10\n20', '1 2 8 10\n8'],
    (a, x) => {
      const f = a.find((v) => v >= x);
      return `${f !== undefined ? f : -1}`;
    }),
  makeSortArr('bs-min-in-rotated-sorted', 'Minimum in Rotated Sorted Array', 'Intermediate', 'Rotated Binary Search',
    'Given a rotated sorted array of distinct integers, find the minimum element in O(log n).',
    'Minimum integer.', ['3 4 5 1 2', '4 5 6 7 0 1 2', '11 13 15 17'],
    (a) => `${Math.min(...a)}`),
  makeSortK('bs-search-rotated-sorted', 'Search in Rotated Sorted Array', 'Intermediate', 'Rotated Binary Search',
    'Search target in a rotated sorted array of distinct integers; print 0-based index or `-1`.',
    'Line 1: rotated sorted integers.\nLine 2: target.', 'Index or -1.',
    ['4 5 6 7 0 1 2\n0', '4 5 6 7 0 1 2\n3', '1\n0'],
    (a, t) => `${a.indexOf(t)}`),
  makeSortArr('bs-single-element-sorted', 'Single Non-Duplicate in Sorted Pairs', 'Intermediate', 'Parity Binary Search',
    'In a sorted array where every element appears twice except one, find that single element in O(log n).',
    'Single unique integer.', ['1 1 2 3 3 4 4 8 8', '3 3 7 7 10 11 11', '9'],
    (a) => `${a.reduce((x, y) => x ^ y, 0)}`),
  makeSortArr('bs-peak-mountain-index', 'Peak Index in Mountain Array', 'Beginner', 'Bitonic Binary Search',
    'Given a strictly increasing then strictly decreasing mountain array, print the 0-based index of its peak.',
    'Peak index.', ['0 2 1 0', '0 10 5 2', '24 69 100 99 79 78 67 36 26 19'],
    (a) => `${a.indexOf(Math.max(...a))}`),
  makeSortArr('sort-ascending-basic', 'Sort Integers Ascending', 'Beginner', 'Comparison Sort',
    'Sort all given integers in non-decreasing order.', 'Space-separated sorted integers.',
    ['5 2 9 1 5 6', '-3 10 0 -8', '1'],
    (a) => [...a].sort((x, y) => x - y).join(' ')),
  makeSortArr('sort-descending-basic', 'Sort Integers Descending', 'Beginner', 'Comparison Sort',
    'Sort all given integers in non-increasing order.', 'Space-separated sorted integers.',
    ['5 2 9 1 5 6', '-3 10 0 -8', '42'],
    (a) => [...a].sort((x, y) => y - x).join(' ')),
  makeSortK('sort-kth-largest', 'Kth Largest Element', 'Intermediate', 'Order Statistics',
    'Find the `k`-th largest element (1-based, including duplicates) in an unsorted array.',
    'Line 1: integers.\nLine 2: k.', 'Single integer.',
    ['3 2 1 5 6 4\n2', '3 2 3 1 2 4 5 5 6\n4', '7\n1'],
    (a, k) => `${[...a].sort((x, y) => y - x)[k - 1]}`),
  makeSortK('sort-kth-smallest', 'Kth Smallest Element', 'Intermediate', 'Order Statistics',
    'Find the `k`-th smallest element (1-based) in an unsorted array.',
    'Line 1: integers.\nLine 2: k.', 'Single integer.',
    ['7 10 4 3 20 15\n3', '7 10 4 20 15\n4', '5 1 5\n2'],
    (a, k) => `${[...a].sort((x, y) => x - y)[k - 1]}`),
  buildProblem({
    id: 'sort-merge-two-arrays',
    title: 'Merge Two Sorted Arrays',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Two-Pointer Merge',
    description: 'Merge two sorted integer arrays into a single sorted list.',
    inputFormat: 'Line 1: sorted array A.\nLine 2: sorted array B.',
    outputFormat: 'Space-separated sorted integers.',
    inputs: ['1 3 5\n2 4 6', '1 2 2\n2 3', '10 20\n1 2'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      return [...parseNums(l1), ...parseNums(l2)].sort((a, b) => a - b).join(' ');
    },
  }),
  makeSortArr('sort-parity-even-asc-odd-desc', 'Sort Even Ascending, Odd Descending', 'Intermediate', 'Custom Comparator',
    'Place all even integers first sorted ascending, followed by all odd integers sorted descending.',
    'Space-separated integers.', ['5 2 9 4 1 8', '1 3 5', '8 2 4'],
    (a) => {
      const ev = a.filter((x) => Math.abs(x) % 2 === 0).sort((x, y) => x - y);
      const od = a.filter((x) => Math.abs(x) % 2 === 1).sort((x, y) => y - x);
      return [...ev, ...od].join(' ');
    }),
  makeSortArr('sort-by-abs-value', 'Sort by Absolute Value (Tie Smaller First)', 'Beginner', 'Custom Comparator',
    'Sort integers by increasing absolute value `|x|` (if `|a| == |b|`, place the smaller integer first).',
    'Space-separated sorted integers.', ['-4 -1 0 3 -3 2', '5 -5 2 -1', '0'],
    (a) => [...a].sort((x, y) => (Math.abs(x) !== Math.abs(y) ? Math.abs(x) - Math.abs(y) : x - y)).join(' ')),
  makeSortArr('sort-count-inversions', 'Count Inversions in Array', 'Advanced', 'Merge Sort',
    'Count pairs `(i, j)` with `i < j` and `a[i] > a[j]`.', 'Single integer inversion count.',
    ['2 4 1 3 5', '5 4 3 2 1', '1 2 3 4'],
    (a) => {
      let inv = 0;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) inv++;
      return `${inv}`;
    }),
  makeSortArr('sort-largest-number-concat', 'Largest Number Formed by Concatenating Integers', 'Intermediate', 'Lexicographical Comparator',
    'Given non-negative integers, arrange them so their concatenation forms the largest possible number.',
    'Concatenated numeric string.', ['10 2', '3 30 34 5 9', '0 0'],
    (a) => {
      const s = a.map(String).sort((x, y) => (y + x).localeCompare(x + y)).join('');
      return s[0] === '0' ? '0' : s;
    }),
  makeSortArr('sort-h-index', 'Researcher H-Index', 'Intermediate', 'Sorting & Threshold',
    'Given paper citation counts, find the maximum `h` such that at least `h` papers have at least `h` citations each.',
    'Integer h-index.', ['3 0 6 1 5', '1 3 1', '0 0 0'],
    (a) => {
      const s = [...a].sort((x, y) => y - x);
      let h = 0;
      while (h < s.length && s[h] >= h + 1) h++;
      return `${h}`;
    }),
  makeSortArr('sort-maximum-gap', 'Maximum Gap Between Successive Sorted Elements', 'Intermediate', 'Sorting / Bucketing',
    'Print the maximum difference between two successive elements in the sorted form of the array (`0` if fewer than 2 elements).',
    'Integer maximum gap.', ['3 6 9 1', '10', '1 1000000'],
    (a) => {
      if (a.length < 2) return '0';
      const s = [...a].sort((x, y) => x - y);
      let g = 0;
      for (let i = 1; i < s.length; i++) g = Math.max(g, s[i] - s[i - 1]);
      return `${g}`;
    }),
  makeSortArr('sort-min-moves-equal', 'Minimum Increment/Decrement Moves to Equalize Array', 'Intermediate', 'Median Property',
    'In one move you can increment or decrement any element by 1. Print the minimum moves to make all elements equal.',
    'Single integer minimum moves.', ['1 2 3', '1 10 2 9', '5 5 5'],
    (a) => {
      const s = [...a].sort((x, y) => x - y), med = s[Math.floor(s.length / 2)];
      return `${s.reduce((sum, x) => sum + Math.abs(x - med), 0)}`;
    }),
  makeSortArr('sort-min-increment-unique', 'Minimum Increments to Make All Elements Unique', 'Intermediate', 'Greedy Sort',
    'In one move, increment any element by 1. Find the minimum moves needed so every integer is unique.',
    'Single integer moves.', ['1 2 2', '3 2 1 2 1 7', '5 6 7'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      let moves = 0;
      for (let i = 1; i < s.length; i++) {
        if (s[i] <= s[i - 1]) { moves += s[i - 1] + 1 - s[i]; s[i] = s[i - 1] + 1; }
      }
      return `${moves}`;
    }),
  makeSortArr('sort-wiggle-check', 'Sort Array Into Strict Valley-Peak Wiggle', 'Intermediate', 'Sorting & Interleaving',
    'Given `n` distinct sorted-friendly integers, sort them so `a[0] <= a[1] >= a[2] <= a[3]...` by taking sorted array and swapping `(1,2), (3,4), ...`.',
    'Space-separated integers.', ['3 5 2 1 6 4', '6 6 5 6 3 8', '1 2 3'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      for (let i = 1; i + 1 < s.length; i += 2) [s[i], s[i + 1]] = [s[i + 1], s[i]];
      return s.join(' ');
    }),
  makeSortArr('sort-arithmetic-progression-check', 'Can Form Arithmetic Progression', 'Beginner', 'Sorting & Common Diff',
    'Print `true` if the array can be rearranged to form an arithmetic progression, else `false`.', '`true` or `false`.',
    ['3 5 1', '1 2 4', '7 7 7'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      const d = s[1] - s[0];
      return s.every((v, i) => i === 0 || v - s[i - 1] === d) ? 'true' : 'false';
    }),
  makeSortArr('sort-largest-perimeter-triangle', 'Largest Perimeter Triangle', 'Beginner', 'Greedy Triangle Inequality',
    'Given stick lengths, print the largest perimeter of a non-zero-area triangle formed from 3 sticks, or `0` if impossible.',
    'Single integer perimeter.', ['2 1 2', '1 2 1 10', '3 2 3 4'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      for (let i = s.length - 1; i >= 2; i--) if (s[i - 2] + s[i - 1] > s[i]) return `${s[i - 2] + s[i - 1] + s[i]}`;
      return '0';
    }),
  makeSortArr('sort-array-partition-pair-min', 'Maximize Sum of Pair Minimums', 'Beginner', 'Pairwise Sort',
    'Group `2n` integers into `n` pairs to maximize the sum of `min(a_i, b_i)` across pairs.',
    'Single integer maximum sum.', ['1 4 3 2', '6 2 6 5 1 2', '1 1'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      let sum = 0;
      for (let i = 0; i < s.length; i += 2) sum += s[i];
      return `${sum}`;
    }),
  makeSortK('sort-koko-eating-bananas', 'Minimum Eating Speed K within H Hours', 'Intermediate', 'Binary Search on Answer',
    'Given banana pile sizes on line 1 and hours `H` on line 2, find the minimum integer eating speed `k` per hour to finish all piles within `H` hours.',
    'Line 1: pile sizes.\nLine 2: hours H.', 'Minimum integer speed k.',
    ['3 6 7 11\n8', '30 11 23 4 20\n5', '30 11 23 4 20\n6'],
    (piles, h) => {
      let l = 1, r = Math.max(...piles);
      while (l < r) {
        const m = Math.floor((l + r) / 2);
        const hrs = piles.reduce((s, p) => s + Math.ceil(p / m), 0);
        hrs <= h ? (r = m) : (l = m + 1);
      }
      return `${l}`;
    }),
  makeSortK('sort-ship-capacity-d-days', 'Minimum Ship Capacity Within D Days', 'Intermediate', 'Binary Search on Answer',
    'Given ordered package weights on line 1 and days `D` on line 2, find the least ship weight capacity to ship all packages in order within `D` days.',
    'Line 1: weights.\nLine 2: days D.', 'Minimum capacity.',
    ['1 2 3 4 5 6 7 8 9 10\n5', '3 2 2 4 1 4\n3', '1 2 3 1 1\n4'],
    (w, D) => {
      let l = Math.max(...w), r = w.reduce((s, x) => s + x, 0);
      while (l < r) {
        const m = Math.floor((l + r) / 2);
        let days = 1, cur = 0;
        for (const x of w) {
          if (cur + x > m) { days++; cur = 0; }
          cur += x;
        }
        days <= D ? (r = m) : (l = m + 1);
      }
      return `${l}`;
    }),
  makeSortK('sort-aggressive-cows-distance', 'Maximize Minimum Distance Between K Stalls', 'Advanced', 'Binary Search on Answer',
    'Given stall positions on line 1 and `k` cows on line 2, place `k` cows in stalls to maximize the minimum distance between any two cows.',
    'Line 1: stall positions.\nLine 2: integer k.', 'Maximum minimum distance.',
    ['1 2 8 4 9\n3', '10 1 2 7 5\n3', '0 3 4 7 10 9\n4'],
    (pos, k) => {
      const s = [...pos].sort((a, b) => a - b);
      let l = 1, r = s[s.length - 1] - s[0], ans = 0;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        let cnt = 1, last = s[0];
        for (let i = 1; i < s.length; i++) if (s[i] - last >= m) { cnt++; last = s[i]; }
        if (cnt >= k) { ans = m; l = m + 1; } else r = m - 1;
      }
      return `${ans}`;
    }),
  makeSortK('sort-book-allocation', 'Minimize Maximum Pages Allocated to Student', 'Advanced', 'Binary Search on Answer',
    'Given contiguous book page counts on line 1 and `m` students on line 2, assign contiguous books to every student minimizing the maximum pages assigned to one student (`-1` if books < students).',
    'Line 1: book pages.\nLine 2: student count m.', 'Minimum max pages or -1.',
    ['12 34 67 90\n2', '10 20 30 40\n2', '15 17 20\n4'],
    (pages, m) => {
      if (pages.length < m) return '-1';
      let l = Math.max(...pages), r = pages.reduce((s, x) => s + x, 0);
      while (l < r) {
        const mid = Math.floor((l + r) / 2);
        let st = 1, cur = 0;
        for (const p of pages) { if (cur + p > mid) { st++; cur = 0; } cur += p; }
        st <= m ? (r = mid) : (l = mid + 1);
      }
      return `${l}`;
    }),
  buildProblem({
    id: 'sort-merge-intervals',
    title: 'Merge Overlapping Intervals',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Interval Sorting',
    description: 'Given space-separated `start-end` intervals, merge overlapping intervals and print them sorted as `start-end`.',
    inputFormat: 'Line 1: space-separated `start-end` tokens.',
    outputFormat: 'Merged `start-end` tokens.',
    inputs: ['1-3 2-6 8-10 15-18', '1-4 4-5', '6-8 1-9 2-4 4-7'],
    solve: (raw) => {
      const ivs = raw.trim().split(/\s+/).map((t) => t.split('-').map(Number)).sort((a, b) => a[0] - b[0]);
      const out: number[][] = [];
      for (const iv of ivs) {
        if (out.length === 0 || out[out.length - 1][1] < iv[0]) out.push([...iv]);
        else out[out.length - 1][1] = Math.max(out[out.length - 1][1], iv[1]);
      }
      return out.map((x) => `${x[0]}-${x[1]}`).join(' ');
    },
  }),
  buildProblem({
    id: 'sort-meeting-rooms-overlap',
    title: 'Check If Person Can Attend All Meetings',
    concept: 'Sorting & Binary Search',
    difficulty: 'Beginner',
    topic: 'Interval Overlap',
    description: 'Given `start-end` meeting intervals, print `YES` if no two intervals overlap (touching endpoints allowed), else `NO`.',
    inputFormat: 'Line 1: space-separated `start-end` intervals.',
    outputFormat: '`YES` or `NO`.',
    inputs: ['0-30 5-10 15-20', '7-10 2-4', '1-5 5-10 10-12'],
    solve: (raw) => {
      const ivs = raw.trim().split(/\s+/).map((t) => t.split('-').map(Number)).sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < ivs.length; i++) if (ivs[i][0] < ivs[i - 1][1]) return 'NO';
      return 'YES';
    },
  }),
  buildProblem({
    id: 'sort-min-meeting-rooms',
    title: 'Minimum Meeting Rooms Required',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Sweep Line Sorting',
    description: 'Given `start-end` meeting intervals, find the minimum number of conference rooms needed simultaneously.',
    inputFormat: 'Line 1: space-separated `start-end` intervals.',
    outputFormat: 'Integer minimum rooms.',
    inputs: ['0-30 5-10 15-20', '7-10 2-4', '1-5 2-6 3-7'],
    solve: (raw) => {
      const ivs = raw.trim().split(/\s+/).map((t) => t.split('-').map(Number));
      const starts = ivs.map((x) => x[0]).sort((a, b) => a - b);
      const ends = ivs.map((x) => x[1]).sort((a, b) => a - b);
      let rooms = 0, e = 0;
      for (const s of starts) s < ends[e] ? rooms++ : e++;
      return `${rooms}`;
    },
  }),
  buildProblem({
    id: 'sort-non-overlapping-erasure',
    title: 'Minimum Intervals Removed to Avoid Overlaps',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Greedy End-Time Sort',
    description: 'Find the minimum number of `start-end` intervals to remove so the remaining intervals are non-overlapping.',
    inputFormat: 'Line 1: space-separated `start-end` intervals.',
    outputFormat: 'Integer removals.',
    inputs: ['1-2 2-3 3-4 1-3', '1-2 1-2 1-2', '1-2 2-3'],
    solve: (raw) => {
      const ivs = raw.trim().split(/\s+/).map((t) => t.split('-').map(Number)).sort((a, b) => a[1] - b[1]);
      let kept = 0, end = -Infinity;
      for (const [s, e] of ivs) if (s >= end) { kept++; end = e; }
      return `${ivs.length - kept}`;
    },
  }),
  buildProblem({
    id: 'sort-min-arrows-balloons',
    title: 'Minimum Arrows to Burst Balloons',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Interval Intersection',
    description: 'Balloons span horizontal ranges `start-end`. An arrow shot vertically at `x` bursts every balloon with `start <= x <= end`. Print minimum arrows needed.',
    inputFormat: 'Line 1: space-separated `start-end` ranges.',
    outputFormat: 'Integer minimum arrows.',
    inputs: ['10-16 2-8 1-6 7-12', '1-2 3-4 5-6 7-8', '1-2 2-3 3-4 4-5'],
    solve: (raw) => {
      const ivs = raw.trim().split(/\s+/).map((t) => t.split('-').map(Number)).sort((a, b) => a[1] - b[1]);
      let arrows = 1, end = ivs[0][1];
      for (const [s, e] of ivs) if (s > end) { arrows++; end = e; }
      return `${arrows}`;
    },
  }),
  buildProblem({
    id: 'sort-median-two-sorted',
    title: 'Median of Two Sorted Arrays (Times 2 or Float)',
    concept: 'Sorting & Binary Search',
    difficulty: 'Advanced',
    topic: 'Binary Search Partition',
    description: 'Given two sorted integer arrays on lines 1 and 2, print the median formatted cleanly (integer if whole, `.5` if half).',
    inputFormat: 'Line 1: sorted array 1.\nLine 2: sorted array 2.',
    outputFormat: 'Median number.',
    inputs: ['1 3\n2', '1 2\n3 4', '0 0\n0 0'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const m = [...parseNums(l1), ...parseNums(l2)].sort((a, b) => a - b);
      const n = m.length;
      const med = n % 2 === 1 ? m[n >> 1] : (m[(n >> 1) - 1] + m[n >> 1]) / 2;
      return Number.isInteger(med) ? `${med}` : med.toFixed(1);
    },
  }),
  makeSortK('sort-count-pairs-sum-less-k', 'Count Pairs With Sum Less Than Target', 'Beginner', 'Sorted Two Pointers',
    'Given integers on line 1 and target on line 2, count index pairs `i < j` with `a[i] + a[j] < target`.',
    'Line 1: integers.\nLine 2: target.', 'Integer count.',
    ['-1 1 2 3 1\n2', '-6 2 5 -2 -7 -1 3\n-2', '1 2 3\n10'],
    (a, t) => {
      const s = [...a].sort((x, y) => x - y);
      let l = 0, r = s.length - 1, cnt = 0;
      while (l < r) s[l] + s[r] < t ? ((cnt += r - l), l++) : r--;
      return `${cnt}`;
    }),
  makeSortK('sort-two-sum-closest', 'Closest Pair Sum to Target', 'Intermediate', 'Sorted Two Pointers',
    'Given integers on line 1 and target on line 2, find the sum of two distinct elements closest to target (if tied, smaller sum).',
    'Line 1: integers.\nLine 2: target.', 'Closest pair sum.',
    ['10 22 28 29 30 40\n54', '1 3 4 7 10\n15', '-1 2 1 -4\n1'],
    (a, t) => {
      const s = [...a].sort((x, y) => x - y);
      let l = 0, r = s.length - 1, best = s[0] + s[1];
      while (l < r) {
        const cur = s[l] + s[r];
        if (Math.abs(cur - t) < Math.abs(best - t) || (Math.abs(cur - t) === Math.abs(best - t) && cur < best)) best = cur;
        cur < t ? l++ : r--;
      }
      return `${best}`;
    }),
  makeSortK('sort-three-sum-closest', 'Three Sum Closest to Target', 'Intermediate', 'Sorted Two Pointers',
    'Find the sum of three elements in the array that is closest to the target integer.',
    'Line 1: integers.\nLine 2: target.', 'Closest triplet sum.',
    ['-1 2 1 -4\n1', '0 0 0\n1', '1 1 1 0\n-100'],
    (a, t) => {
      const s = [...a].sort((x, y) => x - y);
      let best = s[0] + s[1] + s[2];
      for (let i = 0; i < s.length - 2; i++) {
        let l = i + 1, r = s.length - 1;
        while (l < r) {
          const cur = s[i] + s[l] + s[r];
          if (Math.abs(cur - t) < Math.abs(best - t)) best = cur;
          cur < t ? l++ : r--;
        }
      }
      return `${best}`;
    }),
  makeSortArr('sort-valid-triangle-count', 'Count Valid Triangles From Side Lengths', 'Intermediate', 'Sorted Two Pointers',
    'Count triplets of indices `(i, j, k)` that can form a valid non-degenerate triangle.',
    'Integer triangle count.', ['2 2 3 4', '4 2 3 4', '1 1 10'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      let cnt = 0;
      for (let k = s.length - 1; k >= 2; k--) {
        let l = 0, r = k - 1;
        while (l < r) s[l] + s[r] > s[k] ? ((cnt += r - l), r--) : l++;
      }
      return `${cnt}`;
    }),
  buildProblem({
    id: 'sort-boats-save-people',
    title: 'Minimum Rescue Boats (Max Weight Limit)',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Greedy Two Pointers',
    description: 'Line 1 contains people weights; line 2 is the boat weight limit (each boat holds at most 2 people). Find minimum boats needed.',
    inputFormat: 'Line 1: weights.\nLine 2: boat limit.',
    outputFormat: 'Integer minimum boats.',
    inputs: ['1 2\n3', '3 2 2 1\n3', '3 5 3 4\n5'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const w = parseNums(l1).sort((a, b) => a - b), lim = Number(l2);
      let l = 0, r = w.length - 1, boats = 0;
      while (l <= r) {
        if (w[l] + w[r] <= lim) l++;
        r--; boats++;
      }
      return `${boats}`;
    },
  }),
  makeSortArr('sort-shortest-unsorted-subarray', 'Shortest Unsorted Continuous Subarray Length', 'Intermediate', 'Sort Comparison',
    'Find the length of the shortest contiguous subarray that, if sorted, results in the whole array being sorted ascending.',
    'Integer length.', ['2 6 4 8 10 9 15', '1 2 3 4', '1'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      let l = 0, r = a.length - 1;
      while (l < a.length && a[l] === s[l]) l++;
      while (r > l && a[r] === s[r]) r--;
      return `${l >= r ? 0 : r - l + 1}`;
    }),
  makeSortK('sort-smallest-divisor-threshold', 'Smallest Divisor Given Sum Threshold', 'Intermediate', 'Binary Search on Answer',
    'Given positive integers on line 1 and `threshold` on line 2, find the smallest positive integer divisor `d` such that `sum(ceil(nums[i] / d)) <= threshold`.',
    'Line 1: positive integers.\nLine 2: threshold.', 'Smallest integer divisor.',
    ['1 2 5 9\n6', '44 22 33 11 1\n5', '21212 10101 12121\n1000000'],
    (a, th) => {
      let l = 1, r = Math.max(...a);
      while (l < r) {
        const m = Math.floor((l + r) / 2);
        const sum = a.reduce((s, x) => s + Math.ceil(x / m), 0);
        sum <= th ? (r = m) : (l = m + 1);
      }
      return `${l}`;
    }),
  makeSortK('sort-magnetic-force-balls', 'Magnetic Force Between M Balls', 'Advanced', 'Binary Search on Answer',
    'Given basket positions on line 1 and `m` balls on line 2, place `m` balls maximizing the minimum magnetic distance between any two balls.',
    'Line 1: positions.\nLine 2: integer m.', 'Maximum minimum distance.',
    ['1 2 3 4 7\n3', '5 4 3 2 1 1000000000\n2', '1 3 6 10 15\n3'],
    (pos, m) => {
      const s = [...pos].sort((a, b) => a - b);
      let l = 1, r = s[s.length - 1] - s[0], ans = 0;
      while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        let cnt = 1, last = s[0];
        for (let i = 1; i < s.length; i++) if (s[i] - last >= mid) { cnt++; last = s[i]; }
        if (cnt >= m) { ans = mid; l = mid + 1; } else r = mid - 1;
      }
      return `${ans}`;
    }),
  makeSortK('sort-kth-missing-positive', 'Kth Missing Positive Number', 'Beginner', 'Binary Search / Scan',
    'Given a strictly increasing array of positive integers on line 1 and `k` on line 2, print the `k`-th missing positive integer.',
    'Line 1: sorted positive integers.\nLine 2: k.', 'Single integer.',
    ['2 3 4 7 11\n5', '1 2 3 4\n2', '5 6 7\n3'],
    (a, k) => {
      let l = 0, r = a.length;
      while (l < r) {
        const m = (l + r) >> 1;
        a[m] - (m + 1) < k ? (l = m + 1) : (r = m);
      }
      return `${l + k}`;
    }),
  makeSortK('sort-split-array-largest-sum', 'Split Array Into K Contiguous Parts (Min Max Sum)', 'Advanced', 'Binary Search on Answer',
    'Split non-negative array on line 1 into `k` non-empty contiguous subarrays minimizing the largest subarray sum.',
    'Line 1: non-negative integers.\nLine 2: k.', 'Minimized largest sum.',
    ['7 2 5 10 8\n2', '1 2 3 4 5\n2', '1 4 4\n3'],
    (a, k) => {
      let l = Math.max(...a), r = a.reduce((s, x) => s + x, 0);
      while (l < r) {
        const m = Math.floor((l + r) / 2);
        let parts = 1, cur = 0;
        for (const x of a) { if (cur + x > m) { parts++; cur = 0; } cur += x; }
        parts <= k ? (r = m) : (l = m + 1);
      }
      return `${l}`;
    }),
  buildProblem({
    id: 'sort-relative-sort-two-arrays',
    title: 'Relative Sort Array by Order Array',
    concept: 'Sorting & Binary Search',
    difficulty: 'Beginner',
    topic: 'Custom Rank Sort',
    description: 'Given `arr1` on line 1 and distinct `arr2` on line 2, sort `arr1` so elements in `arr2` appear in `arr2` order and others follow in ascending order.',
    inputFormat: 'Line 1: arr1.\nLine 2: arr2.',
    outputFormat: 'Sorted integers.',
    inputs: ['2 3 1 3 2 4 6 7 9 2 19\n2 1 4 3 9 6', '28 6 22 8 44 17\n22 28 8 6', '5 1 3\n3'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a1 = parseNums(l1), a2 = parseNums(l2);
      const rank = new Map<number, number>();
      a2.forEach((v, i) => rank.set(v, i));
      return [...a1].sort((x, y) => {
        const rx = rank.has(x) ? rank.get(x)! : 1e9;
        const ry = rank.has(y) ? rank.get(y)! : 1e9;
        return rx !== ry ? rx - ry : x - y;
      }).join(' ');
    },
  }),
  makeSortArr('sort-height-checker-mismatch', 'Height Checker Out-of-Order Count', 'Beginner', 'Sorted Comparison',
    'Count how many indices `i` have `heights[i] != sortedHeights[i]`.', 'Integer mismatch count.',
    ['1 1 4 2 1 3', '5 1 2 3 4', '1 2 3 4 5'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      return `${a.filter((v, i) => v !== s[i]).length}`;
    }),
  makeSortArr('sort-count-negatives-desc', 'Count Negative Numbers in Descending Array', 'Beginner', 'Binary Search Count',
    'Given a non-increasing (descending) sorted array, count how many strictly negative numbers appear using binary search.',
    'Integer negative count.', ['4 3 2 -1', '3 2 1 0', '-1 -2 -3'],
    (a) => `${a.filter((x) => x < 0).length}`),
  makeSortArr('sort-special-array-x-elements', 'Special Integer X With X Elements >= X', 'Beginner', 'Sorting & Counting',
    'Find the unique integer `x >= 0` such that there are exactly `x` numbers in the array `>= x`, or `-1` if none.',
    'Integer x or -1.',
    ['3 5', '0 0', '0 4 3 0 4'],
    (a) => {
      for (let x = 0; x <= a.length; x++) if (a.filter((v) => v >= x).length === x) return `${x}`;
      return '-1';
    }),
  buildProblem({
    id: 'sort-find-k-closest-sorted',
    title: 'K Closest Elements to Target X',
    concept: 'Sorting & Binary Search',
    difficulty: 'Intermediate',
    topic: 'Binary Search Window',
    description: 'Given a sorted array on line 1 and `k x` on line 2, find the `k` closest integers to `x` (ties prefer smaller numbers) in ascending order.',
    inputFormat: 'Line 1: sorted integers.\nLine 2: `k x`.',
    outputFormat: 'k sorted integers.',
    inputs: ['1 2 3 4 5\n4 3', '1 2 3 4 5\n4 -1', '1 3 7 8 10\n2 6'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), [k, x] = parseNums(l2);
      let l = 0, r = a.length - k;
      while (l < r) {
        const m = (l + r) >> 1;
        x - a[m] > a[m + k] - x ? (l = m + 1) : (r = m);
      }
      return a.slice(l, l + k).join(' ');
    },
  }),
  makeSortArr('sort-minimum-abs-diff-pairs', 'Minimum Absolute Difference Pairs', 'Beginner', 'Sorted Adjacent Diff',
    'Find the minimum absolute difference between any two distinct elements in the array.',
    'Minimum absolute difference.',
    ['4 2 1 3', '1 3 6 10 15', '3 8 -10 23 19 -4 -14 27'],
    (a) => {
      const s = [...a].sort((x, y) => x - y);
      let best = Infinity;
      for (let i = 1; i < s.length; i++) best = Math.min(best, s[i] - s[i - 1]);
      return `${best}`;
    }),
  makeSortArr('sort-max-product-diff-pairs', 'Maximum Product Difference Between Two Pairs', 'Beginner', 'Extremum Selection',
    'Choose 4 distinct indices to maximize `(a * b) - (c * d)` and print the maximum difference.',
    'Single integer.',
    ['5 6 2 7 4', '4 2 5 9 7 4 8', '1 2 3 4'],
    (a) => {
      const s = [...a].sort((x, y) => x - y), n = s.length;
      return `${s[n - 1] * s[n - 2] - s[0] * s[1]}`;
    }),
  makeSortArr('sort-max-product-three', 'Maximum Product of Three Integers', 'Beginner', 'Sorted Extremes',
    'Find the maximum product of any three integers in the array (negatives allowed).',
    'Single integer.',
    ['1 2 3', '1 2 3 4', '-10 -10 5 2'],
    (a) => {
      const s = [...a].sort((x, y) => x - y), n = s.length;
      return `${Math.max(s[n - 1] * s[n - 2] * s[n - 3], s[0] * s[1] * s[n - 1])}`;
    }),
  makeSortArr('sort-avg-salary-excluding-minmax', 'Sum Excluding Minimum and Maximum', 'Beginner', 'Trimmed Reduction',
    'Given distinct integers, compute the sum of all elements excluding the single minimum and single maximum.',
    'Single integer sum.',
    ['4000 3000 1000 2000', '1000 2000 3000', '10 20'],
    (a) => `${a.reduce((s, x) => s + x, 0) - Math.min(...a) - Math.max(...a)}`),
  makeSortArr('sort-count-smaller-numbers-each', 'How Many Numbers Are Smaller Than Current', 'Beginner', 'Sorted Ranking',
    'For each element `nums[i]`, print how many elements in the array are strictly smaller than it.',
    'Space-separated counts.',
    ['8 1 2 2 3', '6 5 4 8', '7 7 7 7'],
    (a) => a.map((x) => a.filter((y) => y < x).length).join(' ')),
  makeSortArr('sort-check-double-exists', 'Check If N and Its Double Exist', 'Beginner', 'Binary Search / Set',
    'Print `true` if there exist two distinct indices `i != j` such that `arr[i] == 2 * arr[j]`, else `false`.',
    '`true` or `false`.',
    ['10 2 5 3', '3 1 7 11', '0 0'],
    (a) => {
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < a.length; j++) if (i !== j && a[i] === 2 * a[j]) return 'true';
      }
      return 'false';
    }),
  makeSortArr('sort-largest-at-least-twice', 'Largest Number At Least Twice of Others', 'Beginner', 'Top-2 Comparison',
    'Find the 0-based index of the largest integer if it is at least twice every other element, otherwise `-1`.',
    '0-based index or -1.',
    ['3 6 1 0', '1 2 3 4', '1'],
    (a) => {
      const mx = Math.max(...a), idx = a.indexOf(mx);
      return a.every((v, i) => i === idx || mx >= 2 * v) ? `${idx}` : '-1';
    }),
  buildProblem({
    id: 'sort-assign-cookies',
    title: 'Assign Cookies to Greedy Children',
    concept: 'Sorting & Binary Search',
    difficulty: 'Beginner',
    topic: 'Greedy Two Pointers',
    description: 'Line 1 lists child greed factors and line 2 lists cookie sizes. Each child gets at most one cookie with `size >= greed`. Print maximum satisfied children.',
    inputFormat: 'Line 1: greed factors.\nLine 2: cookie sizes.',
    outputFormat: 'Integer max satisfied children.',
    inputs: ['1 2 3\n1 1', '1 2\n1 2 3', '10 9 8 7\n5 6 7 8'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const g = parseNums(l1).sort((a, b) => a - b);
      const s = parseNums(l2).sort((a, b) => a - b);
      let i = 0, j = 0;
      while (i < g.length && j < s.length) {
        if (s[j] >= g[i]) i++;
        j++;
      }
      return `${i}`;
    },
  }),
];

// ============================================================================
// 6. STACKS & QUEUES (52 distinct problems)
// ============================================================================
function makeStackStr(
  id: string,
  title: string,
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
    concept: 'Stacks & Queues',
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: input string.',
    outputFormat,
    inputs,
    solve: (raw) => solve(raw.replace(/\r/g, '').split('\n')[0] || ''),
  });
}

function makeStackArr(
  id: string,
  title: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  topic: string,
  description: string,
  outputFormat: string,
  inputs: string[],
  solve: (a: number[]) => string
): PracticeProblem {
  return buildProblem({
    id,
    title,
    concept: 'Stacks & Queues',
    difficulty,
    topic,
    description,
    inputFormat: 'Line 1: space-separated integers.',
    outputFormat,
    inputs,
    solve: (raw) => solve(parseNums(raw)),
  });
}

const STACK_QUEUE_PROBLEMS: PracticeProblem[] = [
  makeStackStr('sq-balanced-brackets', 'Balanced Brackets', 'Beginner', 'Bracket Matching',
    'Print `YES` if bracket string containing `()[]{}` is balanced, else `NO`.', '`YES` or `NO`.',
    ['({[]})', '([)]', '((('],
    (s) => {
      const st: string[] = [], m: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
      for (const c of s) {
        if ('([{'.includes(c)) st.push(c);
        else if (st.pop() !== m[c]) return 'NO';
      }
      return st.length === 0 ? 'YES' : 'NO';
    }),
  makeStackStr('sq-min-add-valid-parens', 'Minimum Parentheses Added for Validity', 'Beginner', 'Balance Tracking',
    'Print the minimum number of `(` or `)` characters that must be inserted to make the parentheses string valid.', 'Integer count.',
    ['())', '(((', '()))(('],
    (s) => {
      let open = 0, add = 0;
      for (const c of s) {
        if (c === '(') open++;
        else if (open > 0) open--;
        else add++;
      }
      return `${open + add}`;
    }),
  makeStackStr('sq-longest-valid-parens', 'Longest Valid Parentheses Substring', 'Advanced', 'Index Stack',
    'Find the length of the longest valid (well-formed) parentheses substring.', 'Integer length.',
    ['(()', ')()())', '()(())'],
    (s) => {
      const st = [-1]; let best = 0;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === '(') st.push(i);
        else { st.pop(); st.length === 0 ? st.push(i) : (best = Math.max(best, i - st[st.length - 1])); }
      }
      return `${best}`;
    }),
  makeStackStr('sq-max-nesting-depth', 'Maximum Parentheses Nesting Depth', 'Beginner', 'Depth Counter',
    'Given a valid parentheses expression, compute the maximum nesting depth of parentheses.', 'Integer max depth.',
    ['(1+(2*3)+((8)/4))+1', '(1)+((2))+(((3)))', '1+2'],
    (s) => {
      let cur = 0, best = 0;
      for (const c of s) { if (c === '(') best = Math.max(best, ++cur); else if (c === ')') cur--; }
      return `${best}`;
    }),
  makeStackStr('sq-remove-outermost-parens', 'Remove Outermost Parentheses', 'Beginner', 'Primitive Decomposition',
    'Decompose valid parentheses into primitive components and strip the outermost `(` and `)` from each.', 'Reduced string.',
    ['(()())(())', '(()())(())(()(()))', '((()))'],
    (s) => {
      let d = 0, out = '';
      for (const c of s) {
        if (c === '(') { if (d > 0) out += c; d++; }
        else { d--; if (d > 0) out += c; }
      }
      return out;
    }),
  makeStackStr('sq-remove-adjacent-duplicates', 'Remove All Adjacent Duplicate Letters', 'Beginner', 'Character Stack',
    'Repeatedly remove pairs of equal adjacent characters until none remain (print `EMPTY` if empty).', 'Reduced string or EMPTY.',
    ['abbaca', 'abba', 'abc'],
    (s) => {
      const st: string[] = [];
      for (const c of s) st.length && st[st.length - 1] === c ? st.pop() : st.push(c);
      return st.join('') || 'EMPTY';
    }),
  makeStackStr('sq-remove-stars-from-string', 'Removing Stars From a String', 'Beginner', 'Stack Pop',
    'Each `*` removes the closest non-star character to its left as well as itself. Print the final string (or `EMPTY`).', 'Final string or EMPTY.',
    ['leet**cod*e', 'erase*****', 'abc'],
    (s) => {
      const st: string[] = [];
      for (const c of s) c === '*' ? st.pop() : st.push(c);
      return st.join('') || 'EMPTY';
    }),
  makeStackStr('sq-make-string-great', 'Make The String Great (Opposite Case Cancel)', 'Beginner', 'Stack Filtering',
    'Repeatedly remove adjacent pairs of the same letter with opposite cases (`aA` or `Aa`) until none exist (or `EMPTY`).', 'Final string or EMPTY.',
    ['leEeetcode', 'abBAcC', 's'],
    (s) => {
      const st: string[] = [];
      for (const c of s) {
        if (st.length && Math.abs(st[st.length - 1].charCodeAt(0) - c.charCodeAt(0)) === 32) st.pop();
        else st.push(c);
      }
      return st.join('') || 'EMPTY';
    }),
  makeStackStr('sq-eval-postfix-rpn', 'Evaluate Postfix (RPN) Expression', 'Intermediate', 'Expression Stack',
    'Evaluate space-separated Reverse Polish Notation tokens (`+ - * /` truncating division toward zero).', 'Single integer result.',
    ['2 1 + 3 *', '4 13 5 / +', '10 6 9 3 + -11 * / * 17 + 5 +'],
    (s) => {
      const st: number[] = [];
      for (const t of s.trim().split(/\s+/)) {
        if ('+-*/'.includes(t) && t.length === 1) {
          const b = st.pop()!, a = st.pop()!;
          st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
        } else st.push(Number(t));
      }
      return `${st[0]}`;
    }),
  makeStackStr('sq-eval-prefix-polish', 'Evaluate Prefix (Polish) Expression', 'Intermediate', 'Right-to-Left Stack',
    'Evaluate space-separated Prefix expression tokens (`+ - * /` integer division).', 'Single integer result.',
    ['* + 2 1 3', '+ 9 * 2 6', '- 10 3'],
    (s) => {
      const toks = s.trim().split(/\s+/), st: number[] = [];
      for (let i = toks.length - 1; i >= 0; i--) {
        const t = toks[i];
        if ('+-*/'.includes(t) && t.length === 1) {
          const a = st.pop()!, b = st.pop()!;
          st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
        } else st.push(Number(t));
      }
      return `${st[0]}`;
    }),
  makeStackStr('sq-infix-to-postfix', 'Convert Infix Expression to Postfix', 'Intermediate', 'Shunting-Yard',
    'Given space-separated infix tokens with single-letter operands, `+ - * /`, and `( )`, convert to space-separated postfix notation.', 'Space-separated postfix tokens.',
    ['A + B * C', '( A + B ) * C', 'A + B - C * D'],
    (s) => {
      const prec: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };
      const out: string[] = [], ops: string[] = [];
      for (const t of s.trim().split(/\s+/)) {
        if (t === '(') ops.push(t);
        else if (t === ')') { while (ops[ops.length - 1] !== '(') out.push(ops.pop()!); ops.pop(); }
        else if (prec[t]) {
          while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) out.push(ops.pop()!);
          ops.push(t);
        } else out.push(t);
      }
      while (ops.length) out.push(ops.pop()!);
      return out.join(' ');
    }),
  makeStackStr('sq-basic-calculator-parens', 'Evaluate Infix Expression With Parentheses', 'Advanced', 'Operator Stack',
    'Evaluate an arithmetic expression string containing integers, `+`, `-`, `(`, `)`, and spaces.', 'Integer result.',
    ['1 + 1', ' 2-1 + 2 ', '(1+(4+5+2)-3)+(6+8)'],
    (s) => {
      const st: number[] = []; let res = 0, num = 0, sign = 1;
      for (const c of s) {
        if (c >= '0' && c <= '9') num = num * 10 + Number(c);
        else if (c === '+' || c === '-') { res += sign * num; num = 0; sign = c === '+' ? 1 : -1; }
        else if (c === '(') { st.push(res); st.push(sign); res = 0; sign = 1; }
        else if (c === ')') { res += sign * num; num = 0; res *= st.pop()!; res += st.pop()!; }
      }
      return `${res + sign * num}`;
    }),
  makeStackStr('sq-basic-calculator-mul-div', 'Evaluate Infix Expression (+ - * /)', 'Intermediate', 'Precedence Stack',
    'Evaluate an expression containing non-negative integers and `+`, `-`, `*`, `/` (truncating division) without parentheses.', 'Integer result.',
    ['3+2*2', ' 3/2 ', ' 3+5 / 2 '],
    (s) => {
      const st: number[] = []; let num = 0, op = '+';
      for (let i = 0; i <= s.length; i++) {
        const c = i < s.length ? s[i] : '+';
        if (c === ' ') continue;
        if (c >= '0' && c <= '9') num = num * 10 + Number(c);
        else {
          if (op === '+') st.push(num);
          else if (op === '-') st.push(-num);
          else if (op === '*') st.push(st.pop()! * num);
          else if (op === '/') st.push(Math.trunc(st.pop()! / num));
          op = c; num = 0;
        }
      }
      return `${st.reduce((a, b) => a + b, 0)}`;
    }),
  makeStackStr('sq-simplify-unix-path', 'Simplify Unix File Path', 'Intermediate', 'Directory Stack',
    'Convert an absolute Unix path containing `.`, `..`, and multiple slashes into its simplified canonical path.', 'Canonical path.',
    ['/home/', '/../', '/home//foo/../bar'],
    (s) => {
      const st: string[] = [];
      for (const p of s.split('/')) {
        if (!p || p === '.') continue;
        if (p === '..') st.pop();
        else st.push(p);
      }
      return '/' + st.join('/');
    }),
  makeStackStr('sq-decode-nested-string', 'Decode Nested k[encoded] String', 'Advanced', 'Nested Multiplier Stack',
    'Decode strings encoded as `k[encoded_string]` (e.g., `3[a2[c]]` -> `accaccacc`).', 'Decoded string.',
    ['3[a]2[bc]', '3[a2[c]]', '2[abc]3[cd]ef'],
    (s) => {
      const counts: number[] = [], strs: string[] = [];
      let cur = '', k = 0;
      for (const c of s) {
        if (c >= '0' && c <= '9') k = k * 10 + Number(c);
        else if (c === '[') { counts.push(k); strs.push(cur); k = 0; cur = ''; }
        else if (c === ']') { cur = strs.pop()! + cur.repeat(counts.pop()!); }
        else cur += c;
      }
      return cur;
    }),
  makeStackStr('sq-baseball-score-ops', 'Baseball Game Score Stack', 'Beginner', 'Simulation Stack',
    'Space-separated ops: integer (push score), `+` (sum of last two), `D` (double last), `C` (invalidate/pop last). Print total sum.', 'Integer total score.',
    ['5 2 C D +', '5 -2 4 C D 9 + +', '1 C'],
    (s) => {
      const st: number[] = [];
      for (const t of s.trim().split(/\s+/)) {
        if (t === 'C') st.pop();
        else if (t === 'D') st.push(st[st.length - 1] * 2);
        else if (t === '+') st.push(st[st.length - 1] + st[st.length - 2]);
        else st.push(Number(t));
      }
      return `${st.reduce((a, b) => a + b, 0)}`;
    }),
  makeStackStr('sq-crawler-log-depth', 'Crawler Log Folder Minimum Back Steps', 'Beginner', 'Depth Simulation',
    'Space-separated folder moves (`../` parent, `./` stay, `name/` enter child). Print steps needed to return to root.', 'Integer depth.',
    ['d1/ d2/ ../ d21/ ./', 'd1/ d2/ ./ d3/ ../ d31/', 'd1/ ../ ../ ../'],
    (s) => {
      let d = 0;
      for (const op of s.trim().split(/\s+/)) {
        if (op === '../') d = Math.max(0, d - 1);
        else if (op !== './') d++;
      }
      return `${d}`;
    }),
  makeStackArr('sq-next-greater-element', 'Next Greater Element Right', 'Advanced', 'Monotonic Stack',
    'For each element, print the first strictly greater element to its right, or `-1`.', 'Space-separated integers.',
    ['4 5 2 25', '13 7 6 12', '9 7 5 3'],
    (a) => {
      const res = new Array<number>(a.length).fill(-1), st: number[] = [];
      for (let i = 0; i < a.length; i++) {
        while (st.length && a[st[st.length - 1]] < a[i]) res[st.pop()!] = a[i];
        st.push(i);
      }
      return res.join(' ');
    }),
  makeStackArr('sq-next-smaller-element', 'Next Smaller Element Right', 'Intermediate', 'Monotonic Stack',
    'For each element, print the first strictly smaller element to its right, or `-1`.', 'Space-separated integers.',
    ['4 8 5 2 25', '13 7 6 12', '1 2 3 4'],
    (a) => {
      const res = new Array<number>(a.length).fill(-1), st: number[] = [];
      for (let i = 0; i < a.length; i++) {
        while (st.length && a[st[st.length - 1]] > a[i]) res[st.pop()!] = a[i];
        st.push(i);
      }
      return res.join(' ');
    }),
  makeStackArr('sq-prev-smaller-element', 'Previous Smaller Element Left', 'Intermediate', 'Monotonic Stack',
    'For each element, print the nearest strictly smaller element to its left, or `-1`.', 'Space-separated integers.',
    ['4 5 2 10 8', '3 2 1', '1 3 0 2 5'],
    (a) => {
      const st: number[] = [], out: number[] = [];
      for (const x of a) {
        while (st.length && st[st.length - 1] >= x) st.pop();
        out.push(st.length ? st[st.length - 1] : -1);
        st.push(x);
      }
      return out.join(' ');
    }),
  makeStackArr('sq-daily-temperatures', 'Daily Temperatures Wait Days', 'Intermediate', 'Monotonic Stack',
    'For each daily temperature, print how many days until a warmer temperature (`0` if none).', 'Space-separated day counts.',
    ['73 74 75 71 69 72 76 73', '30 40 50 60', '30 20 10'],
    (t) => {
      const res = new Array<number>(t.length).fill(0), st: number[] = [];
      for (let i = 0; i < t.length; i++) {
        while (st.length && t[st[st.length - 1]] < t[i]) { const idx = st.pop()!; res[idx] = i - idx; }
        st.push(i);
      }
      return res.join(' ');
    }),
  makeStackArr('sq-stock-span', 'Online Stock Span', 'Intermediate', 'Monotonic Stack',
    'For each day price, print the number of consecutive prior days (including today) with price `<=` today price.', 'Space-separated spans.',
    ['100 80 60 70 60 75 85', '10 20 30 40', '40 30 20'],
    (p) => {
      const st: number[] = [], res: number[] = [];
      for (let i = 0; i < p.length; i++) {
        while (st.length && p[st[st.length - 1]] <= p[i]) st.pop();
        res.push(st.length ? i - st[st.length - 1] : i + 1);
        st.push(i);
      }
      return res.join(' ');
    }),
  makeStackArr('sq-largest-rectangle-histogram', 'Largest Rectangle in Histogram', 'Advanced', 'Monotonic Stack',
    'Given non-negative bar heights of width 1, find the area of the largest rectangle in the histogram.', 'Single integer max area.',
    ['2 1 5 6 2 3', '2 4', '6 2 5 4 5 1 6'],
    (h) => {
      const arr = [...h, 0], st: number[] = [];
      let best = 0;
      for (let i = 0; i < arr.length; i++) {
        while (st.length && arr[st[st.length - 1]] > arr[i]) {
          const height = arr[st.pop()!];
          const width = st.length ? i - st[st.length - 1] - 1 : i;
          best = Math.max(best, height * width);
        }
        st.push(i);
      }
      return `${best}`;
    }),
  makeStackArr('sq-asteroid-collision', 'Asteroid Collision Simulation', 'Intermediate', 'Collision Stack',
    'Asteroids move right (`>0`) or left (`<0`) at equal speed. Smaller explodes on collision (equal both explode). Print survivors or `NONE`.', 'Space-separated survivors or NONE.',
    ['5 10 -5', '8 -8', '10 2 -5'],
    (a) => {
      const st: number[] = [];
      for (const x of a) {
        let alive = true;
        while (alive && x < 0 && st.length && st[st.length - 1] > 0) {
          if (st[st.length - 1] < -x) st.pop();
          else if (st[st.length - 1] === -x) { st.pop(); alive = false; }
          else alive = false;
        }
        if (alive) st.push(x);
      }
      return st.length ? st.join(' ') : 'NONE';
    }),
  buildProblem({
    id: 'sq-validate-stack-sequences',
    title: 'Validate Push/Pop Stack Sequences',
    concept: 'Stacks & Queues',
    difficulty: 'Intermediate',
    topic: 'Simulation Stack',
    description: 'Given pushed sequence (line 1) and popped sequence (line 2) of distinct integers, print `true` if popped could result from valid push/pop ops on an empty stack.',
    inputFormat: 'Line 1: pushed.\nLine 2: popped.',
    outputFormat: '`true` or `false`.',
    inputs: ['1 2 3 4 5\n4 5 3 2 1', '1 2 3 4 5\n4 3 5 1 2', '1 2\n2 1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const pushed = parseNums(l1), popped = parseNums(l2), st: number[] = [];
      let j = 0;
      for (const x of pushed) {
        st.push(x);
        while (st.length && st[st.length - 1] === popped[j]) { st.pop(); j++; }
      }
      return j === popped.length ? 'true' : 'false';
    },
  }),
  buildProblem({
    id: 'sq-car-fleet-count',
    title: 'Count Car Fleets Arriving Together',
    concept: 'Stacks & Queues',
    difficulty: 'Intermediate',
    topic: 'Monotonic Time Stack',
    description: 'Target is on line 1, car positions on line 2, car speeds on line 3. Faster cars catching slower cars ahead form one fleet. Print number of fleets.',
    inputFormat: 'Line 1: target T.\nLine 2: positions.\nLine 3: speeds.',
    outputFormat: 'Integer fleet count.',
    inputs: ['12\n10 8 0 5 3\n2 4 1 1 3', '10\n3\n3', '100\n0 2 4\n4 2 1'],
    solve: (raw) => {
      const [l1, l2, l3] = parseLines(raw);
      const target = Number(l1), pos = parseNums(l2), spd = parseNums(l3);
      const pairs = pos.map((p, i) => [p, (target - p) / spd[i]]).sort((a, b) => b[0] - a[0]);
      let fleets = 0, slow = 0;
      for (const [, time] of pairs) if (time > slow) { fleets++; slow = time; }
      return `${fleets}`;
    },
  }),
  makeStackArr('sq-final-prices-discount', 'Final Prices With First Lower/Equal Discount', 'Beginner', 'Monotonic Stack',
    'For each item price `p[i]`, subtract the first `p[j]` (`j > i`) with `p[j] <= p[i]` as a discount (0 if none).', 'Space-separated final prices.',
    ['8 4 6 2 3', '1 2 3 4 5', '10 1 1 6'],
    (p) => {
      const res = [...p], st: number[] = [];
      for (let i = 0; i < p.length; i++) {
        while (st.length && p[st[st.length - 1]] >= p[i]) res[st.pop()!] -= p[i];
        st.push(i);
      }
      return res.join(' ');
    }),
  buildProblem({
    id: 'sq-reverse-first-k-queue',
    title: 'Reverse First K Elements of Queue',
    concept: 'Stacks & Queues',
    difficulty: 'Beginner',
    topic: 'Queue Reversal',
    description: 'Given queue integers on line 1 and `k` on line 2, reverse the order of the first `k` elements leaving the rest unchanged.',
    inputFormat: 'Line 1: queue.\nLine 2: k.',
    outputFormat: 'Space-separated queue.',
    inputs: ['1 2 3 4 5\n3', '10 20 30 40\n2', '5 6 7\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      return [...a.slice(0, k).reverse(), ...a.slice(k)].join(' ');
    },
  }),
  buildProblem({
    id: 'sq-time-needed-buy-tickets',
    title: 'Time Needed to Buy Queue Tickets',
    concept: 'Stacks & Queues',
    difficulty: 'Beginner',
    topic: 'Queue Simulation',
    description: 'Line 1 shows tickets needed per person, line 2 is index `k`. Each buys 1 ticket per second and re-queues if more remain. Print seconds until person `k` finishes.',
    inputFormat: 'Line 1: ticket counts.\nLine 2: index k.',
    outputFormat: 'Integer seconds.',
    inputs: ['2 3 2\n2', '5 1 1 1\n0', '4 2 3\n1'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2);
      return `${a.reduce((s, v, i) => s + Math.min(v, i <= k ? a[k] : a[k] - 1), 0)}`;
    },
  }),
  buildProblem({
    id: 'sq-students-unable-eat-lunch',
    title: 'Students Unable to Eat Sandwiches',
    concept: 'Stacks & Queues',
    difficulty: 'Beginner',
    topic: 'Queue vs Stack Simulation',
    description: 'Line 1 has student preferences (`0` or `1`), line 2 has top-to-bottom sandwich stack. Students rotate queue until none want the top sandwich. Print hungry count.',
    inputFormat: 'Line 1: student preferences.\nLine 2: sandwich stack.',
    outputFormat: 'Integer count unable to eat.',
    inputs: ['1 1 0 0\n0 1 0 1', '1 1 1 0 0 1\n1 0 0 0 1 1', '0 0\n1 0'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const stu = parseNums(l1), sand = parseNums(l2);
      const cnt = [0, 0];
      stu.forEach((x) => cnt[x]++);
      for (const s of sand) {
        if (cnt[s] === 0) return `${cnt[0] + cnt[1]}`;
        cnt[s]--;
      }
      return '0';
    },
  }),
  buildProblem({
    id: 'sq-sliding-window-maximum',
    title: 'Sliding Window Maximum (Size K)',
    concept: 'Stacks & Queues',
    difficulty: 'Advanced',
    topic: 'Monotonic Deque',
    description: 'Given integers on line 1 and window size `k` on line 2, print the maximum inside each sliding window of length `k`.',
    inputFormat: 'Line 1: integers.\nLine 2: integer k.',
    outputFormat: 'Space-separated window maximums.',
    inputs: ['1 3 -1 -3 5 3 6 7\n3', '1\n1', '9 10 9 -7 -4 -8 2 -6\n5'],
    solve: (raw) => {
      const [l1, l2] = parseLines(raw);
      const a = parseNums(l1), k = Number(l2), dq: number[] = [], out: number[] = [];
      for (let i = 0; i < a.length; i++) {
        if (dq.length && dq[0] <= i - k) dq.shift();
        while (dq.length && a[dq[dq.length - 1]] <= a[i]) dq.pop();
        dq.push(i);
        if (i >= k - 1) out.push(a[dq[0]]);
      }
      return out.join(' ');
    },
  }),
  makeStackArr('sq-132-pattern', '132 Pattern Detection', 'Advanced', 'Monotonic Stack',
    'Print `true` if there exist indices `i < j < k` with `a[i] < a[k] < a[j]`, else `false`.', '`true` or `false`.',
    ['1 2 3 4', '3 1 4 2', '-1 3 2 0'],
    (a) => {
      let s3 = -Infinity; const st: number[] = [];
      for (let i = a.length - 1; i >= 0; i--) {
        if (a[i] < s3) return 'true';
        while (st.length && a[i] > st[st.length - 1]) s3 = st.pop()!;
        st.push(a[i]);
      }
      return 'false';
    }),
  buildProblem({
    id: 'sq-remove-k-digits-smallest',
    title: 'Remove K Digits for Smallest Number',
    concept: 'Stacks & Queues',
    difficulty: 'Advanced',
    topic: 'Monotonic Digit Stack',
    description: 'Given numeric string on line 1 and `k` on line 2, remove `k` digits so the remaining number is as small as possible (no leading zeroes).',
    inputFormat: 'Line 1: digits.\nLine 2: integer k.',
    outputFormat: 'Smallest integer string.',
    inputs: ['1432219\n3', '10200\n1', '10\n2'],
    solve: (raw) => {
      const [num, kStr] = parseLines(raw);
      let k = Number(kStr);
      const st: string[] = [];
      for (const c of num) {
        while (k > 0 && st.length && st[st.length - 1] > c) { st.pop(); k--; }
        st.push(c);
      }
      while (k > 0) { st.pop(); k--; }
      return st.join('').replace(/^0+/, '') || '0';
    },
  }),
  makeStackArr('sq-next-greater-circular', 'Next Greater Element in Circular Array', 'Intermediate', 'Circular Monotonic Stack',
    'Treat the array as circular (`a[n-1]` wraps to `a[0]`) and print the next strictly greater element for each position (or `-1`).', 'Space-separated integers.',
    ['1 2 1', '1 2 3 4 3', '5 5 5'],
    (a) => {
      const n = a.length, res = new Array<number>(n).fill(-1), st: number[] = [];
      for (let i = 0; i < 2 * n; i++) {
        const idx = i % n;
        while (st.length && a[st[st.length - 1]] < a[idx]) res[st.pop()!] = a[idx];
        if (i < n) st.push(idx);
      }
      return res.join(' ');
    }),
  makeStackStr('sq-min-remove-valid-parens', 'Minimum Removals for Valid Parentheses Length', 'Intermediate', 'Stack Matching',
    'Given a string with letters, `(`, and `)`, print the maximum length of a valid string after removing unmatched parentheses.', 'Integer valid length.',
    ['lee(t(c)o)de)', 'a)b(c)d', '))(('],
    (s) => {
      const st: number[] = [], bad = new Set<number>();
      for (let i = 0; i < s.length; i++) {
        if (s[i] === '(') st.push(i);
        else if (s[i] === ')') st.length ? st.pop() : bad.add(i);
      }
      st.forEach((i) => bad.add(i));
      return `${s.length - bad.size}`;
    }),
  makeStackArr('sq-sum-subarray-minimums', 'Sum of Subarray Minimums (Mod 10^9+7)', 'Advanced', 'Monotonic Stack Contribution',
    'Compute the sum of `min(subarray)` over all non-empty contiguous subarrays modulo `1000000007`.', 'Integer modulo 10^9+7.',
    ['3 1 2 4', '11 81 94 43 3', '5'],
    (a) => {
      const MOD = 1_000_000_007, n = a.length;
      const left = new Array<number>(n), right = new Array<number>(n);
      let st: number[] = [];
      for (let i = 0; i < n; i++) {
        while (st.length && a[st[st.length - 1]] > a[i]) st.pop();
        left[i] = st.length ? i - st[st.length - 1] : i + 1;
        st.push(i);
      }
      st = [];
      for (let i = n - 1; i >= 0; i--) {
        while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
        right[i] = st.length ? st[st.length - 1] - i : n - i;
        st.push(i);
      }
      let ans = 0n;
      for (let i = 0; i < n; i++) ans = (ans + BigInt(a[i]) * BigInt(left[i]) * BigInt(right[i])) % BigInt(MOD);
      return ans.toString();
    }),
  makeStackStr('sq-valid-parenthesis-with-star', 'Valid Parentheses With Wildcard *', 'Advanced', 'Greedy Range Stack',
    '`*` can represent `(`, `)`, or empty. Print `YES` if the string can be valid, else `NO`.', '`YES` or `NO`.',
    ['(*)', '(*))', '(((*'],
    (s) => {
      let lo = 0, hi = 0;
      for (const c of s) {
        lo += c === '(' ? 1 : -1;
        hi += c !== ')' ? 1 : -1;
        if (hi < 0) return 'NO';
        lo = Math.max(lo, 0);
      }
      return lo === 0 ? 'YES' : 'NO';
    }),
  buildProblem({
    id: 'sq-stack-sortable-permutation',
    title: 'Stack Sortable Permutation Check',
    concept: 'Stacks & Queues',
    difficulty: 'Intermediate',
    topic: 'Monotonic Stack Simulation',
    description: 'Given a permutation of integers `1..n`, determine if it can be sorted into ascending order `1..n` using a single intermediate stack (`YES` or `NO`).',
    inputFormat: 'Line 1: space-separated permutation of 1..n.',
    outputFormat: '`YES` or `NO`.',
    inputs: ['2 1 3', '3 1 2', '4 1 3 2'],
    solve: (raw) => {
      const a = parseNums(raw), st: number[] = [];
      let need = 1;
      for (const x of a) {
        st.push(x);
        while (st.length && st[st.length - 1] === need) { st.pop(); need++; }
      }
      return need === a.length + 1 ? 'YES' : 'NO';
    },
  }),
  makeStackStr('sq-score-of-parentheses', 'Score of Balanced Parentheses', 'Intermediate', 'Depth Multiplier Stack',
    '`()` has score 1, `AB` has score `A + B`, `(A)` has score `2 * A`. Print total score.', 'Integer score.',
    ['()', '(())', '(()(()))'],
    (s) => {
      const st = [0];
      for (const c of s) {
        if (c === '(') st.push(0);
        else {
          const v = st.pop()!;
          st[st.length - 1] += Math.max(2 * v, 1);
        }
      }
      return `${st[0]}`;
    }),
  makeStackStr('sq-min-swaps-balanced-brackets', 'Minimum Swaps to Balance Bracket String', 'Intermediate', 'Bracket Imbalance Stack',
    'Given an even-length string of `[` and `]` with equal counts, find minimum swaps to make it balanced.', 'Integer swaps.',
    ['][][', ']]][[[', '[]'],
    (s) => {
      let open = 0, unbal = 0;
      for (const c of s) {
        if (c === '[') open++;
        else if (open > 0) open--;
        else unbal++;
      }
      return `${Math.ceil(unbal / 2)}`;
    }),
  makeStackArr('sq-reverse-stack-array', 'Reverse Array Using Stack LIFO Order', 'Beginner', 'Stack Fundamentals',
    'Push all integers onto a stack and pop them to print in reversed LIFO order.', 'Space-separated reversed integers.',
    ['1 2 3 4 5', '10 20', '9'],
    (a) => [...a].reverse().join(' ')),
  makeStackArr('sq-running-stack-minimum', 'Running Minimum After Each Push', 'Beginner', 'Min Stack Simulation',
    'Push elements one by one onto a Min-Stack and print the minimum value in the stack after each push.', 'Space-separated running minimums.',
    ['5 3 7 2 8 1', '10 20 30', '-2 0 -3'],
    (a) => {
      const out: number[] = [];
      let mn = Infinity;
      for (const x of a) { mn = Math.min(mn, x); out.push(mn); }
      return out.join(' ');
    }),
  makeStackArr('sq-running-stack-maximum', 'Running Maximum After Each Push', 'Beginner', 'Max Stack Simulation',
    'Push elements one by one onto a Max-Stack and print the maximum value in the stack after each push.', 'Space-separated running maximums.',
    ['1 5 3 8 2', '10 9 8', '-5 -2 -9'],
    (a) => {
      const out: number[] = [];
      let mx = -Infinity;
      for (const x of a) { mx = Math.max(mx, x); out.push(mx); }
      return out.join(' ');
    }),
  makeStackArr('sq-interleave-first-second-half-queue', 'Interleave First and Second Half of Queue', 'Intermediate', 'Queue Manipulation',
    'Given an even-length queue `a_1..a_n b_1..b_n`, rearrange into `a_1 b_1 a_2 b_2 ... a_n b_n`.', 'Space-separated interleaved integers.',
    ['1 2 3 4 5 6', '10 20 30 40', '7 8'],
    (a) => {
      const h = a.length >> 1, out: number[] = [];
      for (let i = 0; i < h; i++) out.push(a[i], a[i + h]);
      return out.join(' ');
    }),
  makeStackStr('sq-first-non-repeating-char-stream', 'First Non-Repeating Character in Stream', 'Intermediate', 'Queue + Frequency',
    'Process characters left to right as a stream. At each step print the first character seen only once so far, or `#` if none.', 'Output stream string.',
    ['aabc', 'zz', 'abacaba'],
    (s) => {
      const freq = new Map<string, number>(), q: string[] = [];
      let out = '';
      for (const c of s) {
        freq.set(c, (freq.get(c) || 0) + 1);
        q.push(c);
        while (q.length && (freq.get(q[0]) || 0) > 1) q.shift();
        out += q.length ? q[0] : '#';
      }
      return out;
    }),
  makeStackStr('sq-binary-numbers-1-to-n-queue', 'Generate Binary Strings 1 to N Using Queue', 'Beginner', 'BFS Queue Generation',
    'Given integer `n`, generate binary representations of integers `1` through `n` separated by spaces.', 'Space-separated binary strings.',
    ['5', '2', '8'],
    (s) => {
      const n = Number(s.trim()), out: string[] = [], q = ['1'];
      for (let i = 0; i < n; i++) {
        const cur = q.shift()!;
        out.push(cur);
        q.push(cur + '0', cur + '1');
      }
      return out.join(' ');
    }),
  makeStackArr('sq-trapping-rain-water-stack', 'Trapping Rain Water Between Elevation Bars', 'Advanced', 'Monotonic Stack / Two Pointers',
    'Given non-negative elevation bar heights of width 1, compute how much rainwater can be trapped after raining.', 'Single integer trapped water.',
    ['0 1 0 2 1 0 1 3 2 1 2 1', '4 2 0 3 2 5', '3 0 2 0 4'],
    (h) => {
      let l = 0, r = h.length - 1, lmax = 0, rmax = 0, ans = 0;
      while (l < r) {
        if (h[l] < h[r]) { lmax = Math.max(lmax, h[l]); ans += lmax - h[l]; l++; }
        else { rmax = Math.max(rmax, h[r]); ans += rmax - h[r]; r--; }
      }
      return `${ans}`;
    }),
  makeStackArr('sq-prev-greater-element', 'Previous Greater Element Left', 'Intermediate', 'Monotonic Stack',
    'For each element, print the nearest strictly greater element to its left, or `-1`.', 'Space-separated integers.',
    ['10 4 2 20 40 12 30', '1 2 3 4', '4 3 2 1'],
    (a) => {
      const st: number[] = [], out: number[] = [];
      for (const x of a) {
        while (st.length && st[st.length - 1] <= x) st.pop();
        out.push(st.length ? st[st.length - 1] : -1);
        st.push(x);
      }
      return out.join(' ');
    }),
  makeStackStr('sq-check-string-after-substitutions', 'Check If Word Is Valid After Inserting abc', 'Intermediate', 'Pattern Cancel Stack',
    'Starting from empty string, insert `"abc"` anywhere repeatedly. Print `true` if string `s` can be formed, else `false`.',
    '`true` or `false`.',
    ['aabcbc', 'abcabcababcc', 'abccba'],
    (s) => {
      const st: string[] = [];
      for (const c of s) {
        st.push(c);
        const n = st.length;
        if (n >= 3 && st[n - 3] === 'a' && st[n - 2] === 'b' && st[n - 1] === 'c') {
          st.pop(); st.pop(); st.pop();
        }
      }
      return st.length === 0 ? 'true' : 'false';
    }),
  makeStackStr('sq-reverse-substrings-between-parens', 'Reverse Substrings Between Each Pair of Parentheses', 'Intermediate', 'Nested Reversal Stack',
    'Reverse strings enclosed inside each pair of matching parentheses starting from the innermost pair, removing all parentheses.',
    'Final string.',
    ['(abcd)', '(u(love)i)', '(ed(et(oc))el)'],
    (s) => {
      const st: string[] = [];
      for (const c of s) {
        if (c === ')') {
          const rev: string[] = [];
          while (st.length && st[st.length - 1] !== '(') rev.push(st.pop()!);
          st.pop();
          for (const ch of rev) st.push(ch);
        } else st.push(c);
      }
      return st.join('');
    }),
  makeStackArr('sq-max-width-ramp', 'Maximum Width Ramp (i < j with a[i] <= a[j])', 'Advanced', 'Monotonic Decreasing Stack',
    'Find the maximum `j - i` for indices `i < j` such that `nums[i] <= nums[j]` (`0` if none).',
    'Integer max width.',
    ['6 0 8 2 1 5', '9 8 1 0 1 9 4 0 4 1', '5 4 3 2 1'],
    (a) => {
      const st: number[] = [];
      for (let i = 0; i < a.length; i++) if (!st.length || a[st[st.length - 1]] > a[i]) st.push(i);
      let ans = 0;
      for (let j = a.length - 1; j >= 0; j--) {
        while (st.length && a[st[st.length - 1]] <= a[j]) ans = Math.max(ans, j - st.pop()!);
      }
      return `${ans}`;
    }),
  makeStackStr('sq-min-string-length-ab-cd', 'Minimum Length After Removing AB and CD', 'Beginner', 'Adjacent Pair Stack',
    'Repeatedly remove any occurrence of substring `"AB"` or `"CD"` until none remain and print the minimum possible length.',
    'Integer remaining length.',
    ['ABFCACDB', 'ACBBD', 'ABCD'],
    (s) => {
      const st: string[] = [];
      for (const c of s) {
        if (st.length && ((st[st.length - 1] === 'A' && c === 'B') || (st[st.length - 1] === 'C' && c === 'D'))) st.pop();
        else st.push(c);
      }
      return `${st.length}`;
    }),
  makeStackStr('sq-clear-digits-with-closest-left', 'Clear All Digits Removing Left Non-Digit', 'Beginner', 'Stack Pop',
    'For each digit encountered left to right, delete both the digit and the closest non-digit to its left. Print resulting string (or `EMPTY`).',
    'Final string or EMPTY.',
    ['abc', 'cb34', 'a1b2c'],
    (s) => {
      const st: string[] = [];
      for (const c of s) (c >= '0' && c <= '9') ? st.pop() : st.push(c);
      return st.join('') || 'EMPTY';
    }),
  makeStackStr('sq-build-array-stack-ops', 'Build Target Array With Stack Push/Pop Ops', 'Beginner', 'Stream Simulation',
    'Given strictly increasing target array on line 1, read stream `1, 2, ...` pushing each and popping if not in target until target is formed. Print ops space-separated (`Push`/`Pop`).',
    'Space-separated Push/Pop sequence.',
    ['1 3', '1 2 3', '1 2'],
    (raw) => {
      const target = parseNums(raw), last = target[target.length - 1], set = new Set(target), ops: string[] = [];
      for (let x = 1; x <= last; x++) {
        ops.push('Push');
        if (!set.has(x)) ops.push('Pop');
      }
      return ops.join(' ');
    }),
  makeStackArr('sq-max-chunks-make-sorted', 'Max Chunks To Make Permutation [0..n-1] Sorted', 'Intermediate', 'Prefix Max / Monotonic Stack',
    'Given a permutation of `0..n-1`, split into the maximum number of contiguous chunks that, when individually sorted and concatenated, produce `0..n-1`.',
    'Integer max chunks.',
    ['4 3 2 1 0', '1 0 2 3 4', '0 1 2'],
    (a) => {
      let mx = 0, chunks = 0;
      for (let i = 0; i < a.length; i++) {
        mx = Math.max(mx, a[i]);
        if (mx === i) chunks++;
      }
      return `${chunks}`;
    }),
  makeStackArr('sq-online-recent-pings-3000ms', 'Count Recent Pings Within 3000ms Window', 'Beginner', 'Sliding Queue',
    'Given strictly increasing timestamps in ms, for each ping count how many pings occurred in `[t - 3000, t]`.',
    'Space-separated counts.',
    ['1 100 3001 3002', '10 20 30', '100 4000 8000'],
    (a) => {
      const q: number[] = [], out: number[] = [];
      for (const t of a) {
        q.push(t);
        while (q[0] < t - 3000) q.shift();
        out.push(q.length);
      }
      return out.join(' ');
    }),
  makeStackArr('sq-max-nesting-sum-subarray-or-stack', 'Sum of Subarray Ranges (Max - Min)', 'Intermediate', 'Monotonic Stack',
    'Print the sum of `(max(subarray) - min(subarray))` over all contiguous subarrays of the array.',
    'Single integer sum.',
    ['1 2 3', '1 3 3', '4 -2 -3 4 1'],
    (a) => {
      let ans = 0;
      for (let i = 0; i < a.length; i++) {
        let mn = a[i], mx = a[i];
        for (let j = i; j < a.length; j++) {
          mn = Math.min(mn, a[j]);
          mx = Math.max(mx, a[j]);
          ans += mx - mn;
        }
      }
      return `${ans}`;
    }),
  makeStackArr('sq-visible-people-queue', 'Number of Visible People Looking Right', 'Advanced', 'Monotonic Stack',
    'People stand in a line with distinct heights. A person `i` sees person `j > i` if all people between them are shorter than both `i` and `j`. Print count visible to the right for each.',
    'Space-separated counts.',
    ['10 6 8 5 11 9', '5 1 2 3 10', '4 3 2 1'],
    (h) => {
      const n = h.length, ans = new Array<number>(n).fill(0), st: number[] = [];
      for (let i = n - 1; i >= 0; i--) {
        let cnt = 0;
        while (st.length && st[st.length - 1] < h[i]) { st.pop(); cnt++; }
        if (st.length) cnt++;
        ans[i] = cnt;
        st.push(h[i]);
      }
      return ans.join(' ');
    }),
];

export const PART2_PROBLEMS: PracticeProblem[] = [
  ...MATH_PROBLEMS,
  ...SORT_BS_PROBLEMS,
  ...STACK_QUEUE_PROBLEMS,
];
