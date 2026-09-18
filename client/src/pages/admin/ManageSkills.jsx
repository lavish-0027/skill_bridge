import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Award,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Filter,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import adminApi from '../../api/adminApi';

const CATEGORIES = ['All', 'Programming', 'Frontend', 'Backend', 'Database', 'AI/ML', 'Other'];

export default function ManageSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Programming',
    description: '',
    demand: 'High',
  });
  const [submitting, setSubmitting] = useState(false);

  // Dependency Blocked Alert Modal
  const [dependencyAlert, setDependencyAlert] = useState('');

  const fetchSkills = async () => {
    setLoading(true);
    setError('');
    try {
      const params = selectedCategory !== 'All' ? { category: selectedCategory } : {};
      const res = await adminApi.getSkills(params);
      if (res.success && Array.isArray(res.skills)) {
        setSkills(res.skills);
      }
    } catch (err) {
      console.error('Failed to load skills:', err);
      setError('Could not fetch skills from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, [selectedCategory]);

  const openCreateModal = () => {
    setEditingSkill(null);
    setFormData({
      name: '',
      category: 'Programming',
      description: '',
      demand: 'High',
    });
    setModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name || '',
      category: skill.category || 'Programming',
      description: skill.description || '',
      demand: skill.demand || 'High',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category) {
      alert('Please fill in skill name and category.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingSkill) {
        const res = await adminApi.updateSkill(editingSkill._id, formData);
        if (res.success) {
          setSuccessMsg(`Skill '${formData.name}' updated successfully.`);
          setModalOpen(false);
          fetchSkills();
        } else {
          alert(res.message || 'Update failed');
        }
      } else {
        const res = await adminApi.createSkill(formData);
        if (res.success) {
          setSuccessMsg(`Skill '${formData.name}' created successfully.`);
          setModalOpen(false);
          fetchSkills();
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

  const handleDelete = async (skill) => {
    if (
      !window.confirm(
        `Are you sure you want to delete skill '${skill.name}'?`
      )
    ) {
      return;
    }

    try {
      const res = await adminApi.deleteSkill(skill._id);
      if (res.success) {
        setSuccessMsg(res.message || 'Skill deleted successfully.');
        setSkills((prev) => prev.filter((s) => s._id !== skill._id));
      } else {
        setDependencyAlert(res.message || 'Failed to delete skill.');
      }
    } catch (err) {
      setDependencyAlert(err.message || 'Cannot delete referenced skill.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Competency Registry"
        title="Manage Technical Skills"
        subtitle="Maintain the platform taxonomy of core languages, frameworks, developer tools, and placement benchmarks."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchSkills}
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
              Add Technical Skill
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

      {/* Category Pills Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Skills Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Skill Name</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Market Demand</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
                    Loading skill taxonomy...
                  </td>
                </tr>
              ) : skills.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                    No skills found in this category.
                  </td>
                </tr>
              ) : (
                skills.map((skill) => (
                  <tr key={skill._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Award className="w-4 h-4 text-brand-600 flex-shrink-0" />
                      {skill.name}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {skill.category}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          skill.demand === 'Critical'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {skill.demand}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 max-w-sm truncate">
                      {skill.description || 'No description provided.'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(skill)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Skill"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(skill)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Skill"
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

      {/* Add / Edit Skill Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-brand-600" />
                {editingSkill ? 'Edit Technical Skill' : 'Add New Technical Skill'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Skill Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. TypeScript, Docker, PyTorch"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Programming">Programming</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Database">Database</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Market Demand</label>
                  <select
                    value={formData.demand}
                    onChange={(e) => setFormData({ ...formData, demand: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief summary of technology focus..."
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
                  {submitting ? 'Saving...' : editingSkill ? 'Update Skill' : 'Create Skill'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dependency Safety Alert Modal */}
      {dependencyAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-base font-bold text-slate-900">Cannot Delete Skill</h3>
              <p className="text-xs text-rose-800 leading-relaxed bg-rose-50 p-3 rounded-xl border border-rose-200">
                {dependencyAlert}
              </p>
              <p className="text-[11px] text-slate-500">
                To maintain database reference integrity, remove this skill from the above records before deleting it from the registry.
              </p>
            </div>
            <div className="flex justify-center pt-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setDependencyAlert('')}
              >
                Understood
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
