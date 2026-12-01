import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Career from '../models/Career.js';
import Skill from '../models/Skill.js';
import AssessmentQuestion from '../models/AssessmentQuestion.js';

dotenv.config();

const newQuestions = [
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
  },

  // ===================== DATA ANALYST QUESTIONS =====================
  {
    careerTitle: 'Data Analyst',
    skillName: 'SQL',
    question: 'In SQL data analysis, what is the difference between UNION and UNION ALL?',
    options: [
      'UNION removes duplicate rows between result sets, while UNION ALL retains all rows including duplicates',
      'UNION only works on numeric columns, while UNION ALL works on strings',
      'UNION sorts by primary key, while UNION ALL sorts by foreign key',
      'UNION creates a new physical table on disk, while UNION ALL is temporary'
    ],
    correctAnswer: 'UNION removes duplicate rows between result sets, while UNION ALL retains all rows including duplicates',
    difficulty: 'Easy',
    explanation: 'UNION runs a distinct operation to remove duplicate rows, whereas UNION ALL is faster because it simply concatenates both result sets.'
  },
  {
    careerTitle: 'Data Analyst',
    skillName: 'Pandas',
    question: 'In Python Pandas, which method is best used to identify and handle missing (NaN/null) values across a DataFrame?',
    options: [
      'df.isna().sum() to inspect counts and df.fillna() or df.dropna() to impute or drop',
      'df.delete_nulls() and df.replace_empty()',
      'df.to_clean()',
      'df.filter_nan()'
    ],
    correctAnswer: 'df.isna().sum() to inspect counts and df.fillna() or df.dropna() to impute or drop',
    difficulty: 'Easy',
    explanation: 'df.isna().sum() provides column-wise null tallies, and df.fillna() / df.dropna() provide standard strategies to impute or remove missing entries.'
  },

  // ===================== AI / ML ENGINEER QUESTIONS =====================
  {
    careerTitle: 'AI Engineer',
    skillName: 'Machine Learning',
    question: 'What is overfitting in machine learning models and how is it typically detected?',
    options: [
      'The model memorizes noise in training data, performing excellently on training data but poorly on unseen test/validation data',
      'The model fails to learn basic patterns on both training and test data',
      'The model has too few parameters to represent the target function',
      'The learning rate is too high, causing gradient explosion'
    ],
    correctAnswer: 'The model memorizes noise in training data, performing excellently on training data but poorly on unseen test/validation data',
    difficulty: 'Easy',
    explanation: 'Overfitting happens when a model has high variance, memorizing training features including noise, leading to high training accuracy but low generalization on test data.'
  },
  {
    careerTitle: 'Machine Learning Engineer',
    skillName: 'Machine Learning',
    question: 'In classification tasks with highly imbalanced class distributions (e.g. 99% negative, 1% positive), why is Accuracy a misleading performance metric?',
    options: [
      'A naive model predicting the majority class always achieves 99% accuracy while having 0% Recall on the critical minority class',
      'Accuracy cannot be calculated on binary labels',
      'Accuracy only applies to continuous linear regression problems',
      'Accuracy automatically divides by zero when class sizes are unequal'
    ],
    correctAnswer: 'A naive model predicting the majority class always achieves 99% accuracy while having 0% Recall on the critical minority class',
    difficulty: 'Medium',
    explanation: 'In imbalanced datasets, Accuracy masks total failure on the minority class. Precision, Recall, F1-Score, and ROC-AUC provide much more informative evaluations.'
  },

  // ===================== DEVOPS / CLOUD ENGINEER QUESTIONS =====================
  {
    careerTitle: 'DevOps / Cloud Engineer',
    skillName: 'Git',
    question: 'What is the purpose of Git tags in continuous integration and deployment (CI/CD) release pipelines?',
    options: [
      'To mark specific commit points as semantic release versions (e.g. v1.0.0) that trigger automated production builds and deployments',
      'To rename author names on older commits',
      'To compress large binary files in repository history',
      'To lock branches so no developer can view the code'
    ],
    correctAnswer: 'To mark specific commit points as semantic release versions (e.g. v1.0.0) that trigger automated production builds and deployments',
    difficulty: 'Easy',
    explanation: 'Git tags provide permanent immutable references to specific milestones/releases, commonly monitored by CI/CD systems like GitHub Actions to trigger deployment workflows.'
  },

  // ===================== CYBERSECURITY ANALYST QUESTIONS =====================
  {
    careerTitle: 'Cybersecurity Analyst',
    skillName: 'REST API',
    question: 'How do SQL Injection and NoSQL Injection attacks exploit backend API endpoints, and what is the primary mitigation?',
    options: [
      'Attacker injects malicious database query commands via unsanitized input; mitigated by parameterized queries / prepared statements and Mongoose schema sanitization',
      'Attacker sends too many HTTP GET requests; mitigated by increasing server RAM',
      'Attacker steals SSL certificates; mitigated by using HTTP instead of HTTPS',
      'Attacker alters DNS records; mitigated by clearing browser cache'
    ],
    correctAnswer: 'Attacker injects malicious database query commands via unsanitized input; mitigated by parameterized queries / prepared statements and Mongoose schema sanitization',
    difficulty: 'Medium',
    explanation: 'Input injection occurs when untrusted user input is directly concatenated into database query strings. Prepared statements and schema typing separate data from execution code.'
  },

  // ===================== MOBILE APP DEVELOPER QUESTIONS =====================
  {
    careerTitle: 'Mobile App Developer',
    skillName: 'JavaScript',
    question: 'In hybrid mobile app frameworks like React Native, how does the bridge or JSI (JavaScript Interface) communicate between JavaScript code and native Android/iOS platform APIs?',
    options: [
      'It serializes asynchronous messages or uses direct C++ host objects to invoke native OS UI modules and hardware sensors',
      'It compiles all JavaScript directly into ARM assembly during runtime without any operating system interaction',
      'It converts mobile apps into plain desktop websites inside an invisible iframe',
      'It requires rewriting every screen in Swift and Kotlin manually before each launch'
    ],
    correctAnswer: 'It serializes asynchronous messages or uses direct C++ host objects to invoke native OS UI modules and hardware sensors',
    difficulty: 'Medium',
    explanation: 'React Native uses the JavaScript engine (Hermes/JSC) and modern JSI bindings to invoke native platform APIs (camera, geolocation, native view hierarchies) directly.'
  }
];

async function seedNewQuestions() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    const careers = await Career.find();
    const skills = await Skill.find();

    const careerMap = new Map();
    careers.forEach(c => careerMap.set(c.title, c._id));

    const skillMap = new Map();
    skills.forEach(s => skillMap.set(s.name, s._id));

    console.log(`Found ${careers.length} careers and ${skills.length} skills in database.`);

    const questionsToInsert = [];

    for (const q of newQuestions) {
      const careerId = careerMap.get(q.careerTitle);
      const skillId = skillMap.get(q.skillName);

      if (!careerId) {
        console.warn(`Career not found: "${q.careerTitle}"`);
        continue;
      }
      if (!skillId) {
        console.warn(`Skill not found: "${q.skillName}"`);
        continue;
      }

      // Check if question already exists to prevent duplication
      const exists = await AssessmentQuestion.findOne({ question: q.question });
      if (!exists) {
        questionsToInsert.push({
          question: q.question,
          career: careerId,
          skill: skillId,
          options: q.options,
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty,
          explanation: q.explanation,
        });
      }
    }

    if (questionsToInsert.length > 0) {
      const inserted = await AssessmentQuestion.insertMany(questionsToInsert);
      console.log(`✅ Successfully inserted ${inserted.length} career diagnostic assessment questions!`);
    } else {
      console.log('All questions already exist in database.');
    }

    // Verify questions count per career
    console.log('\n--- Updated Questions Count per Career ---');
    for (const c of careers) {
      const count = await AssessmentQuestion.countDocuments({ career: c._id });
      console.log(`${c.title}: ${count} questions`);
    }

    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedNewQuestions();
