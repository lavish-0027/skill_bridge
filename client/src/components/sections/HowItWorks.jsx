import React from 'react';
import { 
  Link2, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Cpu, 
  Lock 
} from 'lucide-react';
import { useLandingMode } from '../../context/LandingModeContext';

export default function HowItWorks() {
  const { isSpendIQ } = useLandingMode();

  const steps = isSpendIQ
    ? [
        {
          num: '01',
          title: 'Connect',
          subtitle: 'Bank & Card Sync',
          desc: 'Securely connect your bank accounts, credit cards, and payment portals with end-to-end 256-bit encryption.',
          icon: Link2,
          color: 'from-amber-400 to-orange-500',
        },
        {
          num: '02',
          title: 'Discover',
          subtitle: 'AI Expense Audit',
          desc: 'Our intelligent engine identifies recurring charges, duplicate memberships, trials, and hidden price hikes automatically.',
          icon: Search,
          color: 'from-orange-500 to-rose-500',
        },
        {
          num: '03',
          title: 'Optimize',
          subtitle: 'Actionable Savings',
          desc: 'Cancel unused services in one tap, set custom billing reminder alerts, and keep more cash in your wallet each month.',
          icon: Sparkles,
          color: 'from-indigo-500 to-cyan-400',
        },
      ]
    : [
        {
          num: '01',
          title: 'Connect',
          subtitle: 'Profile & Syllabus',
          desc: 'Connect your GitHub, academic branch, and target specialization (Frontend, Backend, AI/ML, DevOps).',
          icon: Link2,
          color: 'from-amber-400 to-orange-500',
        },
        {
          num: '02',
          title: 'Discover',
          subtitle: 'AI Skill Diagnostics',
          desc: 'Our AI engine compares your verified coursework against hiring benchmarks to uncover urgent skill gaps.',
          icon: Search,
          color: 'from-orange-500 to-rose-500',
        },
        {
          num: '03',
          title: 'Optimize',
          subtitle: 'Roadmap & Placement',
          desc: 'Complete curated learning milestones, build resume-grade capstone projects, and clear placement interviews.',
          icon: Sparkles,
          color: 'from-indigo-500 to-cyan-400',
        },
      ];

  const brandLogos = [
    { name: 'NETFLIX', tag: 'Streaming' },
    { name: 'Spotify', tag: 'Music' },
    { name: 'amazon', tag: 'Cloud / Prime' },
    { name: 'Google', tag: 'Workspace' },
    { name: 'Microsoft', tag: 'Azure' },
    { name: 'Apple', tag: 'Services' },
    { name: 'Notion', tag: 'Productivity' },
    { name: 'Figma', tag: 'Design' },
    { name: 'Slack', tag: 'Communication' },
    { name: 'OpenAI', tag: 'AI API' },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#07090E] text-white relative overflow-hidden border-t border-white/[0.06]">
      
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-transparent rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-white/[0.05] border border-white/10 text-amber-400">
            <Zap className="w-3.5 h-3.5" />
            <span>3-Step Guided Journey</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {isSpendIQ ? (
              <>
                Get Your Finances{' '}
                <span className="font-serif italic font-normal gradient-text-iridescent">
                  Under Control.
                </span>
              </>
            ) : (
              <>
                Get Your Career Readiness{' '}
                <span className="font-serif italic font-normal gradient-text-iridescent">
                  Under Control.
                </span>
              </>
            )}
          </h2>

          <p className="text-slate-400 text-sm sm:text-base">
            {isSpendIQ
              ? 'From account connection to automated subscription optimization in under two minutes.'
              : 'A structured, algorithmic process designed to take you from college fundamentals to campus placement offers.'}
          </p>
        </div>

        {/* 3 Step Connected Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group relative rounded-3xl p-[1px] bg-gradient-to-b from-white/15 via-white/5 to-transparent hover:from-amber-400/40 hover:to-indigo-500/20 transition-all duration-300 shadow-xl"
              >
                <div className="h-full rounded-[23px] bg-[#0A0D15] p-7 border border-white/[0.08] flex flex-col justify-between space-y-6">
                  
                  {/* Top: Step Number & Icon */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-3xl sm:text-4xl font-black text-white/20 group-hover:text-amber-400 transition-colors">
                        {step.num}
                      </span>
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${step.color} p-[1px] shadow-lg`}>
                        <div className="w-full h-full rounded-[15px] bg-[#0A0D15] flex items-center justify-center text-white group-hover:scale-105 transition-transform">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
                      {step.subtitle}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>

                  {/* Bottom indicator */}
                  <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>Phase {idx + 1} of 3</span>
                    <span className="flex items-center gap-1 text-slate-400 group-hover:text-amber-400 transition-colors">
                      Automated <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                </div>
              </div>
            );
          })}

        </div>

        {/* Brand Logos Marquee (Matching bottom right of Dribbble screenshot!) */}
        <div className="pt-10 border-t border-white/[0.08] space-y-4 text-center">
          <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
            {isSpendIQ
              ? 'Integrates seamlessly with all major providers & cards'
              : 'Students placed at leading global technology powerhouses'}
          </p>

          <div className="overflow-hidden relative py-4 mask-gradient">
            <div className="animate-marquee flex items-center gap-12 sm:gap-16">
              {[...brandLogos, ...brandLogos].map((brand, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors cursor-default whitespace-nowrap"
                >
                  <span className="text-lg sm:text-xl font-bold tracking-tight text-white/70 hover:text-white">
                    {brand.name}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-400">
                    {brand.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
