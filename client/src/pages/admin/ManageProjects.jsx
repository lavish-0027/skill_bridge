import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  FolderGit2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Compass,
  Award,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import adminApi from '../../api/adminApi';

export default function ManageProjects() {
  const [projects, setProjects] = useState([]);
  const [careers, setCareers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [careerFilter, setCareerFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    career: '',
    skills: [],
    difficulty: 'Intermediate',
    estimatedHours: 20,
    projectType: 'Full Stack',
    features: '',
    technologies: '',
    githubRequired: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (careerFilter) params.career = careerFilter;
      if (difficultyFilter) params.difficulty = difficultyFilter;

      const [pRes, cRes, sRes] = await Promise.all([
        adminApi.getProjects(params),
        adminApi.getCareers(),
        adminApi.getSkills(),
      ]);

      if (pRes.success && Array.isArray(pRes.projects)) {
        setProjects(pRes.projects);
      }
      if (cRes.success && Array.isArray(cRes.careers)) {
        setCareers(cRes.careers);
      }
      if (sRes.success && Array.isArray(sRes.skills)) {
        setSkills(sRes.skills);
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
      setError('Could not fetch projects from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [careerFilter, difficultyFilter]);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      description: '',
      career: careers[0]?._id || '',
      skills: [],
      difficulty: 'Intermediate',
      estimatedHours: 20,
      projectType: 'Full Stack',
      features: '',
      technologies: '',
      githubRequired: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setFormData({
      title: project.title || '',
      description: project.description || '',
      career: project.career?._id || project.career || '',
      skills: Array.isArray(project.skills)
        ? project.skills.map((s) => (typeof s === 'object' ? s._id : s))
        : [],
      difficulty: project.difficulty || 'Intermediate',
      estimatedHours: project.estimatedHours || 20,
      projectType: project.projectType || 'Full Stack',
      features: Array.isArray(project.features) ? project.features.join('\n') : '',
      technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
      githubRequired: project.githubRequired !== undefined ? project.githubRequired : true,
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
    if (!formData.title || !formData.description || !formData.career) {
      alert('Please fill in title, description, and target career.');
      return;
    }
    if (formData.skills.length === 0) {
      alert('Please assign at least one skill to this project blueprint.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        features: formData.features
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        technologies: formData.technologies
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingProject) {
        const res = await adminApi.updateProject(editingProject._id, payload);
        if (res.success) {
          setSuccessMsg(`Project '${formData.title}' updated successfully.`);
          setModalOpen(false);
          fetchData();
        } else {
          alert(res.message || 'Update failed');
        }
      } else {
        const res = await adminApi.createProject(payload);
        if (res.success) {
          setSuccessMsg(`Project '${formData.title}' created successfully.`);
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

  const handleDelete = async (project) => {
    if (!window.confirm(`Are you sure you want to delete project '${project.title}'?`)) return;

    try {
      const res = await adminApi.deleteProject(project._id);
      if (res.success) {
        setSuccessMsg(res.message || 'Project deleted successfully.');
        setProjects((prev) => prev.filter((p) => p._id !== project._id));
      } else {
        alert(res.message || 'Deletion failed');
      }
    } catch (err) {
      alert(err.message || 'Error deleting project.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Curriculum Management"
        title="Manage Capstone Projects"
        subtitle="Maintain portfolio blueprint specifications, architectural guidelines, and target skill associations."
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
              Add Project Blueprint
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

      {/* Filter Row */}
      <Card padding="sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={careerFilter}
            onChange={(e) => setCareerFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
          >
            <option value="">All Career Tracks</option>
            {careers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
          >
            <option value="">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </Card>

      {/* Projects Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Project Title</th>
                <th className="px-5 py-3.5">Career Track</th>
                <th className="px-5 py-3.5">Type & Hours</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5">Associated Skills</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
                    Loading project blueprints...
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No project blueprints found matching criteria.
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr key={project._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <FolderGit2 className="w-4 h-4 text-brand-600 flex-shrink-0" />
                        {project.title}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {project.description}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-800 font-medium">
                      {project.career?.title || 'General'}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <div>{project.projectType || 'Full Stack'}</div>
                      <div className="text-[10px] text-slate-500">~{project.estimatedHours} hrs</div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          project.difficulty === 'Advanced'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : project.difficulty === 'Intermediate'
                            ? 'bg-brand-50 text-brand-700 border border-brand-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {project.difficulty}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {Array.isArray(project.skills) && project.skills.length > 0 ? (
                          project.skills.slice(0, 3).map((s) => (
                            <span
                              key={s._id || s}
                              className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 border border-slate-200"
                            >
                              {s.name || s}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500 text-[10px]">None</span>
                        )}
                        {project.skills?.length > 3 && (
                          <span className="text-[10px] text-slate-500 self-center">
                            +{project.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(project)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Project"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(project)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Project"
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
                <FolderGit2 className="w-5 h-5 text-brand-600" />
                {editingProject ? 'Edit Project Blueprint' : 'Add Project Blueprint'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Distributed Task Queue & Worker Service"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of the system architecture and portfolio value..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Career Track *</label>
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
                  <label className="block text-slate-700 font-semibold mb-1">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Project Type</label>
                  <select
                    value={formData.projectType}
                    onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Full Stack">Full Stack</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Java">Java</option>
                    <option value="Python">Python</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Data">Data</option>
                  </select>
                </div>
              </div>

              {/* Skills Multi-picker */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Required Technical Skills ({formData.skills.length} selected) *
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Est. Hours</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.estimatedHours}
                    onChange={(e) =>
                      setFormData({ ...formData, estimatedHours: parseInt(e.target.value) || 20 })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Technologies (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.technologies}
                    onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                    placeholder="React, Redux, Node.js, Redis"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Features (One per line)
                </label>
                <textarea
                  rows={2}
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder="Real-time WebSocket notifications&#10;Role-based authorization&#10;Responsive mobile layout"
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
                  {submitting ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
