import type { Course } from '../types';

export const COURSES: Course[] = [
  {
    id: 'python',
    name: 'Python Programming',
    tagline: 'Clean syntax, data structures, functions, and algorithmic problem solving.',
    level: 'Beginner to Intermediate',
    lessons: [
      {
        id: 'py-1',
        title: 'Variables, Types & Formatted Output',
        duration: '12 min',
        summary:
          'Python infers types dynamically at runtime. Use f-strings for clean string interpolation and type hints to make function signatures self-documenting.',
        concepts: [
          'Dynamic typing with int, float, str, and bool',
          'Formatted output using f-strings: f"{value:.2f}"',
          'Multiple assignment and clean naming conventions (snake_case)',
        ],
        exampleTitle: 'Compute Unit Price & Summary',
        exampleCode: `item = "Mechanical Keyboard"\nquantity = 3\nunit_price = 79.50\ntotal = quantity * unit_price\n\nprint(f"{quantity}x {item} = \${total:.2f}")\nprint(f"Average cost type: {type(total).__name__}")`,
        exercisePrompt:
          'Write a Python snippet that stores your favorite language and the year it was released, then prints a formatted sentence.',
        exerciseStarter: `language = "Python"\nrelease_year = 1991\n# Print formatted message below\n`,
        exerciseHint: 'Use print(f"{language} was first released in {release_year}.")',
        quiz: {
          id: 'py-q1',
          question: 'Which syntax formats a float variable `score` to two decimal places inside an f-string?',
          options: [
            'f"{score:.2f}"',
            'f"{score:2d}"',
            'f"%.2f(score)"',
            'f"{round(score, 2f)}"',
          ],
          correctIndex: 0,
          explanation: 'In Python f-strings, `:.2f` specifies fixed-point notation with 2 digits after the decimal point.',
        },
      },
      {
        id: 'py-2',
        title: 'Lists, Dictionaries & Comprehensions',
        duration: '18 min',
        summary:
          'Lists store ordered sequences while dictionaries map unique keys to values in O(1) average lookup time. Comprehensions express transformations concisely.',
        concepts: [
          'List slicing (items[1:4]) and list comprehensions',
          'Dictionary lookups with .get(key, default)',
          'Iterating over key-value pairs with .items()',
        ],
        exampleTitle: 'Frequency Counter with Dictionaries',
        exampleCode: `words = ["code", "ai", "code", "python", "ai", "code"]\ncounts = {}\nfor word in words:\n    counts[word] = counts.get(word, 0) + 1\n\nsquares = [n * n for n in range(1, 6)]\nprint("Word frequencies:", counts)\nprint("Squares:", squares)`,
        exercisePrompt:
          'Use a list comprehension to filter only the even numbers from `nums = [3, 8, 12, 5, 7, 10]` and print them.',
        exerciseStarter: `nums = [3, 8, 12, 5, 7, 10]\nevens = [] # Replace with a list comprehension\nprint(evens)`,
        exerciseHint: 'Try: evens = [n for n in nums if n % 2 == 0]',
        quiz: {
          id: 'py-q2',
          question: 'What is the average time complexity of checking `key in my_dict` in Python?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctIndex: 0,
          explanation: 'Python dictionaries are implemented as hash tables, giving O(1) average-case key lookup.',
        },
      },
      {
        id: 'py-3',
        title: 'Functions, Recursion & Clean Modules',
        duration: '16 min',
        summary:
          'Functions encapsulate reusable logic. Always define clear base cases for recursion and keep pure computation separate from I/O.',
        concepts: [
          'Default parameters and keyword arguments',
          'Recursive base case vs recursive step',
          'Docstrings and return type annotations',
        ],
        exampleTitle: 'Recursive Binary Search',
        exampleCode: `def binary_search(arr: list[int], target: int, lo: int, hi: int) -> int:\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2\n    if arr[mid] == target:\n        return mid\n    if arr[mid] < target:\n        return binary_search(arr, target, mid + 1, hi)\n    return binary_search(arr, target, lo, mid - 1)\n\ndata = [2, 5, 9, 14, 21, 34]\nprint("Index of 14:", binary_search(data, 14, 0, len(data) - 1))`,
        exercisePrompt: 'Implement a function `factorial(n)` and print `factorial(6)`.',
        exerciseStarter: `def factorial(n: int) -> int:\n    # Write base case and recursive step\n    return 1\n\nprint(factorial(6))`,
        exerciseHint: 'If n <= 1: return 1; else return n * factorial(n - 1)',
        quiz: {
          id: 'py-q3',
          question: 'What happens if a recursive function lacks a reachable base case?',
          options: [
            'It raises a RecursionError when the call stack limit is exceeded',
            'Python automatically converts it into a while loop',
            'It returns None after 10 iterations',
            'It prints a warning and continues',
          ],
          correctIndex: 0,
          explanation: 'Without a stopping base case, stack frames accumulate until Python hits the recursion depth limit.',
        },
      },
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript ES2024',
    tagline: 'Modern closures, array pipelines, async workflows, and functional patterns.',
    level: 'Beginner to Intermediate',
    lessons: [
      {
        id: 'js-1',
        title: 'Closures, Scope & Block Bindings',
        duration: '14 min',
        summary:
          'Prefer `const` by default and `let` when reassignment is required. Closures let inner functions retain access to outer lexical variables.',
        concepts: [
          'Block scoping with const and let vs function-scoped var',
          'Lexical closures for private state encapsulation',
          'Arrow functions and concise returns',
        ],
        exampleTitle: 'Counter Factory with Private State',
        exampleCode: `function createCounter(start = 0) {\n  let count = start;\n  return {\n    increment: () => ++count,\n    value: () => count,\n  };\n}\n\nconst counter = createCounter(10);\nconsole.log("After 1st increment:", counter.increment());\nconsole.log("After 2nd increment:", counter.increment());`,
        exercisePrompt: 'Create a closure `makeMultiplier(factor)` that returns a function multiplying its input by `factor`.',
        exerciseStarter: `function makeMultiplier(factor) {\n  // return inner function\n}\n\nconst triple = makeMultiplier(3);\nconsole.log(triple(7));`,
        exerciseHint: 'return (n) => n * factor;',
        quiz: {
          id: 'js-q1',
          question: 'Which statement accurately describes a JavaScript closure?',
          options: [
            'A function bundled with references to its surrounding lexical environment',
            'A syntax error thrown when const is reassigned',
            'A Web Worker thread running outside the event loop',
            'An automatic garbage collector cycle',
          ],
          correctIndex: 0,
          explanation: 'Closures allow inner functions to remember and access variables from their outer scope even after the outer function returns.',
        },
      },
      {
        id: 'js-2',
        title: 'Array Map, Filter & Reduce Pipelines',
        duration: '16 min',
        summary:
          'Transform collections declaratively without mutating original arrays using `.map()`, `.filter()`, and `.reduce()`.',
        concepts: [
          'Immutability with .map() and .filter()',
          'Aggregating totals and grouping objects with .reduce()',
          'Destructuring objects inside callbacks',
        ],
        exampleTitle: 'Order Revenue Pipeline',
        exampleCode: `const orders = [\n  { id: 1, status: "paid", amount: 45 },\n  { id: 2, status: "pending", amount: 90 },\n  { id: 3, status: "paid", amount: 120 },\n];\n\nconst paidTotal = orders\n  .filter((o) => o.status === "paid")\n  .reduce((sum, o) => sum + o.amount, 0);\n\nconsole.log("Total paid revenue:", paidTotal);`,
        exercisePrompt: 'Use `.map()` to square every element in `[2, 4, 6, 8]` and log the new array.',
        exerciseStarter: `const values = [2, 4, 6, 8];\nconst squared = values;\nconsole.log(squared);`,
        exerciseHint: 'const squared = values.map((v) => v * v);',
        quiz: {
          id: 'js-q2',
          question: 'Which Array method returns a single accumulated value rather than a new array?',
          options: ['.reduce()', '.map()', '.filter()', '.slice()'],
          correctIndex: 0,
          explanation: '`.reduce()` executes a reducer callback across elements and returns a single accumulated result.',
        },
      },
    ],
  },
  {
    id: 'c',
    name: 'C Systems Foundations',
    tagline: 'Memory layout, pointers, structs, and deterministic low-level control.',
    level: 'Foundational Systems',
    lessons: [
      {
        id: 'c-1',
        title: 'Pointers, Addresses & Dereferencing',
        duration: '20 min',
        summary:
          'Pointers store memory addresses. Understanding `&` (address-of) and `*` (dereference) unlocks efficient pass-by-reference in C.',
        concepts: [
          'Declaring pointer types: int *ptr = &value;',
          'Mutating caller variables via pointer arguments',
          'Null pointer checks before dereferencing',
        ],
        exampleTitle: 'In-Place Swap via Pointers',
        exampleCode: `#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n\nint main(void) {\n    int x = 12, y = 99;\n    swap(&x, &y);\n    printf("x=%d, y=%d\\n", x, y);\n    return 0;\n}`,
        exercisePrompt: 'Write a function `double_value(int *n)` that doubles the integer at the given pointer.',
        exerciseStarter: `#include <stdio.h>\n\nvoid double_value(int *n) {\n    // modify *n\n}\n\nint main(void) {\n    int val = 21;\n    double_value(&val);\n    printf("%d\\n", val);\n    return 0;\n}`,
        exerciseHint: 'Write `*n = (*n) * 2;` inside double_value.',
        quiz: {
          id: 'c-q1',
          question: 'What does the `&` operator return when applied to a variable `x` in C?',
          options: [
            'The memory address of x',
            'The value stored inside x',
            'The byte size of x',
            'A copy of x on the heap',
          ],
          correctIndex: 0,
          explanation: '`&x` evaluates to the memory address where variable `x` is stored.',
        },
      },
      {
        id: 'c-2',
        title: 'Arrays, Loops & Bounds Discipline',
        duration: '15 min',
        summary:
          'C arrays occupy contiguous memory blocks without automatic bounds checking—always pass explicit array lengths to functions.',
        concepts: [
          'Contiguous memory layout and sizeof(arr) / sizeof(arr[0])',
          'Passing array pointer + length parameters',
          'Avoiding out-of-bounds reads and buffer overflows',
        ],
        exampleTitle: 'Maximum Element in Array',
        exampleCode: `#include <stdio.h>\n\nint find_max(const int arr[], int len) {\n    int best = arr[0];\n    for (int i = 1; i < len; i++) {\n        if (arr[i] > best) best = arr[i];\n    }\n    return best;\n}\n\nint main(void) {\n    int scores[] = {74, 88, 95, 81, 90};\n    int len = (int)(sizeof(scores) / sizeof(scores[0]));\n    printf("Top score: %d\\n", find_max(scores, len));\n    return 0;\n}`,
        exercisePrompt: 'Modify the loop to compute and print the sum of `{10, 20, 30, 40}`.',
        exerciseStarter: `#include <stdio.h>\n\nint main(void) {\n    int nums[] = {10, 20, 30, 40};\n    int sum = 0;\n    // Add loop here\n    printf("Sum: %d\\n", sum);\n    return 0;\n}`,
        exerciseHint: 'for (int i = 0; i < 4; i++) sum += nums[i];',
        quiz: {
          id: 'c-q2',
          question: 'Why must you pass an array length alongside a `int arr[]` parameter in C?',
          options: [
            'Arrays decay to pointers when passed to functions, losing size metadata',
            'C functions can only read the first element otherwise',
            'sizeof(arr) triggers a compilation error on integers',
            'Pointers always reverse array order',
          ],
          correctIndex: 0,
          explanation: 'In C function calls, an array argument decays to a pointer to its first element, so `sizeof` inside the function gives pointer size, not array byte length.',
        },
      },
    ],
  },
  {
    id: 'cpp',
    name: 'Modern C++17',
    tagline: 'STL containers, references, RAII, and high-performance algorithms.',
    level: 'Intermediate',
    lessons: [
      {
        id: 'cpp-1',
        title: 'Vectors, References & Range-Based Loops',
        duration: '16 min',
        summary:
          'Modern C++ favors `std::vector`, `std::string`, and `const auto&` references over raw manual memory management.',
        concepts: [
          'std::vector dynamic arrays and .push_back()',
          'Zero-copy iteration with const auto&',
          'std::sort from <algorithm>',
        ],
        exampleTitle: 'Sort and Deduplicate Scores',
        exampleCode: `#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> vals = {42, 15, 88, 15, 23};\n    std::sort(vals.begin(), vals.end());\n    for (const auto& v : vals) {\n        std::cout << v << " ";\n    }\n    std::cout << std::endl;\n    return 0;\n}`,
        exercisePrompt: 'Sort a vector of 4 integers in descending order using `std::greater<int>()`.',
        exerciseStarter: `#include <algorithm>\n#include <functional>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> nums = {5, 1, 9, 3};\n    // Sort descending and print\n    return 0;\n}`,
        exerciseHint: 'std::sort(nums.begin(), nums.end(), std::greater<int>());',
        quiz: {
          id: 'cpp-q1',
          question: 'Why use `const auto& item` in a range-based for loop over `std::vector<std::string>`?',
          options: [
            'Avoids copying each string while guaranteeing read-only safety',
            'Allows modifying the vector length during iteration',
            'Forces heap allocation for every element',
            'Converts strings to integers automatically',
          ],
          correctIndex: 0,
          explanation: 'Passing by `const` reference avoids expensive deep copies and prevents accidental mutation.',
        },
      },
    ],
  },
  {
    id: 'java',
    name: 'Java Core & OOP',
    tagline: 'Strongly typed classes, methods, control flow, and clean object design.',
    level: 'Beginner to Intermediate',
    lessons: [
      {
        id: 'java-1',
        title: 'Classes, Main Entry & Static Methods',
        duration: '15 min',
        summary:
          'Every Java program starts execution in `public static void main(String[] args)`. Methods declare explicit parameter and return types.',
        concepts: [
          'Static typing: int, double, boolean, String',
          'Defining reusable static helper methods',
          'String concatenation and System.out.println',
        ],
        exampleTitle: 'Prime Number Checker',
        exampleCode: `public class Main {\n    public static boolean isPrime(int n) {\n        if (n < 2) return false;\n        for (int i = 2; i * i <= n; i++) {\n            if (n % i == 0) return false;\n        }\n        return true;\n    }\n\n    public static void main(String[] args) {\n        for (int n = 2; n <= 20; n++) {\n            if (isPrime(n)) {\n                System.out.println(n + " is prime");\n            }\n        }\n    }\n}`,
        exercisePrompt: 'Write a static method `square(int x)` that returns `x * x` and print `square(9)`.',
        exerciseStarter: `public class Main {\n    public static int square(int x) {\n        return 0;\n    }\n    public static void main(String[] args) {\n        System.out.println(square(9));\n    }\n}`,
        exerciseHint: 'Change `return 0;` to `return x * x;`.',
        quiz: {
          id: 'java-q1',
          question: 'Which method signature is the standard entry point for a Java application?',
          options: [
            'public static void main(String[] args)',
            'static int start(String args)',
            'public void run()',
            'def main(args)',
          ],
          correctIndex: 0,
          explanation: 'The JVM invokes `public static void main(String[] args)` to launch a Java program.',
        },
      },
    ],
  },
  {
    id: 'html',
    name: 'Semantic HTML5',
    tagline: 'Accessible document structure, forms, landmarks, and clean markup.',
    level: 'Beginner',
    lessons: [
      {
        id: 'html-1',
        title: 'Semantic Landmarks & Accessible Forms',
        duration: '12 min',
        summary:
          'Semantic elements like `<header>`, `<main>`, `<article>`, and `<label for="...">` give screen readers and search engines clear structure.',
        concepts: [
          'Document hierarchy with <header>, <main>, <section>, <footer>',
          'Explicit <label> associations for inputs',
          'Interactive buttons vs anchor links',
        ],
        exampleTitle: 'Accessible Sign-Up Card',
        exampleCode: `<main style="font-family: system-ui; padding: 24px; max-width: 420px;">\n  <article style="border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px;">\n    <h2 style="margin-top: 0;">Join Study Group</h2>\n    <form onsubmit="event.preventDefault(); console.log('Submitted email:', document.getElementById('email').value);">\n      <label for="email" style="display: block; font-size: 14px; margin-bottom: 6px;">Email address</label>\n      <input id="email" type="email" required placeholder="alex@university.edu" style="width: 100%; padding: 8px; margin-bottom: 12px; border: 1px solid #94a3b8; border-radius: 6px;" />\n      <button type="submit" style="background: #4f46e5; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer;">Register</button>\n    </form>\n  </article>\n</main>`,
        exercisePrompt: 'Build a semantic `<section>` containing an `<h2>` heading and an unordered `<ul>` list of 3 programming topics.',
        exerciseStarter: `<section style="font-family: system-ui; padding: 20px;">\n  <!-- Add heading and list -->\n</section>`,
        exerciseHint: 'Add <h2>Topics</h2> and <ul><li>Python</li><li>SQL</li><li>Algorithms</li></ul>',
        quiz: {
          id: 'html-q1',
          question: 'Which HTML attribute links a `<label>` element to a specific `<input>` control?',
          options: ['for matching the input id', 'name matching the input class', 'target matching the input value', 'aria-link'],
          correctIndex: 0,
          explanation: 'Setting `<label for="email">` binds it to `<input id="email">`, improving accessibility and click targets.',
        },
      },
    ],
  },
  {
    id: 'css',
    name: 'Modern CSS Layout',
    tagline: 'Flexbox, CSS Grid, custom properties, and responsive visual hierarchy.',
    level: 'Beginner to Intermediate',
    lessons: [
      {
        id: 'css-1',
        title: 'Flexbox Alignment & CSS Custom Properties',
        duration: '14 min',
        summary:
          'CSS variables (`--accent`) keep color tokens consistent, while Flexbox handles one-dimensional spacing and alignment cleanly.',
        concepts: [
          'Defining design tokens with :root { --accent: #4f46e5; }',
          'Flexbox gap, align-items, and justify-content',
          'Subtle hover transitions on interactive controls',
        ],
        exampleTitle: 'Tokenized Card Layout',
        exampleCode: `:root {\n  --surface: #ffffff;\n  --border: #e2e8f0;\n  --accent: #4f46e5;\n}\n\n.preview-shell {\n  font-family: system-ui, sans-serif;\n  padding: 24px;\n  background: #f8fafc;\n}\n\n.card {\n  background: var(--surface);\n  border: 1px solid var(--border);\n  border-radius: 12px;\n  padding: 24px;\n  max-width: 420px;\n}\n\n.btn {\n  background: var(--accent);\n  color: #ffffff;\n  border: none;\n  border-radius: 8px;\n  padding: 10px 18px;\n  font-weight: 600;\n  cursor: pointer;\n}`,
        exercisePrompt: 'Customize `.card` border-radius and `.btn` background color and run to inspect the live preview.',
        exerciseStarter: `.preview-shell { padding: 24px; font-family: system-ui; }\n.card { background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 14px; }\n.btn { background: #6366f1; color: white; border: none; padding: 10px 18px; border-radius: 8px; }`,
        exerciseHint: 'Try changing the background hex or adding `transition: transform 150ms ease;`.',
        quiz: {
          id: 'css-q1',
          question: 'Which property adds uniform spacing between flex or grid children without extra margin hacks?',
          options: ['gap', 'padding-between', 'flex-space', 'border-spacing'],
          correctIndex: 0,
          explanation: 'The `gap` property cleanly spaces flex and grid items without outer edge margins.',
        },
      },
    ],
  },
  {
    id: 'sql',
    name: 'SQL & Relational Queries',
    tagline: 'SELECT filtering, JOINs, aggregations, and real relational query execution.',
    level: 'Beginner to Intermediate',
    lessons: [
      {
        id: 'sql-1',
        title: 'SELECT, WHERE, GROUP BY & Aggregations',
        duration: '15 min',
        summary:
          'SQL lets you filter, group, and aggregate relational rows declaratively. Run queries right below against a live in-browser SQLite database.',
        concepts: [
          'Filtering rows with WHERE and sorting with ORDER BY',
          'Grouping rows with GROUP BY and COUNT() / AVG()',
          'Aliasing calculated columns with AS',
        ],
        exampleTitle: 'Course Enrollment Analytics',
        exampleCode: `SELECT course, COUNT(*) AS students, ROUND(AVG(score), 1) AS avg_score\nFROM enrollments\nWHERE score >= 70\nGROUP BY course\nORDER BY avg_score DESC;`,
        exercisePrompt:
          'Write a SQL query to find all students from `enrollments` ordered by `score` descending (limit 5).',
        exerciseStarter: `SELECT student_name, course, score\nFROM enrollments\nORDER BY score DESC\nLIMIT 5;`,
        exerciseHint: 'Run the query directly or add `WHERE course = "Python"` before ORDER BY.',
        quiz: {
          id: 'sql-q1',
          question: 'Which clause filters grouped rows AFTER `GROUP BY` aggregation?',
          options: ['HAVING', 'WHERE', 'ORDER BY', 'DISTINCT'],
          correctIndex: 0,
          explanation: '`WHERE` filters individual rows before grouping, whereas `HAVING` filters aggregated groups.',
        },
      },
      {
        id: 'sql-2',
        title: 'INNER JOIN Across Related Tables',
        duration: '18 min',
        summary:
          'Relational databases normalize entities into separate tables and recombine them via foreign keys using `JOIN`.',
        concepts: [
          'Joining tables on primary and foreign keys',
          'Table aliases for readable queries',
          'Combining JOIN with WHERE and ORDER BY',
        ],
        exampleTitle: 'Join Students & Submissions',
        exampleCode: `SELECT e.student_name, e.course, p.difficulty, e.score\nFROM enrollments e\nINNER JOIN courses_meta p ON e.course = p.course_name\nORDER BY e.score DESC;`,
        exercisePrompt:
          'Join `enrollments` and `courses_meta` to list students taking `"Intermediate"` level courses.',
        exerciseStarter: `SELECT e.student_name, e.course, m.level\nFROM enrollments e\nINNER JOIN courses_meta m ON e.course = m.course_name\nWHERE m.level = 'Intermediate';`,
        exerciseHint: 'Verify the column name `m.level` in the WHERE clause.',
        quiz: {
          id: 'sql-q2',
          question: 'What does an `INNER JOIN` return when a row in the left table has no match in the right table?',
          options: [
            'The unmatched row is excluded from the result set',
            'The unmatched row is returned with NULLs on the right',
            'SQL raises a runtime foreign key exception',
            'Both tables are duplicated',
          ],
          correctIndex: 0,
          explanation: '`INNER JOIN` keeps only pairs of rows that satisfy the join condition in both tables.',
        },
      },
    ],
  },
];

export const SQL_TUTORIAL_SEED = `
CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY,
  student_name TEXT NOT NULL,
  course TEXT NOT NULL,
  score INTEGER NOT NULL
);

CREATE TABLE courses_meta (
  course_name TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  lessons_count INTEGER NOT NULL
);

INSERT INTO courses_meta VALUES
  ('Python', 'Beginner', 12),
  ('SQL', 'Intermediate', 10),
  ('C++', 'Intermediate', 14),
  ('JavaScript', 'Beginner', 11);

INSERT INTO enrollments VALUES
  (1, 'Aarav Patel', 'Python', 94),
  (2, 'Maya Chen', 'SQL', 89),
  (3, 'Liam OConnor', 'Python', 78),
  (4, 'Sofia Rossi', 'C++', 91),
  (5, 'Noah Kim', 'SQL', 96),
  (6, 'Elena Brooks', 'JavaScript', 85),
  (7, 'Priya Nair', 'C++', 64);
`;
