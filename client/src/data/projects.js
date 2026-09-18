export const projects = [
  {
    id: "portfolio-website",
    title: "Personal Portfolio & Showcase",
    difficulty: "Beginner",
    category: "Frontend",
    description: "Design and build a responsive personal developer portfolio featuring project showcases, skill badges, and contact forms.",
    skills: ["HTML5", "CSS3 / Tailwind", "JavaScript", "Responsive Design"],
    estimatedHours: "15-20 hrs",
    deliverables: [
      "Mobile-first responsive layout with dark/light mode toggle",
      "Interactive project gallery with live demo links",
      "Validating contact form with accessible feedback"
    ],
    githubRepoMock: "alex-sharma/portfolio-site"
  },
  {
    id: "ecommerce-store",
    title: "E-Commerce Storefront with Cart",
    difficulty: "Intermediate",
    category: "Full Stack",
    description: "Full-featured shopping application featuring product filters, dynamic category navigation, persistent cart, and checkout flow.",
    skills: ["React.js", "REST APIs", "Context API / State Management", "Tailwind CSS"],
    estimatedHours: "35-45 hrs",
    deliverables: [
      "Dynamic product search with debounced typing",
      "Client-side cart state with localStorage persistence",
      "Mock checkout flow with order summary calculation"
    ],
    githubRepoMock: "alex-sharma/react-storefront"
  },
  {
    id: "realtime-collab",
    title: "Real-Time Collaboration & Whiteboard",
    difficulty: "Advanced",
    category: "Full Stack & WebSockets",
    description: "A multi-user real-time collaborative workspace featuring live document editing, presence indicators, and instant synchronization.",
    skills: ["React.js", "Node.js", "WebSockets / Socket.io", "TypeScript", "Redis Basics"],
    estimatedHours: "55-70 hrs",
    deliverables: [
      "Bi-directional live updates across multiple connected browser clients",
      "Active room user list with custom color presence cursors",
      "Optimistic synchronization and conflict handling"
    ],
    githubRepoMock: "alex-sharma/realtime-canvas"
  },
  {
    id: "dev-community-feed",
    title: "Student Tech Community Forum",
    difficulty: "Intermediate",
    category: "Full Stack",
    description: "Discussion platform allowing students to post coding questions, upvote answers, format markdown code blocks, and tag topics.",
    skills: ["React", "Express.js", "MongoDB", "Markdown Parser", "JWT Auth"],
    estimatedHours: "40-50 hrs",
    deliverables: [
      "Thread creation with markdown syntax highlighting",
      "Upvote/downvote ranking algorithm",
      "Category tags and search indexing"
    ],
    githubRepoMock: "alex-sharma/campus-dev-forum"
  }
];
