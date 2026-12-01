import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FolderGit2, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  Target, 
  Lightbulb, 
  ExternalLink, 
  AlertCircle, 
  Play, 
  Check, 
  Filter,
  CheckCircle,
  Award
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import projectApi from '../../api/projectApi';

export default function Projects() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [updatingProjectId, setUpdatingProjectId] = useState(null);

  useEffect(() => {
    fetchRecommendedProjects();
  }, []);

  const fetchRecommendedProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await projectApi.getRecommendedProjects();
      const payload = res?.data !== undefined ? res.data : res;
      setData(payload);
    } catch (err) {
      console.error('Failed to load recommended projects:', err);
      setError(err.message || 'Could not load project recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (projectId, newStatus) => {
    try {
      setUpdatingProjectId(projectId);
      await projectApi.updateProjectStatus(projectId, newStatus);

      // Update local state without full refetch
      if (data?.recommendations) {
        const updated = data.recommendations.map((r) => {
          if (r.project._id === projectId) {
            return {
              ...r,
              studentProgress: {
                ...r.studentProgress,
                status: newStatus,
              },
            };
          }
          return r;
        });
        setData({ ...data, recommendations: updated });
      }
    } catch (err) {
      console.error('Failed to update project status:', err);
      setError(err.message || 'Failed to update project status');
    } finally {
      setUpdatingProjectId(null);
    }
  };

  const recommendations = data?.recommendations || [];
  const career = data?.career;
  const isPersonalized = data?.personalized;

  // Extract unique skill names for filter
  const availableSkills = Array.from(
    new Set(
      recommendations.flatMap((r) => (r.project?.skills || []).map((s) => s.name))
    )
  ).sort();

  // Filter recommendations based on active tabs
  const filteredRecommendations = recommendations.filter((r) => {
    const diffMatch = selectedDifficulty === 'All' || r.project.difficulty === selectedDifficulty;
    const skillMatch = selectedSkill === 'All' || (r.project.skills || []).some((s) => s.name === selectedSkill);
    return diffMatch && skillMatch;
  });

  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="space-y-8 max-w-6xl">
      {/* 1. Page Header */}
      <PageHeader
        badge="Portfolio Accelerator"
        title="Recommended Capstone Projects"
        subtitle="Practical engineering projects prioritized to close your verified skill gaps and build interview-ready portfolio repos."
        action={
          <Button
            variant="secondary"
            size="sm"
            icon={ArrowRight}
            iconPosition="right"
            onClick={() => navigate('/student/roadmap')}
          >
            View Learning Roadmap
          </Button>
        }
      />

      {/* Error Alert */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button 
            onClick={() => setError('')} 
            className="text-xs text-rose-400 font-bold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Recommendation Context Banner */}
      {loading ? (
        <Card padding="md" className="animate-pulse h-20" />
      ) : !data?.careerSelected ? (
        /* Empty State: No Target Career Selected */
        <Card padding="lg" className="text-center py-10 border-dashed border-2 border-white/10 bg-white/[0.02]">
          <Target className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">Target Career Not Selected</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
            Select your desired job role in your profile to receive personalized project recommendations.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/student/careers')}
          >
            Select Career Track
          </Button>
        </Card>
      ) : (
        <Card padding="md" className="bg-gradient-to-r from-amber-500/10 via-[#0E121D] to-indigo-500/10 border border-amber-400/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-base flex-shrink-0 shadow-xs">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {career?.title} Placement Projects
                  </span>
                  <Badge variant={isPersonalized ? 'emerald' : 'amber'} size="sm">
                    {isPersonalized ? 'Prioritized by Assessment Gaps' : 'Career Standard'}
                  </Badge>
                </div>
                <h3 className="text-sm font-extrabold text-white mt-0.5">
                  {isPersonalized
                    ? 'Projects ordered by your verified skill gap relevance'
                    : 'Complete diagnostic quiz to customize projects by your exact skill deficits'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Showing {filteredRecommendations.length} capstone blueprints designed for placement interviews.
                </p>
              </div>
            </div>

            {!isPersonalized && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/student/assessment')}
              >
                Take Assessment
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* 3. Interactive Filter Bar */}
      {data?.careerSelected && (
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
          {/* Difficulty Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {difficulties.map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedDifficulty === diff
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Skill Filter Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter by Skill:
            </span>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="text-xs font-semibold bg-[#0E121D] border border-white/10 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none focus:border-amber-400/50 cursor-pointer"
            >
              <option value="All">All Technologies ({availableSkills.length})</option>
              {availableSkills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 4. Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} padding="lg" className="animate-pulse h-72" />
          ))}
        </div>
      ) : !data?.careerSelected ? null : filteredRecommendations.length === 0 ? (
        <Card padding="lg" className="text-center py-10">
          <FolderGit2 className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-white">No projects match the selected filters</h4>
          <p className="text-xs text-slate-400 mt-1 mb-3">Try clearing your difficulty or technology filters.</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSelectedDifficulty('All');
              setSelectedSkill('All');
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRecommendations.map((rec) => {
            const project = rec.project;
            const progress = rec.studentProgress?.status || 'Not Started';
            const isUpdating = updatingProjectId === project._id;

            return (
              <Card
                key={project._id}
                hover
                padding="lg"
                className={`flex flex-col justify-between transition-all border-l-4 ${
                  progress === 'Completed'
                    ? 'border-l-emerald-500'
                    : progress === 'In Progress'
                    ? 'border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                    : 'border-l-white/20'
                }`}
              >
                <div>
                  {/* Top Meta Ribbon */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          project.difficulty === 'Beginner'
                            ? 'emerald'
                            : project.difficulty === 'Intermediate'
                            ? 'brand'
                            : 'purple'
                        }
                        size="sm"
                      >
                        {project.difficulty}
                      </Badge>
                      <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        ~{project.estimatedHours} hrs
                      </span>
                    </div>

                    {/* Relevance Score Pill */}
                    <div className="flex items-center gap-1 bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs font-bold px-2.5 py-1 rounded-lg">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>Relevance: {rec.relevanceScore}</span>
                    </div>
                  </div>

                  {/* Project Title & Description */}
                  <h3 className="text-lg font-bold text-white mb-1.5">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3 line-clamp-2">
                    {project.description}
                  </p>

                  {/* Recommendation Reason Callout */}
                  {rec.reason && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/20 mb-4 flex items-start gap-2 text-xs text-amber-200/90">
                      <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        <strong className="text-amber-300">Why recommended:</strong> {rec.reason}
                      </span>
                    </div>
                  )}

                  {/* Skills Exercised with Priority Badges */}
                  <div className="mb-4">
                    <div className="text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Core Technologies:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(project.skills || []).map((skill) => {
                        const match = (rec.matchedSkills || []).find((m) => m.name === skill.name);
                        const isHigh = match?.priority === 'High';
                        const isMedium = match?.priority === 'Medium';

                        return (
                          <span
                            key={skill._id || skill.name}
                            className={`text-xs px-2 py-0.5 rounded-md font-semibold inline-flex items-center gap-1 border ${
                              isHigh
                                ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                                : isMedium
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                : 'bg-white/[0.05] text-slate-300 border-white/10'
                            }`}
                          >
                            {skill.name}
                            {isHigh && <span className="text-3xs text-rose-400 font-bold">(High)</span>}
                            {isMedium && <span className="text-3xs text-amber-400 font-bold">(Med)</span>}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Key Features Preview */}
                  {project.features && project.features.length > 0 && (
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1 text-xs text-slate-300 mb-4">
                      <div className="font-bold text-slate-400 text-2xs uppercase tracking-wider mb-1">
                        Key Deliverables:
                      </div>
                      {project.features.slice(0, 3).map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Controls: Status Toggler + Blueprint Link */}
                <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {progress === 'Completed' ? (
                      <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        Completed
                      </span>
                    ) : progress === 'In Progress' ? (
                      <Button
                        variant="primary"
                        size="xs"
                        icon={Check}
                        loading={isUpdating}
                        onClick={() => handleUpdateStatus(project._id, 'Completed')}
                      >
                        Mark Done
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="xs"
                        icon={Play}
                        loading={isUpdating}
                        onClick={() => handleUpdateStatus(project._id, 'In Progress')}
                      >
                        Start Project
                      </Button>
                    )}
                  </div>

                  <Link
                    to={`/student/projects/${project._id}`}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
                  >
                    <span>View Blueprint</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
