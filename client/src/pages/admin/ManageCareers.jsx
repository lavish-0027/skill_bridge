import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Compass,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import adminApi from '../../api/adminApi';

export default function ManageCareers() {
  const [careers, setCareers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCareer, setEditingCareer] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    demand: 'High Demand',
    avgSalary: '₹5 - 10 LPA',
    experienceLevel: 'Entry / Fresher',
    requiredSkills: [],
    coreResponsibilities: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [careerRes, skillRes] = await Promise.all([
        adminApi.getCareers(),
        adminApi.getSkills(),
      ]);

      if (careerRes.success && Array.isArray(careerRes.careers)) {
        setCareers(careerRes.careers);
      }
      if (skillRes.success && Array.isArray(skillRes.skills)) {
        setSkills(skillRes.skills);
      }
    } catch (err) {
      console.error('Failed to load careers:', err);
      setError('Could not fetch career tracks from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingCareer(null);
    setFormData({
      title: '',
      category: 'Web Engineering',
      description: '',
      demand: 'High Demand',
      avgSalary: '₹5 - 10 LPA',
      experienceLevel: 'Entry / Fresher',
      requiredSkills: [],
      coreResponsibilities: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (career) => {
    setEditingCareer(career);
    setFormData({
      title: career.title || '',
      category: career.category || '',
      description: career.description || '',
      demand: career.demand || 'High Demand',
      avgSalary: career.avgSalary || '₹5 - 10 LPA',
      experienceLevel: career.experienceLevel || 'Entry / Fresher',
      requiredSkills: Array.isArray(career.requiredSkills)
        ? career.requiredSkills.map((s) => (typeof s === 'object' ? s._id : s))
        : [],
      coreResponsibilities: Array.isArray(career.coreResponsibilities)
        ? career.coreResponsibilities.join('\n')
        : '',
    });
    setModalOpen(true);
  };

  const handleSkillToggle = (skillId) => {
    setFormData((prev) => {
      const exists = prev.requiredSkills.includes(skillId);
      return {
        ...prev,
        requiredSkills: exists
          ? prev.requiredSkills.filter((id) => id !== skillId)
          : [...prev.requiredSkills, skillId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.category || !formData.description) {
      alert('Please fill in title, category, and description.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        coreResponsibilities: formData.coreResponsibilities
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
      };

      if (editingCareer) {
        const res = await adminApi.updateCareer(editingCareer._id, payload);
        if (res.success) {
          setSuccessMsg(`Career track '${formData.title}' updated successfully.`);
          setModalOpen(false);
          fetchData();
        } else {
          alert(res.message || 'Update failed');
        }
      } else {
        const res = await adminApi.createCareer(payload);
        if (res.success) {
          setSuccessMsg(`Career track '${formData.title}' created successfully.`);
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

  const handleDelete = async (career) => {
    if (
      !window.confirm(
        `Are you sure you want to delete '${career.title}'? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await adminApi.deleteCareer(career._id);
      if (res.success) {
        setSuccessMsg(res.message || 'Career deleted successfully.');
        setCareers((prev) => prev.filter((c) => c._id !== career._id));
      } else {
        alert(res.message || 'Deletion failed');
      }
    } catch (err) {
      alert(err.message || 'Unable to delete career.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Taxonomy Manager"
        title="Manage Career Roles"
        subtitle="Configure tracked engineering roles, market demand tiers, and industry benchmark skills with live MongoDB synchronization."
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
              Add Career Track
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

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <button onClick={fetchData} className="text-xs font-semibold underline hover:text-rose-900 cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Careers Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Role Title</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Package Benchmark</th>
                <th className="px-5 py-3.5">Demand Tier</th>
                <th className="px-5 py-3.5">Required Skills</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
                    Loading career tracks...
                  </td>
                </tr>
              ) : careers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No career tracks defined in MongoDB. Click "Add Career Track" to create one.
                  </td>
                </tr>
              ) : (
                careers.map((career) => (
                  <tr key={career._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <Compass className="w-4 h-4 text-brand-600 flex-shrink-0" />
                        {career.title}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {career.description}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{career.category}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {career.avgSalary || '₹5 - 10 LPA'}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                        {career.demand || 'High Demand'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {Array.isArray(career.requiredSkills) && career.requiredSkills.length > 0 ? (
                          career.requiredSkills.slice(0, 4).map((s) => (
                            <span
                              key={s._id || s}
                              className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 border border-slate-200"
                            >
                              {s.name || s}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500 text-[10px]">None assigned</span>
                        )}
                        {career.requiredSkills?.length > 4 && (
                          <span className="text-[10px] text-slate-500 self-center">
                            +{career.requiredSkills.length - 4}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(career)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Career"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(career)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Career"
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
                <Compass className="w-5 h-5 text-brand-600" />
                {editingCareer ? 'Edit Career Track' : 'Add New Career Track'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Career Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Cloud & DevOps Engineer"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Technical Category *</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g. Infrastructure, Web, AI"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of the engineering role and student target outcomes..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Demand Tier</label>
                  <select
                    value={formData.demand}
                    onChange={(e) => setFormData({ ...formData, demand: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="High Demand">High Demand</option>
                    <option value="Critical Demand">Critical Demand</option>
                    <option value="Moderate Demand">Moderate Demand</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Avg Fresher Package</label>
                  <input
                    type="text"
                    value={formData.avgSalary}
                    onChange={(e) => setFormData({ ...formData, avgSalary: e.target.value })}
                    placeholder="e.g. ₹6 - 12 LPA"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Experience Level</label>
                  <input
                    type="text"
                    value={formData.experienceLevel}
                    onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                    placeholder="e.g. Entry / Fresher"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Required Skills Multi-Picker */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Assign Required Skills ({formData.requiredSkills.length} selected)
                </label>
                <div className="p-3 bg-white border border-slate-200 rounded-xl max-h-36 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {skills.map((s) => {
                    const checked = formData.requiredSkills.includes(s._id);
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

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Core Responsibilities (One per line)
                </label>
                <textarea
                  rows={2}
                  value={formData.coreResponsibilities}
                  onChange={(e) => setFormData({ ...formData, coreResponsibilities: e.target.value })}
                  placeholder="Design microservices&#10;Optimize database queries&#10;Implement CI/CD automation"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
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
                  {submitting ? 'Saving...' : editingCareer ? 'Update Career' : 'Create Career'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
