import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Users,
  RefreshCw,
  Search,
  Filter,
  ShieldAlert,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import adminApi from '../../api/adminApi';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [careers, setCareers] = useState([]);
  const [careerFilter, setCareerFilter] = useState('');

  // Role Edit Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [targetRole, setTargetRole] = useState('student');
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (roleFilter) params.role = roleFilter;
      if (careerFilter) params.career = careerFilter;

      const res = await adminApi.getUsers(params);
      if (res.success && Array.isArray(res.users)) {
        setUsers(res.users);
      } else {
        throw new Error(res.message || 'Failed to fetch users');
      }
    } catch (err) {
      console.error('Fetch users error:', err);
      setError('Unable to fetch user records from backend.');
    } finally {
      setLoading(false);
    }
  };

  // Load careers for filter dropdown
  useEffect(() => {
    adminApi.getCareers().then((res) => {
      if (res.success && Array.isArray(res.careers)) {
        setCareers(res.careers);
      }
    });
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, careerFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const openRoleModal = (user) => {
    setSelectedUser(user);
    setTargetRole(user.role || 'student');
  };

  const handleSaveRole = async () => {
    if (!selectedUser) return;
    setIsUpdatingRole(true);
    try {
      const res = await adminApi.updateUserRole(selectedUser._id, targetRole);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === selectedUser._id ? { ...u, role: targetRole } : u))
        );
        setSelectedUser(null);
      } else {
        alert(res.message || 'Failed to update user role.');
      }
    } catch (err) {
      alert(err.message || 'Error updating role.');
    } finally {
      setIsUpdatingRole(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="User Directory"
        title="Manage Platform Accounts"
        subtitle="Search, inspect, and manage student and administrator accounts with verified MongoDB data."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchUsers}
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
          <button onClick={fetchUsers} className="text-xs font-semibold underline hover:text-rose-900 cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <Card padding="sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by student name, email, or institution..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="admin">Administrators</option>
            </select>

            <select
              value={careerFilter}
              onChange={(e) => setCareerFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Careers</option>
              {careers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>

            <Button type="submit" variant="primary" size="sm" className="text-xs py-2">
              Filter
            </Button>
          </div>
        </form>
      </Card>

      {/* Users Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Student / User</th>
                <th className="px-5 py-3.5">System Role</th>
                <th className="px-5 py-3.5">Target Career</th>
                <th className="px-5 py-3.5">College & Branch</th>
                <th className="px-5 py-3.5">Member Since</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
                    Synchronizing user directory...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No users matching the specified search criteria.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 text-sm">{u.name}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'admin'
                            ? 'bg-brand-50 text-brand-700 border border-brand-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {u.role === 'admin' ? (
                          <>
                            <ShieldAlert className="w-3 h-3" /> Administrator
                          </>
                        ) : (
                          <>
                            <Users className="w-3 h-3" /> Student
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-800 font-medium">
                      {u.targetCareer?.title || 'Not Selected'}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <div>{u.college || 'College not provided'}</div>
                      <div className="text-[10px] text-slate-500">
                        {u.branch || 'CSE'} ({u.semester || '5th'})
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/users/${u._id}`}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 inline-flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3 h-3 text-brand-600" /> View
                        </Link>
                        <button
                          onClick={() => openRoleModal(u)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Edit className="w-3 h-3 text-blue-600" /> Role
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Role Management Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-600" /> Change Authorization Role
            </h3>
            <p className="text-xs text-slate-600">
              Select access role for <strong className="text-slate-900">{selectedUser.name}</strong> ({selectedUser.email}):
            </p>

            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="modalRole"
                  value="student"
                  checked={targetRole === 'student'}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="text-brand-600 focus:ring-brand-500"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">Student Account</p>
                  <p className="text-[10px] text-slate-500">Can access student learning modules only</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="modalRole"
                  value="admin"
                  checked={targetRole === 'admin'}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="text-brand-600 focus:ring-brand-500"
                />
                <div>
                  <p className="text-xs font-bold text-brand-700">Institutional Administrator</p>
                  <p className="text-[10px] text-slate-500">Full control over users, careers, and questions</p>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedUser(null)}
                disabled={isUpdatingRole}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveRole}
                disabled={isUpdatingRole}
              >
                {isUpdatingRole ? 'Updating...' : 'Save Role'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
