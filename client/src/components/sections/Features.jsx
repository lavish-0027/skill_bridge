import React, { useState } from 'react';
import { 
  BarChart3, 
  CreditCard, 
  Check, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Wallet,
  Calendar,
  Layers
} from 'lucide-react';
import { useLandingMode } from '../../context/LandingModeContext';

export default function Features() {
  const { isSpendIQ } = useLandingMode();
  
  // Testimonial Carousel State (Matches top card from screenshot!)
  const [reviewIndex, setReviewIndex] = useState(0);

  const reviews = isSpendIQ
    ? [
        {
          quote: 'SpendIQ has made monitoring my recurring bills and monthly spending feel much more organized and completely stress-free.',
          author: 'Sarah Mitchell',
          role: 'Product Designer at Figma',
          rating: 4.9,
          avatar: 'SM',
        },
        {
          quote: 'Identified three forgotten annual subscriptions within 10 minutes of connecting. Saved over $320 this year alone.',
          author: 'Marcus Vance',
          role: 'Tech Lead at Stripe',
          rating: 5.0,
          avatar: 'MV',
        },
        {
          quote: 'The cleanest financial dashboard UI I have ever seen. The dark theme and bill reminder telemetry are unmatched.',
          author: 'Elena Rostova',
          role: 'Freelance Director',
          rating: 4.8,
          avatar: 'ER',
        },
      ]
    : [
        {
          quote: 'SkillBridge has made preparing for my campus placement drive feel much more organized, structured, and achievable.',
          author: 'Sarah Mitchell',
          role: 'B.Tech CSE · Placed at Amazon (₹28 LPA)',
          rating: 4.9,
          avatar: 'SM',
        },
        {
          quote: 'The skill gap diagnostics accurately predicted my DSA weaknesses before tier-1 company rounds. Game-changer.',
          author: 'Rohan Deshmukh',
          role: 'B.Tech AIML · Placed at Microsoft (₹32 LPA)',
          rating: 5.0,
          avatar: 'RD',
        },
        {
          quote: 'Followed the curated cloud roadmap and built 2 resume-clearing projects. Cleared every technical interview.',
          author: 'Ananya Sharma',
          role: 'B.Tech IT · Placed at Google (₹38 LPA)',
          rating: 4.9,
          avatar: 'AS',
        },
      ];

  const currentReview = reviews[reviewIndex];

  // Spending / Skill History Card Interactive Month Selection
  const [selectedSubTab, setSelectedSubTab] = useState('June');

  return (
    <section id="features" className="py-24 bg-[#07090E] text-white relative overflow-hidden">
      
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* 1. Testimonial Review Banner (Matching Top Review Card from Dribbble Screenshot!) */}
        <div className="mx-auto max-w-4xl rounded-3xl p-[1px] bg-gradient-to-r from-white/15 via-white/5 to-white/10 shadow-2xl">
          <div className="rounded-[23px] bg-[#0A0D15]/90 backdrop-blur-xl p-6 sm:p-8 border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Left: Star rating & quote */}
            <div className="space-y-3 max-w-xl text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-xs font-bold text-amber-400 ml-2">{currentReview.rating} Rating</span>
              </div>
              <p className="text-base sm:text-lg font-medium text-slate-200 leading-relaxed italic">
                "{currentReview.quote}"
              </p>
              <div className="flex items-center justify-center md:justify-start gap-3 pt-1">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-indigo-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                  {currentReview.avatar}
                </div>
                <div>
                  <div className="text-sm font-bold text-white leading-tight">{currentReview.author}</div>
                  <div className="text-xs text-slate-400">{currentReview.role}</div>
                </div>
              </div>
            </div>

            {/* Right: Carousel controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setReviewIndex((prev) => (prev > 0 ? prev - 1 : reviews.length - 1))}
                className="w-10 h-10 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setReviewIndex((prev) => (prev < reviews.length - 1 ? prev + 1 : 0))}
                className="w-10 h-10 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
                aria-label="Next review"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button className="px-4 py-2 rounded-full text-xs font-semibold text-slate-200 glass-pill hover:bg-white/10 transition-colors">
                View All Reviews
              </button>
            </div>

          </div>
        </div>

        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-white/[0.05] border border-white/10 text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isSpendIQ ? 'Intelligent Fintech Modules' : 'Engineered Placement Telemetry'}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Designed for Precision & Speed
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            {isSpendIQ
              ? 'Every subscription detail organized into modular widgets for effortless tracking.'
              : 'Turn your college curriculum into verified competencies with real-time feedback.'}
          </p>
        </div>

        {/* 2. Bento Grid of Dribbble Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Card A: Spending / Skill History Card (Left - 4 cols, matches Dribbble shot left card) */}
          <div className="lg:col-span-4 rounded-3xl p-[1px] bg-gradient-to-b from-white/15 to-white/5 shadow-xl">
            <div className="h-full rounded-[23px] bg-[#0A0D15] p-6 border border-white/[0.08] flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-white">
                      {isSpendIQ ? 'Spending History' : 'Verified Skill Growth'}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.05] text-slate-300">
                    2024 - 2026
                  </span>
                </div>

                {/* Pillar Bar Chart Preview */}
                <div className="h-32 flex items-end justify-between gap-1.5 p-3 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                  {[55, 65, 50, 75, 85, 100, 70, 80].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        className={`w-full rounded-full transition-all duration-300 ${
                          i === 5
                            ? 'bg-gradient-to-t from-blue-600 to-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                            : 'bg-white/[0.08] hover:bg-white/[0.15]'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1.5 text-xs">
                  <div className="flex justify-between font-bold text-white">
                    <span>{isSpendIQ ? 'June 2024' : 'Target Milestone'}</span>
                    <span className="text-amber-400">{isSpendIQ ? '$284.50' : '92% Score'}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{isSpendIQ ? 'Subscriptions' : 'Data Structures'}</span>
                    <span className="text-slate-200">{isSpendIQ ? '$120.00' : '95%'}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{isSpendIQ ? 'Entertainment' : 'System Design'}</span>
                    <span className="text-slate-200">{isSpendIQ ? '$100.00' : '88%'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  {isSpendIQ ? 'Spending History' : 'Continuous Skill Telemetry'}
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {isSpendIQ
                    ? 'Track recurring spending throughout the year and compare expenses across key categories.'
                    : 'Track your diagnostic test scores, milestone milestones, and project verification over time.'}
                </p>
              </div>
            </div>
          </div>

          {/* Card B: Account Balance / Quick Actions (Center - 4 cols, matches Dribbble shot bottom-left card) */}
          <div className="lg:col-span-4 rounded-3xl p-[1px] bg-gradient-to-b from-white/15 to-white/5 shadow-xl">
            <div className="h-full rounded-[23px] bg-[#0A0D15] p-6 border border-white/[0.08] flex flex-col justify-between space-y-6">
              
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-indigo-400" />
                    <span className="font-bold text-white">
                      {isSpendIQ ? 'Account Balance' : 'Readiness XP Score'}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
                    {isSpendIQ ? 'Active Vault' : 'Level 4 Master'}
                  </span>
                </div>

                {/* Virtual Card Graphic */}
                <div className="rounded-2xl p-5 bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-900 border border-indigo-500/30 shadow-lg space-y-4">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span className="tracking-widest">
                      {isSpendIQ ? 'SPENDIQ PLATINUM' : 'SKILLBRIDGE ID'}
                    </span>
                    <CreditCard className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {isSpendIQ ? '$3,842.75' : '3,842 XP'}
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>•••• •••• •••• 8842</span>
                    <span>EXP 12/28</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button className="flex-1 py-2 px-3 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors shadow-sm">
                    {isSpendIQ ? 'Pay Bills' : 'Take Test'}
                  </button>
                  <button className="flex-1 py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-semibold text-xs transition-colors border border-white/[0.08]">
                    {isSpendIQ ? 'Manage Subs' : 'View Roadmap'}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  {isSpendIQ ? 'Account Balance' : 'Verified Capability Score'}
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {isSpendIQ
                    ? 'Connect your payment accounts and monitor available balances alongside upcoming subscription charges.'
                    : 'Connect your GitHub and academic transcripts to track interview readiness scores against target roles.'}
                </p>
              </div>

            </div>
          </div>

          {/* Card C: The "Free" Pricing Card (Right - 4 cols, exact replica from Dribbble shot!) */}
          <div id="pricing" className="lg:col-span-4 rounded-3xl p-[1px] bg-gradient-to-b from-amber-400/30 via-white/10 to-white/5 shadow-2xl relative">
            
            {/* Top Glowing Badge */}
            <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px] uppercase tracking-wider shadow-lg">
              Popular
            </div>

            <div className="h-full rounded-[23px] bg-[#0A0D15] p-6 border border-white/[0.08] flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-white">Free</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {isSpendIQ
                      ? 'For people who want a simple way to monitor their subscriptions and recurring expenses in one place.'
                      : 'For engineering students who want a simple way to track skill gaps and placement milestones.'}
                  </p>
                </div>

                <div className="pt-2 flex items-baseline gap-1 text-white">
                  <span className="text-4xl font-extrabold tracking-tight">$0</span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>

                <a
                  href="/register"
                  className="block w-full py-2.5 rounded-xl bg-white hover:bg-amber-300 text-slate-950 font-bold text-xs text-center transition-all duration-200 shadow-md"
                >
                  Get Started
                </a>

                {/* Feature checklist matching screenshot! */}
                <div className="space-y-2.5 pt-3 border-t border-white/[0.06] text-xs">
                  <div className="flex items-center gap-2.5 text-slate-300">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span>{isSpendIQ ? 'Track up to 5 subscriptions' : 'Track up to 5 career pathways'}</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-slate-300">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span>{isSpendIQ ? 'Monthly spending overview' : 'Monthly skill progress telemetry'}</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-slate-300">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span>{isSpendIQ ? 'Billing reminders & alerts' : 'Interview alerts & test dates'}</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-slate-300">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span>{isSpendIQ ? 'Basic spending analytics' : 'Basic ATS resume analyzer'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-slate-500 text-center">
                No credit card required · Free forever
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
