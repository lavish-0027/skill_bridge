import React, { useState } from 'react';
import { 
  Briefcase, 
  ArrowRight, 
  Check, 
  Sparkles, 
  TrendingUp, 
  Layers, 
  Cpu, 
  Cloud, 
  Code2, 
  Database, 
  Lock 
} from 'lucide-react';
import { careersData } from '../../data/careersData';
import { useLandingMode } from '../../context/LandingModeContext';

export default function CareerRoles() {
  const { isSpendIQ } = useLandingMode();
  const [selectedRole, setSelectedRole] = useState(careersData[0]);

  // SpendIQ Subscription Categories for SpendIQ mode
  const spendIQCategories = [
    {
      id: 'streaming',
      title: 'Streaming & Entertainment',
      category: 'Media',
      demand: 'High Monthly Volume',
      experienceLevel: 'Average $42/mo',
      avgSalary: '$504 /yr saved',
      description: 'Consolidate video, music, and gaming subscriptions. Detect inactive trials and bundle duplicate services.',
      skills: ['Netflix 4K', 'Spotify Family', 'Disney+', 'YouTube Premium', 'PlayStation Plus', 'Apple TV+'],
    },
    {
      id: 'devtools',
      title: 'Developer & Cloud Services',
      category: 'Infrastructure',
      demand: 'High Price Variance',
      experienceLevel: 'Average $128/mo',
      avgSalary: '$1,536 /yr tracked',
      description: 'Keep track of server instances, API usage limits, domains, and team seat licenses across dev stacks.',
      skills: ['AWS Cloud', 'GitHub Copilot', 'Vercel Pro', 'OpenAI ChatGPT Plus', 'Supabase', 'Cloudflare'],
    },
    {
      id: 'productivity',
      title: 'Workplace & Productivity',
      category: 'SaaS Software',
      demand: 'Team & Solo',
      experienceLevel: 'Average $64/mo',
      avgSalary: '$768 /yr managed',
      description: 'Audit collaboration seats, note-taking apps, and automated workflow triggers to avoid zombie licenses.',
      skills: ['Notion Plus', 'Figma Professional', 'Slack Pro', 'Google Workspace', 'Zoom Pro', '1Password'],
    },
    {
      id: 'health',
      title: 'Health & Fitness Clubs',
      category: 'Lifestyle',
      demand: 'Recurring Billing',
      experienceLevel: 'Average $55/mo',
      avgSalary: '$660 /yr tracked',
      description: 'Monitor gym memberships, health apps, meal prep delivery, and yoga subscriptions with cancellation alarms.',
      skills: ['Equinox / Gym', 'Whoop 4.0', 'Strava Summit', 'Headspace', 'MyFitnessPal', 'Peloton App'],
    },
  ];

  const currentList = isSpendIQ ? spendIQCategories : careersData;
  const currentItem = isSpendIQ
    ? spendIQCategories.find((c) => c.id === selectedRole.id) || spendIQCategories[0]
    : selectedRole;

  return (
    <section id="careers" className="py-24 bg-[#07090E] text-white relative overflow-hidden border-t border-white/[0.06]">
      
      {/* Background Glow */}
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-white/[0.05] border border-white/10 text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isSpendIQ ? 'Spending Sectors' : 'In-Demand Pathways'}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {isSpendIQ ? (
              <>
                Track by{' '}
                <span className="font-serif italic font-normal gradient-text-iridescent">
                  Expense Category.
                </span>
              </>
            ) : (
              <>
                Explore High-Growth{' '}
                <span className="font-serif italic font-normal gradient-text-iridescent">
                  Engineering Tracks.
                </span>
              </>
            )}
          </h2>

          <p className="text-slate-400 text-sm sm:text-base">
            {isSpendIQ
              ? 'Select an expense category to see typical subscription breakdowns and optimization benchmarks.'
              : 'SkillBridge maps university syllabi to industry benchmarks with actionable milestone roadmaps.'}
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {currentList.map((item) => {
            const isSelected = currentItem.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedRole(item)}
                className={`whitespace-nowrap px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-[0_0_20px_rgba(255,255,255,0.25)] scale-105'
                    : 'bg-white/[0.05] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        {/* Detailed Showcase Card */}
        <div className="rounded-3xl p-[1px] bg-gradient-to-b from-white/20 via-white/5 to-transparent shadow-2xl">
          <div className="rounded-[23px] bg-[#0A0D15] p-6 sm:p-10 border border-white/[0.08] relative overflow-hidden">
            
            {/* Ambient card flare */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              
              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.06] text-amber-400 border border-amber-400/20">
                    {currentItem.category}
                  </span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {currentItem.demand}
                  </span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.05] text-slate-300">
                    {currentItem.experienceLevel}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                  {currentItem.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                  {currentItem.description}
                </p>

                {/* Skills / Subscriptions pills */}
                <div className="pt-2">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    {isSpendIQ ? 'Services & Recurring Providers:' : 'Core Industry Competencies Required:'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentItem.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-xl bg-white/[0.04] text-slate-200 border border-white/[0.08] hover:border-amber-400/40 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 text-amber-400" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Box on Right */}
              <div className="lg:col-span-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] p-6 space-y-5">
                <div>
                  <div className="text-xs text-slate-400 font-medium">
                    {isSpendIQ ? 'Estimated Annual Volume' : 'Fresher Package Range'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                    {currentItem.avgSalary}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06]">
                  <div className="text-xs text-slate-400 font-medium">Readiness Level</div>
                  <div className="text-sm font-semibold text-amber-400 mt-0.5">
                    {isSpendIQ ? 'Full Telemetry Active' : 'Curated Industry Benchmark'}
                  </div>
                </div>

                <a
                  href="/register"
                  className="block w-full py-3 rounded-full bg-white hover:bg-amber-300 text-slate-950 font-bold text-xs text-center transition-all duration-200 shadow-md"
                >
                  {isSpendIQ ? 'Optimize This Category →' : 'Assess for This Pathway →'}
                </a>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
