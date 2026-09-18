export const assessmentQuestions = [
  {
    id: 1,
    category: "HTML",
    question: "Which technology is primarily used to create the structural backbone and semantic hierarchy of a webpage?",
    options: [
      "CSS",
      "HTML",
      "JavaScript",
      "React"
    ],
    correctAnswer: 1,
    explanation: "HTML (HyperText Markup Language) defines the semantic document structure of web pages."
  },
  {
    id: 2,
    category: "CSS",
    question: "In modern responsive CSS, which layout system is primarily recommended for one-dimensional layouts (row or column)?",
    options: [
      "CSS Grid",
      "Float and Clearfix",
      "Flexbox",
      "Position absolute"
    ],
    correctAnswer: 2,
    explanation: "Flexbox is designed specifically for one-dimensional layouts along a single axis."
  },
  {
    id: 3,
    category: "JavaScript",
    question: "What will the following expression evaluate to in JavaScript: typeof null?",
    options: [
      "'null'",
      "'undefined'",
      "'object'",
      "'boolean'"
    ],
    correctAnswer: 2,
    explanation: "In JavaScript, typeof null returns 'object' due to a historical legacy quirk in the original JS engine."
  },
  {
    id: 4,
    category: "React",
    question: "Which React hook is used to run side effects such as data fetching, subscriptions, or DOM mutations?",
    options: [
      "useState",
      "useMemo",
      "useContext",
      "useEffect"
    ],
    correctAnswer: 3,
    explanation: "useEffect handles component lifecycle events and asynchronous side effects."
  },
  {
    id: 5,
    category: "JavaScript",
    question: "Which method creates a new array populated with the results of calling a provided function on every element?",
    options: [
      "Array.prototype.forEach()",
      "Array.prototype.map()",
      "Array.prototype.filter()",
      "Array.prototype.reduce()"
    ],
    correctAnswer: 1,
    explanation: "map() transforms each element and returns an entirely new array of equal length."
  },
  {
    id: 6,
    category: "React",
    question: "Why should you pass a unique 'key' prop when rendering lists of elements in React?",
    options: [
      "It is required by CSS for applying grid styling",
      "It helps React identify which items have changed, been added, or removed during reconciliation",
      "It automatically sorts the list in ascending order",
      "It exposes the item to browser search engines"
    ],
    correctAnswer: 1,
    explanation: "Keys give React a stable identity for each list item during virtual DOM reconciliation."
  },
  {
    id: 7,
    category: "TypeScript",
    question: "What is the primary benefit of adding TypeScript to a React codebase?",
    options: [
      "It compiles directly into native assembly code for 10x faster execution",
      "It eliminates the need for unit testing",
      "It provides compile-time static type checking to catch bugs early",
      "It removes the need for package managers like npm"
    ],
    correctAnswer: 2,
    explanation: "TypeScript validates types at compile time, reducing runtime errors and improving IDE autocomplete."
  },
  {
    id: 8,
    category: "REST APIs",
    question: "Which HTTP status code signifies that a client request was successfully created on the server?",
    options: [
      "200 OK",
      "201 Created",
      "204 No Content",
      "301 Moved Permanently"
    ],
    correctAnswer: 1,
    explanation: "HTTP 201 Created indicates the request succeeded and led to the creation of a new resource."
  },
  {
    id: 9,
    category: "Git",
    question: "Which Git command is used to create a new branch and immediately switch to it?",
    options: [
      "git branch -m <name>",
      "git checkout -b <name>",
      "git merge <name>",
      "git commit -b <name>"
    ],
    correctAnswer: 1,
    explanation: "git checkout -b <name> (or git switch -c <name>) creates and checks out the new branch."
  },
  {
    id: 10,
    category: "React",
    question: "In React Router v6+, which component is used inside parent route layouts to render child route components?",
    options: [
      "<Children />",
      "<ViewRouter />",
      "<Outlet />",
      "<RouteSlot />"
    ],
    correctAnswer: 2,
    explanation: "The <Outlet /> component is an element placeholder where nested route components are rendered."
  }
];
