export const studentSkills = [
  { id: "html", name: "HTML5", category: "Frontend", level: "Strong", score: 95, status: "mastered" },
  { id: "css", name: "CSS3 / Tailwind", category: "Frontend", level: "Strong", score: 90, status: "mastered" },
  { id: "js", name: "JavaScript (ES6+)", category: "Frontend", level: "Good", score: 85, status: "proficient" },
  { id: "git", name: "Git & GitHub", category: "DevOps", level: "Good", score: 80, status: "proficient" },
  { id: "react", name: "React.js", category: "Frontend", level: "Intermediate", score: 70, status: "in-progress" },
  { id: "apis", name: "REST APIs", category: "Full Stack", level: "Beginner", score: 45, status: "gap" },
  { id: "ts", name: "TypeScript", category: "Frontend", level: "Beginner", score: 35, status: "gap" },
  { id: "testing", name: "Unit & E2E Testing", category: "Quality Assurance", level: "Beginner", score: 25, status: "gap" },
];

export const skillGaps = [
  {
    skill: "TypeScript",
    requiredLevel: "Intermediate / 75%",
    currentLevel: "Beginner / 35%",
    gap: "40% deficit",
    priority: "High",
    recommendation: "Complete TypeScript fundamentals and convert a React project from JS to TS."
  },
  {
    skill: "Testing (Jest / Vitest)",
    requiredLevel: "Intermediate / 70%",
    currentLevel: "Beginner / 25%",
    gap: "45% deficit",
    priority: "High",
    recommendation: "Practice unit testing component rendering and user event handlers."
  },
  {
    skill: "REST API Integration & State",
    requiredLevel: "Proficient / 80%",
    currentLevel: "Beginner / 45%",
    gap: "35% deficit",
    priority: "Medium",
    recommendation: "Implement async data fetching with React Query or standard fetch with loading/error boundaries."
  }
];

export const roadmapTopics = [
  {
    id: "step-1",
    phase: "Phase 1: Web Fundamentals",
    status: "Completed",
    progress: 100,
    items: [
      { name: "Semantic HTML5 Elements & Forms", done: true },
      { name: "CSS Flexbox, Grid & Responsive Media Queries", done: true },
      { name: "Modern JavaScript (Arrow functions, Destructuring, Promises)", done: true },
    ]
  },
  {
    id: "step-2",
    phase: "Phase 2: Core React Architecture",
    status: "In Progress",
    progress: 70,
    items: [
      { name: "Component Hierarchy & Props Flow", done: true },
      { name: "State Hooks (useState, useEffect, useRef)", done: true },
      { name: "Client-Side Routing with React Router", done: true },
      { name: "Custom Hooks & Reusable Form Handlers", done: false },
    ]
  },
  {
    id: "step-3",
    phase: "Phase 3: API Integration & Global State",
    status: "Upcoming",
    progress: 30,
    items: [
      { name: "Async REST API Fetching & Error Boundaries", done: false },
      { name: "Authentication State with JWT & LocalStorage", done: false },
      { name: "Optimistic UI Updates & Loading Skeletons", done: false },
    ]
  },
  {
    id: "step-4",
    phase: "Phase 4: Modern Tooling & Type Safety",
    status: "Upcoming",
    progress: 15,
    items: [
      { name: "TypeScript Generics & React Component Typing", done: false },
      { name: "Unit Testing with Vitest & React Testing Library", done: false },
      { name: "Production Bundling & Performance Profiling", done: false },
    ]
  },
  {
    id: "step-5",
    phase: "Phase 5: Placement & Capstone Readiness",
    status: "Upcoming",
    progress: 0,
    items: [
      { name: "End-to-End Portfolio Project Deployment", done: false },
      { name: "Frontend System Design & Mock Tech Interview Prep", done: false },
      { name: "ATS-Optimized Resume Fine-Tuning", done: false },
    ]
  }
];
