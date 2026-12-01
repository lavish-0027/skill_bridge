import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  HelpCircle,
  Sparkles,
  Search,
  X,
  Target,
  BarChart3,
  FileText,
  Briefcase,
  ShieldCheck,
  Bot,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLandingMode } from '../../context/LandingModeContext';

export default function FAQ() {
  const { isSpendIQ } = useLandingMode();
  const [openIndex, setOpenIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Categories for SkillBridge FAQ
  const categories = [
    { id: 'All', label: 'All Questions', icon: HelpCircle },
    { id: 'Getting Started', label: '🎯 Getting Started & Careers', icon: Target },
    { id: 'Diagnostic & Skills', label: '📊 Assessment & Skill Gap', icon: BarChart3 },
    { id: 'Resume & ATS', label: '📄 ATS Resume Scanner', icon: FileText },
    { id: 'Projects & Jobs', label: '🚀 Projects & Applications', icon: Briefcase },
    { id: 'AI & Security', label: '🤖 AI Advisor & Security', icon: Bot },
  ];

  // Comprehensive SkillBridge Q&A database (25 questions)
  const skillBridgeFaqs = [
    // Category: Getting Started & Careers
    {
      category: 'Getting Started',
      q: 'What is SkillBridge and how does it prepare college students for placements?',
      a: 'SkillBridge is an AI-powered placement readiness and career acceleration ecosystem engineered for engineering undergraduates. It bridges the gap between university curricula and tier-1 recruiter expectations by identifying your exact skill deficiencies, calculating measurable Skill Gap telemetry, providing milestone-driven learning roadmaps, and matching you with verified career openings.',
    },
    {
      category: 'Getting Started',
      q: 'Can I switch my target career track midway (e.g., from Frontend to AI/ML Engineer)?',
      a: 'Yes, absolutely. You can change your target career track at any time by navigating to "Career Goal" in your student workspace. Your roadmap, diagnostic benchmarking, project blueprints, and job recommendations will automatically recalibrate in real time to align with the new role\'s expectations.',
    },
    {
      category: 'Getting Started',
      q: 'Is prior coding experience required to use SkillBridge?',
      a: 'No. SkillBridge is structured to meet candidates at their current skill level—whether you are a beginner taking your first steps in CS fundamentals or an advanced coder preparing for senior engineering interviews. The diagnostic assessment automatically calibrates your roadmap from foundational topics up to production-grade system design.',
    },
    {
      category: 'Getting Started',
      q: 'Is SkillBridge free for college students and institutions?',
      a: 'Yes! The core SkillBridge platform—including diagnostic skill assessments, telemetry gap analysis, personalized learning tracks, capstone project blueprints, ATS resume analyzer, and AI mentorship—is completely free and open for college students.',
    },
    {
      category: 'Getting Started',
      q: 'What technical career tracks and programming stacks are supported?',
      a: 'SkillBridge supports high-demand tech tracks including Frontend Developer (React, Tailwind, Vite), Backend Engineer (Node.js, Express, MongoDB), Full Stack Engineer (MERN), Python Data & Cloud Engineer, AI/ML & Deep Learning Engineer, and Cyber Security Analyst. New tracks are continuously added based on recruiter trends.',
    },

    // Category: Diagnostic & Skills
    {
      category: 'Diagnostic & Skills',
      q: 'How does the Diagnostic Skill Assessment test work?',
      a: 'When you choose your target career, SkillBridge loads a tailored diagnostic question bank covering core programming, framework mechanics, data structures, and database principles. The system evaluates your responses in real time to classify each competency as Beginner, Intermediate, or Advanced, producing an immediate Readiness Score.',
    },
    {
      category: 'Diagnostic & Skills',
      q: 'Can I retake or reset my skill assessment if I score low?',
      a: 'Yes. You can retake the assessment at any time after studying your recommended roadmap topics. Retaking the test will recalculate your competency ratings, update your Skill Gap telemetry, and unlock higher-level project recommendations on your dashboard.',
    },
    {
      category: 'Diagnostic & Skills',
      q: 'How is my Skill Gap score calculated against industry benchmarks?',
      a: 'Our gap analyzer compares your verified proficiency against recruiter hiring standards for tier-1 tech firms (Amazon, Google, Microsoft, and high-growth unicorns). The formula calculates weighted coverage across mandatory technologies, tools, and theoretical principles required for entry-level engineering roles.',
    },
    {
      category: 'Diagnostic & Skills',
      q: 'What happens immediately after I submit my skill assessment?',
      a: 'Upon submission, you receive an instant diagnostic breakdown showing your overall readiness percentage, competency ratings per skill, and an itemized answer review with explanations for each question. Your learning roadmap is also instantly updated with targeted study topics to close identified gaps.',
    },
    {
      category: 'Diagnostic & Skills',
      q: 'Are assessment questions multiple-choice or coding based?',
      a: 'The initial diagnostic tests feature timed multiple-choice questions focusing on code evaluation, algorithmic output, architecture trade-offs, and debugging. Practical coding skills are subsequently validated through our guided capstone project blueprints.',
    },

    // Category: Resume & ATS
    {
      category: 'Resume & ATS',
      q: 'How does the ATS Resume Analyzer score my PDF resume?',
      a: 'Our ATS core parses your text-based PDF resume through multi-layer heuristics. It inspects section headers (Education, Experience, Projects, Skills), computes keyword density against your target career, evaluates impact action verbs, and verifies formatting layout for applicant tracking systems (like Workday, Greenhouse, and Lever).',
    },
    {
      category: 'Resume & ATS',
      q: 'What is considered a "good" ATS benchmark score for tech recruiters?',
      a: 'An ATS score of 75% or higher is considered strong candidate alignment. Scores between 60% and 74% indicate moderate alignment with minor keyword or section gaps. Scores below 60% signify that critical technical keywords, measurable metrics, or structured sections are missing.',
    },
    {
      category: 'Resume & ATS',
      q: 'What should I do if my resume score is below 60%?',
      a: 'Review the "Missing Target Keywords" and "AI Enhancement Suggestions" sections in your analysis report. Integrate the missing technical skills into your project bullet points, ensure your contact details and degree headers are clearly labeled, and replace passive phrases with strong action verbs (e.g., "Architected", "Implemented", "Optimized").',
    },
    {
      category: 'Resume & ATS',
      q: 'Why are scanned or image-based PDF resumes rejected by the analyzer?',
      a: 'Real corporate ATS filters cannot parse images, flat screenshots, or non-OCR scanned documents. SkillBridge requires selectable, text-based PDF resumes to ensure your file can be properly indexed by employer recruitment bots without corruption.',
    },
    {
      category: 'Resume & ATS',
      q: 'Does a high ATS score guarantee an interview selection?',
      a: 'While a high ATS score confirms that your resume passes automated recruitment filters and keyword thresholds, final interview selection depends on portfolio proof, recruiter evaluation, and company hiring quotas. SkillBridge provides simulated readiness telemetry to maximize your likelihood of passing the first screening.',
    },

    // Category: Projects & Jobs
    {
      category: 'Projects & Jobs',
      q: 'Are the recommended capstone project blueprints accepted by recruiters?',
      a: 'Yes! Every project blueprint on SkillBridge is engineered to reflect real-world industry architecture—including RESTful APIs, JWT authentication, responsive UI components, Git workflows, and database indexing. Building these gives you authentic GitHub repositories to demonstrate hands-on expertise.',
    },
    {
      category: 'Projects & Jobs',
      q: 'How do I apply for internships and jobs on company career sites?',
      a: 'On any opportunity details page, click "Apply on Company Site". You can either submit an instant 1-Click application using your verified SkillBridge profile and ATS resume, or launch the employer\'s official career portal. SkillBridge automatically assigns an Application ID and tracks your application status.',
    },
    {
      category: 'Projects & Jobs',
      q: 'How does application status tracking work for jobs I applied to?',
      a: 'Once you apply, the role is recorded in your Student Tracker with timestamp and reference ID. You can toggle statuses between Saved, Applied, and Closed from your Opportunities dashboard, ensuring you never miss interview deadlines or follow-ups.',
    },
    {
      category: 'Projects & Jobs',
      q: 'Can I mark my learning roadmap topics as completed?',
      a: 'Yes. In your Learning Roadmap tab, you can track progress across foundational, intermediate, and advanced phases. Each topic includes learning objectives, documentation links, and completion checkboxes that contribute to your overall career readiness percentage.',
    },
    {
      category: 'Projects & Jobs',
      q: 'How do I showcase SkillBridge projects on my GitHub and LinkedIn?',
      a: 'Each project blueprint provides step-by-step guidance on creating a comprehensive README with system architecture diagrams, live demo links, deployment instructions, and a technology stack breakdown suitable for LinkedIn posts and GitHub showcases.',
    },

    // Category: AI & Security
    {
      category: 'AI & Security',
      q: 'How does the AI Career Advisor provide personalized answers?',
      a: 'Unlike generic chatbots, the SkillBridge AI Assistant is context-aware. It references your active target career track, diagnostic assessment scores, identified skill gaps, and ATS resume analytics to give you actionable, hyper-personalized advice and mock interview practice.',
    },
    {
      category: 'AI & Security',
      q: 'Can university placement coordinators (TPOs) track batch performance?',
      a: 'Yes. Institutional administrators and Training & Placement Officers (TPOs) have access to the Admin Workspace. They can monitor aggregate student skill readiness distributions, track cohort completion rates, and manage placement drives.',
    },
    {
      category: 'AI & Security',
      q: 'Is my personal data, resume, and assessment history kept secure?',
      a: 'Yes. SkillBridge implements hardened security including JWT bearer authentication, HTTP security headers via Helmet, multi-tier rate limiting, and encrypted password hashing. We never sell student data or share private resume documents with third parties.',
    },
    {
      category: 'AI & Security',
      q: 'Can I export or download my diagnostic scores and roadmap progress?',
      a: 'Yes, you can review, print, and save your diagnostic assessment reports and ATS scoring summaries as PDFs directly from your browser to share with mentors, professors, or placement counselors.',
    },
    {
      category: 'AI & Security',
      q: 'What should I do if my specific question isn\'t answered here?',
      a: 'You can ask our 24/7 Context-Aware AI Career Advisor directly from your student dashboard, or reach out to our placement support team via the Contact form or email at contact@skillbridge.edu. We typically respond within a few hours!',
    },
  ];

  // SpendIQ fallback questions
  const spendIQFaqs = [
    {
      category: 'Getting Started',
      q: 'What is SpendIQ and how does it help me save money?',
      a: 'SpendIQ is an intelligent subscription management and personal finance dashboard. It automatically connects with your payment accounts, detects recurring charges, tracks upcoming billing cycles, alerts you to price hikes, and highlights forgotten subscriptions so you can cancel them in one tap.',
    },
    {
      category: 'Getting Started',
      q: 'How does SpendIQ track subscriptions automatically?',
      a: 'Our AI pattern-recognition engine parses recurring merchant codes, transaction rhythms, and subscription tiers from major streaming, cloud, software, and gym providers. Once connected, your dashboard populates within seconds.',
    },
    {
      category: 'AI & Security',
      q: 'Is my financial and payment data secure?',
      a: 'Yes. SpendIQ uses bank-grade 256-bit AES encryption and read-only API access. We never store your account passwords or debit card PINs, and we never sell your personal financial data to third-party advertisers.',
    },
    {
      category: 'Projects & Jobs',
      q: 'Can I cancel unwanted subscriptions directly from the dashboard?',
      a: 'Yes, SpendIQ provides one-click cancellation guides and direct API links to unsubscribe pages for hundreds of top providers like Netflix, Spotify, Amazon Prime, Adobe, and gym memberships.',
    },
    {
      category: 'Getting Started',
      q: 'How does the Free plan compare to Pro?',
      a: 'The Free tier gives you full access to monitor up to 5 subscriptions with monthly spending overviews and billing reminders. Pro unlocks unlimited subscriptions, automated cancellation concierge, and deep expense telemetry.',
    },
  ];

  const sourceFaqs = isSpendIQ ? spendIQFaqs : skillBridgeFaqs;

  // Filter questions based on search query and category
  const filteredFaqs = useMemo(() => {
    return sourceFaqs.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [sourceFaqs, activeCategory, searchQuery]);

  return (
    <section id="faq" className="py-24 bg-[#07090E] text-white relative overflow-hidden border-t border-white/[0.06]">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Section Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-white/[0.05] border border-white/10 text-amber-400">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Q&A Knowledge Base</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Frequently Asked{' '}
            <span className="font-serif italic font-normal gradient-text-iridescent">
              Questions.
            </span>
          </h2>

          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Everything you need to know about assessments, ATS scoring, roadmaps, job applications, and career prep.
          </p>
        </div>

        {/* Live Search Bar */}
        <div className="relative max-w-2xl mx-auto">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any question (e.g., 'resume', 'assessment', 'internship', 'interview', 'free')..."
              className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {searchQuery && (
            <div className="text-xs text-slate-400 mt-2 px-1 flex items-center justify-between">
              <span>
                Found <strong className="text-amber-400">{filteredFaqs.length}</strong> matching {filteredFaqs.length === 1 ? 'question' : 'questions'} for "{searchQuery}"
              </span>
              <button
                onClick={() => setSearchQuery('')}
                className="text-amber-400 hover:underline"
              >
                Reset search
              </button>
            </div>
          )}
        </div>

        {/* Category Pills (Only on SkillBridge mode) */}
        {!isSpendIQ && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-md font-bold'
                      : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl p-[1px] bg-gradient-to-b from-white/10 to-white/5 transition-all duration-200"
                >
                  <div className="rounded-[15px] bg-[#0A0D15] border border-white/[0.06] overflow-hidden">
                    <button
                      onClick={() => setOpenIndex(isOpen ? -1 : index)}
                      className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-amber-400/80 font-mono text-sm mt-0.5">
                          {String(index + 1).padStart(2, '0')}.
                        </span>
                        <span className="text-base sm:text-lg font-bold text-white leading-snug">
                          {faq.q}
                        </span>
                      </div>
                      <div
                        className={`w-7 h-7 rounded-full bg-white/[0.05] flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 bg-amber-400/20 text-amber-400' : 'text-slate-400'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-6 sm:px-6 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/[0.04] pt-4 pl-12">
                        {faq.a}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center space-y-3">
              <HelpCircle className="w-10 h-10 text-slate-500 mx-auto" />
              <h3 className="text-base font-bold text-white">No Matching Questions Found</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                We couldn't find an exact match for "{searchQuery}". You can ask our 24/7 Context-Aware AI Career Advisor or contact our campus team directly.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white"
                >
                  Clear Search
                </button>
                <Link
                  to="/student/ai-assistant"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 inline-flex items-center gap-1.5"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Ask AI Assistant</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Interactive "Didn't Find Your Answer?" Callout */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#0B0F19] to-indigo-500/10 border border-amber-400/20 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Have a specific question in mind?</span>
            </div>
            <h4 className="text-lg font-bold text-white">
              Ask our 24/7 Context-Aware AI Career Advisor
            </h4>
            <p className="text-xs text-slate-400 max-w-lg">
              Get immediate, tailored answers regarding interview prep, coding tests, technical roadmaps, or placement strategies based on your unique student profile.
            </p>
          </div>

          <Link
            to="/student/ai-assistant"
            className="flex-shrink-0 px-5 py-3 rounded-xl font-bold text-xs bg-amber-400 hover:bg-amber-300 text-slate-950 inline-flex items-center gap-2 shadow-[0_0_25px_rgba(251,191,36,0.25)] transition-all"
          >
            <Bot className="w-4 h-4" />
            <span>Launch AI Advisor</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
