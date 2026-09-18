import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Briefcase,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Search,
  ExternalLink,
  MapPin,
  Building,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import adminApi from '../../api/adminApi';

export default function ManageOpportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [careers, setCareers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    type: 'Internship',
    career: '',
    skills: [],
    location: 'Remote',
    mode: 'Remote',
    eligibility: 'B.Tech / BCA / MCA / B.Sc graduating 2025, 2026, or 2027',
    stipend: '',
    salary: '',
    applicationUrl: '',
    deadline: '',
    status: 'Active',
    experienceLevel: 'Entry Level',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (typeFilter) params.type = typeFilter;
      if (statusFilter) params.status = statusFilter;

      const [oRes, cRes, sRes] = await Promise.all([
        adminApi.getOpportunities(params),
        adminApi.getCareers(),
        adminApi.getSkills(),
      ]);

      if (oRes.success && Array.isArray(oRes.opportunities)) {
        setOpportunities(oRes.opportunities);
      }
      if (cRes.success && Array.isArray(cRes.careers)) {
        setCareers(cRes.careers);
      }
      if (sRes.success && Array.isArray(sRes.skills)) {
        setSkills(sRes.skills);
      }
    } catch (err) {
      console.error('Failed to load opportunities:', err);
      setError('Could not fetch opportunities from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [typeFilter, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const openCreateModal = () => {
    setEditingOpp(null);
    setFormData({
      title: '',
      company: '',
      description: '',
      type: 'Internship',
      career: careers[0]?._id || '',
      skills: [],
      location: 'Remote',
      mode: 'Remote',
      eligibility: 'B.Tech / BCA / MCA / B.Sc graduating 2025, 2026, or 2027',
      stipend: '₹25,000 / month',
      salary: '',
      applicationUrl: 'https://careers.example.com/apply',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Active',
      experienceLevel: 'Entry Level',
    });
    setModalOpen(true);
  };

  const openEditModal = (opp) => {
    setEditingOpp(opp);
    setFormData({
      title: opp.title || '',
      company: opp.company || '',
      description: opp.description || '',
      type: opp.type || 'Internship',
      career: opp.career?._id || opp.career || '',
      skills: Array.isArray(opp.skills)
        ? opp.skills.map((s) => (typeof s === 'object' ? s._id : s))
        : [],
      location: opp.location || 'Remote',
      mode: opp.mode || 'Remote',
      eligibility: opp.eligibility || '',
      stipend: opp.stipend || '',
      salary: opp.salary || '',
      applicationUrl: opp.applicationUrl || '',
      deadline: opp.deadline ? new Date(opp.deadline).toISOString().split('T')[0] : '',
      status: opp.status || 'Active',
      experienceLevel: opp.experienceLevel || 'Entry Level',
    });
    setModalOpen(true);
  };

  const handleSkillToggle = (skillId) => {
    setFormData((prev) => {
      const exists = prev.skills.includes(skillId);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((id) => id !== skillId) : [...prev.skills, skillId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.company || !formData.description || !formData.career || !formData.applicationUrl) {
      alert('Please fill in title, company, description, career, and application URL.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingOpp) {
        const res = await adminApi.updateOpportunity(editingOpp._id, formData);
        if (res.success) {
          setSuccessMsg(`Opportunity '${formData.title}' updated successfully.`);
          setModalOpen(false);
          fetchData();
        } else {
          alert(res.message || 'Update failed');
        }
      } else {
        const res = await adminApi.createOpportunity(formData);
        if (res.success) {
          setSuccessMsg(`Opportunity '${formData.title}' created successfully.`);
          setModalOpen(false);
          fetchData();
        } else {
          alert(res.message || 'Creation failed');
        }
      }
    } catch (err) {
      alert(err.message || 'Operation error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (opp) => {
    if (!window.confirm(`Are you sure you want to delete opportunity '${opp.title}' at ${opp.company}?`)) return;

    try {
      const res = await adminApi.deleteOpportunity(opp._id);
      if (res.success) {
        setSuccessMsg(res.message || 'Opportunity deleted successfully.');
        setOpportunities((prev) => prev.filter((o) => o._id !== opp._id));
      } else {
        alert(res.message || 'Deletion failed');
      }
    } catch (err) {
      alert(err.message || 'Error deleting opportunity.');
    }
  };

  const toggleStatus = async (opp) => {
    const nextStatus = opp.status === 'Active' ? 'Closed' : 'Active';
    try {
      const res = await adminApi.updateOpportunity(opp._id, { status: nextStatus });
      if (res.success) {
        setOpportunities((prev) =>
          prev.map((o) => (o._id === opp._id ? { ...o, status: nextStatus } : o))
        );
      }
    } catch (err) {
      alert('Could not update status.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Placement Operations"
        title="Manage Placement Drives"
        subtitle="Post and administer campus hiring drives, verified internships, application deadlines, and recruitment links."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchData}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={openCreateModal}
            >
              Post Placement Drive
            </Button>
          </div>
        }
      />

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <Card padding="sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by role title or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Opportunity Types</option>
              <option value="Internship">Internship</option>
              <option value="Full Time Job">Full Time Job</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>

            <Button type="submit" variant="primary" size="sm" className="text-xs py-2">
              Filter
            </Button>
          </div>
        </form>
      </Card>

      {/* Opportunities Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Role & Company</th>
                <th className="px-5 py-3.5">Type & Mode</th>
                <th className="px-5 py-3.5">Compensation</th>
                <th className="px-5 py-3.5">Deadline</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
                    Loading opportunities...
                  </td>
                </tr>
              ) : opportunities.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No placement drives matching criteria.
                  </td>
                </tr>
              ) : (
                opportunities.map((opp) => (
                  <tr key={opp._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        {opp.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-slate-400" /> {opp.company}
                        <span className="text-slate-300">•</span>
                        <MapPin className="w-3 h-3 text-slate-400" /> {opp.location}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {opp.type}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1">{opp.mode}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-800 font-semibold">
                      {opp.stipend || opp.salary || 'Competitive'}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Rolling'}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => toggleStatus(opp)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                          opp.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                        }`}
                        title="Click to toggle Active/Closed"
                      >
                        {opp.status}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {opp.applicationUrl && (
                          <a
                            href={opp.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Open Application Link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() => openEditModal(opp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Opportunity"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(opp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Opportunity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-600" />
                {editingOpp ? 'Edit Opportunity' : 'Post Placement Drive'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. SDE Intern - Cloud Services"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Hiring Company *</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Amazon, Innovaccer"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role Description *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Responsibilities, team structure, and student expectations..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Opportunity Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full Time Job">Full Time Job</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Target Career *</label>
                  <select
                    value={formData.career}
                    onChange={(e) => setFormData({ ...formData, career: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    {careers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Work Mode</label>
                  <select
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Onsite">Onsite</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Bengaluru, India"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Stipend / Salary</label>
                  <input
                    type="text"
                    value={formData.type === 'Internship' ? formData.stipend : formData.salary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [formData.type === 'Internship' ? 'stipend' : 'salary']: e.target.value,
                      })
                    }
                    placeholder={formData.type === 'Internship' ? '₹30,000 / month' : '₹8 - 14 LPA'}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Application URL *</label>
                <input
                  type="url"
                  required
                  value={formData.applicationUrl}
                  onChange={(e) => setFormData({ ...formData, applicationUrl: e.target.value })}
                  placeholder="https://company.com/careers/listing"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Skills Multi-picker */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Required Skills ({formData.skills.length} selected)
                </label>
                <div className="p-3 bg-white border border-slate-200 rounded-xl max-h-32 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {skills.map((s) => {
                    const checked = formData.skills.includes(s._id);
                    return (
                      <label
                        key={s._id}
                        className={`flex items-center gap-2 p-1.5 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                          checked
                            ? 'bg-brand-50 border-brand-200 text-brand-700 font-semibold'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleSkillToggle(s._id)}
                          className="rounded text-brand-600 focus:ring-brand-500 bg-white border-slate-300"
                        />
                        <span className="truncate">{s.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.status === 'Active'}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.checked ? 'Active' : 'Closed' })
                    }
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Publish as Active drive immediately</span>
                </label>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setModalOpen(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                    {submitting ? 'Saving...' : editingOpp ? 'Update Opportunity' : 'Post Opportunity'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
