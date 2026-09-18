# SkillBridge — AI-Powered Career & Placement Readiness Platform

> **A comprehensive full-stack ecosystem designed to bridge the gap between academic curricula and industry hiring standards.**  
> Built as an engineering capstone & placement readiness platform for B.Tech Computer Science & Engineering (AIML) students.

[![Node.js](https://img.shields.io/badge/Node.js-18.x%2B-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4.18%2B-blue.svg)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.x-cyan.svg)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208.x-emerald.svg)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Bundler-Vite-purple.svg)](https://vitejs.dev/)
[![Security](https://img.shields.io/badge/Security-Helmet%20%7C%20RateLimit%20%7C%20JWT-red.svg)](#security--hardening)

---

## 📌 Executive Summary & Problem Statement

Engineering graduates frequently encounter the **"Employability Gap"**: while college curricula provide strong theoretical fundamentals, tier-1 tech recruiters evaluate candidates on practical frameworks, system design, modern project blueprints, and domain-specific problem solving.

**SkillBridge** solves this disconnect through an intelligent, data-driven career diagnostic and placement accelerator. By assessing a student's current competencies against target career profiles (e.g., *Frontend Developer*, *Backend Engineer*, *Full Stack Engineer*, *AI/ML Engineer*, *DevOps Engineer*), SkillBridge calculates actionable **Skill Gap telemetry**, generates milestone-driven **Personalized Learning Roadmaps**, recommends tailored **Project Blueprints**, scores resumes against realistic **ATS benchmarks**, matches verified **Job/Internship Opportunities**, and offers a 24/7 **Context-Aware AI Placement Advisor**.

---

## 🏗️ System Architecture

```
                                    +-----------------------------+
                                    |   React 18 SPA (Vite)       |
                                    |   Tailwind CSS / Lucide     |
                                    +--------------+--------------+
                                                   |
                                     HTTPS / REST JSON / JWT
                                                   |
                                    +--------------v--------------+
                                    |      Express.js Gateway     |
                                    |  +-----------------------+  |
                                    |  | Helmet (CSP, HSTS)    |  |
                                    |  | Express Rate Limit    |  |
                                    |  | CORS Dynamic Match    |  |
                                    |  | Body Limit Sanitizer  |  |
                                    |  +-----------------------+  |
                                    +--------------+--------------+
                                                   |
             +-----------------------+-------------+-------------+-----------------------+
             |                       |                           |                       |
+------------v------------+ +--------v--------+         +--------v--------+     +--------v--------+
|   Auth & User Engine    | | Assessment &    |         | Career, Roadmaps|     | AI Assistant &  |
| - JWT Bearer Auth       | | Gap Analyzer    |         | & Opportunities |     | ATS Resume Core |
| - RBAC (Student/Admin)  | | - Diagnostic Qs |         | - Dynamic Tracks|     | - Telemetry RAG |
| - Tenant Data Isolation | | - Scoring Model |         | - Project Engine|     | - PDF Parser    |
+------------+------------+ +--------+--------+         +--------+--------+     +--------+--------+
             |                       |                           |                       |
             +-----------------------+-------------+-------------+-----------------------+
                                                   |
                                    +--------------v--------------+
                                    |   MongoDB / Mongoose ODM    |
                                    |  - Indexed Collections      |
                                    |  - Referential Integrity    |
                                    |  - Multi-tenant Relations   |
                                    +-----------------------------+
```

---

## 🧩 Complete Module Breakdown (Modules 1–13)

| # | Module | Core Functionality |
|---|--------|---------------------|
| **1** | **Authentication & RBAC** | Secure JWT authentication with Bcrypt password hashing, persistent state in `AuthContext`, role-based access control (`student` vs `admin`), and session expiration interceptors. |
| **2** | **Student Profile & Onboarding** | Profile management capturing college, branch, semester, current technical competencies, target career selection, and portfolio links. |
| **3** | **Career & Skill Directory** | Curated catalog of high-demand technology tracks with required skills, industry demand indicators, salary ranges, and market expectations. |
| **4** | **Diagnostic Skill Assessment** | Timed, skill-specific diagnostic assessments generating granular sub-scores across core topics. |
| **5** | **Skill Gap Analysis** | Compares target career skill benchmarks against verified student assessment performance to categorize competencies into *Mastered*, *Moderate Gap*, and *Critical Gap*. |
| **6** | **Personalized Learning Roadmap** | Automatically derives a sequential, weekly milestone-based curriculum targeting the student's highest-priority skill gaps with curated resources. |
| **7** | **Project Recommendation Engine** | Suggests beginner, intermediate, and advanced project blueprints aligned with student target roles, featuring tech stacks, architecture summaries, and verification links. |
| **8** | **Resume & ATS Analyzer** | Native multi-format resume parser (`pdf-parse`, `mammoth`) extracting text, computing ATS compatibility scores (0–100), identifying missing industry keywords, and providing formatting suggestions. |
| **9** | **Student Dashboard** | High-level analytics hub unifying overall placement readiness, completed topics, active projects, recent assessments, and AI recommendations into a cohesive cockpit. |
| **10** | **Internship & Job Opportunities** | Placement portal matching verified jobs and internships by target career, required skills, eligibility batch, stipend/salary, and application deadlines with status tracking. |
| **11** | **AI Career Assistant** | Context-aware AI advisor leveraging student telemetry (target career, skill gaps, assessment scores) to deliver customized interview prep, code guidance, and roadmap counseling. |
| **12** | **Admin Dashboard & Governance** | Institutional control plane allowing placement officers and administrators to view student demographics, manage careers/skills with referential integrity locks, and publish opportunities. |
| **13** | **Testing, Security & Readiness** | Enterprise security hardening (Helmet, rate limiters, user directory privacy, input payload limits), cross-tenant isolation enforcement, and regression test suites. |

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with Vite (Ultra-fast HMR and optimized production bundling)
- **Routing**: React Router v6 with `ProtectedRoute` guards for unauthenticated and unauthorized access
- **Styling**: Tailwind CSS, custom design tokens, responsive breakpoints, and glassmorphic UI cards
- **Icons**: Lucide React (`lucide-react`)
- **HTTP Client**: Centralized Axios client (`apiClient.js`) with automatic JWT injection and 401 redirect handling

### Backend
- **Runtime & Framework**: Node.js & Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Stateless JSON Web Tokens (`jsonwebtoken`) with `bcryptjs` (salt rounds = 10)
- **File Processing**: `multer` (in-memory buffer storage), `pdf-parse` (PDF extraction), `mammoth` (DOCX parsing)
- **Security & Reliability**: `helmet` (HTTP security headers), `express-rate-limit` (endpoint throttling)

---

## 🚀 Installation & Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB community instance running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI

### 1. Clone & Configure Repository
```bash
git clone https://github.com/your-username/skillbridge.git
cd skillbridge
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/skillbridge
JWT_SECRET=your_super_secret_jwt_key_here_at_least_32_characters
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
AI_API_KEY=your_optional_gemini_or_openai_api_key
```

Seed initial careers, skills, sample assessment questions, and admin user:
```bash
npm run seed
```
*Default Bootstrapped Presentation Accounts:*
- **Admin**: `admin@skillbridge.com` | `admin123`
- **Student**: `student@skillbridge.com` | `password123`

Start the backend server:
```bash
npm start
# Server runs on http://127.0.0.1:5000
```

### 3. Frontend Client Setup
```bash
cd ../client
npm install
```

Create a `.env` file in the `client/` directory (optional for local dev):
```env
VITE_API_URL=http://127.0.0.1:5000/api
```

Start the Vite development server:
```bash
npm run dev
# App opens on http://127.0.0.1:5173
```

---

## 🔒 Security & Hardening Features

1. **HTTP Security Headers (Helmet)**:
   - Configured with `helmet()` applying `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`, and cross-origin resource isolation.
2. **Multi-Tier Rate Limiting**:
   - **Auth Endpoints** (`/api/auth/login`, `/api/auth/register`): 15 requests per 15-minute window to mitigate brute-force attacks.
   - **AI Chat Endpoints** (`/api/ai/chat`): 30 requests per 15-minute window to prevent API quota exhaustion.
   - **Resume ATS Analyzer** (`/api/resumes/analyze`): 15 uploads per 15-minute window to mitigate file denial-of-service.
   - **General API Limiter**: 300 requests per 15-minute window for standard data fetching.
3. **User Directory Privacy**:
   - `GET /api/users` and `GET /api/users/:id` are strictly restricted to authenticated administrators (`protect, admin`). Students receive a `403 Forbidden` response, preventing student directory scraping.
4. **Password Sanitization**:
   - Sensitive password hashes are stripped (`select('-password')`) across all user queries and profile endpoints.
5. **Multi-Tenant Data Isolation**:
   - AI conversation logs, diagnostic results, roadmaps, and resume analyses are scoped exclusively to the authenticated `req.user._id`. Attempts to access foreign student IDs return `404 Not Found`.
6. **Payload & Input Size Guarding**:
   - JSON body parsing is restricted to `1mb` to defend against large JSON payload memory exhaustion attacks.
7. **Referential Integrity Locks**:
   - Admin skill deletion executes a multi-collection reference check (`Career`, `User`, `AssessmentQuestion`, `Project`) and rejects deletions if dependencies exist, preventing orphan keys.

---

## 📡 REST API Reference

### Authentication & Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register new student or admin account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive signed JWT |
| `GET` | `/api/auth/me` | Private | Retrieve authenticated user profile |
| `PUT` | `/api/users/profile` | Private | Update student details, skills, target career |
| `GET` | `/api/users` | Admin Only | List all registered students and admins |
| `GET` | `/api/users/:id` | Admin Only | Inspect single user profile and analytics |

### Careers & Skills
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/careers` | Public | Fetch all active career tracks |
| `GET` | `/api/careers/:id` | Public | Fetch single career track with required skills |
| `GET` | `/api/skills` | Public | Fetch comprehensive catalog of technical skills |

### Assessments & Skill Gap
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/assessments/questions` | Private | Retrieve diagnostic questions for career skills |
| `POST` | `/api/assessments/submit` | Private | Submit answers, calculate score, record assessment |
| `GET` | `/api/assessments/history` | Private | Retrieve student's past assessment submissions |
| `GET` | `/api/skill-gap` | Private | Calculate skill gap breakdown vs target career |

### Roadmaps & Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/roadmaps` | Private | Fetch or auto-generate personalized learning roadmap |
| `PUT` | `/api/roadmaps/topic/:id` | Private | Toggle topic completion status |
| `GET` | `/api/projects` | Private | Fetch recommended projects matching target career |
| `PUT` | `/api/projects/:id/status` | Private | Update student project progress |

### Opportunities & Placement
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/opportunities` | Private | Filter internships & jobs matching student profile |
| `POST` | `/api/opportunities/:id/save`| Private | Bookmark placement opportunity |

### Resume & AI Assistant
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/resumes/analyze` | Private | Upload PDF/DOCX resume for ATS analysis |
| `GET` | `/api/resumes/latest` | Private | Fetch latest stored ATS resume score |
| `GET` | `/api/ai/context` | Private | Inspect student placement telemetry context |
| `POST` | `/api/ai/chat` | Private | Send query to AI placement assistant |
| `GET` | `/api/ai/conversations` | Private | Retrieve list of student chat sessions |
| `DELETE`| `/api/ai/conversations/:id`| Private | Delete chat history (tenant guarded) |

### Administrative Governance
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/admin/dashboard` | Admin Only | Platform-wide analytics and demographic metrics |
| `POST` | `/api/admin/careers` | Admin Only | Create new career track |
| `PUT` | `/api/admin/careers/:id` | Admin Only | Modify existing career track |
| `DELETE`| `/api/admin/careers/:id`| Admin Only | Remove career track |
| `POST` | `/api/admin/skills` | Admin Only | Create new technical skill |
| `DELETE`| `/api/admin/skills/:id` | Admin Only | Delete skill (guarded by dependency checks) |
| `POST` | `/api/admin/opportunities`| Admin Only | Publish new campus hiring opportunity |

---

## 🧪 Verification & Automated Testing

SkillBridge includes comprehensive integration test suites:

```bash
cd backend

# Run Complete Production Readiness Suite
npm test

# Run Admin Integration Suite
node tests/test_admin.js

# Run AI Career Assistant Suite
node tests/test_ai_assistant.js
```

### Production Readiness Test Coverage
- ✅ **Helmet Security**: Confirms presence of `X-Content-Type-Options: nosniff` and `X-Frame-Options: SAMEORIGIN`.
- ✅ **User Privacy**: Asserts `GET /api/users` without auth returns `401 Unauthorized`.
- ✅ **Role Authorization**: Asserts student querying `/api/users` receives `403 Forbidden`.
- ✅ **Credential Safety**: Asserts password hash is excluded from all user JSON payloads.
- ✅ **Full User Flow**: Registration ➔ Target Career ➔ Assessment ➔ Skill Gap ➔ Roadmap ➔ Projects ➔ Opportunities ➔ AI Conversation.
- ✅ **Tenant Isolation**: Asserts Student B querying Student A's conversation receives `404 Not Found`.
- ✅ **Admin Sync**: Asserts admin creating a new career track is immediately visible to student queries.

---

## 📸 Visual Showcase & Screenshots

High-resolution screenshots for UI demonstrations and portfolio showcases are located in [`docs/screenshots/`](docs/screenshots/):

| View | Description | File Reference |
|---|---|---|
| **Landing Page** | Platform overview and feature discovery | `docs/screenshots/01_home_landing.png` |
| **Student Dashboard** | Readiness score, active telemetry, and next steps | `docs/screenshots/02_student_dashboard.png` |
| **Career Catalog** | Technical tracks with market demand indicators | `docs/screenshots/03_career_selection.png` |
| **Skill Assessment** | Diagnostic technical evaluation with live feedback | `docs/screenshots/04_skill_assessment.png` |
| **Skill Gap Telemetry** | Visual comparison of student skills vs employer benchmark | `docs/screenshots/05_skill_gap.png` |
| **Learning Roadmap** | Weekly milestone curriculum with curated resources | `docs/screenshots/06_learning_roadmap.png` |
| **Portfolio Projects** | Recommended real-world engineering project blueprints | `docs/screenshots/07_recommended_projects.png` |
| **Placement Drives** | Verified internships & job opportunities with match scoring | `docs/screenshots/08_opportunities.png` |
| **ATS Resume Analyzer** | In-memory PDF parser with ATS score & keyword recommendations | `docs/screenshots/09_resume_analyzer.png` |
| **AI Career Assistant** | Context-augmented placement mentor | `docs/screenshots/10_ai_assistant.png` |
| **Admin Control Plane** | University placement governance & curriculum management | `docs/screenshots/11_admin_dashboard.png` |

---

## 🌐 Production Deployment Guide

### Frontend Deployment (Vercel / Netlify / Render Static)
1. **Build Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist`
2. **Environment Variables**:
   - `VITE_API_URL`: URL of your deployed Express backend (e.g. `https://api.yourdomain.com/api`).
3. **SPA Routing**:
   - Netlify `client/public/_redirects` and Vercel `client/vercel.json` are already included to prevent 404 errors on page refresh.

### Backend Deployment (Render / Railway / AWS / Docker)
1. **Environment Variables**:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGO_URI`: Your production MongoDB Atlas connection string.
   - `JWT_SECRET`: A secure, 64-character random string.
   - `JWT_EXPIRE=30d`
   - `CLIENT_URL`: URL of your deployed frontend (for CORS access).
   - `AI_API_KEY`: Google Gemini or OpenAI API key (optional; system falls back to heuristic advisor).
2. **Start Command**:
   - `npm start` (Runs `node server.js`).

---

## 🎓 Campus Placement Interview Guide

> For a complete 20+ question technical preparation guide, architectural defense strategies, and resume bullet points, refer to the dedicated [`PROJECT_INTERVIEW.md`](PROJECT_INTERVIEW.md) document.

### The 2-Minute Elevator Pitch
> *"SkillBridge is an end-to-end placement readiness ecosystem designed to eliminate the engineering employability gap. Typical learning portals offer generic tutorials without context. In contrast, SkillBridge functions as an intelligent career accelerator: a student selects their target industry role—such as Full Stack Developer or AI Engineer—and takes a diagnostic assessment. 
>
> Our backend immediately generates quantitative Skill Gap telemetry, categorizing what the student has mastered versus critical gaps required by recruiters. From there, SkillBridge synthesizes a milestone-driven personalized roadmap, pairs them with practical project blueprints, parses their resume through a native ATS scanner, and matches them to active campus placement opportunities.
>
> Additionally, our context-aware AI Assistant references the student's actual gaps to provide personalized mock interview questions. Built with a hardened MERN stack featuring Helmet security, multi-tier rate limiting, and role-based access control, SkillBridge is production-ready for institutional deployment."*

---

### 15 Common Technical & Architectural Interview Questions

#### Q1: What architectural pattern does SkillBridge follow?
**Answer**: SkillBridge follows a decoupled client-server architecture. The frontend is a React 18 Single Page Application built on Vite, while the backend is a stateless Node.js/Express REST API communicating over JSON. MongoDB serves as the document datastore with Mongoose ODM enforcing schema validation, indexing, and referential integrity.

#### Q2: How is authentication and role-based authorization managed?
**Answer**: Authentication uses JSON Web Tokens (JWT). When a user logs in, their credentials are validated with `bcrypt.compare` against hashed passwords. A signed JWT containing the user ID and role is issued. Downstream endpoints are protected by `protect` middleware verifying token validity, and `admin` middleware verifying that `req.user.role === 'admin'`.

#### Q3: How do you prevent student user enumeration and privacy leaks?
**Answer**: We closed user directory visibility by applying `protect, admin` to `GET /api/users` and `GET /api/users/:id`. Furthermore, all user queries explicitly select `-password`, ensuring password hashes are never serialized over the wire.

#### Q4: How does the Skill Gap Analysis algorithm work?
**Answer**: The engine retrieves the required skills and target benchmark levels (e.g., Proficient / Advanced) defined in the target `Career` model. It then cross-references the student's verified assessment scores. If a skill score meets or exceeds the threshold, it is labeled **Mastered**; if partial, **Moderate Gap**; if missing or below threshold, **Critical Gap**.

#### Q5: How is multi-tenant isolation enforced in the AI Assistant?
**Answer**: When a student queries `GET /api/ai/conversations/:id` or sends a message, the backend query filters by `{ _id: id, user: req.user._id }`. If another authenticated student tries to access that conversation ID, MongoDB returns null, triggering a `404 Not Found` response.

#### Q6: How does the Resume & ATS Analyzer extract text from uploaded files?
**Answer**: We use `multer` with memory storage to ingest the file into a RAM buffer without writing temporary files to disk. Depending on the MIME type, the buffer is routed to `pdf-parse` for PDFs or `mammoth` for DOCX files. The extracted text is then normalized and analyzed for target career keywords, format structure, and quantitative metrics.

#### Q7: Why did you implement rate limiting, and what strategy did you use?
**Answer**: Rate limiting protects against denial-of-service and brute-force credential stuffing. We implemented differentiated limits using `express-rate-limit`: strict limits on `/api/auth` (15 req/15min) and `/api/resumes/analyze` (15 req/15min to prevent memory bloat), medium limits on `/api/ai/chat` (30 req/15min for API quota control), and a broad 300 req/15min limit on general API routes.

#### Q8: How does SkillBridge handle referential integrity in MongoDB?
**Answer**: MongoDB does not natively enforce foreign keys. In our Admin Skill Management module, before deleting any skill, we query dependent collections (`Career`, `User`, `AssessmentQuestion`, `Project`). If the skill is referenced by any document, the deletion is rejected with a `400 Bad Request` citing the specific reference counts.

#### Q9: How does the frontend handle token expiration gracefully?
**Answer**: In `apiClient.js`, an Axios response interceptor catches `401 Unauthorized` responses. If a 401 occurs on an authenticated route, the client clears `skillbridge_token` and `skillbridge_user` from `localStorage` and redirects the user to `/login?expired=true` with a clear notification.

#### Q10: How do you optimize client-side performance in React?
**Answer**: We leverage Vite for optimized ES-module chunking, maintain modular component hierarchies to minimize unnecessary re-renders, use central state via React Context for session data, and ensure production CSS is purged through Tailwind's compiler.

#### Q11: How is student learning telemetry fed to the AI Career Assistant?
**Answer**: The assistant does not rely solely on user prompts. Before generating an answer, `getStudentTelemetryContext` retrieves the student's target career, verified assessment scores, and top skill gaps from MongoDB and injects them as a system context prompt.

#### Q12: How are MongoDB indexes utilized in SkillBridge?
**Answer**: Indexes are applied to high-cardinality and frequent query fields: `User.email` (unique index), `Career.slug` (unique index), `AssessmentResult.user` (foreign key index), and `AIConversation.user` with compound sorting on `updatedAt`.

#### Q13: What happens if an external AI API key is not configured?
**Answer**: The AI service gracefully falls back to an internal rule-based heuristic advisor. Rather than crashing or throwing unhandled 500 errors, it returns targeted career advice, gap reminders, and interview questions derived directly from the student's database telemetry.

#### Q14: How are CORS and Cross-Origin requests secured?
**Answer**: CORS is restricted to trusted origins using an origin function that checks against `process.env.CLIENT_URL` and standard local development ports. Disallowed origins are rejected immediately before request processing.

#### Q15: What steps would you take to scale SkillBridge to 100,000 students?
**Answer**:
1. Run backend instances in stateless Docker containers behind an NGINX load balancer.
2. Implement a Redis caching layer for static data such as careers, skills, and questions.
3. Migrate file uploads to AWS S3 with presigned URLs and process resume parsing asynchronously via a BullMQ worker queue.
4. Enable MongoDB replica sets with read preference distributed to secondaries.

---

## 📄 License & Credits

Developed as part of the **B.Tech Computer Science & Engineering (AIML)** curriculum.  
Licensed under the [MIT License](LICENSE).
