import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  HelpCircle,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Compass,
  Award,
  Check,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import adminApi from '../../api/adminApi';

export default function ManageQuestions() {
  const [questions, setQuestions] = useState([]);
  const [careers, setCareers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [careerFilter, setCareerFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQ, setEditingQ] = useState(null);
  const [formData, setFormData] = useState({
    question: '',
    career: '',
    skill: '',
    options: ['', '', '', ''],
    correctAnswerIndex: 0,
    difficulty: 'Medium',
    explanation: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (careerFilter) params.career = careerFilter;
      if (skillFilter) params.skill = skillFilter;
      if (difficultyFilter) params.difficulty = difficultyFilter;

      const [qRes, cRes, sRes] = await Promise.all([
        adminApi.getQuestions(params),
        adminApi.getCareers(),
        adminApi.getSkills(),
      ]);

      if (qRes.success && Array.isArray(qRes.questions)) {
        setQuestions(qRes.questions);
      }
      if (cRes.success && Array.isArray(cRes.careers)) {
        setCareers(cRes.careers);
      }
      if (sRes.success && Array.isArray(sRes.skills)) {
        setSkills(sRes.skills);
      }
    } catch (err) {
      console.error('Failed to load questions:', err);
      setError('Could not fetch assessment questions from MongoDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [careerFilter, skillFilter, difficultyFilter]);

  const openCreateModal = () => {
    setEditingQ(null);
    setFormData({
      question: '',
      career: careers[0]?._id || '',
      skill: skills[0]?._id || '',
      options: ['', '', '', ''],
      correctAnswerIndex: 0,
      difficulty: 'Medium',
      explanation: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingQ(q);
    const options = Array.isArray(q.options) ? [...q.options] : ['', '', '', ''];
    while (options.length < 4) options.push('');
    const correctIdx = options.findIndex((opt) => opt === q.correctAnswer);

    setFormData({
      question: q.question || '',
      career: q.career?._id || q.career || '',
      skill: q.skill?._id || q.skill || '',
      options,
      correctAnswerIndex: correctIdx >= 0 ? correctIdx : 0,
      difficulty: q.difficulty || 'Medium',
      explanation: q.explanation || '',
    });
    setModalOpen(true);
  };

  const handleOptionChange = (idx, val) => {
    const updated = [...formData.options];
    updated[idx] = val;
    setFormData({ ...formData, options: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.question || !formData.career || !formData.skill) {
      alert('Please fill in question prompt, career, and skill.');
      return;
    }

    const cleanOptions = formData.options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      alert('A question must provide at least 2 non-empty options.');
      return;
    }

    const selectedAnswer = formData.options[formData.correctAnswerIndex]?.trim();
    if (!selectedAnswer) {
      alert('The designated correct answer cannot be empty.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        question: formData.question.trim(),
        career: formData.career,
        skill: formData.skill,
        options: cleanOptions,
        correctAnswer: selectedAnswer,
        difficulty: formData.difficulty,
        explanation: formData.explanation.trim(),
      };

      if (editingQ) {
        const res = await adminApi.updateQuestion(editingQ._id, payload);
        if (res.success) {
          setSuccessMsg('Assessment question updated successfully.');
          setModalOpen(false);
          fetchData();
        } else {
          alert(res.message || 'Update failed');
        }
      } else {
        const res = await adminApi.createQuestion(payload);
        if (res.success) {
          setSuccessMsg('Assessment question created successfully.');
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

  const handleDelete = async (q) => {
    if (!window.confirm('Are you sure you want to delete this assessment question?')) return;

    try {
      const res = await adminApi.deleteQuestion(q._id);
      if (res.success) {
        setSuccessMsg('Question deleted successfully.');
        setQuestions((prev) => prev.filter((item) => item._id !== q._id));
      } else {
        alert(res.message || 'Deletion failed');
      }
    } catch (err) {
      alert(err.message || 'Error deleting question.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Assessment Bank"
        title="Diagnostic Assessment Questions"
        subtitle="Curate technical placement diagnostic questions with multi-choice options, correct answer keys, and explanations."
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
              Add Question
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

      {/* Filter Ribbon */}
      <Card padding="sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
          >
            <option value="">All Technical Skills</option>
            {skills.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-brand-500"
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </Card>

      {/* Questions List View */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-10 text-center text-slate-500 bg-white border border-slate-200 rounded-2xl">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
            Loading assessment question bank...
          </div>
        ) : questions.length === 0 ? (
          <div className="p-10 text-center text-slate-500 bg-white border border-slate-200 rounded-2xl">
            No assessment questions match the current filter.
          </div>
        ) : (
          questions.map((q, idx) => (
            <Card
              key={q._id}
              padding="md"
              className="hover:border-slate-300 transition-colors space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                      {q.career?.title || 'General Track'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {q.skill?.name || 'Skill'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        q.difficulty === 'Hard'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : q.difficulty === 'Medium'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug pt-1">
                    {idx + 1}. {q.question}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => openEditModal(q)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Edit Question"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(q)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete Question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                {q.options?.map((opt, i) => {
                  const isCorrect = opt === q.correctAnswer;
                  return (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl border flex items-center justify-between ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="truncate">{opt}</span>
                      {isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-700 ml-2">
                          <Check className="w-3 h-3" /> Correct
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <p className="text-[11px] text-slate-600 italic bg-slate-50 p-2 rounded-lg border border-slate-200">
                  💡 <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Add / Edit Question Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-brand-600" />
                {editingQ ? 'Edit Assessment Question' : 'Add Assessment Question'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Question Text *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="e.g. In React, what is the main purpose of the useEffect hook?"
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
                  <label className="block text-slate-700 font-semibold mb-1">Target Skill *</label>
                  <select
                    value={formData.skill}
                    onChange={(e) => setFormData({ ...formData, skill: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-500"
                  >
                    {skills.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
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
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              {/* Options with Radio Button to choose Correct Answer */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  Answer Options (Select radio next to the correct answer) *
                </label>
                <div className="space-y-2">
                  {formData.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correctAnswerOption"
                        checked={formData.correctAnswerIndex === idx}
                        onChange={() => setFormData({ ...formData, correctAnswerIndex: idx })}
                        className="text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        required={idx < 2}
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                        className={`flex-1 px-3 py-2 bg-white border rounded-xl text-slate-900 focus:outline-none ${
                          formData.correctAnswerIndex === idx
                            ? 'border-emerald-600'
                            : 'border-slate-200 focus:border-brand-500'
                        }`}
                      />
                      {formData.correctAnswerIndex === idx && (
                        <span className="text-[10px] font-bold text-emerald-700 uppercase">
                          Correct Key
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Explanation</label>
                <textarea
                  rows={2}
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Explain why this answer is correct for student post-assessment review..."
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
                  {submitting ? 'Saving...' : editingQ ? 'Update Question' : 'Create Question'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
