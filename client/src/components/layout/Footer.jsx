import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Activity, Mail, MapPin, Heart } from 'lucide-react';
import { useLandingMode } from '../../context/LandingModeContext';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { isSpendIQ } = useLandingMode();

  return (
    <footer id="about" className="bg-[#05060A] text-slate-300 pt-16 pb-12 border-t border-white/[0.08] relative overflow-hidden">
      
      {/* Ambient footer glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-amber-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-12">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                {isSpendIQ ? <Activity className="w-5 h-5 text-white" /> : <Sparkles className="w-5 h-5 text-white" />}
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                {isSpendIQ ? (
                  <>Spend<span className="text-amber-400">IQ</span></>
                ) : (
                  <>Skill<span className="text-amber-400">Bridge</span></>
                )}
              </span>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              {isSpendIQ
                ? 'Personal finance & recurring subscription management SaaS platform. Bringing clarity, predictive alerts, and effortless savings to your monthly spending.'
                : 'Empowering engineering students to diagnose syllabus deficits, master personalized roadmaps, build real-world capstones, and unlock dream campus placement offers.'}
            </p>

            <div className="pt-2 flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="GitHub"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="LinkedIn"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.45 1.45 0 0 0 1.46-1.45 1.46 1.46 0 0 0-1.46-1.46 1.46 1.46 0 0 0-1.46 1.46 1.45 1.45 0 0 0 1.46 1.45m1.38 9.74v-8.37H5.08v8.37z" />
                </svg>
              </a>
              <a
                href="mailto:contact@spend-iq.com"
                className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-white tracking-wider uppercase mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <li><Link to="/" className="hover:text-amber-400 transition-colors">Home</Link></li>
              <li><Link to="/features" className="hover:text-amber-400 transition-colors">Features</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition-colors">How It Works</Link></li>
              <li><Link to="/about" className="hover:text-amber-400 transition-colors">About Us</Link></li>
              <li><Link to="/faq" className="hover:text-amber-400 transition-colors">FAQs & Knowledgebase</Link></li>
            </ul>
          </div>

          {/* Col 3: Core Capabilities */}
          <div>
            <h3 className="text-xs font-semibold text-white tracking-wider uppercase mb-4">
              {isSpendIQ ? 'Capabilities' : 'Modules'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              {isSpendIQ ? (
                <>
                  <li><a href="#dashboard-preview" className="hover:text-amber-400 transition-colors">Recurring Spend Tracker</a></li>
                  <li><a href="#dashboard-preview" className="hover:text-amber-400 transition-colors">Annual History Graph</a></li>
                  <li><a href="#dashboard-preview" className="hover:text-amber-400 transition-colors">Account Balance Sync</a></li>
                  <li><a href="#dashboard-preview" className="hover:text-amber-400 transition-colors">Bill Reminder Alerts</a></li>
                  <li><a href="#dashboard-preview" className="hover:text-amber-400 transition-colors">Cancellation Assistant</a></li>
                </>
              ) : (
                <>
                  <li><a href="#features" className="hover:text-amber-400 transition-colors">Skill Diagnostic Test</a></li>
                  <li><a href="#features" className="hover:text-amber-400 transition-colors">Curated Roadmaps</a></li>
                  <li><a href="#features" className="hover:text-amber-400 transition-colors">Capstone Blueprints</a></li>
                  <li><a href="#features" className="hover:text-amber-400 transition-colors">ATS Resume Analyzer</a></li>
                  <li><a href="#features" className="hover:text-amber-400 transition-colors">AI Placement Advisor</a></li>
                </>
              )}
            </ul>
          </div>

          {/* Col 4: Trust & Security */}
          <div>
            <h3 className="text-xs font-semibold text-white tracking-wider uppercase mb-4">
              Trust & System
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0 animate-pulse" />
                <span>All Systems Operational (99.98% SLA)</span>
              </li>
              <li>
                <span>Bank-grade 256-bit AES encryption</span>
              </li>
              <li>
                <span>SOC2 Type II & GDPR Compliant</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} {isSpendIQ ? 'SpendIQ Inc.' : 'SkillBridge'}. All rights reserved.</p>
          <p className="flex items-center gap-1.5 text-slate-400">
            Crafted with modern React, Tailwind CSS & 60fps animations
          </p>
        </div>
      </div>
    </footer>
  );
}
