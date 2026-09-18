import React from 'react';
import { ArrowRight, Sparkles, CheckCircle2, TrendingUp, Compass, Award, Terminal, Code2 } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';

export default function Hero() {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-100/50 dark:from-brand-950/40 to-indigo-100/30 dark:to-indigo-950/20 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-blue-100/40 dark:bg-blue-950/20 rounded-full blur-2xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Messaging & CTAs */}
          <div className="lg:col-span-7 text-left space-y-6">
            {/* Top Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span>Next-Gen Placement Platform for Engineering Students</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Bridge the Gap Between{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400">
                Your Skills
              </span>{' '}
              and Your Career
            </h1>

            {/* Subtext */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              SkillBridge empowers students to identify critical skill gaps, follow personalized industry roadmaps, build resume-worthy capstone projects, and confidently prepare for high-impact internship and placement opportunities.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => scrollToSection('how-it-works')}
              >
                Get Started
              </Button>
              <Button
                variant="secondary"
                size="lg"
                icon={Compass}
                onClick={() => scrollToSection('careers')}
              >
                Explore Careers
              </Button>
            </div>

            {/* Micro Highlights */}
            <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 gap-4 max-w-lg">
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">7+</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Career Pathways</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">100%</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Personalized Flow</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">0 to 1</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Placement Ready</div>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Dashboard Card Mockup */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xl dark:shadow-2xl shadow-slate-200/50 dark:shadow-black/50 p-5 sm:p-6 overflow-hidden transition-colors duration-200">
              
              {/* Card Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                    SK
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">Alex Sharma</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">B.Tech CSE (AIML) · 5th Semester</p>
                  </div>
                </div>
                <Badge variant="emerald" size="sm" icon={Award}>
                  Target: AI/ML Engineer
                </Badge>
              </div>

              {/* Career Readiness Progress */}
              <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    Overall Placement Readiness
                  </span>
                  <span className="text-brand-600 dark:text-brand-400 font-bold">78%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-brand-600 to-indigo-500 h-2 rounded-full w-[78%] transition-all duration-500" />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                  <span>Foundations: 95%</span>
                  <span>Core Tech: 80%</span>
                  <span>Projects: 60%</span>
                </div>
              </div>

              {/* Skills Diagnostic Breakdown */}
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Verified Competencies</span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">8 Verified</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="emerald" size="sm">Python 3</Badge>
                  <Badge variant="emerald" size="sm">Data Structures</Badge>
                  <Badge variant="emerald" size="sm">Git/GitHub</Badge>
                  <Badge variant="emerald" size="sm">Scikit-Learn</Badge>
                  <Badge variant="emerald" size="sm">Pandas & NumPy</Badge>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Identified Skill Gap (To Learn)</span>
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">2 Urgent</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="amber" size="sm">Docker / Deployment</Badge>
                  <Badge variant="amber" size="sm">PyTorch Deep Learning</Badge>
                  <Badge variant="slate" size="sm">REST API Integration</Badge>
                </div>
              </div>

              {/* Current Active Milestone */}
              <div className="mt-5 p-3 rounded-xl bg-brand-50/60 dark:bg-brand-950/40 border border-brand-100 dark:border-brand-900/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center">
                    <Code2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">Recommended Project</div>
                    <div className="text-[11px] text-brand-700 dark:text-brand-300">Predictive Placement Model API</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 cursor-pointer">
                  View &rarr;
                </span>
              </div>

            </div>

            {/* Decorative Floating Pill */}
            <div className="hidden sm:flex absolute -bottom-4 -left-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2 rounded-xl shadow-lg items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Personalized Roadmap Generated</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
