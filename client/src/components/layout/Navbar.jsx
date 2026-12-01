import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Activity, Menu, X, ArrowRight, LogOut, User, Zap, Wallet, GraduationCap } from 'lucide-react';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useLandingMode } from '../../context/LandingModeContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { mode, isSpendIQ, toggleMode, setMode } = useLandingMode();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = isSpendIQ
    ? [
        { label: 'Product', path: '/#product' },
        { label: 'Features', path: '/#features' },
        { label: 'How It Works', path: '/#how-it-works' },
        { label: 'Pricing', path: '/#pricing' },
        { label: 'Resources', path: '/#resources' },
      ]
    : [
        { label: 'Home', path: '/' },
        { label: 'Features', path: '/features' },
        { label: 'Careers', path: '/careers' },
        { label: 'How It Works', path: '/how-it-works' },
        { label: 'About', path: '/about' },
        { label: 'FAQs', path: '/faq' },
      ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#07090E]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] py-3'
          : 'bg-[#07090E]/60 backdrop-blur-md border-b border-white/5 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-3 group">
              {isSpendIQ ? (
                <>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-all duration-300">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xl font-bold tracking-tight text-white leading-none">
                      Spend<span className="text-amber-400">IQ</span>
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-1">
                      Financial SaaS
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-all duration-300">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xl font-bold tracking-tight text-white leading-none">
                      Skill<span className="text-amber-400">Bridge</span>
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-1">
                      AI Career Platform
                    </span>
                  </div>
                </>
              )}
            </Link>

            {/* Interactive Showcase Mode Switcher Pill */}
            <div className="hidden lg:flex items-center p-1 rounded-full bg-white/[0.06] border border-white/10 backdrop-blur-md shadow-inner text-xs">
              <button
                type="button"
                onClick={() => setMode('skillbridge')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all duration-200 cursor-pointer ${
                  !isSpendIQ
                    ? 'bg-gradient-to-r from-indigo-500 to-brand-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>SkillBridge</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('spendiq')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all duration-200 cursor-pointer ${
                  isSpendIQ
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>SpendIQ Mode</span>
              </button>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.path}
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200 relative group py-1"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-indigo-500 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Desktop Auth State Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-white/10 hover:border-amber-400/50 bg-white/5 hover:bg-white/10 shadow-sm transition-all text-white"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-white leading-none truncate max-w-[120px]">
                      {user?.name}
                    </div>
                    <div className="text-[10px] text-amber-400 font-semibold capitalize mt-0.5">
                      {user?.role} Portal
                    </div>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-300 hover:text-white px-3.5 py-2 rounded-full transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="relative group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-950 bg-white hover:bg-amber-300 transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)]"
                >
                  <span>{isSpendIQ ? 'Get Started' : 'Get Started Free'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu & Mode Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleMode}
              className="p-2 rounded-lg text-xs bg-white/10 text-amber-300 border border-white/10"
              title="Toggle Mode"
            >
              {isSpendIQ ? 'SpendIQ' : 'SkillBridge'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0A0D14]/95 border-b border-white/10 px-4 pt-4 pb-6 space-y-4 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Preview Mode</span>
            <div className="flex gap-2">
              <button
                onClick={() => setMode('skillbridge')}
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  !isSpendIQ ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                SkillBridge
              </button>
              <button
                onClick={() => setMode('spendiq')}
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isSpendIQ ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/5 text-slate-300'
                }`}
              >
                SpendIQ
              </button>
            </div>
          </div>

          <nav className="flex flex-col space-y-2 pt-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium py-2 px-3 rounded-lg text-slate-200 hover:bg-white/5 hover:text-amber-400 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <Link
                to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-lg bg-white/5 flex items-center justify-between text-sm font-semibold text-white"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-white/15 text-sm font-semibold text-white hover:bg-white/5"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-bold shadow-lg"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
