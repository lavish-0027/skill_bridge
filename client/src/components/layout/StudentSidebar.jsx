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
  const targetRole = user?.targetCareer?.title || (typeof user?.targetCareer === 'string' ? user.targetCareer : '') || 'Engineering Track';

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
    <div className="h-full flex flex-col justify-between bg-white border-r border-slate-200/80 w-64">
      {/* Brand & Back Link */}
      <div>
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Skill<span className="text-brand-600">Bridge</span>
            </span>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand-50 text-brand-700 font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Student Profile Card Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-slate-900 truncate">
              {studentName}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {targetRole}
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="mt-3.5 flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-brand-600 font-medium transition-colors pt-2 border-t border-slate-200/60"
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
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
          <div className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
