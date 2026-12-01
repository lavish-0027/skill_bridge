import React from 'react';
import { ArrowRight, Sparkles, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { useLandingMode } from '../../context/LandingModeContext';

export default function CTA() {
  const { isSpendIQ } = useLandingMode();

  return (
    <section id="cta" className="py-24 bg-[#07090E] text-white relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-amber-400/40 via-white/10 to-indigo-500/20 shadow-2xl overflow-hidden">
          
          {/* Inner Radiant Container */}
          <div className="relative rounded-[23px] bg-[#0A0D15] p-8 sm:p-14 lg:p-20 overflow-hidden text-center">
            
            {/* Top Amber Aurora Flare */}
            <div 
              className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full blur-[100px] pointer-events-none opacity-80"
              style={{
                background: 'radial-gradient(circle, rgba(245, 158, 11, 0.35) 0%, rgba(234, 88, 12, 0.25) 40%, transparent 80%)',
              }}
            />
            {/* Indigo Flare */}
            <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full text-xs font-semibold bg-white/[0.06] border border-white/15 text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isSpendIQ
                    ? 'Start Saving Real Money Every Month'
                    : 'Ready for Your 2026 Campus Placement Drive?'}
                </span>
              </div>

              {/* Main Heading */}
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
                {isSpendIQ ? (
                  <>
                    Take Control of Your Subscriptions{' '}
                    <span className="font-serif italic font-normal gradient-text-iridescent block sm:inline">
                      Today.
                    </span>
                  </>
                ) : (
                  <>
                    Start Building Your Personalized Career Roadmap{' '}
                    <span className="font-serif italic font-normal gradient-text-iridescent block sm:inline">
                      Today.
                    </span>
                  </>
                )}
              </h2>

              <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                {isSpendIQ
                  ? 'Join over 50,000 users who stopped leaking money on forgotten recurring bills. Create your free dashboard in seconds.'
                  : 'Don’t leave campus placements to guesswork. Diagnose your skill gaps, follow curated roadmaps, build resume-clearing projects, and step into interviews with verified confidence.'}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <a
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm font-bold text-slate-950 bg-white hover:bg-amber-300 transition-all duration-300 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(245,158,11,0.5)] hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span>{isSpendIQ ? 'Start Free Trial Now' : 'Get Started Free'}</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </a>

                <a
                  href="#dashboard-preview"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full text-sm font-semibold text-slate-300 hover:text-white glass-pill hover:bg-white/10 transition-all cursor-pointer"
                >
                  <span>View Dashboard Preview</span>
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{isSpendIQ ? 'No credit card required' : '100% Free Foundation'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>{isSpendIQ ? 'Bank-grade 256-bit security' : 'Verified Industry Curriculum'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>{isSpendIQ ? 'Cancel anytime in 1-click' : 'Real-time placement alerts'}</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
