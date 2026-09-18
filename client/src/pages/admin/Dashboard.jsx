import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Compass,
  Award,
  HelpCircle,
  FolderGit2,
  Briefcase,
  TrendingUp,
  Plus,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  UserCheck,
  Building,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import adminApi from '../../api/adminApi';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getDashboardStats();
      if (res.success && res.data) {
        setStats(res.data);
      } else {
        throw new Error(res.message || 'Failed to retrieve analytics');
      }
    } catch (err) {
      console.error('Admin dashboard error:', err);
      setError('Unable to synchronize live platform analytics from MongoDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statCards = [
    {
      label: 'Total Registered',
      value: stats?.totalUsers ?? '...',
      sub: `${stats?.totalStudents ?? 0} students, ${stats?.totalAdmins ?? 0} admins`,
      icon: Users,
      link: '/admin/users',
      color: 'indigo',
    },
    {
      label: 'Career Tracks',
      value: stats?.totalCareers ?? '...',
      sub: 'Active technical pathways',
      icon: Compass,
      link: '/admin/careers',
      color: 'blue',
    },
    {
      label: 'Tracked Skills',
      value: stats?.totalSkills ?? '...',
      sub: 'Verified skill taxonomy',
      icon: Award,
      link: '/admin/skills',
      color: 'emerald',
    },
    {
      label: 'Assessment Questions',
      value: stats?.totalAssessmentQuestions ?? '...',
      sub: 'Diagnostic test bank',
      icon: HelpCircle,
      link: '/admin/assessment-questions',
      color: 'indigo',
    },
    {
      label: 'Curated Projects',
      value: stats?.totalProjects ?? '...',
      sub: 'Capstone blueprints',
      icon: FolderGit2,
      link: '/admin/projects',
      color: 'purple',
    },
    {
      label: 'Placement Drives',
      value: stats?.totalOpportunities ?? '...',
      sub: 'Live internships & jobs',
      icon: Briefcase,
      link: '/admin/opportunities',
      color: 'rose',
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Institutional Control Center"
        title="Admin Control Center"
        subtitle="Live platform governance, verified academic taxonomies, curriculum blueprints, and campus recruitment operations."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchStats}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
          </div>
        }
      />

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchStats}
            className="text-xs font-semibold text-rose-700 underline hover:text-rose-900 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Quick Actions Ribbon */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-brand-600" /> Quick Management Actions
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/admin/careers">
            <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-brand-500/50 flex items-center gap-1.5 transition-colors cursor-pointer">
              <Plus className="w-3.5 h-3.5 text-brand-600" /> Add Career Track
            </button>
          </Link>
          <Link to="/admin/skills">
            <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-brand-500/50 flex items-center gap-1.5 transition-colors cursor-pointer">
              <Plus className="w-3.5 h-3.5 text-brand-600" /> Add Technical Skill
            </button>
          </Link>
          <Link to="/admin/assessment-questions">
            <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-brand-500/50 flex items-center gap-1.5 transition-colors cursor-pointer">
              <Plus className="w-3.5 h-3.5 text-brand-600" /> Add Assessment Question
            </button>
          </Link>
          <Link to="/admin/projects">
            <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-brand-500/50 flex items-center gap-1.5 transition-colors cursor-pointer">
              <Plus className="w-3.5 h-3.5 text-brand-600" /> Add Project Blueprint
            </button>
          </Link>
          <Link to="/admin/opportunities">
            <button className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-brand-500/50 flex items-center gap-1.5 transition-colors cursor-pointer">
              <Plus className="w-3.5 h-3.5 text-brand-600" /> Post Placement Drive
            </button>
          </Link>
        </div>
      </div>

      {/* Core Database Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card
              key={stat.label}
              padding="md"
              className="flex flex-col justify-between hover:border-slate-300 transition-colors shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-2 text-xs text-slate-500">
                  <span className="truncate">{stat.label}</span>
                  <Icon className="w-4 h-4 text-brand-600 flex-shrink-0" />
                </div>
                <div className="text-2xl font-extrabold text-slate-900">
                  {stat.value}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">{stat.sub}</p>
              </div>

              <Link
                to={stat.link}
                className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center justify-between w-full"
              >
                <span>Manage</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </Card>
          );
        })}
      </div>

      {/* 2 Split Tables: Recent Cohort Registrations + Recent Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Student Cohort */}
        <Card padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-600" /> Recent Student Signups
              </h3>
              <p className="text-xs text-slate-500">Latest active student profiles on SkillBridge</p>
            </div>
            <Link
              to="/admin/users"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200/80">
                <tr>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Target Career</th>
                  <th className="px-4 py-3">Branch / Sem</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {!stats?.recentUsers || stats.recentUsers.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-slate-500">
                      No student records found in database.
                    </td>
                  </tr>
                ) : (
                  stats.recentUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{u.name}</div>
                        <div className="text-[10px] text-slate-500">{u.email}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {u.targetCareer?.title || 'Not Selected'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {u.branch || 'CSE'} ({u.semester || '5th'})
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/users/${u._id}`}
                          className="text-brand-600 hover:text-brand-700 font-semibold text-[11px]"
                        >
                          View Profile
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Opportunities */}
        <Card padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-600" /> Recent Placement Drives
              </h3>
              <p className="text-xs text-slate-500">Campus hiring drives and internships</p>
            </div>
            <Link
              to="/admin/opportunities"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200/80">
                <tr>
                  <th className="px-4 py-3">Role / Company</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {!stats?.recentOpportunities || stats.recentOpportunities.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-slate-500">
                      No active opportunities listed.
                    </td>
                  </tr>
                ) : (
                  stats.recentOpportunities.map((opp) => (
                    <tr key={opp._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{opp.title}</div>
                        <div className="text-[10px] text-slate-500">{opp.company}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {opp.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            opp.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {opp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500">
                        {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Rolling'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
