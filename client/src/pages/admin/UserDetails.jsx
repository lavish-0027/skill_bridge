import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Mail,
  GraduationCap,
  Building,
  Compass,
  Award,
  ShieldAlert,
  Calendar,
  FolderGit2,
  Briefcase,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import adminApi from '../../api/adminApi';

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState('student');
  const [updatingRole, setUpdatingRole] = useState(false);

  const fetchUser = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getUserById(id);
      if (res.success && res.user) {
        setUser(res.user);
        setSelectedRole(res.user.role);
      } else {
        throw new Error(res.message || 'User not found');
      }
    } catch (err) {
      console.error('Failed to load user details:', err);
      setError(err.message || 'Could not load student profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  const handleRoleChange = async () => {
    setUpdatingRole(true);
    try {
      const res = await adminApi.updateUserRole(id, selectedRole);
      if (res.success) {
        setUser((prev) => ({ ...prev, role: selectedRole }));
        setRoleModalOpen(false);
      } else {
        alert(res.message || 'Failed to update role.');
      }
    } catch (err) {
      alert(err.message || 'Error updating user role.');
    } finally {
      setUpdatingRole(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Loading student profile...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to User Directory
        </Link>
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{error || 'User not found.'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back button */}
      <div>
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to User Directory
        </Link>
      </div>

      {/* Header Profile Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center font-black text-xl flex-shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">{user.name}</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  user.role === 'admin'
                    ? 'bg-brand-50 text-brand-700 border border-brand-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {user.role === 'admin' ? 'Administrator' : 'Student'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> {user.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setRoleModalOpen(true)}
            className="text-xs"
          >
            Change Role
          </Button>
        </div>
      </div>

      {/* Academic & Platform Profile Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Academic Records */}
        <Card padding="md" className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <GraduationCap className="w-4 h-4 text-brand-600" /> Academic Information
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <p className="text-slate-500 uppercase font-semibold text-[10px]">Institution</p>
              <p className="font-semibold text-slate-800 mt-0.5">{user.college || 'Not Specified'}</p>
            </div>
            <div>
              <p className="text-slate-500 uppercase font-semibold text-[10px]">Degree / Education</p>
              <p className="font-semibold text-slate-800 mt-0.5">{user.education || 'B.Tech'}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-slate-500 uppercase font-semibold text-[10px]">Branch</p>
                <p className="font-semibold text-slate-800 mt-0.5">{user.branch || 'CSE'}</p>
              </div>
              <div>
                <p className="text-slate-500 uppercase font-semibold text-[10px]">Semester</p>
                <p className="font-semibold text-slate-800 mt-0.5">{user.semester || '5th'}</p>
              </div>
            </div>
            <div>
              <p className="text-slate-500 uppercase font-semibold text-[10px]">Member Since</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {new Date(user.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </Card>

        {/* Target Career & Telemetry */}
        <Card padding="md" className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <Compass className="w-4 h-4 text-blue-600" /> Career Alignment
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <p className="text-slate-500 uppercase font-semibold text-[10px]">Target Career Track</p>
              <p className="font-bold text-brand-600 text-sm mt-0.5">
                {user.targetCareer?.title || 'No Career Selected'}
              </p>
              {user.targetCareer?.category && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700">
                  {user.targetCareer.category}
                </span>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <p className="text-slate-500 text-[10px] font-semibold">Tracked Projects</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">{user.stats?.trackedProjects ?? 0}</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <p className="text-slate-500 text-[10px] font-semibold">Placement Drives</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">{user.stats?.trackedOpportunities ?? 0}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Self-Reported / Evaluated Skills */}
        <Card padding="md" className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <Award className="w-4 h-4 text-emerald-600" /> Skill Competencies
          </h3>

          {!user.skills || user.skills.length === 0 ? (
            <p className="text-xs text-slate-500">No skills declared yet.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {user.skills.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <span className="font-semibold text-slate-800">
                    {item.skill?.name || 'Skill'}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {item.level || 'Beginner'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Role Change Modal */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-brand-600" /> Manage Authorization Role
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Changing this account to <strong className="text-slate-900">admin</strong> will grant full access to platform-level taxonomies, question banks, and user records.
            </p>

            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={selectedRole === 'student'}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="text-brand-600 focus:ring-brand-500"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">Student Account</p>
                  <p className="text-[10px] text-slate-500">Regular learner access to assessments, roadmaps, and jobs</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value="admin"
                  checked={selectedRole === 'admin'}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="text-brand-600 focus:ring-brand-500"
                />
                <div>
                  <p className="text-xs font-bold text-brand-700">Institutional Administrator</p>
                  <p className="text-[10px] text-slate-500">Full administrative control over all SkillBridge data</p>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setRoleModalOpen(false)}
                disabled={updatingRole}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRoleChange}
                disabled={updatingRole}
              >
                {updatingRole ? 'Updating...' : 'Save Role Change'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
