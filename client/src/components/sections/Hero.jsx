import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  Activity, 
  Search, 
  Bell, 
  CreditCard, 
  TrendingUp, 
  CheckCircle2, 
  ShieldCheck, 
  Calendar, 
  PieChart, 
  Layers, 
  Flame, 
  DollarSign, 
  Plus, 
  SlidersHorizontal,
  ChevronRight,
  Zap,
  Award
} from 'lucide-react';
import { useLandingMode } from '../../context/LandingModeContext';

export default function Hero() {
  const { isSpendIQ, mode } = useLandingMode();
  
  // Interactive Monthly Pillar Bar state
  const [activeMonthIndex, setActiveMonthIndex] = useState(5); // June default
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  // Animated counters
  const [counter, setCounter] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = 100;
    const duration = 1200;
    const stepTime = Math.abs(Math.floor(duration / end));
    const timer = setInterval(() => {
      start += 1;
      setCounter(start);
      if (start >= end) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, []);

  // 3D Tilt calculation
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Dampen effect for smooth luxury feel
    setMousePos({
      x: (x / (rect.width / 2)) * 6,
      y: -(y / (rect.height / 2)) * 6,
    });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setIsHovered(false);
  };

  // 12 Months data for Annual Spending / Readiness History
  const monthsData = isSpendIQ
    ? [
        { month: 'Jan', val: 180, subs: 80, ent: 60, misc: 40 },
        { month: 'Feb', val: 210, subs: 90, ent: 70, misc: 50 },
        { month: 'Mar', val: 195, subs: 85, ent: 65, misc: 45 },
        { month: 'Apr', val: 240, subs: 105, ent: 80, misc: 55 },
        { month: 'May', val: 260, subs: 110, ent: 90, misc: 60 },
        { month: 'Jun', val: 284, subs: 120, ent: 100, misc: 64 }, // Active highlight in Dribbble shot!
        { month: 'Jul', val: 230, subs: 100, ent: 75, misc: 55 },
        { month: 'Aug', val: 250, subs: 110, ent: 85, misc: 55 },
        { month: 'Sep', val: 220, subs: 95, ent: 75, misc: 50 },
        { month: 'Oct', val: 275, subs: 115, ent: 95, misc: 65 },
        { month: 'Nov', val: 245, subs: 105, ent: 85, misc: 55 },
        { month: 'Dec', val: 290, subs: 125, ent: 105, misc: 60 },
      ]
    : [
        { month: 'Jan', val: 45, dsa: 60, ml: 40, cloud: 35 },
        { month: 'Feb', val: 52, dsa: 68, ml: 48, cloud: 40 },
        { month: 'Mar', val: 60, dsa: 75, ml: 55, cloud: 50 },
        { month: 'Apr', val: 68, dsa: 82, ml: 65, cloud: 58 },
        { month: 'May', val: 74, dsa: 88, ml: 75, cloud: 60 },
        { month: 'Jun', val: 78, dsa: 92, ml: 84, cloud: 68 }, // Active
        { month: 'Jul', val: 82, dsa: 94, ml: 86, cloud: 72 },
        { month: 'Aug', val: 85, dsa: 95, ml: 88, cloud: 75 },
        { month: 'Sep', val: 87, dsa: 96, ml: 90, cloud: 78 },
        { month: 'Oct', val: 90, dsa: 98, ml: 92, cloud: 82 },
        { month: 'Nov', val: 92, dsa: 98, ml: 94, cloud: 85 },
        { month: 'Dec', val: 95, dsa: 100, ml: 95, cloud: 90 },
      ];

  const activeMonth = monthsData[activeMonthIndex] || monthsData[5];

  // Quick stats values
  const statsList = isSpendIQ
    ? [
        { label: 'Registered Users', value: '50K+' },
        { label: 'Subscriptions Tracked', value: '2.4M+' },
        { label: 'Bills Monitored Monthly', value: '180K+' },
        { label: 'Countries Reached', value: '120+' },
      ]
    : [
        { label: 'Registered Students', value: '50K+' },
        { label: 'Competencies Evaluated', value: '2.4M+' },
        { label: 'Roadmaps Completed', value: '180K+' },
        { label: 'Partner Engineering Colleges', value: '120+' },
      ];

  return (
    <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 overflow-hidden bg-[#07090E] text-white">
      
      {/* 1. Dramatic Ambient Aurora Lighting (Sunset Amber -> Deep Indigo Mesh) */}
      <div 
        className="absolute -top-36 left-1/2 -translate-x-1/2 w-[720px] sm:w-[960px] h-[480px] rounded-full blur-[130px] pointer-events-none -z-0 opacity-80"
        style={{
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.28) 0%, rgba(234, 88, 12, 0.22) 35%, rgba(99, 102, 241, 0.15) 70%, transparent 100%)',
        }}
      />
      <div 
        className="absolute top-20 left-1/2 -translate-x-1/2 w-[1100px] h-[600px] rounded-full blur-[160px] pointer-events-none -z-0 opacity-50"
        style={{
          background: 'radial-gradient(ellipse, rgba(99, 102, 241, 0.18) 0%, rgba(168, 85, 247, 0.12) 40%, transparent 80%)',
        }}
      />
      {/* Subtle Dot Mesh */}
      <div className="absolute inset-0 bg-dot-grid opacity-35 pointer-events-none -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* 2. Top Announcement Pill (Centered) */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <a
            href={isSpendIQ ? '#pricing' : '#how-it-works'}
            className="group inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium glass-pill text-slate-300 hover:text-white hover:border-amber-400/40 transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.03)] hover:shadow-[0_0_25px_rgba(245,158,11,0.2)]"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>
              {isSpendIQ
                ? 'Take control of your subscriptions. Start your free trial today.'
                : 'Take control of your engineering career. Start your free readiness roadmap.'}
            </span>
            <span className="font-semibold text-amber-400 group-hover:translate-x-0.5 transition-transform flex items-center">
              {isSpendIQ ? 'Get Started' : 'Start Assessment'}
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </span>
          </a>
        </div>

        {/* 3. Main Headline & Subtitle */}
        <div className="text-center max-w-4xl mx-auto space-y-5 sm:space-y-6">
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-white leading-[1.08]">
            Take Control of Every{' '}
            <span className="block sm:inline font-serif italic font-normal gradient-text-iridescent select-none pb-1">
              {isSpendIQ ? 'Subscription.' : 'Placement.'}
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-normal">
            {isSpendIQ
              ? 'SpendIQ brings all your recurring expenses into one intelligent dashboard, so you can track subscriptions, monitor billing dates, identify unnecessary spending, and save more every month.'
              : 'SkillBridge brings all your academic competencies into one intelligent dashboard, so you can track readiness, monitor interview milestones, identify critical skill gaps, and land your dream placement.'}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={isSpendIQ ? '#pricing' : '#how-it-works'}
              className="relative inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold text-slate-950 bg-white hover:bg-amber-300 transition-all duration-300 shadow-[0_0_25px_rgba(255,255,255,0.25)] hover:shadow-[0_0_35px_rgba(245,158,11,0.5)] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>{isSpendIQ ? 'Start Free Trial' : 'Start Free Assessment'}</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </a>

            <a
              href="#dashboard-preview"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-slate-300 hover:text-white glass-pill hover:bg-white/10 transition-all duration-200 cursor-pointer"
            >
              <span>Explore Live Dashboard</span>
              <Activity className="w-4 h-4 text-amber-400" />
            </a>
          </div>
        </div>

        {/* 4. The 3D Floating Hero Dashboard Card Preview */}
        <div id="dashboard-preview" className="mt-14 sm:mt-20 perspective-container">
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={handleMouseLeave}
            style={{
              transform: isHovered
                ? `rotateX(${mousePos.y}deg) rotateY(${mousePos.x}deg) scale3d(1.01, 1.01, 1.01)`
                : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
              transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
            className="relative mx-auto max-w-5xl rounded-3xl p-[1px] bg-gradient-to-b from-white/20 via-white/10 to-transparent shadow-[0_30px_100px_-20px_rgba(0,0,0,0.9),0_0_60px_-15px_rgba(245,158,11,0.15)] group"
          >
            {/* Ambient Backlight for Dashboard */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-500/20 via-indigo-500/20 to-purple-500/20 blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-500 -z-10" />

            {/* Inner Dashboard Body */}
            <div className="rounded-[23px] bg-[#0A0D15] border border-white/[0.08] p-4 sm:p-6 lg:p-7 overflow-hidden text-slate-200">
              
              {/* Top Navigation Bar of Dashboard */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-white/[0.07] gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                    {isSpendIQ ? <Activity className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{isSpendIQ ? 'SpendIQ' : 'SkillBridge'}</span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/[0.06] text-amber-400 border border-amber-400/20">
                        {isSpendIQ ? 'Pro Workspace' : 'B.Tech AIML'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {isSpendIQ ? 'Personal subscription overview & intelligence' : 'Campus placement readiness & telemetry'}
                    </div>
                  </div>
                </div>

                {/* Dashboard Search & User pill */}
                <div className="flex items-center gap-3">
                  <div className="relative hidden md:block">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      readOnly
                      placeholder={isSpendIQ ? 'Search recurring bills, plans...' : 'Search skills, milestones, tests...'}
                      className="w-56 pl-8 pr-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300 placeholder-slate-500 focus:outline-none"
                    />
                  </div>

                  <button className="p-2 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-white transition-colors relative">
                    <Bell className="w-3.5 h-3.5" />
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                  </button>

                  <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 to-indigo-500 flex items-center justify-center text-slate-950 font-bold text-[10px]">
                      {isSpendIQ ? 'MS' : 'AS'}
                    </div>
                    <span className="text-xs font-medium text-slate-200">
                      {isSpendIQ ? 'Mike Samuels' : 'Alex Sharma'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dashboard Layout: Mini Sidebar + Main Widgets */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
                
                {/* Mini Sidebar */}
                <div className="hidden lg:col-span-2 lg:flex flex-col justify-between py-1 border-r border-white/[0.06] pr-4 space-y-1">
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2">Navigation</span>
                    <button className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-white/[0.08] text-white text-xs font-medium text-left">
                      <PieChart className="w-3.5 h-3.5 text-amber-400" />
                      <span>Dashboard</span>
                    </button>
                    <button className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.04] text-xs font-medium text-left transition-colors">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{isSpendIQ ? 'Subscriptions' : 'Skills Matrix'}</span>
                    </button>
                    <button className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.04] text-xs font-medium text-left transition-colors">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>{isSpendIQ ? 'Expenses' : 'Projects'}</span>
                    </button>
                    <button className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.04] text-xs font-medium text-left transition-colors">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{isSpendIQ ? 'Billing Dates' : 'Roadmap'}</span>
                    </button>
                    <button className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.04] text-xs font-medium text-left transition-colors">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{isSpendIQ ? 'Savings Plan' : 'AI Assistant'}</span>
                    </button>
                  </div>

                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/10 to-indigo-500/10 border border-amber-400/20 text-[11px]">
                    <div className="font-semibold text-amber-300">
                      {isSpendIQ ? 'Savings Alert' : 'Target Offer'}
                    </div>
                    <div className="text-slate-400 text-[10px] mt-0.5">
                      {isSpendIQ ? 'Save $42/mo by canceling 2 duplicate trials.' : 'Top placement matches in AI Engineering.'}
                    </div>
                  </div>
                </div>

                {/* Main Widgets Area (10 cols) */}
                <div className="lg:col-span-10 space-y-5">
                  
                  {/* Top Stats Cards Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Widget 1: Primary Spend / Readiness Card */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-white/10 transition-colors relative overflow-hidden">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{isSpendIQ ? 'Total Monthly Recurring Spend' : 'Overall Placement Readiness'}</span>
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <TrendingUp className="w-3 h-3" />
                          {isSpendIQ ? '+12% from last month' : '+14% this month'}
                        </span>
                      </div>

                      <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-2">
                        <span>{isSpendIQ ? '$284.50' : '78.4%'}</span>
                        <span className="text-xs font-normal text-slate-500">
                          {isSpendIQ ? '/ 24 subscriptions' : '· AI/ML Engineer Track'}
                        </span>
                      </div>

                      {/* Mini breakdown indicators */}
                      <div className="mt-3.5 pt-3 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-slate-500 block">{isSpendIQ ? 'Highest Cost:' : 'Target CTC:'}</span>
                          <span className="font-semibold text-slate-200">
                            {isSpendIQ ? '$110.00 Netflix' : '₹18.5 LPA (Gold Tier)'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">{isSpendIQ ? 'Lowest Cost:' : 'Skill Competency:'}</span>
                          <span className="font-semibold text-slate-200">
                            {isSpendIQ ? '$9.99 Spotify' : '8 Verified · 2 In Gap'}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Progress Bar */}
                      <div className="mt-3 w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 transition-all duration-1000"
                          style={{ width: `${counter * 0.784}%` }}
                        />
                      </div>
                    </div>

                    {/* Widget 2: Account Balance / XP Score Card */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-white/10 transition-colors flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{isSpendIQ ? 'Account Balance' : 'Career Credits & XP'}</span>
                          <span className="text-[10px] text-amber-400 font-semibold px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20">
                            {isSpendIQ ? '450 points' : 'Level 4 Master'}
                          </span>
                        </div>
                        <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                          {isSpendIQ ? '$3,842.75' : '3,842 XP'}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {isSpendIQ
                            ? 'Pay subscriptions and earn extra reward cash'
                            : 'Solve daily algorithmic sets to unlock placement drive access'}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button className="flex-1 py-1.5 px-3 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors shadow-sm">
                          {isSpendIQ ? 'Pay Bills' : 'Take Assessment'}
                        </button>
                        <button className="flex-1 py-1.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white font-semibold text-xs transition-colors border border-white/[0.08]">
                          {isSpendIQ ? 'Manage Subs' : 'View Roadmap'}
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Widget 3: Annual Spending History (Interactive Pillar Bar Chart from Dribbble shot!) */}
                  <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] relative">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-white flex items-center gap-2">
                          <span>{isSpendIQ ? 'Annual Spending History' : 'Annual Skill Progression'}</span>
                          <span className="text-[10px] text-slate-500 font-normal">2024 - 2026</span>
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {isSpendIQ
                            ? 'Track recurring spending throughout the year and compare expenses.'
                            : 'Track verified competency index and prepare for placement interviews.'}
                        </p>
                      </div>

                      {/* Filter pill */}
                      <div className="flex items-center gap-1.5 p-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-white/[0.08] text-white font-medium">All</span>
                        <span className="px-2 py-0.5 text-slate-400 hover:text-white cursor-pointer">
                          {isSpendIQ ? 'Entertainment' : 'Core DS'}
                        </span>
                        <span className="px-2 py-0.5 text-slate-400 hover:text-white cursor-pointer">
                          {isSpendIQ ? 'Cloud' : 'AI/ML'}
                        </span>
                      </div>
                    </div>

                    {/* Chart Container */}
                    <div className="relative pt-12 pb-2">
                      
                      {/* Floating Tooltip Card over Active Month (Matches the June 2024 card in the screenshot!) */}
                      <div 
                        className="absolute top-0 z-20 pointer-events-none transition-all duration-300"
                        style={{
                          left: `${(activeMonthIndex / 11) * 88 + 3}%`,
                          transform: 'translateX(-50%)',
                        }}
                      >
                        <div className="glass-card-dark px-3 py-2 rounded-xl text-[10px] border border-white/20 shadow-2xl min-w-[110px]">
                          <div className="font-bold text-white flex items-center justify-between pb-1 mb-1 border-b border-white/10">
                            <span>{activeMonth.month} 2024</span>
                            <span className="text-amber-400 font-mono font-bold">
                              {isSpendIQ ? `$${activeMonth.val}` : `${activeMonth.val}%`}
                            </span>
                          </div>
                          {isSpendIQ ? (
                            <div className="space-y-0.5 text-slate-300">
                              <div className="flex justify-between">
                                <span className="text-slate-400">Subs:</span>
                                <span>${activeMonth.subs}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Media:</span>
                                <span>${activeMonth.ent}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Cloud:</span>
                                <span>${activeMonth.misc}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-0.5 text-slate-300">
                              <div className="flex justify-between">
                                <span className="text-slate-400">DSA:</span>
                                <span>{activeMonth.dsa}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">AI/ML:</span>
                                <span>{activeMonth.ml}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">DevOps:</span>
                                <span>{activeMonth.cloud}%</span>
                              </div>
                            </div>
                          )}
                        </div>
                        {/* Triangle caret */}
                        <div className="w-2 h-2 bg-[#0E1118] border-r border-b border-white/20 transform rotate-45 mx-auto -mt-1" />
                      </div>

                      {/* 12 Pillar Bars */}
                      <div className="h-32 sm:h-40 flex items-end justify-between gap-1 sm:gap-2 px-1">
                        {monthsData.map((item, idx) => {
                          const isActive = idx === activeMonthIndex;
                          const heightPct = isSpendIQ
                            ? (item.val / 300) * 100
                            : item.val;

                          return (
                            <div
                              key={item.month}
                              onMouseEnter={() => setActiveMonthIndex(idx)}
                              className="flex-1 flex flex-col items-center gap-2 cursor-pointer group/bar relative"
                            >
                              <div className="w-full flex justify-center h-28 sm:h-36 items-end">
                                <div
                                  className={`w-full max-w-[22px] rounded-full transition-all duration-300 ${
                                    isActive
                                      ? 'bg-gradient-to-t from-blue-600 via-indigo-500 to-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.6)] scale-105'
                                      : 'bg-white/[0.08] hover:bg-white/[0.18]'
                                  }`}
                                  style={{ height: `${heightPct}%` }}
                                />
                              </div>
                              <span
                                className={`text-[10px] sm:text-xs font-medium transition-colors ${
                                  isActive ? 'text-amber-400 font-bold' : 'text-slate-500 group-hover/bar:text-slate-300'
                                }`}
                              >
                                {item.month}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                    </div>
                  </div>

                  {/* Widget 4: Live Activity Subscriptions / Milestone Badges */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                    <div className="flex items-center justify-between mb-3 text-xs">
                      <span className="font-bold text-white">
                        {isSpendIQ ? 'Active Subscriptions' : 'Core Verified Competencies'}
                      </span>
                      <span className="text-[11px] text-amber-400 hover:underline cursor-pointer">
                        {isSpendIQ ? 'View all 24 subs →' : 'View all 24 skills →'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {isSpendIQ ? (
                        <>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">Netflix</div>
                              <div className="text-[10px] text-slate-400">Renews in 4 days</div>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-200">$15.99</span>
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">Spotify</div>
                              <div className="text-[10px] text-slate-400">Renews in 12 days</div>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-200">$9.99</span>
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">AWS Cloud</div>
                              <div className="text-[10px] text-slate-400">Renews in 18 days</div>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-200">$48.00</span>
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">Figma Pro</div>
                              <div className="text-[10px] text-slate-400">Renews in 24 days</div>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-200">$12.00</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">PyTorch 2.0</div>
                              <div className="text-[10px] text-emerald-400 font-medium">95% Verified</div>
                            </div>
                            <Award className="w-4 h-4 text-amber-400" />
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">System Design</div>
                              <div className="text-[10px] text-amber-400 font-medium">88% Verified</div>
                            </div>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">AWS Certified</div>
                              <div className="text-[10px] text-indigo-400 font-medium">Active Capstone</div>
                            </div>
                            <Zap className="w-4 h-4 text-indigo-400" />
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white">React 19 & Next</div>
                              <div className="text-[10px] text-cyan-400 font-medium">Industry Ready</div>
                            </div>
                            <Sparkles className="w-4 h-4 text-cyan-400" />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          </div>
        </div>

        {/* 5. Stats Counter Bar (Matching bottom row of Hero in Dribbble shot!) */}
        <div className="mt-16 pt-10 border-t border-white/[0.08] grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto text-center">
          {statsList.map((stat, i) => (
            <div key={i} className="space-y-1">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-slate-400 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
