import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  School,
  BookOpen,
  Compass,
  Award,
  Code2,
  Plus,
  Check,
  Trash2,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Layers
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import { userApi } from '../../api/userApi';
import { skillApi } from '../../api/skillApi';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    education: 'B.Tech',
    college: '',
    branch: '',
    semester: '5th',
    targetCareer: null,
    skills: [],
    projects: [],
    certificates: [],
  });

  const [availableSkills, setAvailableSkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errorBanner, setErrorBanner] = useState(null);

  // Load profile and available skills from Express API
  const loadData = async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const [profileData, skillsData] = await Promise.all([
        userApi.getProfile(),
        skillApi.getSkills().catch(() => []),
      ]);

      if (profileData) {
        setProfile({
          ...profileData,
          skills: profileData.skills || [],
          projects: profileData.projects || [],
          certificates: profileData.certificates || [],
        });
      }

      if (skillsData) {
        setAvailableSkills(skillsData);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      setErrorBanner('Unable to load profile data from the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate dynamic Profile Completion Percentage
  const calculateCompletion = () => {
    let score = 0;
    if (profile.name?.trim()) score += 15;
    if (profile.education?.trim()) score += 10;
    if (profile.college?.trim()) score += 15;
    if (profile.branch?.trim()) score += 15;
    if (profile.semester?.trim()) score += 15;
    if (profile.targetCareer) score += 15;
    if (profile.skills && profile.skills.length > 0) score += 15;
    return score;
  };

  const completionPercent = calculateCompletion();

  const handleInputChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  // Skill Selector Handlers
  const handleToggleSkill = (skill) => {
    setProfile(prev => {
      const existingIndex = prev.skills.findIndex(
        s => (s.skill?._id || s.skill) === (skill._id || skill.id)
      );

      if (existingIndex > -1) {
        // Remove skill
        return {
          ...prev,
          skills: prev.skills.filter((_, idx) => idx !== existingIndex),
        };
      } else {
        // Add skill with default level 'Beginner'
        return {
          ...prev,
          skills: [
            ...prev.skills,
            {
              skill: skill,
              level: 'Beginner',
            },
          ],
        };
      }
    });
  };

  const handleLevelChange = (skillId, newLevel) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.map(item => {
        const currentId = item.skill?._id || item.skill;
        if (currentId === skillId) {
          return { ...item, level: newLevel };
        }
        return item;
      }),
    }));
  };

  const handleRemoveSkill = (skillId) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.filter(item => (item.skill?._id || item.skill) !== skillId),
    }));
  };

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setErrorBanner(null);

    try {
      // Format payload for PUT /api/users/profile
      const payload = {
        name: profile.name,
        education: profile.education,
        college: profile.college,
        branch: profile.branch,
        semester: profile.semester,
        targetCareer: profile.targetCareer?._id || profile.targetCareer || null,
        skills: profile.skills.map(s => ({
          skill: s.skill?._id || s.skill,
          level: s.level || 'Beginner',
        })),
        projects: profile.projects,
        certificates: profile.certificates,
      };

      const updated = await userApi.updateProfile(payload);
      setProfile(updated);
      updateUser(updated);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3500);
    } catch (err) {
      console.error('Error saving profile:', err);
      setErrorBanner(err.message || 'Failed to save profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const categories = ['All', 'Programming', 'Frontend', 'Backend', 'Database', 'AI/ML', 'Other'];

  const filteredAvailableSkills = selectedCategory === 'All'
    ? availableSkills
    : availableSkills.filter(s => s.category === selectedCategory);

  if (loading) {
    return (
      <div className="py-24 text-center flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-semibold text-slate-400">
          Loading your profile from MongoDB...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <PageHeader
        badge="Account Settings"
        title="Student Profile & Competencies"
        subtitle="Manage your academic credentials, target career goal, and technical skill proficiencies stored in MongoDB."
        action={
          <Button
            variant="primary"
            disabled={isSaving}
            icon={isSaved ? Check : undefined}
            onClick={handleSaveProfile}
          >
            {isSaving ? 'Saving...' : isSaved ? 'Profile Saved in DB!' : 'Save All Changes'}
          </Button>
        }
      />

      {/* Profile Completion Indicator */}
      <Card padding="md" className="bg-gradient-to-r from-amber-500/10 via-[#0E121D] to-indigo-500/10 border border-amber-400/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Profile Completeness
            </div>
            <h3 className="text-base font-extrabold text-white mt-0.5">
              {completionPercent}% Completed
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {completionPercent === 100
              ? '🎉 Profile 100% complete and ready for skill assessments!'
              : 'Complete all academic fields, career goal, and skills to unlock 100%'}
          </span>
        </div>
        <ProgressBar
          value={completionPercent}
          color={completionPercent >= 80 ? 'emerald' : 'brand'}
          height="md"
        />
      </Card>

      {/* Success banner */}
      {isSaved && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>Your profile details, target career, and skill proficiencies have been saved to MongoDB.</span>
        </div>
      )}

      {/* Error banner */}
      {errorBanner && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* 1. Academic & Personal Information Form */}
      <Card padding="lg">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-amber-400" />
          <span>Academic & Personal Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Full Name *
            </label>
            <input
              type="text"
              value={profile.name || ''}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Email Address (Account Identifier)
            </label>
            <input
              type="email"
              value={profile.email || ''}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/[0.06] text-sm bg-white/[0.02] text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Degree / Education
            </label>
            <input
              type="text"
              value={profile.education || ''}
              onChange={(e) => handleInputChange('education', e.target.value)}
              placeholder="e.g. B.Tech"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              College / University
            </label>
            <input
              type="text"
              value={profile.college || ''}
              onChange={(e) => handleInputChange('college', e.target.value)}
              placeholder="e.g. National Institute of Technology"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Branch / Specialization
            </label>
            <input
              type="text"
              value={profile.branch || ''}
              onChange={(e) => handleInputChange('branch', e.target.value)}
              placeholder="e.g. Computer Science (AIML)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Current Semester
            </label>
            <select
              value={profile.semester || '5th'}
              onChange={(e) => handleInputChange('semester', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E121D] border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50 cursor-pointer"
            >
              <option value="1st">1st Semester</option>
              <option value="2nd">2nd Semester</option>
              <option value="3rd">3rd Semester</option>
              <option value="4th">4th Semester</option>
              <option value="5th">5th Semester</option>
              <option value="6th">6th Semester</option>
              <option value="7th">7th Semester</option>
              <option value="8th">8th Semester</option>
            </select>
          </div>
        </div>
      </Card>

      {/* 2. Target Career Goal Card */}
      <Card padding="lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>Target Career Role</span>
            </div>
            <h3 className="text-xl font-extrabold text-white">
              {profile.targetCareer?.title || 'No Career Selected Yet'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {profile.targetCareer?.category || 'Select an in-demand engineering track to calibrate your roadmaps.'}
            </p>
          </div>

          <Link to="/student/careers">
            <Button variant="secondary" size="sm">
              {profile.targetCareer ? 'Change Career Goal' : 'Select Career Goal'}
            </Button>
          </Link>
        </div>
      </Card>

      {/* 3. Selected Skills & Proficiency Manager */}
      <Card padding="lg" className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-400" />
            <span>My Current Skills & Proficiency</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Choose the technical skills you currently possess and assign your self-assessed proficiency level.
          </p>
        </div>

        {/* Currently Selected Skills List */}
        {profile.skills.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-center">
            <p className="text-xs text-slate-400">
              No skills selected yet. Browse the catalog below to add skills to your profile.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {profile.skills.map((item) => {
              const skillObj = typeof item.skill === 'object' ? item.skill : availableSkills.find(s => s._id === item.skill);
              const skillId = skillObj?._id || item.skill;
              const skillName = skillObj?.name || 'Unknown Skill';
              const skillCat = skillObj?.category || 'Technical';

              return (
                <div
                  key={skillId}
                  className="p-3.5 rounded-xl border border-white/10 bg-white/[0.03] flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{skillName}</h4>
                      <span className="text-[11px] text-slate-400">{skillCat}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skillId)}
                      className="text-slate-400 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                      title="Remove skill"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                    <span className="text-[11px] font-semibold text-slate-400">Level:</span>
                    <select
                      value={item.level || 'Beginner'}
                      onChange={(e) => handleLevelChange(skillId, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-white/10 text-xs font-semibold text-amber-300 bg-[#0E121D] focus:outline-none focus:border-amber-400/50 cursor-pointer"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Available Skills Browser to Add New Skills */}
        <div className="pt-6 border-t border-white/[0.08] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-white">
              Browse Available Skills to Add
            </h3>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-amber-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                      : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {filteredAvailableSkills.map((skill) => {
              const isSelected = profile.skills.some(
                s => (s.skill?._id || s.skill) === skill._id
              );

              return (
                <button
                  key={skill._id}
                  type="button"
                  onClick={() => handleToggleSkill(skill)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-400/15 border-amber-400/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/20 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="text-xs font-bold truncate">{skill.name}</div>
                    <div className={`text-[10px] truncate ${isSelected ? 'text-amber-200/70' : 'text-slate-500'}`}>
                      {skill.category}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    {isSelected ? (
                      <Check className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Plus className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Save Button Bottom Bar */}
      <div className="flex justify-end">
        <Button
          variant="primary"
          size="lg"
          disabled={isSaving}
          icon={isSaved ? Check : undefined}
          onClick={handleSaveProfile}
        >
          {isSaving ? 'Saving to Database...' : isSaved ? 'Saved in MongoDB!' : 'Save All Changes'}
        </Button>
      </div>
    </div>
  );
}
