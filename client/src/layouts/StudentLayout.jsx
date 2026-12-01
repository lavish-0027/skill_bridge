import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Menu, Bell, ShieldCheck, User } from 'lucide-react';
import StudentSidebar from '../components/layout/StudentSidebar';
import ThemeToggle from '../components/common/ThemeToggle';
import FloatingAIChatbot from '../components/chat/FloatingAIChatbot';
import { useAuth } from '../context/AuthContext';

export default function StudentLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const studentName = user?.name || 'Student';
  const studentBranch = user?.branch || 'Computer Science & Engineering';

  // Helper to extract initials from name (e.g., "Lavish Kumar" -> "LK")
  const getInitials = (name) => {
    if (!name) return 'ST';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const initials = getInitials(studentName);

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex relative selection:bg-amber-400 selection:text-black">
      {/* Ambient workspace top aurora glow */}
      <div 
        className="fixed top-0 right-1/4 w-[600px] h-[300px] rounded-full blur-[140px] pointer-events-none -z-0 opacity-40"
        style={{
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.2) 0%, rgba(99, 102, 241, 0.15) 50%, transparent 80%)',
        }}
      />

      {/* Student Sidebar */}
      <StudentSidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 relative z-10">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-[#07090E]/85 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400">
              <span>Student Workspace</span>
              <span className="text-slate-600">/</span>
              <span className="text-amber-400 font-semibold">{studentBranch}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Quick Link to Admin Console */}
            <Link
              to="/admin/dashboard"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-all shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Demo</span>
            </Link>

            {/* Notification Bell */}
            <button
              onClick={() => alert('All placement notifications are up to date.')}
              className="relative p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-400 hover:text-white transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
            </button>

            {/* User Profile Pill */}
            <Link
              to="/student/profile"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full border border-white/10 hover:border-amber-400/40 transition-all bg-white/[0.04] hover:bg-white/[0.08] shadow-sm"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-indigo-600 text-slate-950 font-bold flex items-center justify-center text-xs shadow-sm">
                {initials}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-200">
                {studentName}
              </span>
            </Link>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Persistent Floating AI Chatbot Mentor */}
      <FloatingAIChatbot />
    </div>
  );
}
