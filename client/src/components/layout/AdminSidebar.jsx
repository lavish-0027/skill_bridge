import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Award,
  HelpCircle,
  FolderGit2,
  Briefcase,
  Users,
  ArrowLeft,
  ShieldAlert,
  X,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const adminNavItems = [
  { label: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Manage Careers', path: '/admin/careers', icon: Compass },
  { label: 'Manage Skills', path: '/admin/skills', icon: Award },
  { label: 'Assessment Questions', path: '/admin/assessment-questions', icon: HelpCircle },
  { label: 'Manage Projects', path: '/admin/projects', icon: FolderGit2 },
  { label: 'Manage Opportunities', path: '/admin/opportunities', icon: Briefcase },
  { label: 'Manage Users', path: '/admin/users', icon: Users },
];

export default function AdminSidebar({ mobileOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white text-slate-700 border-r border-slate-200 w-64">
      {/* Brand & Admin Badge */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-extrabold shadow-xs">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-base font-extrabold text-slate-900 leading-none">
                SkillBridge
              </div>
              <div className="text-[10px] font-semibold text-brand-600 uppercase tracking-wider mt-0.5">
                Admin Console
              </div>
            </div>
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

        {/* Navigation items */}
        <div className="px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            System Modules
          </div>
          {adminNavItems.map((item) => {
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

      {/* Footer: Admin Profile, Navigation & Logout */}
      <div className="p-3.5 border-t border-slate-100 bg-slate-50/60 space-y-2.5">
        {/* Admin profile snippet */}
        <div className="px-2 py-1.5 flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl">
          <div className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'Administrator'}</p>
            <p className="text-[10px] text-brand-600 uppercase tracking-wider font-semibold">Institutional Admin</p>
          </div>
        </div>

        <div className="space-y-1">
          <Link
            to="/student/dashboard"
            className="flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <span>Switch to Student View</span>
            <span>&rarr;</span>
          </Link>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit to Public Site</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />
          <div className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
