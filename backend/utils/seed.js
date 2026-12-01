import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Career from '../models/Career.js';
import Skill from '../models/Skill.js';
import AssessmentQuestion from '../models/AssessmentQuestion.js';
import LearningTopic from '../models/LearningTopic.js';
import Project from '../models/Project.js';
import Opportunity from '../models/Opportunity.js';

dotenv.config();

const rawSkills = [
  // Programming
  { name: 'Java', category: 'Programming', description: 'Enterprise object-oriented programming language', demand: 'High' },
  { name: 'Python', category: 'Programming', description: 'Versatile scripting and machine learning language', demand: 'Critical' },
  { name: 'C++', category: 'Programming', description: 'High-performance systems and competitive programming language', demand: 'High' },
  { name: 'JavaScript', category: 'Programming', description: 'Dynamic scripting language of modern web browsers', demand: 'Critical' },

  // Frontend
  { name: 'HTML', category: 'Frontend', description: 'Semantic structure for web documents and applications', demand: 'Critical' },
  { name: 'CSS', category: 'Frontend', description: 'Visual styling, responsive flexbox, and grid layouts', demand: 'Critical' },
  { name: 'React.js', category: 'Frontend', description: 'Component-driven declarative frontend library', demand: 'Critical' },
  { name: 'Tailwind CSS', category: 'Frontend', description: 'Utility-first CSS framework for rapid UI styling', demand: 'High' },

  // Backend
  { name: 'Node.js', category: 'Backend', description: 'Asynchronous event-driven server runtime for JavaScript', demand: 'Critical' },
  { name: 'Express.js', category: 'Backend', description: 'Fast, minimalist web server framework for Node.js', demand: 'High' },
  { name: 'REST API', category: 'Backend', description: 'Standardized stateless client-server HTTP architectural style', demand: 'Critical' },

  // Database
  { name: 'MongoDB', category: 'Database', description: 'Flexible NoSQL document-oriented database', demand: 'High' },
  { name: 'MySQL', category: 'Database', description: 'Relational database management system using SQL', demand: 'High' },
  { name: 'SQL', category: 'Database', description: 'Structured query language for relational data retrieval', demand: 'Critical' },

  // AI/ML
  { name: 'Machine Learning', category: 'AI/ML', description: 'Predictive algorithms, supervised and unsupervised learning', demand: 'Critical' },
  { name: 'Pandas', category: 'AI/ML', description: 'Data manipulation and analysis library for Python', demand: 'High' },
  { name: 'NumPy', category: 'AI/ML', description: 'Fundamental package for scientific computing with Python', demand: 'High' },
  { name: 'Scikit-learn', category: 'AI/ML', description: 'Machine learning tools for classification and regression', demand: 'High' },

  // Other / Core
  { name: 'Git', category: 'Other', description: 'Distributed version control and branching system', demand: 'Critical' },
  { name: 'GitHub', category: 'Other', description: 'Cloud repository hosting and team collaboration platform', demand: 'Critical' },
  { name: 'Data Structures', category: 'Other', description: 'Core arrays, trees, graphs, and memory representations', demand: 'Critical' },
  { name: 'Problem Solving', category: 'Other', description: 'Algorithmic thinking, complexity analysis, and optimization', demand: 'Critical' },
];

const rawCareers = [
  {
    title: 'Frontend Developer',
    category: 'Web Engineering',
    description: 'Design and implement responsive, accessible, and fast web user interfaces using React and modern CSS.',
    demand: 'High Demand',
    avgSalary: '₹4.5 - 9 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS', 'Git', 'REST API'],
    coreResponsibilities: [
      'Translating UI wireframes into clean React components',
      'Optimizing rendering performance and browser compatibility',
      'Consuming REST APIs and handling client application state',
    ],
  },
  {
    title: 'Backend Developer',
    category: 'Server Engineering',
    description: 'Architect scalable server-side microservices, database schemas, and business logic APIs.',
    demand: 'Very High',
    avgSalary: '₹5.5 - 11 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Node.js', 'Express.js', 'MongoDB', 'SQL', 'REST API', 'Git'],
    coreResponsibilities: [
      'Designing clean database schemas and relationships',
      'Implementing secure RESTful endpoints and microservices',
      'Writing server-side validations and automated tests',
    ],
  },
  {
    title: 'Full Stack Developer',
    category: 'Software Engineering',
    description: 'Deliver end-to-end applications seamlessly bridging frontend client experiences with robust backend systems.',
    demand: 'Extremely High',
    avgSalary: '₹6 - 13 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'Tailwind CSS', 'Git', 'REST API'],
    coreResponsibilities: [
      'Delivering full-stack features from React UI to MongoDB persistence',
      'Managing API data contracts between client and server',
      'Deploying applications to cloud environments',
    ],
  },
  {
    title: 'Java Developer',
    category: 'Enterprise Systems',
    description: 'Develop enterprise-grade, high-throughput financial and distributed backend platforms using Java ecosystem.',
    demand: 'High Demand',
    avgSalary: '₹5 - 10 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Java', 'SQL', 'Data Structures', 'Git', 'REST API'],
    coreResponsibilities: [
      'Authoring thread-safe object-oriented enterprise logic',
      'Integrating relational databases and transaction management',
      'Building microservices with robust error resilience',
    ],
  },
  {
    title: 'Python Developer',
    category: 'Software & Scripting',
    description: 'Create scalable backends, automated data pipelines, and intelligent API endpoints using Python frameworks.',
    demand: 'High Demand',
    avgSalary: '₹5 - 10.5 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Python', 'SQL', 'REST API', 'Git', 'Problem Solving'],
    coreResponsibilities: [
      'Developing low-latency backend APIs with modern Python frameworks',
      'Automating batch processing and ingestion scripts',
      'Integrating predictive data models into web services',
    ],
  },
  {
    title: 'Data Analyst',
    category: 'Data & BI',
    description: 'Transform complex operational datasets into actionable insights, dashboards, and strategic business metrics.',
    demand: 'Rapid Growth',
    avgSalary: '₹4.5 - 9.5 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['SQL', 'Python', 'Pandas', 'NumPy', 'Problem Solving'],
    coreResponsibilities: [
      'Cleaning and querying complex relational databases',
      'Building dynamic business intelligence dashboards',
      'Identifying performance trends through statistical analysis',
    ],
  },
  {
    title: 'Machine Learning Engineer',
    category: 'Machine Learning & AI',
    description: 'Train machine learning models, build neural networks, and deploy intelligent predictive systems.',
    demand: 'Exponential Growth',
    avgSalary: '₹7 - 15 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Python', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn', 'Git'],
    coreResponsibilities: [
      'Preparing training datasets and feature extraction pipelines',
      'Evaluating model metrics and tuning hyperparameters',
      'Packaging machine learning models behind production REST APIs',
    ],
  },
  {
    title: 'AI Engineer',
    category: 'Machine Learning & AI',
    description: 'Develop generative AI solutions, fine-tune LLMs, and integrate cognitive agents into web applications.',
    demand: 'Exponential Growth',
    avgSalary: '₹8 - 16 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Python', 'Machine Learning', 'REST API', 'Git', 'Problem Solving'],
    coreResponsibilities: [
      'Building semantic vector search and retrieval-augmented systems',
      'Fine-tuning foundation language models for specialized domains',
      'Implementing latency optimizations for agentic pipelines',
    ],
  },
  {
    title: 'DevOps / Cloud Engineer',
    category: 'Infrastructure',
    description: 'Automate deployment lifecycles, configure CI/CD pipelines, and manage scalable cloud container clusters.',
    demand: 'Very High',
    avgSalary: '₹6.5 - 14 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Git', 'GitHub', 'REST API', 'Node.js', 'Problem Solving'],
    coreResponsibilities: [
      'Building automated continuous integration pipelines',
      'Provisioning containerized services and reverse proxies',
      'Monitoring cluster telemetry, logs, and server health',
    ],
  },
  {
    title: 'Cybersecurity Analyst',
    category: 'Security',
    description: 'Audit network infrastructure, assess vulnerabilities, and protect enterprise data from cyber threats.',
    demand: 'High Demand',
    avgSalary: '₹5 - 11 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['Python', 'SQL', 'Problem Solving', 'Git'],
    coreResponsibilities: [
      'Performing penetration tests and vulnerability assessments',
      'Implementing endpoint authentication and encryption standards',
      'Conducting security audit log investigations',
    ],
  },
  {
    title: 'Mobile App Developer',
    category: 'Mobile Engineering',
    description: 'Build fast, native-feeling iOS and Android consumer mobile applications with reactive UI architectures.',
    demand: 'Steady Growth',
    avgSalary: '₹5 - 10 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkillNames: ['JavaScript', 'React.js', 'REST API', 'Git'],
    coreResponsibilities: [
      'Crafting fluid 60fps mobile interfaces with gesture support',
      'Managing local offline storage and synchronization',
      'Integrating native platform hardware modules and push alerts',
    ],
  },
];

const rawQuestions = [
  // ===================== FRONTEND DEVELOPER QUESTIONS =====================
  {
    careerTitle: 'Frontend Developer',
    skillName: 'HTML',
    question: 'Which HTML5 semantic element is best suited for wrapping content that is self-contained and could be independently syndicated or reused?',
    options: ['<section>', '<article>', '<div>', '<aside>'],
    correctAnswer: '<article>',
    difficulty: 'Easy',
    explanation: 'The <article> tag specifies independent, self-contained content that makes sense on its own (e.g., blog posts, newspaper articles, comments).'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'HTML',
    question: 'What is the purpose of the "rel=noopener noreferrer" attribute on anchor tags with target="_blank"?',
    options: [
      'It speeds up page rendering in WebKit browsers',
      'It prevents reverse tab-nabbing security vulnerability and hides referrer information',
      'It instructs web crawlers not to index the target URL',
      'It forces the browser to open the target link in incognito mode'
    ],
    correctAnswer: 'It prevents reverse tab-nabbing security vulnerability and hides referrer information',
    difficulty: 'Medium',
    explanation: 'Target blank allows the new window to access window.opener, which can manipulate the origin page. rel="noopener noreferrer" prevents this tab-nabbing attack.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'CSS',
    question: 'Which CSS property enables a flex container to arrange its items vertically instead of horizontally?',
    options: ['flex-direction: column', 'flex-orientation: vertical', 'align-items: column', 'display: vertical-flex'],
    correctAnswer: 'flex-direction: column',
    difficulty: 'Easy',
    explanation: 'flex-direction defaults to "row". Setting it to "column" aligns flex children along the vertical cross axis.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'CSS',
    question: 'In the CSS Box Model, what is the total rendered width of an element with: width: 200px, padding: 20px, border: 5px solid, box-sizing: content-box?',
    options: ['200px', '225px', '250px', '240px'],
    correctAnswer: '250px',
    difficulty: 'Medium',
    explanation: 'With content-box: Total width = width (200) + left/right padding (20+20) + left/right border (5+5) = 250px.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'JavaScript',
    question: 'What is the output of `console.log(typeof null)` in standard modern JavaScript?',
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctAnswer: '"object"',
    difficulty: 'Easy',
    explanation: 'In JavaScript, `typeof null === "object"` is a famous historical bug from the first implementation of JavaScript where type tags for objects were 0.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'JavaScript',
    question: 'Which statement accurately describes JavaScript event bubbling?',
    options: [
      'Events travel from the Window object downwards to the innermost target element',
      'Events trigger on the target element first, then propagate upwards through its parent elements to the document root',
      'Events only trigger on sibling elements with matching class names',
      'Events execute in a parallel background web worker thread'
    ],
    correctAnswer: 'Events trigger on the target element first, then propagate upwards through its parent elements to the document root',
    difficulty: 'Medium',
    explanation: 'During the bubbling phase, the browser dispatches the event on the target element and then bubbles up the DOM tree through ancestor nodes.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'JavaScript',
    question: 'What will `[1, 2, 3] + [4, 5, 6]` evaluate to in JavaScript?',
    options: ['[1, 2, 3, 4, 5, 6]', '"1,2,34,5,6"', 'NaN', 'TypeError: cannot add arrays'],
    correctAnswer: '"1,2,34,5,6"',
    difficulty: 'Hard',
    explanation: 'The + operator coerces arrays to strings via toString() ("1,2,3" + "4,5,6"), producing "1,2,34,5,6".'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'React.js',
    question: 'Why must React state variables NEVER be mutated directly (e.g. `state.count = 5`)?',
    options: [
      'Direct mutation causes a JavaScript runtime SyntaxError',
      'Direct mutation does not trigger component re-renders because React relies on shallow object equality checks',
      'React state is stored in read-only cookies that cannot be modified',
      'State mutation deletes all child components from the DOM tree'
    ],
    correctAnswer: 'Direct mutation does not trigger component re-renders because React relies on shallow object equality checks',
    difficulty: 'Easy',
    explanation: 'React compares previous and next states using Object.is. Mutating the object in-place preserves the same memory reference, causing React to skip re-rendering.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'React.js',
    question: 'What is the primary purpose of the dependency array in `useEffect(callback, [deps])`?',
    options: [
      'It specifies the CSS stylesheets the component depends on',
      'It tells React to re-run the effect callback only when one or more of the specified values change between renders',
      'It imports external npm packages asynchronously',
      'It restricts the component to render only on mobile viewports'
    ],
    correctAnswer: 'It tells React to re-run the effect callback only when one or more of the specified values change between renders',
    difficulty: 'Medium',
    explanation: 'React compares each value in the dependency array across renders. If all values are identical, the effect execution is safely skipped.'
  },
  {
    careerTitle: 'Frontend Developer',
    skillName: 'Git',
    question: 'Which Git command creates a new branch named "feature-login" and immediately switches your working directory to it?',
    options: ['git branch -c feature-login', 'git checkout -b feature-login', 'git commit -b feature-login', 'git switch --create-only feature-login'],
    correctAnswer: 'git checkout -b feature-login',
    difficulty: 'Easy',
    explanation: '`git checkout -b <name>` (or `git switch -c <name>`) creates a new branch pointing to the current commit and checks it out.'
  },

  // ===================== JAVA DEVELOPER QUESTIONS =====================
  {
    careerTitle: 'Java Developer',
    skillName: 'Java',
    question: 'Why is Java called platform-independent ("Write Once, Run Anywhere")?',
    options: [
      'Java code compiles directly into binary machine code for x86 processors',
      'Java source code is compiled into bytecode (.class), which is executed by the platform-specific Java Virtual Machine (JVM)',
      'Java programs run entirely inside browser JavaScript sandboxes',
      'Java eliminates memory allocation and garbage collection completely'
    ],
    correctAnswer: 'Java source code is compiled into bytecode (.class), which is executed by the platform-specific Java Virtual Machine (JVM)',
    difficulty: 'Easy',
    explanation: 'The javac compiler compiles Java source into bytecode. Any operating system with an installed JVM can interpret and execute that bytecode.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'Java',
    question: 'What is the fundamental difference between String, StringBuilder, and StringBuffer in Java?',
    options: [
      'String is mutable; StringBuilder and StringBuffer are immutable',
      'String is immutable; StringBuilder is mutable and non-thread-safe; StringBuffer is mutable and thread-safe (synchronized)',
      'StringBuffer is faster than StringBuilder in single-threaded environments',
      'There is no difference; they are aliases for the same class'
    ],
    correctAnswer: 'String is immutable; StringBuilder is mutable and non-thread-safe; StringBuffer is mutable and thread-safe (synchronized)',
    difficulty: 'Medium',
    explanation: 'String objects cannot be changed after creation. StringBuilder avoids synchronization overhead for high speed, whereas StringBuffer has synchronized methods for thread safety.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'Java',
    question: 'What happens if a class implements an interface in Java but does not provide implementations for all of its abstract methods?',
    options: [
      'The code compiles and missing methods return null at runtime',
      'The class must be declared as an `abstract` class, otherwise a compile-time error occurs',
      'The JVM automatically provides default stub implementations',
      'The interface methods are discarded during class loading'
    ],
    correctAnswer: 'The class must be declared as an `abstract` class, otherwise a compile-time error occurs',
    difficulty: 'Medium',
    explanation: 'A concrete class must implement all interface contracts. If any abstract method is left unimplemented, the class itself must be marked abstract.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'Data Structures',
    question: 'What is the average time complexity of looking up a key in a Java `HashMap`?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: 'O(1)',
    difficulty: 'Easy',
    explanation: 'HashMaps use the key hashCode() to directly index internal buckets, yielding O(1) constant average lookup time.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'Data Structures',
    question: 'Which data structure follows the First-In, First-Out (FIFO) principle and is used for Breadth-First Search (BFS)?',
    options: ['Stack', 'Queue', 'Binary Search Tree', 'Priority Heap'],
    correctAnswer: 'Queue',
    difficulty: 'Easy',
    explanation: 'A Queue processes elements in arrival order (FIFO). BFS uses a Queue to explore all nodes at the present depth level before moving deeper.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'Data Structures',
    question: 'In the worst-case scenario (e.g. all elements hash to the same bucket with severe hash collisions in Java 8+), what is the time complexity of HashMap lookup?',
    options: ['O(1)', 'O(log n)', 'O(n^2)', 'O(n!)'],
    correctAnswer: 'O(log n)',
    difficulty: 'Hard',
    explanation: 'In Java 8+, once a bucket reaches TREEIFY_THRESHOLD (8 items), the linked list converts into a balanced Red-Black Tree, capping worst-case lookups at O(log n).'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'SQL',
    question: 'Which SQL clause is used to filter groups created by the GROUP BY statement?',
    options: ['WHERE', 'HAVING', 'FILTER BY', 'ORDER BY'],
    correctAnswer: 'HAVING',
    difficulty: 'Easy',
    explanation: 'WHERE filters individual records before aggregation. HAVING filters aggregated groupings after GROUP BY has executed.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'SQL',
    question: 'What is the difference between INNER JOIN and LEFT JOIN in SQL?',
    options: [
      'INNER JOIN returns matching rows from both tables; LEFT JOIN returns all rows from the left table and matched rows from the right table',
      'LEFT JOIN is always faster than INNER JOIN on indexed primary keys',
      'INNER JOIN returns unmatched rows filled with NULL values',
      'There is no semantic difference; only syntax differs between databases'
    ],
    correctAnswer: 'INNER JOIN returns matching rows from both tables; LEFT JOIN returns all rows from the left table and matched rows from the right table',
    difficulty: 'Medium',
    explanation: 'INNER JOIN keeps only rows satisfying the join condition in both tables. LEFT JOIN retains all records from the left table, filling non-matching right columns with NULL.'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'REST API',
    question: 'Which HTTP method is defined as idempotent and typically used to completely replace an existing resource?',
    options: ['POST', 'PUT', 'PATCH', 'CONNECT'],
    correctAnswer: 'PUT',
    difficulty: 'Medium',
    explanation: 'PUT replaces the resource entirely. Calling PUT multiple times with identical payloads leaves the server in the exact same state (idempotency).'
  },
  {
    careerTitle: 'Java Developer',
    skillName: 'Git',
    question: 'What does `git pull` do in terms of underlying Git operations?',
    options: [
      'It runs `git fetch` followed by `git merge`',
      'It deletes local changes and checks out remote master',
      'It creates a remote pull request on GitHub',
      'It compresses commit history into a single zip archive'
    ],
    correctAnswer: 'It runs `git fetch` followed by `git merge`',
    difficulty: 'Easy',
    explanation: '`git pull` is shorthand for fetching remote references (`git fetch`) and integrating them into the currently checked-out branch (`git merge`).'
  },

  // ===================== PYTHON DEVELOPER QUESTIONS =====================
  {
    careerTitle: 'Python Developer',
    skillName: 'Python',
    question: 'What is the primary difference between a list and a tuple in Python?',
    options: [
      'Lists can store numbers; tuples can only store strings',
      'Lists are mutable (can be changed); tuples are immutable (cannot be modified after creation)',
      'Tuples consume significantly more memory than lists of the same size',
      'Lists use parentheses () whereas tuples use square brackets []'
    ],
    correctAnswer: 'Lists are mutable (can be changed); tuples are immutable (cannot be modified after creation)',
    difficulty: 'Easy',
    explanation: 'Lists [] allow item assignment and appending. Tuples () are immutable, making them hashable and usable as dictionary keys.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Python',
    question: 'What is the Global Interpreter Lock (GIL) in CPython?',
    options: [
      'A firewall preventing unauthenticated HTTP requests from reaching Python scripts',
      'A mutex that prevents multiple native threads from executing Python bytecodes simultaneously',
      'A security lock that encrypts Python source code before compilation',
      'A memory leak detector that restarts the Python process every hour'
    ],
    correctAnswer: 'A mutex that prevents multiple native threads from executing Python bytecodes simultaneously',
    difficulty: 'Hard',
    explanation: 'CPython’s GIL ensures memory safety by allowing only one thread to control the Python interpreter at a time, impacting CPU-bound multi-threading.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Python',
    question: 'What is the purpose of the `*args` and `**kwargs` syntax in a Python function definition?',
    options: [
      'They multiply arguments by pointer references in C memory',
      '*args accepts variable positional arguments as a tuple; **kwargs accepts variable keyword arguments as a dictionary',
      'They declare global variables that persist across different Python modules',
      'They specify required types for Python static type checkers'
    ],
    correctAnswer: '*args accepts variable positional arguments as a tuple; **kwargs accepts variable keyword arguments as a dictionary',
    difficulty: 'Medium',
    explanation: '*args gathers excess positional parameters into a tuple, while **kwargs packs excess named arguments into a dictionary.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Problem Solving',
    question: 'Given an array of n sorted integers, which search algorithm locates a target element in O(log n) time?',
    options: ['Linear Search', 'Binary Search', 'Bubble Sort Search', 'Depth-First Search'],
    correctAnswer: 'Binary Search',
    difficulty: 'Easy',
    explanation: 'Binary Search repeatedly halves the search space by comparing the target with the middle element, achieving O(log n) logarithmic complexity.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Problem Solving',
    question: 'What is the space complexity of an in-place QuickSort algorithm implemented with tail-call recursion on average?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    correctAnswer: 'O(log n)',
    difficulty: 'Medium',
    explanation: 'While QuickSort modifies arrays in-place, recursive call stack frames require O(log n) auxiliary space on average.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'SQL',
    question: 'What does the SQL command `TRUNCATE TABLE users;` do compared to `DELETE FROM users;`?',
    options: [
      'TRUNCATE drops the table schema entirely including column definitions',
      'TRUNCATE quickly removes all rows by deallocating pages, cannot be filtered with a WHERE clause, and is generally faster',
      'DELETE is always faster because it does not log row transactions',
      'TRUNCATE only deletes rows where id is null'
    ],
    correctAnswer: 'TRUNCATE quickly removes all rows by deallocating pages, cannot be filtered with a WHERE clause, and is generally faster',
    difficulty: 'Medium',
    explanation: 'DELETE logs each row removal individually and supports WHERE. TRUNCATE is a DDL operation that resets the table data pages in bulk.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'REST API',
    question: 'Which HTTP response status code should a server return when a client attempts to access a protected route with an invalid or expired JWT token?',
    options: ['200 OK', '401 Unauthorized', '404 Not Found', '500 Internal Server Error'],
    correctAnswer: '401 Unauthorized',
    difficulty: 'Easy',
    explanation: 'HTTP 401 Unauthorized indicates that the request lacks valid authentication credentials. 403 Forbidden indicates credentials were valid but permissions are insufficient.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Git',
    question: 'How does `git merge` differ fundamentally from `git rebase`?',
    options: [
      'Merge creates a new commit preserving linear history; rebase permanently deletes branches',
      'Merge creates an explicit merge commit preserving branch geometry; rebase rewrites project history by replaying commits atop the base branch',
      'Rebase should only be used on public shared branches like main',
      'There is no functional difference; they are synonyms'
    ],
    correctAnswer: 'Merge creates an explicit merge commit preserving branch geometry; rebase rewrites project history by replaying commits atop the base branch',
    difficulty: 'Hard',
    explanation: 'Merge ties two histories together with a merge commit. Rebase takes feature commits and reapplies them on top of the target branch for a clean, linear history.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Problem Solving',
    question: 'Which data structure is optimal for verifying whether a string containing parentheses `(`, `)`, `{`, `}`, `[`, `]` has valid balanced pairs?',
    options: ['Stack', 'Queue', 'Hash Map', 'Priority Queue'],
    correctAnswer: 'Stack',
    difficulty: 'Easy',
    explanation: 'A Stack (LIFO) pushes opening brackets and pops to match closing brackets, ensuring the most recent open bracket is closed first.'
  },
  {
    careerTitle: 'Python Developer',
    skillName: 'Python',
    question: 'What is a Python generator, and which keyword distinguishes it from a standard function?',
    options: [
      'It creates an OS background worker thread using the `async` keyword',
      'It is an iterator that produces values lazily on-demand using the `yield` keyword rather than allocating all items in memory',
      'It is a compiler flag enabled by the `lambda` keyword',
      'It generates random test data using the `import` keyword'
    ],
    correctAnswer: 'It is an iterator that produces values lazily on-demand using the `yield` keyword rather than allocating all items in memory',
    difficulty: 'Medium',
    explanation: 'Functions containing `yield` return a generator iterator. State is suspended between yields, allowing memory-efficient streaming of large sequences.'
  },

  // ===================== BACKEND DEVELOPER QUESTIONS =====================
  {
    careerTitle: 'Backend Developer',
    skillName: 'Node.js',
    question: 'How does the Node.js event loop handle asynchronous I/O operations without blocking execution on its single main thread?',
    options: [
      'By delegating blocking operations to the libuv thread pool and utilizing the system event demultiplexer',
      'By spawning multiple V8 JavaScript engine instances in parallel operating system processes',
      'By converting all synchronous tasks into HTML5 Web Worker threads automatically',
      'By suspending CPU clock cycles until the storage drive returns a hardware interrupt'
    ],
    correctAnswer: 'By delegating blocking operations to the libuv thread pool and utilizing the system event demultiplexer',
    difficulty: 'Medium',
    explanation: 'Node.js offloads non-blocking asynchronous operations to the operating system kernel and libuv background thread pool, queueing callbacks when I/O completes.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'Node.js',
    question: 'In Node.js Streams, what is the primary benefit of using stream piping (.pipe() or stream.pipeline()) over reading entire files with fs.readFile()?',
    options: [
      'It prevents high memory usage by buffering and processing chunks incrementally with automatic backpressure handling',
      'It automatically encrypts the file contents using SHA-256 before writing to network sockets',
      'It bypasses operating system file system permissions to guarantee access',
      'It forces the CPU to run the disk read on multi-core GPU threads'
    ],
    correctAnswer: 'It prevents high memory usage by buffering and processing chunks incrementally with automatic backpressure handling',
    difficulty: 'Hard',
    explanation: 'Streams allow processing data piece-by-piece in small memory buffers without loading entire gigabyte files into RAM at once, preventing memory exhaustion.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'Express.js',
    question: 'In an Express.js application, what is the fundamental purpose of the third parameter "next" inside route middleware (req, res, next)?',
    options: [
      'It passes control to the next middleware or route handler in the execution chain',
      'It immediately commits the HTTP response header and sends 200 OK to the client',
      'It terminates the running Node.js process and frees port 5000',
      'It parses URL query parameters into JSON format'
    ],
    correctAnswer: 'It passes control to the next middleware or route handler in the execution chain',
    difficulty: 'Easy',
    explanation: 'Calling next() signals Express that the current middleware has finished its task and control should be yielded to the subsequent middleware in the stack.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'Express.js',
    question: 'Which exact function signature must an Express.js middleware function have for Express to recognize it specifically as an Error-Handling middleware?',
    options: [
      '(err, req, res, next)',
      '(req, res, next, error)',
      '(error, callback)',
      '(req, res, err)'
    ],
    correctAnswer: '(err, req, res, next)',
    difficulty: 'Medium',
    explanation: 'Express inspects function.length. When a middleware has exactly 4 arguments (err, req, res, next), it is classified and called only when an error is thrown or passed via next(err).'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'MongoDB',
    question: 'In MongoDB, which indexing strategy is most optimal for queries that filter by an equality match on role and sort by createdAt descending?',
    options: [
      'Compound index on { role: 1, createdAt: -1 }',
      'Two separate single-field indexes on role and createdAt independently',
      'Geospatial 2dsphere index on role',
      'Text index on createdAt'
    ],
    correctAnswer: 'Compound index on { role: 1, createdAt: -1 }',
    difficulty: 'Medium',
    explanation: 'A compound index following the Equality-Sort-Range (ESR) rule allows MongoDB to locate matching role documents and return them sorted in index order without in-memory sort.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'MongoDB',
    question: 'In Mongoose schemas, what is the purpose of .populate() when performing database queries?',
    options: [
      'It replaces stored ObjectId references with the actual referenced documents from another collection',
      'It automatically seeds fake mock data into empty collections upon startup',
      'It validates whether incoming email strings contain valid MX records',
      'It converts MongoDB BSON documents into SQL relational tables'
    ],
    correctAnswer: 'It replaces stored ObjectId references with the actual referenced documents from another collection',
    difficulty: 'Easy',
    explanation: 'Mongoose .populate() performs reference lookup similar to a SQL JOIN, replacing ObjectId references with the actual target document data.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'REST API',
    question: 'According to REST architectural principles, what is the semantic difference between PUT and PATCH HTTP methods?',
    options: [
      'PUT replaces the entire resource representation, while PATCH applies partial updates to specific fields',
      'PUT is used for creating resources, while PATCH is strictly used for deleting resources',
      'PUT can only handle XML payloads, while PATCH only handles JSON payloads',
      'PUT is non-idempotent, while PATCH is always guaranteed to be idempotent'
    ],
    correctAnswer: 'PUT replaces the entire resource representation, while PATCH applies partial updates to specific fields',
    difficulty: 'Easy',
    explanation: 'PUT expects the complete updated resource to replace the existing entity, whereas PATCH transmits only the set of changes/deltas to apply.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'REST API',
    question: 'Which HTTP status code should a secure REST API return when a client request contains valid authentication credentials but lacks required role permissions?',
    options: [
      '403 Forbidden',
      '401 Unauthorized',
      '404 Not Found',
      '502 Bad Gateway'
    ],
    correctAnswer: '403 Forbidden',
    difficulty: 'Easy',
    explanation: '401 Unauthorized indicates missing or invalid authentication credentials, while 403 Forbidden indicates the server authenticated the user but refuses authorization.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'SQL',
    question: 'In relational database SQL queries, how does the HAVING clause differ from the WHERE clause?',
    options: [
      'HAVING filters groups of rows after aggregate functions like COUNT() or AVG(), while WHERE filters individual rows before aggregation',
      'HAVING only works on primary key columns, while WHERE works on foreign keys',
      'HAVING is used exclusively in PostgreSQL, while WHERE is used in MySQL',
      'HAVING executes before the FROM clause, while WHERE executes after the ORDER BY clause'
    ],
    correctAnswer: 'HAVING filters groups of rows after aggregate functions like COUNT() or AVG(), while WHERE filters individual rows before aggregation',
    difficulty: 'Medium',
    explanation: 'WHERE cannot be applied to aggregate function results. The HAVING clause was introduced specifically to filter summarized groups created by GROUP BY.'
  },
  {
    careerTitle: 'Backend Developer',
    skillName: 'Git',
    question: 'Which Git command combines the latest commits from the remote "main" branch into your local branch by rewriting commit parentage for a clean linear history?',
    options: [
      'git rebase origin/main',
      'git merge --no-ff origin/main',
      'git checkout --force origin/main',
      'git reset --hard origin/main'
    ],
    correctAnswer: 'git rebase origin/main',
    difficulty: 'Medium',
    explanation: 'git rebase reapplies your local commits one-by-one on top of the specified upstream branch, producing a tidy, linear commit graph without merge commits.'
  },

  // ===================== FULL STACK DEVELOPER QUESTIONS =====================
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'React.js',
    question: 'In React 18, how does the useEffect hook handle cleanup when a component unmounts or before re-running an effect when dependencies change?',
    options: [
      'By executing the cleanup function returned inside the useEffect callback',
      'By calling componentWillUnmount directly on the virtual DOM node',
      'By automatically clearing the Redux or Context store state',
      'By reloading the browser window from cache'
    ],
    correctAnswer: 'By executing the cleanup function returned inside the useEffect callback',
    difficulty: 'Medium',
    explanation: 'Returning a function from useEffect defines its cleanup phase, invoked when the component unmounts or before the effect runs again due to dependency updates.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'JavaScript',
    question: 'What is the output of `typeof null` and `typeof undefined` in modern JavaScript?',
    options: [
      '"object" and "undefined"',
      '"null" and "undefined"',
      '"undefined" and "undefined"',
      '"boolean" and "object"'
    ],
    correctAnswer: '"object" and "undefined"',
    difficulty: 'Easy',
    explanation: 'In JavaScript, typeof null returns "object" due to a legacy representation in the original JS engine type tag system, while typeof undefined returns "undefined".'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'Node.js',
    question: 'Why should environment secrets like JWT_SECRET and database passwords never be hardcoded into frontend React code or public repositories?',
    options: [
      'Frontend client code is bundle-compiled and shipped directly to the user browser, making all embedded secrets inspectable via DevTools',
      'Node.js automatically deletes any file containing plain-text strings longer than 32 characters',
      'Vite build tools throw a compiler syntax error whenever string literals contain passwords',
      'Browsers block WebSocket connections from domains with hardcoded strings'
    ],
    correctAnswer: 'Frontend client code is bundle-compiled and shipped directly to the user browser, making all embedded secrets inspectable via DevTools',
    difficulty: 'Easy',
    explanation: 'Any variable compiled into frontend client code is readable by any user in their browser network or source tabs. Secrets must live strictly on the backend.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'REST API',
    question: 'What is Cross-Origin Resource Sharing (CORS) and why does a browser block API requests from localhost:5173 to localhost:5000 without proper backend CORS headers?',
    options: [
      'It is a browser security mechanism enforcing Same-Origin Policy to prevent unauthorized scripts from accessing APIs on different origins/ports',
      'It is an HTTP protocol feature that automatically translates XML requests into GraphQL',
      'It is an operating system firewall rule blocking Node.js from using port 5000',
      'It is a database index mechanism preventing concurrent reads'
    ],
    correctAnswer: 'It is a browser security mechanism enforcing Same-Origin Policy to prevent unauthorized scripts from accessing APIs on different origins/ports',
    difficulty: 'Medium',
    explanation: 'The Same-Origin Policy prevents a web page from making requests to a different domain, protocol, or port unless the server explicitly grants access via Access-Control-Allow-Origin headers.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'MongoDB',
    question: 'In full-stack architectures, how does MongoDB document modeling compare to relational SQL tables when modeling one-to-few embedded sub-documents (e.g. user skills or addresses)?',
    options: [
      'MongoDB allows embedding arrays of sub-documents directly within the parent document, avoiding costly joins during reads',
      'MongoDB requires creating a foreign key table and running a slow two-phase commit join',
      'MongoDB cannot store arrays or nested objects inside documents',
      'MongoDB automatically converts all nested objects into plain text CSV strings'
    ],
    correctAnswer: 'MongoDB allows embedding arrays of sub-documents directly within the parent document, avoiding costly joins during reads',
    difficulty: 'Medium',
    explanation: 'MongoDB supports rich hierarchical documents. Embedding one-to-few sub-documents (like user skills) allows atomic retrieval in a single query without JOIN overhead.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'Tailwind CSS',
    question: 'What is the primary architectural advantage of Tailwind CSS utility classes over traditional scoped BEM CSS stylesheets in rapid full-stack application development?',
    options: [
      'It eliminates context switching between JSX and CSS files, prevents style collisions, and purges unused styles in production bundles',
      'It automatically converts all CSS animations into server-side WebAssembly binaries',
      'It allows writing SQL queries directly inside HTML class attributes',
      'It bypasses browser CSS rendering engines to paint pixels using WebGL canvas'
    ],
    correctAnswer: 'It eliminates context switching between JSX and CSS files, prevents style collisions, and purges unused styles in production bundles',
    difficulty: 'Easy',
    explanation: 'Tailwind provides composable utility classes that keep styles close to component markup, avoid dead CSS bloat through Purge/JIT compilation, and maintain consistent design tokens.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'Express.js',
    question: 'In a full-stack MERN application, what is the role of express.json() middleware?',
    options: [
      'It parses incoming HTTP request bodies with Content-Type application/json and populates req.body with JavaScript objects',
      'It converts MongoDB BSON documents into JSON before saving to hard drive',
      'It compresses the HTML output using Gzip algorithm',
      'It encrypts URL parameters using AES-256'
    ],
    correctAnswer: 'It parses incoming HTTP request bodies with Content-Type application/json and populates req.body with JavaScript objects',
    difficulty: 'Easy',
    explanation: 'express.json() is built-in middleware based on body-parser that parses incoming payloads with JSON formatting so routes can access req.body.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'Git',
    question: 'What does the .gitignore file do in a full-stack Git repository?',
    options: [
      'Specifies intentionally untracked files such as node_modules, .env, and build artifacts that Git should ignore',
      'Deletes files permanently from the local hard drive after every commit',
      'Converts committed files into hidden files on Windows operating systems',
      'Encrypts sensitive passwords before pushing to GitHub'
    ],
    correctAnswer: 'Specifies intentionally untracked files such as node_modules, .env, and build artifacts that Git should ignore',
    difficulty: 'Easy',
    explanation: '.gitignore tells Git which generated or sensitive files (like dependencies and environment variables) to omit from version control.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'JavaScript',
    question: 'How do JavaScript Promises and async/await syntax improve asynchronous code handling compared to traditional callback functions?',
    options: [
      'They prevent "callback hell", enable synchronous-looking error handling with try/catch, and simplify promise chaining',
      'They make asynchronous code run on a secondary operating system thread automatically',
      'They convert all asynchronous calls into synchronous blocking locks on the CPU',
      'They eliminate the need for network latency when fetching data from distant servers'
    ],
    correctAnswer: 'They prevent "callback hell", enable synchronous-looking error handling with try/catch, and simplify promise chaining',
    difficulty: 'Medium',
    explanation: 'async/await is syntactic sugar over Promises that allows asynchronous code to be read and reasoned about sequentially, using standard try/catch blocks for error management.'
  },
  {
    careerTitle: 'Full Stack Developer',
    skillName: 'React.js',
    question: 'Why should keys provided to items in a React .map() list be stable, predictable, and unique IDs rather than array indexes?',
    options: [
      'Using array indexes can cause state bugs, broken input focus, and unnecessary re-renders when list items are reordered, inserted, or removed',
      'React throws a fatal runtime crash if an integer index is passed to key',
      'Array indexes consume twice as much memory in the virtual DOM tree',
      'Keys must match the database primary key or MongoDB will reject the query'
    ],
    correctAnswer: 'Using array indexes can cause state bugs, broken input focus, and unnecessary re-renders when list items are reordered, inserted, or removed',
    difficulty: 'Medium',
    explanation: 'React uses keys to identify which items have changed, been added, or removed. If index is used as key, reordering the list confuses React reconciliation, resulting in component state mismatches.'
  }
];

const rawTopics = [
  // HTML Topics
  {
    skillName: 'HTML',
    title: 'HTML5 Basics & Document Anatomy',
    description: 'Learn doctype declarations, head elements, metadata, and core page structure tags.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 3,
    resources: [
      { title: 'MDN - HTML basics', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax' },
    ],
  },
  {
    skillName: 'HTML',
    title: 'Semantic HTML & Document Hierarchy',
    description: 'Structure clean pages using header, nav, main, article, section, aside, and footer.',
    level: 'Beginner',
    order: 2,
    estimatedHours: 4,
    resources: [
      { title: 'MDN - HTML semantic elements', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics#semantics_in_html' },
    ],
  },
  {
    skillName: 'HTML',
    title: 'Forms, Input Types & Native Validation',
    description: 'Build user input forms with validation attributes (required, pattern, min/max).',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 4,
    resources: [
      { title: 'MDN - How to structure a web form', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/How_to_structure_a_web_form' },
    ],
  },
  {
    skillName: 'HTML',
    title: 'Web Accessibility (a11y) & ARIA Attributes',
    description: 'Implement alt attributes, screen reader labels, keyboard navigation, and ARIA roles.',
    level: 'Intermediate',
    order: 4,
    estimatedHours: 4,
    resources: [
      { title: 'W3C - Web Accessibility Initiative', url: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/' },
    ],
  },

  // CSS Topics
  {
    skillName: 'CSS',
    title: 'CSS Fundamentals & Box Model',
    description: 'Master margins, borders, padding, content box calculations, and selector specificity.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'MDN - The box model', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model' },
    ],
  },
  {
    skillName: 'CSS',
    title: 'Flexbox Layout System',
    description: 'Build one-dimensional responsive layouts with justify-content, align-items, and flex-wrap.',
    level: 'Beginner',
    order: 2,
    estimatedHours: 4,
    resources: [
      { title: 'CSS-Tricks - A Complete Guide to Flexbox', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/' },
    ],
  },
  {
    skillName: 'CSS',
    title: 'CSS Grid Architecture',
    description: 'Create two-dimensional layouts using grid-template-columns, fr units, and auto-fit/fill.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 5,
    resources: [
      { title: 'CSS-Tricks - A Complete Guide to CSS Grid', url: 'https://css-tricks.com/snippets/css/complete-guide-grid/' },
    ],
  },
  {
    skillName: 'CSS',
    title: 'Responsive Design & Mobile-First Media Queries',
    description: 'Implement fluid typography, viewport units, and min-width responsive breakpoints.',
    level: 'Intermediate',
    order: 4,
    estimatedHours: 5,
    resources: [
      { title: 'web.dev - Responsive web design basics', url: 'https://web.dev/learn/design/responsive-web-design' },
    ],
  },
  {
    skillName: 'CSS',
    title: 'CSS Transitions, Keyframe Animations & Micro-interactions',
    description: 'Design smooth interactive hover states, transform transitions, and keyframe sequences.',
    level: 'Advanced',
    order: 5,
    estimatedHours: 4,
    resources: [
      { title: 'MDN - Using CSS animations', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations' },
    ],
  },

  // JavaScript Topics
  {
    skillName: 'JavaScript',
    title: 'JavaScript Fundamentals & Data Types',
    description: 'Learn variables (let, const), primitive types, type coercion, and equality operators (===).',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'javascript.info - JavaScript Fundamentals', url: 'https://javascript.info/first-steps' },
    ],
  },
  {
    skillName: 'JavaScript',
    title: 'Functions, Scope & Lexical Environment',
    description: 'Explore arrow functions, closure mechanics, lexical scope, and execution context.',
    level: 'Beginner',
    order: 2,
    estimatedHours: 5,
    resources: [
      { title: 'MDN - Closures in JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures' },
    ],
  },
  {
    skillName: 'JavaScript',
    title: 'Arrays, Objects & Functional Methods',
    description: 'Master map, filter, reduce, find, object destructuring, and reference mutability.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 5,
    resources: [
      { title: 'MDN - Array methods reference', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' },
    ],
  },
  {
    skillName: 'JavaScript',
    title: 'DOM Manipulation & Event Delegation',
    description: 'Select elements, handle events, bubble phases, and dynamically update DOM nodes.',
    level: 'Intermediate',
    order: 4,
    estimatedHours: 5,
    resources: [
      { title: 'javascript.info - Document & Events', url: 'https://javascript.info/document' },
    ],
  },
  {
    skillName: 'JavaScript',
    title: 'Modern ES6+ Features & Modular JavaScript',
    description: 'Work with template literals, spread/rest operators, optional chaining, and ES modules.',
    level: 'Intermediate',
    order: 5,
    estimatedHours: 4,
    resources: [
      { title: 'MDN - JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
    ],
  },
  {
    skillName: 'JavaScript',
    title: 'Asynchronous JavaScript: Event Loop & Promises',
    description: 'Understand the call stack, microtask queue, Promise lifecycle, and Promise.all.',
    level: 'Advanced',
    order: 6,
    estimatedHours: 6,
    resources: [
      { title: 'javascript.info - Promises, async/await', url: 'https://javascript.info/async' },
    ],
  },
  {
    skillName: 'JavaScript',
    title: 'Async/Await & Modern Fetch HTTP Calls',
    description: 'Write clean asynchronous operations, error handling with try/catch, and network requests.',
    level: 'Advanced',
    order: 7,
    estimatedHours: 5,
    resources: [
      { title: 'MDN - How to use Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
    ],
  },

  // React.js Topics
  {
    skillName: 'React.js',
    title: 'React Fundamentals & JSX Syntax',
    description: 'Understand declarative UI, virtual DOM diffing, JSX rules, and Babel compilation.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'React Official Docs - Describing the UI', url: 'https://react.dev/learn/describing-the-ui' },
    ],
  },
  {
    skillName: 'React.js',
    title: 'Components, Props & Pure Rendering',
    description: 'Build reusable functional components, pass props, and follow component composition patterns.',
    level: 'Beginner',
    order: 2,
    estimatedHours: 5,
    resources: [
      { title: 'React Official Docs - Passing Props', url: 'https://react.dev/learn/passing-props-to-a-component' },
    ],
  },
  {
    skillName: 'React.js',
    title: 'Interactive State Management with useState',
    description: 'Manage component state, handle re-renders, and update state arrays/objects immutably.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 5,
    resources: [
      { title: 'React Official Docs - State: A Component\'s Memory', url: 'https://react.dev/learn/state-a-components-memory' },
    ],
  },
  {
    skillName: 'React.js',
    title: 'Side Effects & Lifecycle with useEffect',
    description: 'Synchronize components with external systems, dependency arrays, and cleanup functions.',
    level: 'Intermediate',
    order: 4,
    estimatedHours: 6,
    resources: [
      { title: 'React Official Docs - Synchronizing with Effects', url: 'https://react.dev/learn/synchronizing-with-effects' },
    ],
  },
  {
    skillName: 'React.js',
    title: 'Client-Side Routing with React Router v6',
    description: 'Configure browser routes, layouts, dynamic parameters (useParams), and programmatic navigation.',
    level: 'Intermediate',
    order: 5,
    estimatedHours: 5,
    resources: [
      { title: 'React Router v6 Tutorial', url: 'https://reactrouter.com/en/main/start/tutorial' },
    ],
  },
  {
    skillName: 'React.js',
    title: 'REST API Integration & Network State Management',
    description: 'Fetch data inside useEffect, handle loading/error states, and prevent memory leaks.',
    level: 'Advanced',
    order: 6,
    estimatedHours: 6,
    resources: [
      { title: 'FreeCodeCamp - How to Fetch Data in React', url: 'https://www.freecodecamp.org/news/how-to-fetch-api-data-in-react/' },
    ],
  },
  {
    skillName: 'React.js',
    title: 'Global State Management & React Context API',
    description: 'Eliminate prop drilling using createContext, useContext, and custom provider wrappers.',
    level: 'Advanced',
    order: 7,
    estimatedHours: 6,
    resources: [
      { title: 'React Official Docs - Passing Data Deeply with Context', url: 'https://react.dev/learn/passing-data-deeply-with-context' },
    ],
  },

  // Git Topics
  {
    skillName: 'Git',
    title: 'Git Core Concepts & Local Repository Setup',
    description: 'Initialize repositories, track file states (untracked, staged, committed), and understand .gitignore.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 3,
    resources: [
      { title: 'Git SCM - Getting Started', url: 'https://git-scm.com/book/en/v2/Getting-Started-Git-Basics' },
    ],
  },
  {
    skillName: 'Git',
    title: 'Commits, Log Inspection & History Navigation',
    description: 'Write atomic commit messages, view git log graphs, and inspect changes with git diff.',
    level: 'Beginner',
    order: 2,
    estimatedHours: 3,
    resources: [
      { title: 'Git SCM - Recording Changes to the Repository', url: 'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository' },
    ],
  },
  {
    skillName: 'Git',
    title: 'Branching, Merging & Conflict Resolution',
    description: 'Create feature branches, switch branches, perform fast-forward/recursive merges, and resolve conflicts.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 4,
    resources: [
      { title: 'Git SCM - Basic Branching and Merging', url: 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging' },
    ],
  },
  {
    skillName: 'Git',
    title: 'GitHub Collaboration & Pull Request Workflow',
    description: 'Manage remotes, push/pull branches, open pull requests, conduct code reviews, and rebase safely.',
    level: 'Intermediate',
    order: 4,
    estimatedHours: 4,
    resources: [
      { title: 'GitHub Docs - Collaborating with Pull Requests', url: 'https://docs.github.com/en/pull-requests' },
    ],
  },

  // Python Topics
  {
    skillName: 'Python',
    title: 'Python Syntax, Variables & Control Flow',
    description: 'Variables, primitive data types, conditionals (if/elif/else), loops, and comprehensions.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'Python Official Tutorial - Control Flow', url: 'https://docs.python.org/3/tutorial/controlflow.html' },
    ],
  },
  {
    skillName: 'Python',
    title: 'Data Structures: Lists, Tuples, Dictionaries & Sets',
    description: 'Built-in collection types, key lookup performance, mutability, and dictionary methods.',
    level: 'Beginner',
    order: 2,
    estimatedHours: 4,
    resources: [
      { title: 'Python Official Tutorial - Data Structures', url: 'https://docs.python.org/3/tutorial/datastructures.html' },
    ],
  },
  {
    skillName: 'Python',
    title: 'Object-Oriented Programming in Python',
    description: 'Classes, instances, __init__ constructor, inheritance, and encapsulation.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 5,
    resources: [
      { title: 'Real Python - OOP in Python 3', url: 'https://realpython.com/python3-object-oriented-programming/' },
    ],
  },
  {
    skillName: 'Python',
    title: 'Modules, File I/O & Exception Handling',
    description: 'Manage virtual environments, import packages, open/write files, and handle exceptions with try/except.',
    level: 'Intermediate',
    order: 4,
    estimatedHours: 5,
    resources: [
      { title: 'Python Official Tutorial - Errors and Exceptions', url: 'https://docs.python.org/3/tutorial/errors.html' },
    ],
  },

  // Java Topics
  {
    skillName: 'Java',
    title: 'Java Fundamentals & Primitive Types',
    description: 'JVM architecture, bytecode execution, strongly-typed variables, and console I/O.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'Oracle Java Documentation - Basics', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/index.html' },
    ],
  },
  {
    skillName: 'Java',
    title: 'OOP: Classes, Inheritance & Polymorphism',
    description: 'Access modifiers (public, private, protected), abstract classes, interfaces, and method overriding.',
    level: 'Intermediate',
    order: 2,
    estimatedHours: 6,
    resources: [
      { title: 'Oracle Java Tutorial - Object-Oriented Programming', url: 'https://docs.oracle.com/javase/tutorial/java/concepts/index.html' },
    ],
  },
  {
    skillName: 'Java',
    title: 'Java Collections Framework & Generics',
    description: 'ArrayList, LinkedList, HashMap, HashSet, and type-safe Generic implementations.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 6,
    resources: [
      { title: 'Baeldung - Guide to the Java Collections Framework', url: 'https://www.baeldung.com/java-collections' },
    ],
  },
  {
    skillName: 'Java',
    title: 'Exception Handling & Multithreading Basics',
    description: 'Checked vs unchecked exceptions, try-catch-finally, Thread class, and Runnable interface.',
    level: 'Advanced',
    order: 4,
    estimatedHours: 5,
    resources: [
      { title: 'Oracle Java Tutorial - Exceptions', url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html' },
    ],
  },

  // SQL Topics
  {
    skillName: 'SQL',
    title: 'Relational Model & Basic SELECT Queries',
    description: 'Relational tables, schema keys (primary, foreign), SELECT, WHERE, and ORDER BY clauses.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'SQLBolt - Introduction to SQL', url: 'https://sqlbolt.com/' },
    ],
  },
  {
    skillName: 'SQL',
    title: 'Filtering, Sorting & Aggregate Functions',
    description: 'Aggregate functions (COUNT, SUM, AVG), GROUP BY clauses, and HAVING filtering.',
    level: 'Intermediate',
    order: 2,
    estimatedHours: 5,
    resources: [
      { title: 'PostgreSQL Tutorial - GROUP BY', url: 'https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-group-by/' },
    ],
  },
  {
    skillName: 'SQL',
    title: 'Table Joins (INNER, LEFT, RIGHT, FULL)',
    description: 'Relational data joins across multiple tables, foreign key matching, and handling NULL records.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 6,
    resources: [
      { title: 'PostgreSQL Tutorial - Joins', url: 'https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-joins/' },
    ],
  },
  {
    skillName: 'SQL',
    title: 'Subqueries, Views & Index Optimization',
    description: 'Nested queries, Common Table Expressions (WITH), indexes (B-Tree), and query execution plans.',
    level: 'Advanced',
    order: 4,
    estimatedHours: 5,
    resources: [
      { title: 'Use The Index, Luke - Database Indexing', url: 'https://use-the-index-luke.com/' },
    ],
  },

  // REST API Topics
  {
    skillName: 'REST API',
    title: 'HTTP Protocol, Status Codes & Headers',
    description: 'Stateless communication, request/response lifecycle, HTTP methods (GET, POST, PUT, DELETE), and 2xx/4xx/5xx status codes.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'MDN - Overview of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview' },
    ],
  },
  {
    skillName: 'REST API',
    title: 'RESTful Resource Design & Route Modeling',
    description: 'Resource nouns, predictable URL schemas, query parameters (pagination, filtering), and JSON payloads.',
    level: 'Intermediate',
    order: 2,
    estimatedHours: 5,
    resources: [
      { title: 'Microsoft RESTful API design guidelines', url: 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design' },
    ],
  },
  {
    skillName: 'REST API',
    title: 'API Authentication & Token Security (JWT)',
    description: 'Bearer token headers, JWT verification, payload claims, and token expiration handling.',
    level: 'Advanced',
    order: 3,
    estimatedHours: 5,
    resources: [
      { title: 'Auth0 - Introduction to JSON Web Tokens', url: 'https://jwt.io/introduction' },
    ],
  },

  // Data Structures Topics
  {
    skillName: 'Data Structures',
    title: 'Arrays, Strings & Linear Memory Layout',
    description: 'Contiguous memory representation, indexing speed, dynamic arrays, and string immutability.',
    level: 'Beginner',
    order: 1,
    estimatedHours: 5,
    resources: [
      { title: 'GeeksforGeeks - Array Data Structure', url: 'https://www.geeksforgeeks.org/array-data-structure-guide/' },
    ],
  },
  {
    skillName: 'Data Structures',
    title: 'Linked Lists, Stacks & Queues',
    description: 'Pointers, singly/doubly linked lists, LIFO stack operations, and FIFO queue mechanisms.',
    level: 'Intermediate',
    order: 2,
    estimatedHours: 6,
    resources: [
      { title: 'GeeksforGeeks - Stack & Queue Guide', url: 'https://www.geeksforgeeks.org/stack-data-structure/' },
    ],
  },
  {
    skillName: 'Data Structures',
    title: 'Trees & Binary Search Trees (BST)',
    description: 'Tree hierarchies, root/leaf nodes, in-order/pre-order/post-order traversals, and BST search properties.',
    level: 'Advanced',
    order: 3,
    estimatedHours: 7,
    resources: [
      { title: 'GeeksforGeeks - Binary Search Tree', url: 'https://www.geeksforgeeks.org/binary-search-tree-data-structure/' },
    ],
  },
  {
    skillName: 'Data Structures',
    title: 'Graphs & Graph Traversal (BFS & DFS)',
    description: 'Adjacency list representation, Breadth-First Search (Queue), and Depth-First Search (Recursion/Stack).',
    level: 'Advanced',
    order: 4,
    estimatedHours: 8,
    resources: [
      { title: 'GeeksforGeeks - Graph Data Structure', url: 'https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/' },
    ],
  },

  // Problem Solving Topics
  {
    skillName: 'Problem Solving',
    title: 'Asymptotic Analysis & Big-O Notation',
    description: 'Time complexity, space complexity, best/average/worst cases, and identifying O(1), O(N), O(N log N), O(N²).',
    level: 'Beginner',
    order: 1,
    estimatedHours: 4,
    resources: [
      { title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/' },
    ],
  },
  {
    skillName: 'Problem Solving',
    title: 'Two-Pointer & Sliding Window Techniques',
    description: 'Optimize O(N²) nested loops down to O(N) linear scans for arrays, substrings, and subarrays.',
    level: 'Intermediate',
    order: 2,
    estimatedHours: 6,
    resources: [
      { title: 'LeetCode Explore - Two Pointer Technique', url: 'https://leetcode.com/explore/learn/card/array-and-string/205/array-two-pointer-technique/' },
    ],
  },
  {
    skillName: 'Problem Solving',
    title: 'Recursion & Divide-and-Conquer',
    description: 'Base conditions, call stack memory, merge sort, binary search, and recursive problem modeling.',
    level: 'Intermediate',
    order: 3,
    estimatedHours: 6,
    resources: [
      { title: 'GeeksforGeeks - Recursion Fundamentals', url: 'https://www.geeksforgeeks.org/introduction-to-recursion-data-structure-and-algorithm-tutorials/' },
    ],
  },
  {
    skillName: 'Problem Solving',
    title: 'Dynamic Programming & Memoization',
    description: 'Overlapping subproblems, optimal substructure, top-down memoization, and bottom-up tabulation.',
    level: 'Advanced',
    order: 4,
    estimatedHours: 8,
    resources: [
      { title: 'FreeCodeCamp - Dynamic Programming Course', url: 'https://www.freecodecamp.org/news/learn-dynamic-programming-in-python/' },
    ],
  },
];

const rawProjects = [
  // Frontend Developer Projects
  {
    title: 'Personal Developer Portfolio & Showcase',
    careerTitle: 'Frontend Developer',
    requiredSkillNames: ['HTML', 'CSS', 'JavaScript', 'Git'],
    difficulty: 'Beginner',
    estimatedHours: 15,
    projectType: 'Frontend',
    description: 'Design and build a responsive personal developer portfolio featuring project showcases, skill badges, light/dark mode, and an accessible contact form.',
    features: [
      'Mobile-first responsive layout with fluid grid',
      'Interactive project modal with live demo links',
      'Validated contact form with native feedback',
      'Deployed to GitHub Pages or Vercel',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Git'],
    githubRequired: true,
  },
  {
    title: 'React Task & Kanban Workflow Manager',
    careerTitle: 'Frontend Developer',
    requiredSkillNames: ['React.js', 'JavaScript', 'CSS', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 25,
    projectType: 'Frontend',
    description: 'An interactive productivity app featuring drag-and-drop task lanes (To Do, In Progress, Done), priority tags, and persistent state.',
    features: [
      'Column-based task organization with drag-and-drop',
      'State management using React hooks (useState, useEffect)',
      'Local storage persistence for offline continuity',
      'Category filtering and search bar',
    ],
    technologies: ['React.js', 'JavaScript', 'Tailwind CSS', 'Git'],
    githubRequired: true,
  },
  {
    title: 'E-Commerce Storefront with Cart & Checkout',
    careerTitle: 'Frontend Developer',
    requiredSkillNames: ['React.js', 'JavaScript', 'REST API', 'Tailwind CSS'],
    difficulty: 'Intermediate',
    estimatedHours: 35,
    projectType: 'Frontend',
    description: 'Modern storefront featuring dynamic product catalog, debounced search, shopping cart state management, and a mock checkout summary.',
    features: [
      'Asynchronous product fetching from REST API',
      'Shopping cart state powered by React Context API',
      'Product filter by category and price range',
      'Order confirmation summary and checkout modal',
    ],
    technologies: ['React.js', 'Context API', 'REST API', 'Tailwind CSS', 'Git'],
    githubRequired: true,
  },
  {
    title: 'Interactive Weather Forecast Dashboard',
    careerTitle: 'Frontend Developer',
    requiredSkillNames: ['HTML', 'CSS', 'JavaScript', 'REST API'],
    difficulty: 'Beginner',
    estimatedHours: 15,
    projectType: 'Frontend',
    description: 'Weather application consuming public REST APIs to display real-time weather conditions, 5-day forecasts, and air quality indexes for any city.',
    features: [
      'Asynchronous data fetching with Fetch API and async/await',
      'Search input with location autocomplete',
      'Dynamic weather icons and condition-based theme changes',
      'Error handling for invalid city queries',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'REST API', 'Git'],
    githubRequired: true,
  },

  // Backend Developer Projects
  {
    title: 'Scalable E-Commerce REST API & Order Service',
    careerTitle: 'Backend Developer',
    requiredSkillNames: ['Node.js', 'Express.js', 'MongoDB', 'REST API', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 30,
    projectType: 'Backend',
    description: 'Architect a modular backend REST API with product inventory, order placement transactions, customer authentication, and query pagination.',
    features: [
      'JWT token authentication and route authorization middleware',
      'MongoDB indexing on product categories and text search',
      'Query middleware for filtering, sorting, and pagination',
      'Comprehensive Postman collection documentation',
    ],
    technologies: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'REST API', 'Git'],
    githubRequired: true,
  },
  {
    title: 'Role-Based Access Control (RBAC) Auth Service',
    careerTitle: 'Backend Developer',
    requiredSkillNames: ['Node.js', 'Express.js', 'MongoDB', 'REST API'],
    difficulty: 'Intermediate',
    estimatedHours: 25,
    projectType: 'Backend',
    description: 'A production-ready authentication microservice featuring access/refresh token rotation, password hashing with bcrypt, and role-based permissions.',
    features: [
      'Secure password hashing and salting with bcrypt',
      'Access token and refresh token rotation in HTTP-only cookies',
      'Role middleware protecting Student, Recruiter, and Admin routes',
      'Rate-limiting middleware against brute-force attacks',
    ],
    technologies: ['Node.js', 'Express.js', 'MongoDB', 'JWT', 'REST API'],
    githubRequired: true,
  },
  {
    title: 'Distributed Background Job & Notification Queue',
    careerTitle: 'Backend Developer',
    requiredSkillNames: ['Node.js', 'Express.js', 'SQL', 'REST API', 'Git'],
    difficulty: 'Advanced',
    estimatedHours: 40,
    projectType: 'Backend',
    description: 'Asynchronous event worker service handling email notification dispatch, scheduled report generation, and transactional logging in SQL.',
    features: [
      'Asynchronous task processing queue with retry logic',
      'Relational database schema for audit logs and delivery tracking',
      'Health check and metrics monitoring endpoint',
      'Error handling and exponential backoff retry mechanism',
    ],
    technologies: ['Node.js', 'Express.js', 'SQL', 'REST API', 'Git'],
    githubRequired: true,
  },

  // Full Stack Developer Projects
  {
    title: 'Student Tech Community & Discussion Forum',
    careerTitle: 'Full Stack Developer',
    requiredSkillNames: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 40,
    projectType: 'Full Stack',
    description: 'Campus forum allowing engineering students to post coding questions, share placement tips, upvote answers, and format markdown code snippets.',
    features: [
      'Thread creation with markdown syntax highlighting',
      'Upvote and downvote ranking algorithm',
      'Nested replies and category tags',
      'JWT user authentication and profile history',
    ],
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'Git'],
    githubRequired: true,
  },
  {
    title: 'Real-Time Collaborative Whiteboard Canvas',
    careerTitle: 'Full Stack Developer',
    requiredSkillNames: ['React.js', 'Node.js', 'REST API', 'Git'],
    difficulty: 'Advanced',
    estimatedHours: 50,
    projectType: 'Full Stack',
    description: 'Multi-user collaborative workspace featuring live drawing, shape tools, active user presence cursors, and canvas export.',
    features: [
      'Freehand drawing and geometric shapes on HTML5 Canvas',
      'Multi-user live presence indicators and cursor sync',
      'Room-based collaboration sessions',
      'Canvas state export to PNG and JSON',
    ],
    technologies: ['React.js', 'HTML5 Canvas', 'Node.js', 'REST API', 'Git'],
    githubRequired: true,
  },
  {
    title: 'Campus Placement & Job Application Portal',
    careerTitle: 'Full Stack Developer',
    requiredSkillNames: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'SQL', 'Git'],
    difficulty: 'Advanced',
    estimatedHours: 45,
    projectType: 'Full Stack',
    description: 'End-to-end recruitment management system connecting college placement cells, graduating students, and visiting corporate recruiters.',
    features: [
      'Role-based portals for students and company recruiters',
      'Resume link parsing and eligibility screening criteria',
      'Application status pipeline (Applied, Shortlisted, Selected)',
      'Placement drive scheduling and analytics overview',
    ],
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'SQL', 'Git'],
    githubRequired: true,
  },

  // Java Developer Projects
  {
    title: 'Bank Account & Transaction Management System',
    careerTitle: 'Java Developer',
    requiredSkillNames: ['Java', 'Problem Solving', 'Data Structures'],
    difficulty: 'Beginner',
    estimatedHours: 20,
    projectType: 'Java',
    description: 'Object-oriented Java application managing account balances, deposit/withdrawal validation, interest calculations, and transaction logs.',
    features: [
      'Encapsulation and inheritance across Savings and Current accounts',
      'Thread-safe transaction processing logic',
      'Transaction history ledger formatted as mini-statement',
      'Input validation and custom banking exception handling',
    ],
    technologies: ['Java', 'OOP', 'Data Structures'],
    githubRequired: true,
  },
  {
    title: 'University Student & Course Registration Portal',
    careerTitle: 'Java Developer',
    requiredSkillNames: ['Java', 'SQL', 'Data Structures', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 30,
    projectType: 'Java',
    description: 'Enterprise database application connecting Java with a relational SQL database to handle semester enrollment, prerequisites, and GPA calculation.',
    features: [
      'Relational schema design with normalized tables',
      'JDBC prepared statements preventing SQL injection',
      'Course prerequisite validation before enrollment',
      'Semester grade report generation with GPA formula',
    ],
    technologies: ['Java', 'JDBC', 'SQL', 'Git'],
    githubRequired: true,
  },
  {
    title: 'Enterprise Inventory & Automated Billing System',
    careerTitle: 'Java Developer',
    requiredSkillNames: ['Java', 'SQL', 'REST API', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 35,
    projectType: 'Java',
    description: 'Inventory management system tracking product stock levels, supplier orders, automated low-stock warnings, and GST tax invoices.',
    features: [
      'Stock tracking and automated re-order thresholds',
      'Invoice calculation engine with discount and tax rates',
      'Supplier relationship database and order history',
      'Modular RESTful API integration',
    ],
    technologies: ['Java', 'SQL', 'REST API', 'Git'],
    githubRequired: true,
  },
  {
    title: 'High-Throughput Concurrent Web Server in Java',
    careerTitle: 'Java Developer',
    requiredSkillNames: ['Java', 'Data Structures', 'Problem Solving'],
    difficulty: 'Advanced',
    estimatedHours: 45,
    projectType: 'Java',
    description: 'Build a low-level HTTP server from scratch using Java Sockets, thread pools (ExecutorService), and asynchronous I/O to handle concurrent requests.',
    features: [
      'Multi-threaded socket listener using worker thread pools',
      'HTTP/1.1 request parser and static HTML/CSS file server',
      'Connection keep-alive and chunked transfer support',
      'Benchmarking throughput and concurrency limits',
    ],
    technologies: ['Java', 'Sockets', 'Concurrency', 'Data Structures'],
    githubRequired: true,
  },

  // Python Developer Projects
  {
    title: 'Personal Expense & Budget Tracking Utility',
    careerTitle: 'Python Developer',
    requiredSkillNames: ['Python', 'Problem Solving'],
    difficulty: 'Beginner',
    estimatedHours: 15,
    projectType: 'Python',
    description: 'Command-line and GUI budgeting tool to record daily expenses, track monthly budgets, and visualize spending categories.',
    features: [
      'Expense logging with categories (Food, Travel, Bills)',
      'Budget threshold warnings and monthly savings goal tracking',
      'CSV file export and persistence',
      'Clean modular object-oriented Python structure',
    ],
    technologies: ['Python', 'File I/O', 'OOP'],
    githubRequired: true,
  },
  {
    title: 'Automated Web Scraper & Job Market Pipeline',
    careerTitle: 'Python Developer',
    requiredSkillNames: ['Python', 'REST API', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 25,
    projectType: 'Python',
    description: 'Automated data extraction pipeline that crawls tech job listings, extracts salaries and required skills, and outputs clean structured data.',
    features: [
      'Polite rate-limited HTTP scraping with error retries',
      'HTML parsing, salary regex extraction, and cleaning',
      'Relational SQLite database persistence',
      'Automated daily scheduled crawl execution',
    ],
    technologies: ['Python', 'BeautifulSoup / Requests', 'REST API', 'Git'],
    githubRequired: true,
  },
  {
    title: 'FastAPI Microservice with Relational Database',
    careerTitle: 'Python Developer',
    requiredSkillNames: ['Python', 'SQL', 'REST API', 'Git'],
    difficulty: 'Intermediate',
    estimatedHours: 30,
    projectType: 'Python',
    description: 'Modern asynchronous Python REST API built with FastAPI, Pydantic data schemas, SQLAlchemy ORM, and automated OpenAPI documentation.',
    features: [
      'Asynchronous endpoint handlers with high request throughput',
      'Pydantic request and response payload validation',
      'SQLAlchemy ORM integration with relational SQL queries',
      'Interactive Swagger UI testing documentation',
    ],
    technologies: ['Python', 'FastAPI', 'SQL', 'REST API', 'Git'],
    githubRequired: true,
  },

  // AI/ML Projects
  {
    title: 'Predictive House Price Regression Model',
    careerTitle: 'Machine Learning Engineer',
    requiredSkillNames: ['Python', 'NumPy', 'Pandas', 'Machine Learning'],
    difficulty: 'Beginner',
    estimatedHours: 25,
    projectType: 'AI/ML',
    description: 'End-to-end regression pipeline predicting residential property prices using exploratory data analysis, feature scaling, and linear models.',
    features: [
      'Exploratory data analysis with correlation heatmaps',
      'Missing data imputation and categorical one-hot encoding',
      'Linear Regression and Ridge/Lasso regularization comparison',
      'Model evaluation using RMSE, MAE, and R² scores',
    ],
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-learn', 'Machine Learning'],
    githubRequired: true,
  },
  {
    title: 'Student Academic Performance & Placement Predictor',
    careerTitle: 'Machine Learning Engineer',
    requiredSkillNames: ['Python', 'Pandas', 'Scikit-learn', 'Machine Learning'],
    difficulty: 'Intermediate',
    estimatedHours: 35,
    projectType: 'AI/ML',
    description: 'Supervised classification model analyzing mock test scores, GPA, and attendance to predict campus placement likelihood.',
    features: [
      'Feature engineering and normalization on student metrics',
      'Comparison of Logistic Regression, Decision Trees, and Random Forest',
      'Hyperparameter tuning using GridSearchCV cross-validation',
      'Model interpretability and feature importance ranking',
    ],
    technologies: ['Python', 'Pandas', 'Scikit-learn', 'Machine Learning'],
    githubRequired: true,
  },
  {
    title: 'Content-Based Movie Recommendation Engine',
    careerTitle: 'Machine Learning Engineer',
    requiredSkillNames: ['Python', 'NumPy', 'Pandas', 'Scikit-learn'],
    difficulty: 'Intermediate',
    estimatedHours: 30,
    projectType: 'AI/ML',
    description: 'Vector-based recommendation engine that computes cosine similarity across movie genres, cast metadata, and plot synopses to recommend similar titles.',
    features: [
      'Text tokenization and TF-IDF feature matrix calculation',
      'Cosine similarity score computation across catalog items',
      'Top-N nearest neighbor recommendation query function',
      'Clean interactive CLI and demo interface',
    ],
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-learn'],
    githubRequired: true,
  },
];

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB for seeding at: ${mongoUri}`);

    // Upsert Skills to preserve existing ObjectIds
    const skillMap = new Map();
    for (const s of rawSkills) {
      const updatedSkill = await Skill.findOneAndUpdate(
        { name: s.name },
        { $set: s },
        { upsert: true, new: true }
      );
      skillMap.set(updatedSkill.name, updatedSkill._id);
    }
    console.log(`✅ Successfully synced ${skillMap.size} Technical Skills.`);

    // Upsert Careers with mapped Skill ObjectIds
    const careerMap = new Map();
    for (const career of rawCareers) {
      const resolvedSkillIds = career.requiredSkillNames
        .map(name => skillMap.get(name))
        .filter(Boolean);

      const { requiredSkillNames, ...rest } = career;
      const updatedCareer = await Career.findOneAndUpdate(
        { title: career.title },
        { $set: { ...rest, requiredSkills: resolvedSkillIds } },
        { upsert: true, new: true }
      );
      careerMap.set(updatedCareer.title, updatedCareer._id);
    }
    console.log(`✅ Successfully synced ${careerMap.size} Career tracks.`);

    // Refresh Assessment Questions
    await AssessmentQuestion.deleteMany();
    const questionsToInsert = rawQuestions
      .map(q => {
        const careerId = careerMap.get(q.careerTitle);
        const skillId = skillMap.get(q.skillName);

        if (!careerId || !skillId) {
          console.warn(`⚠️ Skipping question "${q.question}" - unresolved career or skill`);
          return null;
        }

        return {
          question: q.question,
          career: careerId,
          skill: skillId,
          options: q.options,
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty,
          explanation: q.explanation,
        };
      })
      .filter(Boolean);

    const insertedQuestions = await AssessmentQuestion.insertMany(questionsToInsert);
    console.log(`✅ Successfully seeded ${insertedQuestions.length} Assessment Questions.`);

    // Refresh Learning Topics
    await LearningTopic.deleteMany();
    const topicsToInsert = rawTopics
      .map(t => {
        const skillId = skillMap.get(t.skillName);
        if (!skillId) {
          console.warn(`⚠️ Skipping topic "${t.title}" - unresolved skill (${t.skillName})`);
          return null;
        }
        return {
          title: t.title,
          skill: skillId,
          description: t.description,
          level: t.level,
          order: t.order,
          estimatedHours: t.estimatedHours,
          resources: t.resources,
        };
      })
      .filter(Boolean);

    const insertedTopics = await LearningTopic.insertMany(topicsToInsert);
    console.log(`✅ Successfully seeded ${insertedTopics.length} Learning Topics across skills.`);

    // Refresh Capstone Projects
    await Project.deleteMany();
    const projectsToInsert = rawProjects
      .map(p => {
        const careerId = careerMap.get(p.careerTitle);
        const resolvedSkillIds = p.requiredSkillNames
          .map(name => skillMap.get(name))
          .filter(Boolean);

        if (!careerId) {
          console.warn(`⚠️ Skipping project "${p.title}" - unresolved career (${p.careerTitle})`);
          return null;
        }

        return {
          title: p.title,
          description: p.description,
          career: careerId,
          skills: resolvedSkillIds,
          difficulty: p.difficulty,
          estimatedHours: p.estimatedHours,
          projectType: p.projectType,
          features: p.features,
          technologies: p.technologies,
          githubRequired: p.githubRequired,
          status: 'Active',
        };
      })
      .filter(Boolean);

    const insertedProjects = await Project.insertMany(projectsToInsert);
    console.log(`✅ Successfully seeded ${insertedProjects.length} Capstone Projects across career tracks.`);

    // 6. Refresh Internship & Job Opportunities
    await Opportunity.deleteMany();

    const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const pastDate = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const rawOpportunities = [
      // 1. Frontend Developer Opportunities
      {
        title: 'Frontend Engineering Intern',
        company: 'NovaTech Web Systems (Demo)',
        description: 'Join our UI product team to build responsive, accessible web dashboards using React.js and Tailwind CSS. You will collaborate with UX designers and consume backend REST APIs.',
        type: 'Internship',
        careerTitle: 'Frontend Developer',
        requiredSkillNames: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
        location: 'Bengaluru, India',
        mode: 'Remote',
        eligibility: 'B.Tech / BCA / MCA / B.Sc graduating 2025, 2026, or 2027',
        stipend: '₹25,000 / month',
        salary: '₹5.5 - 8.5 LPA (Pre-Placement Offer)',
        applicationUrl: 'https://careers.example.com/novatech/frontend-intern',
        deadline: futureDate(30),
        source: 'SkillBridge Partner Network (Demo)',
        technologies: ['React.js', 'JavaScript', 'Tailwind CSS', 'Vite', 'Git'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Junior React & UI Developer',
        company: 'PixelCraft Digital Labs (Demo)',
        description: 'Seeking a passionate junior web developer to build modern component libraries, implement micro-interactions, and optimize client-side bundle size.',
        type: 'Full Time Job',
        careerTitle: 'Frontend Developer',
        requiredSkillNames: ['React.js', 'JavaScript', 'REST API', 'Git'],
        location: 'Hyderabad, India',
        mode: 'Hybrid',
        eligibility: 'B.Tech CSE/IT or equivalent degree (2024, 2025, or 2026 batch)',
        stipend: '',
        salary: '₹6.5 - 9.5 LPA',
        applicationUrl: 'https://careers.example.com/pixelcraft/junior-react',
        deadline: futureDate(45),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['React.js', 'ES6 JavaScript', 'REST APIs', 'Tailwind CSS', 'Git'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 2. Backend Developer Opportunities
      {
        title: 'Node.js Backend Developer Intern',
        company: 'Apex Cloud Services (Demo)',
        description: 'Work alongside senior infrastructure engineers to build high-throughput microservice APIs in Node.js and Express with MongoDB indexing.',
        type: 'Internship',
        careerTitle: 'Backend Developer',
        requiredSkillNames: ['Node.js', 'Express.js', 'MongoDB', 'REST API', 'Git'],
        location: 'Pune, India',
        mode: 'Remote',
        eligibility: 'Final or pre-final year engineering students with strong backend interest',
        stipend: '₹30,000 / month',
        salary: '₹7 - 10 LPA (PPO Available)',
        applicationUrl: 'https://careers.example.com/apex/backend-intern',
        deadline: futureDate(25),
        source: 'SkillBridge Placement Cell (Demo)',
        technologies: ['Node.js', 'Express.js', 'MongoDB', 'Postman', 'Git'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Graduate Backend Engineer',
        company: 'Serverless Scale Labs (Demo)',
        description: 'Develop resilient RESTful web services, transactional database schemas, and caching layers for enterprise scale applications.',
        type: 'Full Time Job',
        careerTitle: 'Backend Developer',
        requiredSkillNames: ['Node.js', 'Express.js', 'SQL', 'MongoDB', 'REST API'],
        location: 'Bengaluru, India',
        mode: 'Onsite',
        eligibility: 'B.Tech / MCA graduates with strong foundation in database architecture and APIs',
        stipend: '',
        salary: '₹7.5 - 11 LPA',
        applicationUrl: 'https://careers.example.com/serverless/graduate-backend',
        deadline: futureDate(50),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Node.js', 'Express.js', 'MySQL', 'MongoDB', 'REST APIs'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 3. Full Stack Developer Opportunities
      {
        title: 'MERN Stack Developer Intern',
        company: 'CodeSphere Innovations (Demo)',
        description: 'Design and deliver end-to-end web features connecting React frontend user journeys with Express and MongoDB server-side business logic.',
        type: 'Internship',
        careerTitle: 'Full Stack Developer',
        requiredSkillNames: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript'],
        location: 'Gurugram, India',
        mode: 'Hybrid',
        eligibility: 'Passionate full-stack students with at least 1 deployed portfolio project',
        stipend: '₹32,000 / month',
        salary: '₹8 - 12 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/codesphere/mern-intern',
        deadline: futureDate(20),
        source: 'SkillBridge Partner Network (Demo)',
        technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Associate Full Stack Software Engineer',
        company: 'Nexus Enterprise Solutions (Demo)',
        description: 'Full stack development role delivering customer-facing portals and scalable cloud services using modern web technology stacks.',
        type: 'Full Time Job',
        careerTitle: 'Full Stack Developer',
        requiredSkillNames: ['React.js', 'Node.js', 'MongoDB', 'SQL', 'Git', 'REST API'],
        location: 'Hyderabad, India',
        mode: 'Hybrid',
        eligibility: 'B.Tech / MCA fresh graduates (2024, 2025, 2026 batch)',
        stipend: '',
        salary: '₹8.5 - 13 LPA',
        applicationUrl: 'https://careers.example.com/nexus/associate-fullstack',
        deadline: futureDate(60),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['React.js', 'Node.js', 'SQL', 'MongoDB', 'Docker', 'Git'],
        experienceLevel: 'Entry Level',
        status: 'Active',
      },

      // 4. Java Developer Opportunities
      {
        title: 'Java Backend Software Intern',
        company: 'FinCore Financial Technologies (Demo)',
        description: 'Build robust, thread-safe financial transaction engines and data processing services using core Java and relational databases.',
        type: 'Internship',
        careerTitle: 'Java Developer',
        requiredSkillNames: ['Java', 'SQL', 'Data Structures', 'Git'],
        location: 'Mumbai, India',
        mode: 'Onsite',
        eligibility: 'B.Tech CSE/IT with strong object-oriented programming concepts',
        stipend: '₹28,000 / month',
        salary: '₹7 - 10 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/fincore/java-intern',
        deadline: futureDate(35),
        source: 'SkillBridge Placement Cell (Demo)',
        technologies: ['Java', 'MySQL', 'Data Structures', 'Git', 'JUnit'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Junior Enterprise Java Engineer',
        company: 'SecureBank Core Systems (Demo)',
        description: 'Participate in the architecture and maintenance of distributed banking microservices with strict ACID compliance and high concurrency.',
        type: 'Full Time Job',
        careerTitle: 'Java Developer',
        requiredSkillNames: ['Java', 'SQL', 'Data Structures', 'REST API', 'Git'],
        location: 'Bengaluru, India',
        mode: 'Hybrid',
        eligibility: 'B.Tech / B.E. graduates with exceptional Java and DSA proficiency',
        stipend: '',
        salary: '₹8 - 11.5 LPA',
        applicationUrl: 'https://careers.example.com/securebank/junior-java',
        deadline: futureDate(40),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Java', 'Spring Boot', 'SQL', 'Data Structures', 'Git'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 5. Python Developer Opportunities
      {
        title: 'Python Software Development Intern',
        company: 'PyPulse Automation Labs (Demo)',
        description: 'Develop clean Python backends, background task runners, and automated data processing scripts using modern web frameworks.',
        type: 'Internship',
        careerTitle: 'Python Developer',
        requiredSkillNames: ['Python', 'SQL', 'REST API', 'Problem Solving'],
        location: 'Remote',
        mode: 'Remote',
        eligibility: 'Pre-final or final year students proficient in Python scripting and data structures',
        stipend: '₹25,000 / month',
        salary: '₹6 - 9 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/pypulse/python-intern',
        deadline: futureDate(28),
        source: 'SkillBridge Partner Network (Demo)',
        technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Git'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Junior Python Engineer',
        company: 'DataStream Logistics (Demo)',
        description: 'Design algorithmic data processing pipelines and API integrations supporting real-time supply chain management.',
        type: 'Full Time Job',
        careerTitle: 'Python Developer',
        requiredSkillNames: ['Python', 'SQL', 'REST API', 'Git', 'Problem Solving'],
        location: 'Chennai, India',
        mode: 'Onsite',
        eligibility: 'Fresh engineering graduates with hands-on Python project experience',
        stipend: '',
        salary: '₹6.5 - 10 LPA',
        applicationUrl: 'https://careers.example.com/datastream/junior-python',
        deadline: futureDate(45),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Python', 'Django', 'SQL', 'REST APIs', 'Git'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 6. Data Analyst Opportunities
      {
        title: 'Business Intelligence & Data Analyst Intern',
        company: 'InsightMetrics BI Labs (Demo)',
        description: 'Extract business insights from operational relational databases, write complex SQL aggregations, and build interactive dashboards.',
        type: 'Internship',
        careerTitle: 'Data Analyst',
        requiredSkillNames: ['SQL', 'Python', 'Pandas', 'NumPy', 'Problem Solving'],
        location: 'Remote',
        mode: 'Remote',
        eligibility: 'Students with analytical mindset, strong SQL queries, and Python data analysis skills',
        stipend: '₹24,000 / month',
        salary: '₹5.5 - 8.5 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/insightmetrics/analyst-intern',
        deadline: futureDate(30),
        source: 'SkillBridge Placement Cell (Demo)',
        technologies: ['SQL', 'Python', 'Pandas', 'NumPy', 'PowerBI'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Junior Commercial Data Analyst',
        company: 'Alpha Retail Analytics (Demo)',
        description: 'Collaborate with marketing and product leads to identify revenue optimization opportunities through statistical data analysis.',
        type: 'Full Time Job',
        careerTitle: 'Data Analyst',
        requiredSkillNames: ['SQL', 'Python', 'Pandas', 'Problem Solving'],
        location: 'Bengaluru, India',
        mode: 'Hybrid',
        eligibility: 'Degree in Engineering, Math, Statistics, or Computer Applications',
        stipend: '',
        salary: '₹6 - 9 LPA',
        applicationUrl: 'https://careers.example.com/alpharetail/junior-analyst',
        deadline: futureDate(50),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['SQL', 'Python', 'Pandas', 'Data Visualization', 'Excel'],
        experienceLevel: 'Entry Level',
        status: 'Active',
      },

      // 7. Machine Learning Engineer Opportunities
      {
        title: 'Machine Learning Research Intern',
        company: 'Cognitive AI Research Labs (Demo)',
        description: 'Implement predictive modeling pipelines, train classification and regression algorithms, and evaluate model validation metrics.',
        type: 'Internship',
        careerTitle: 'Machine Learning Engineer',
        requiredSkillNames: ['Python', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn'],
        location: 'Bengaluru, India',
        mode: 'Hybrid',
        eligibility: 'B.Tech CSE/AIML or M.Tech students with foundational machine learning knowledge',
        stipend: '₹35,000 / month',
        salary: '₹9 - 14 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/cognitiveai/ml-intern',
        deadline: futureDate(25),
        source: 'SkillBridge Placement Cell (Demo)',
        technologies: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Machine Learning'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Junior ML Operations & Data Engineer',
        company: 'Visionary Intelligence Systems (Demo)',
        description: 'Deploy trained ML models into production environments, build automated retraining pipelines, and monitor model latency.',
        type: 'Full Time Job',
        careerTitle: 'Machine Learning Engineer',
        requiredSkillNames: ['Python', 'Machine Learning', 'Git', 'NumPy', 'Scikit-learn'],
        location: 'Hyderabad, India',
        mode: 'Onsite',
        eligibility: 'Fresh graduates with proven machine learning and pipeline projects',
        stipend: '',
        salary: '₹9.5 - 15 LPA',
        applicationUrl: 'https://careers.example.com/visionary/junior-mloops',
        deadline: futureDate(55),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Python', 'Machine Learning', 'FastAPI', 'Docker', 'Git'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 8. AI Engineer Opportunities
      {
        title: 'Generative AI & LLM Intern',
        company: 'Synthetix Cognitive Intelligence (Demo)',
        description: 'Explore retrieval augmented generation (RAG) pipelines, vector database embeddings, and cognitive assistant interfaces.',
        type: 'Internship',
        careerTitle: 'AI Engineer',
        requiredSkillNames: ['Python', 'Machine Learning', 'Problem Solving', 'Git'],
        location: 'Remote',
        mode: 'Remote',
        eligibility: 'Students interested in deep learning and modern AI agents',
        stipend: '₹40,000 / month',
        salary: '₹10 - 16 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/synthetix/ai-intern',
        deadline: futureDate(35),
        source: 'SkillBridge Partner Network (Demo)',
        technologies: ['Python', 'LangChain', 'Vector DBs', 'Machine Learning', 'Git'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Junior AI Software Engineer',
        company: 'NeuroFlow Adaptive Systems (Demo)',
        description: 'Integrate artificial intelligence models and conversational agents into web enterprise platforms.',
        type: 'Full Time Job',
        careerTitle: 'AI Engineer',
        requiredSkillNames: ['Python', 'Machine Learning', 'REST API', 'Git'],
        location: 'Bengaluru, India',
        mode: 'Hybrid',
        eligibility: 'B.Tech / M.Tech in CSE / AIML with strong Python and API development skills',
        stipend: '',
        salary: '₹10 - 15.5 LPA',
        applicationUrl: 'https://careers.example.com/neuroflow/junior-ai',
        deadline: futureDate(60),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Python', 'Machine Learning', 'REST APIs', 'FastAPI', 'Git'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 9. Cybersecurity Analyst Opportunities
      {
        title: 'Security Operations & Threat Analyst Intern',
        company: 'CyberGuard Defense Systems (Demo)',
        description: 'Assist in vulnerability assessments, security log analysis, and incident triage for cloud infrastructure.',
        type: 'Internship',
        careerTitle: 'Cybersecurity Analyst',
        requiredSkillNames: ['Python', 'Problem Solving', 'Git'],
        location: 'Remote',
        mode: 'Remote',
        eligibility: 'Engineering students passionate about network security and ethical hacking',
        stipend: '₹26,000 / month',
        salary: '₹6.5 - 10 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/cyberguard/security-intern',
        deadline: futureDate(30),
        source: 'SkillBridge Placement Cell (Demo)',
        technologies: ['Python', 'Wireshark', 'Linux', 'Network Protocols', 'Git'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Associate Security Analyst',
        company: 'Fortress Threat Intelligence (Demo)',
        description: 'Monitor automated intrusion detection systems, audit security compliance, and script defensive automation tools.',
        type: 'Full Time Job',
        careerTitle: 'Cybersecurity Analyst',
        requiredSkillNames: ['Python', 'Problem Solving', 'Git'],
        location: 'Noida, India',
        mode: 'Onsite',
        eligibility: 'B.Tech / BCA freshers with certifications or projects in cybersecurity',
        stipend: '',
        salary: '₹7 - 11 LPA',
        applicationUrl: 'https://careers.example.com/fortress/associate-security',
        deadline: futureDate(45),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Python', 'SIEM', 'Vulnerability Scanning', 'Linux', 'Git'],
        experienceLevel: 'Entry Level',
        status: 'Active',
      },

      // 10. Cloud Engineer Opportunities
      {
        title: 'Cloud Infrastructure & DevOps Intern',
        company: 'SkyNet Cloud Infrastructure (Demo)',
        description: 'Gain hands-on experience building automated CI/CD deployment pipelines, containerizing web services, and managing cloud environments.',
        type: 'Internship',
        careerTitle: 'DevOps / Cloud Engineer',
        requiredSkillNames: ['Git', 'Problem Solving', 'REST API'],
        location: 'Remote',
        mode: 'Remote',
        eligibility: 'Engineering students interested in cloud computing and DevOps automation',
        stipend: '₹28,000 / month',
        salary: '₹7.5 - 12 LPA (PPO)',
        applicationUrl: 'https://careers.example.com/skynet/cloud-intern',
        deadline: futureDate(35),
        source: 'SkillBridge Partner Network (Demo)',
        technologies: ['Docker', 'AWS', 'CI/CD', 'Git', 'Linux'],
        experienceLevel: 'Intern',
        status: 'Active',
      },
      {
        title: 'Associate Cloud & Reliability Engineer',
        company: 'Terraform Cloud Works (Demo)',
        description: 'Deploy, monitor, and scale distributed cloud services with high uptime and automated recovery.',
        type: 'Full Time Job',
        careerTitle: 'DevOps / Cloud Engineer',
        requiredSkillNames: ['Git', 'REST API', 'Problem Solving', 'Python'],
        location: 'Pune, India',
        mode: 'Hybrid',
        eligibility: 'Fresh graduates with Linux and cloud infrastructure fundamentals',
        stipend: '',
        salary: '₹8 - 12.5 LPA',
        applicationUrl: 'https://careers.example.com/terraform/associate-cloud',
        deadline: futureDate(50),
        source: 'SkillBridge Placement Drive (Demo)',
        technologies: ['Docker', 'Kubernetes', 'AWS', 'Python', 'Git'],
        experienceLevel: 'Fresher',
        status: 'Active',
      },

      // 11. Sample Expired / Closed Opportunity for testing deadline handling
      {
        title: 'Legacy Web Developer Intern (Closed)',
        company: 'RetroTech Enterprises (Demo)',
        description: 'Past placement drive for testing expired deadline handling.',
        type: 'Internship',
        careerTitle: 'Frontend Developer',
        requiredSkillNames: ['HTML', 'CSS'],
        location: 'Remote',
        mode: 'Remote',
        eligibility: 'Graduated batch',
        stipend: '₹15,000 / month',
        salary: '',
        applicationUrl: 'https://careers.example.com/retrotech/closed',
        deadline: pastDate(15), // Expired 15 days ago
        source: 'Archived Placement Drive (Demo)',
        technologies: ['HTML', 'CSS'],
        experienceLevel: 'Intern',
        status: 'Closed',
      },
    ];

    const opportunitiesToInsert = rawOpportunities
      .map(o => {
        const careerId = careerMap.get(o.careerTitle);
        const resolvedSkillIds = o.requiredSkillNames
          .map(name => skillMap.get(name))
          .filter(Boolean);

        if (!careerId) {
          console.warn(`⚠️ Skipping opportunity "${o.title}" - unresolved career (${o.careerTitle})`);
          return null;
        }

        return {
          title: o.title,
          company: o.company,
          description: o.description,
          type: o.type,
          career: careerId,
          skills: resolvedSkillIds,
          location: o.location,
          mode: o.mode,
          eligibility: o.eligibility,
          stipend: o.stipend,
          salary: o.salary,
          applicationUrl: o.applicationUrl,
          deadline: o.deadline,
          source: o.source,
          technologies: o.technologies,
          experienceLevel: o.experienceLevel,
          status: o.status,
        };
      })
      .filter(Boolean);

    const insertedOpps = await Opportunity.insertMany(opportunitiesToInsert);
    console.log(`✅ Successfully seeded ${insertedOpps.length} Internship & Job Opportunities across career tracks.`);

    console.log('🌱 Seed process complete!');
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedData();


