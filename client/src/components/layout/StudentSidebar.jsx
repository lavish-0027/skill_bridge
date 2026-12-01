import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Compass,
  ClipboardCheck,
  TrendingUp,
  Milestone,
  FolderGit2,
  Briefcase,
  FileSearch,
  Sparkles,
  ArrowLeft,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const studentNavItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', path: '/student/profile', icon: User },
  { label: 'Career Goal', path: '/student/careers', icon: Compass },
  { label: 'Skill Assessment', path: '/student/assessment', icon: ClipboardCheck },
  { label: 'Skill Gap', path: '/student/skill-gap', icon: TrendingUp },
  { label: 'Learning Roadmap', path: '/student/roadmap', icon: Milestone },
  { label: 'Projects', path: '/student/projects', icon: FolderGit2 },
  { label: 'Opportunities', path: '/student/opportunities', icon: Briefcase },
  { label: 'Resume Analyzer', path: '/student/resume-analyzer', icon: FileSearch },
  { label: 'AI Assistant', path: '/student/ai-assistant', icon: Sparkles },
];

export default function StudentSidebar({ mobileOpen, onClose }) {
  const location = useLocation();
  const { user } = useAuth();

  const studentName = user?.name || 'Student';
  // Strictly sanitize role: NEVER display MongoDB ObjectIds, hashes, or numeric strings
  const getCleanRole = () => {
    const raw = typeof user?.targetCareer === 'object' 
      ? user?.targetCareer?.title 
      : (typeof user?.targetCareer === 'string' ? user.targetCareer : '');
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    // Block 24-character hex ObjectIds or strings consisting mostly of numbers/hex
    if (/^[0-9a-fA-F]{24}$/.test(trimmed) || /^[0-9]+$/.test(trimmed)) {
      return '';
    }
    return trimmed;
  };
  const targetRole = getCleanRole();

  const getInitials = (name) => {
    if (!name) return 'ST';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const initials = getInitials(studentName);

  const isActive = (path) => location.pathname === path;

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[#0A0D15] border-r border-white/[0.08] w-64 text-slate-200">
      {/* Brand & Back Link */}
      <div>
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white leading-none">
                Skill<span className="text-amber-400">Bridge</span>
              </span>
              <span className="text-[9px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
                AI Career Portal
              </span>
            </div>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Student Workspace
          </div>
          {studentNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-white/[0.08] text-white font-semibold border border-white/10 shadow-sm'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
                )}
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Student Profile Card Footer */}
      <div className="p-4 border-t border-white/[0.08] bg-[#07090E]/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 via-orange-500 to-indigo-600 text-slate-950 font-bold flex items-center justify-center text-xs shadow-md">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-white truncate">
              {studentName}
            </div>
            {targetRole && (
              <div className="text-[11px] text-amber-400/90 truncate font-medium">
                {targetRole}
              </div>
            )}
          </div>
        </div>

        <Link
          to="/"
          className="mt-3.5 flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 font-medium transition-colors pt-2.5 border-t border-white/[0.06]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Public Site</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
