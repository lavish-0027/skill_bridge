import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Milestone, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  ArrowRight, 
  ExternalLink, 
  Sparkles, 
  RefreshCw, 
  AlertCircle, 
  Check, 
  Play, 
  RotateCcw,
  Target,
  ClipboardCheck,
  TrendingUp,
  Award
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import roadmapApi from '../../api/roadmapApi';

export default function Roadmap() {
  const navigate = useNavigate();

  const [roadmapData, setRoadmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingTopicId, setUpdatingTopicId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Load student roadmap on mount
  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await roadmapApi.getRoadmap();
      setRoadmapData(res);
    } catch (err) {
      console.error('Failed to load learning roadmap:', err);
      setError(err.message || 'Could not load your learning roadmap');
    } finally {
      setLoading(false);
    }
  };

  // Generate or Regenerate Roadmap
  const handleGenerateRoadmap = async () => {
    try {
      setGenerating(true);
      setError('');
      setSuccessMsg('');
      const res = await roadmapApi.generateRoadmap();
      setRoadmapData(res);
      setSuccessMsg('Your personalized learning roadmap has been generated!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Roadmap generation failed:', err);
      setError(err.message || 'Failed to generate roadmap. Please complete your skill assessment first.');
    } finally {
      setGenerating(false);
    }
  };

  // Update Status of an Individual Topic
  const handleUpdateTopicStatus = async (topicId, newStatus) => {
    try {
      setUpdatingTopicId(topicId);
      const res = await roadmapApi.updateTopicStatus(topicId, newStatus);
      
      // Update local state without full reload
      if (roadmapData?.roadmap) {
        const updatedSkills = roadmapData.roadmap.skills.map((s) => {
          const updatedTopics = s.topics.map((t) => {
            if (t._id === topicId) {
              return {
                ...t,
                status: res.data.status,
                completedAt: res.data.completedAt,
              };
            }
            return t;
          });

          // Check if parent skill status changed
          const allCompleted = updatedTopics.every((t) => t.status === 'Completed');
          const hasProgress = updatedTopics.some((t) => t.status === 'In Progress' || t.status === 'Completed');
          const skillStatus = allCompleted ? 'Completed' : hasProgress ? 'In Progress' : 'Not Started';

          return {
            ...s,
            status: skillStatus,
            topics: updatedTopics,
          };
        });

        setRoadmapData({
          ...roadmapData,
          roadmap: {
            ...roadmapData.roadmap,
            skills: updatedSkills,
            progress: res.data.progress,
            completedTopics: res.data.completedTopics,
            totalTopics: res.data.totalTopics,
            status: res.data.roadmapStatus,
          },
        });
      }
    } catch (err) {
      console.error('Failed to update topic status:', err);
      setError(err.message || 'Could not update topic status');
    } finally {
      setUpdatingTopicId(null);
    }
  };

  const roadmap = roadmapData?.roadmap;
  const career = roadmap?.career;

  // Calculate estimated total hours
  const totalEstimatedHours = roadmap?.skills?.reduce((acc, s) => {
    return acc + s.topics.reduce((subAcc, t) => subAcc + (t.estimatedHours || 4), 0);
  }, 0) || 0;

  // Filter skills based on priority
  const filteredSkills = (roadmap?.skills || []).filter((s) => {
    if (priorityFilter === 'All') return true;
    return s.priority === priorityFilter;
  });

  const getPriorityBadgeVariant = (priority) => {
    switch (priority) {
      case 'High': return 'rose';
      case 'Medium': return 'amber';
      case 'Low': return 'blue';
      case 'None': return 'emerald';
      default: return 'slate';
    }
  };

  const getLevelBadgeVariant = (level) => {
    switch (level) {
      case 'Advanced': return 'emerald';
      case 'Intermediate': return 'brand';
      case 'Beginner': return 'blue';
      default: return 'slate';
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* 1. Page Header */}
      <PageHeader
        badge="Adaptive Curriculum"
        title={career ? `${career.title} Learning Roadmap` : 'Personalized Learning Roadmap'}
        subtitle="Step-by-step curriculum ordered by learning prerequisites and your verified skill gap priorities."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              loading={generating}
              disabled={generating}
              onClick={handleGenerateRoadmap}
            >
              {roadmap ? 'Regenerate Roadmap' : 'Generate Roadmap'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/student/projects')}
            >
              Explore Projects
            </Button>
          </div>
        }
      />

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button 
            onClick={() => setError('')} 
            className="text-xs text-rose-600 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 2. Loading State */}
      {loading ? (
        <div className="space-y-6">
          <Card padding="lg" className="animate-pulse">
            <div className="h-6 bg-slate-200 rounded w-1/3 mb-4" />
            <div className="h-4 bg-slate-100 rounded w-full mb-3" />
            <div className="h-3 bg-slate-200 rounded w-full" />
          </Card>
          {[1, 2, 3].map((i) => (
            <Card key={i} padding="md" className="animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/4 mb-3" />
              <div className="h-16 bg-slate-100 rounded mb-2" />
              <div className="h-16 bg-slate-100 rounded" />
            </Card>
          ))}
        </div>
      ) : !roadmapData?.roadmapExists || !roadmap ? (
        /* 3. Empty State: No Roadmap Generated Yet */
        <Card padding="lg" className="text-center py-12 border-dashed border-2">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <Milestone className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 mb-2">
            No Learning Roadmap Generated Yet
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
            Convert your diagnostic assessment performance and priority skill gaps into a structured, step-by-step curriculum.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="md"
              icon={Sparkles}
              loading={generating}
              disabled={generating}
              onClick={handleGenerateRoadmap}
            >
              Generate My Personalized Roadmap
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon={ClipboardCheck}
              onClick={() => navigate('/student/assessment')}
            >
              Retake Assessment
            </Button>
          </div>
        </Card>
      ) : (
        /* 4. Active Roadmap View */
        <div className="space-y-8">
          {/* Top Progress Summary Card */}
          <Card padding="lg" className="bg-gradient-to-r from-brand-50/60 via-white to-indigo-50/40 border-brand-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    Roadmap Progress
                  </span>
                  <Badge
                    variant={roadmap.progress === 100 ? 'emerald' : roadmap.progress > 0 ? 'brand' : 'slate'}
                    size="sm"
                  >
                    {roadmap.status}
                  </Badge>
                </div>
                <h2 className="text-2xl font-black text-slate-900">
                  {roadmap.progress}% Completed
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {roadmap.completedTopics} of {roadmap.totalTopics} learning modules finished · Total effort: ~{totalEstimatedHours} hours
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-semibold text-slate-500">Target Role</div>
                  <div className="text-sm font-extrabold text-slate-900">{career?.title}</div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={RefreshCw}
                  loading={generating}
                  disabled={generating}
                  onClick={handleGenerateRoadmap}
                  title="Re-sync roadmap with latest assessment scores"
                >
                  Sync
                </Button>
              </div>
            </div>

            <ProgressBar
              value={roadmap.progress}
              color={roadmap.progress === 100 ? 'emerald' : 'brand'}
              height="md"
            />

            {/* 100% Completion Callout */}
            {roadmap.progress === 100 && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-900 text-xs font-medium">
                <Award className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>
                  <strong>Roadmap Completed 🎉</strong> You have completed all learning modules in this path. Continue practicing and building real-world projects to solidify placement readiness.
                </span>
              </div>
            )}
          </Card>

          {/* No Major Gaps Notification (Mastery) */}
          {!roadmap.hasGaps && (
            <Card padding="md" className="bg-emerald-50/50 border-emerald-200">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-emerald-900">Benchmark Ready</h3>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Your current assessment scores meet industry placement benchmarks (≥80%). This roadmap provides advanced interview topics and system design concepts for continuous improvement.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Priority Filters Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {['All', 'High', 'Medium', 'Low'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setPriorityFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    priorityFilter === filter
                      ? 'bg-brand-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {filter === 'All' ? 'All Skills' : `${filter} Priority`}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-400 font-medium">
              Showing {filteredSkills.length} of {roadmap.skills.length} skills
            </span>
          </div>

          {/* 5. Sequenced Skills & Topic Modules */}
          <div className="space-y-6">
            {filteredSkills.map((skillGroup, skillIdx) => {
              const skillCompleted = skillGroup.topics.filter(t => t.status === 'Completed').length;
              const skillTotal = skillGroup.topics.length;
              const isSkillDone = skillTotal > 0 && skillCompleted === skillTotal;

              return (
                <Card
                  key={skillGroup.skill?._id || skillGroup.skillName}
                  padding="lg"
                  className={`border-l-4 transition-all ${
                    isSkillDone
                      ? 'border-l-emerald-500 bg-white'
                      : skillGroup.priority === 'High'
                      ? 'border-l-rose-500'
                      : skillGroup.priority === 'Medium'
                      ? 'border-l-amber-500'
                      : 'border-l-blue-500'
                  }`}
                >
                  {/* Skill Group Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-400">
                          Phase {skillIdx + 1}
                        </span>
                        <Badge variant={getPriorityBadgeVariant(skillGroup.priority)} size="sm">
                          {skillGroup.priority} Priority
                        </Badge>
                        <Badge variant={getLevelBadgeVariant(skillGroup.currentLevel)} size="sm">
                          Current: {skillGroup.currentLevel}
                        </Badge>
                        {skillGroup.percentage !== null && (
                          <span className="text-xs font-bold text-slate-500">
                            Score: {skillGroup.percentage}%
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-black text-slate-900">
                        {skillGroup.skillName}
                      </h3>
                    </div>

                    {/* Skill-Level Progress Mini Bar */}
                    <div className="w-44 flex-shrink-0">
                      <div className="flex justify-between text-xs text-slate-500 mb-1 font-medium">
                        <span>Modules Completed</span>
                        <span className="font-bold text-slate-800">
                          {skillCompleted} / {skillTotal}
                        </span>
                      </div>
                      <ProgressBar
                        value={skillTotal > 0 ? (skillCompleted / skillTotal) * 100 : 0}
                        color={isSkillDone ? 'emerald' : 'brand'}
                        height="xs"
                      />
                    </div>
                  </div>

                  {/* Topics List in Pedagogical Order */}
                  <div className="mt-4 space-y-3">
                    {skillGroup.topics.length === 0 ? (
                      <div className="text-xs text-slate-400 italic py-2">
                        Learning modules for this skill are being indexed.
                      </div>
                    ) : (
                      skillGroup.topics.map((topic, topicIdx) => {
                        const isDone = topic.status === 'Completed';
                        const isInProg = topic.status === 'In Progress';
                        const isUpdating = updatingTopicId === topic._id;

                        return (
                          <div
                            key={topic._id || topicIdx}
                            className={`p-4 rounded-xl border transition-all ${
                              isDone
                                ? 'bg-emerald-50/40 border-emerald-200'
                                : isInProg
                                ? 'bg-brand-50/40 border-brand-200 shadow-2xs'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              {/* Left: Topic Info */}
                              <div className="flex items-start gap-3.5">
                                <div
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 ${
                                    isDone
                                      ? 'bg-emerald-600 text-white'
                                      : isInProg
                                      ? 'bg-brand-600 text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {isDone ? (
                                    <Check className="w-4 h-4" />
                                  ) : (
                                    String(topic.order || topicIdx + 1).padStart(2, '0')
                                  )}
                                </div>

                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className={`text-sm font-bold ${isDone ? 'line-through text-slate-600' : 'text-slate-900'}`}>
                                      {topic.title}
                                    </h4>
                                    <Badge variant={getLevelBadgeVariant(topic.level)} size="sm">
                                      {topic.level}
                                    </Badge>
                                    <span className="text-xs text-slate-400 inline-flex items-center gap-1 font-medium">
                                      <Clock className="w-3 h-3" />
                                      {topic.estimatedHours || 4} hrs
                                    </span>
                                  </div>

                                  <p className="text-xs text-slate-500 mt-1">
                                    {topic.description}
                                  </p>

                                  {/* External Learning Resource Link */}
                                  {topic.resources && topic.resources.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 mt-2">
                                      {topic.resources.map((res, rIdx) => (
                                        <a
                                          key={rIdx}
                                          href={res.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-xs text-brand-600 hover:text-brand-700 font-semibold inline-flex items-center gap-1 hover:underline"
                                        >
                                          <span>{res.title}</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Right: Interactive Status Controls */}
                              <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                                {isDone ? (
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 bg-emerald-100 px-2.5 py-1 rounded-lg">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Completed
                                    </span>
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleUpdateTopicStatus(topic._id, 'In Progress')}
                                      className="text-slate-400 hover:text-slate-600 p-1"
                                      title="Mark In Progress again"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : isInProg ? (
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      icon={Check}
                                      loading={isUpdating}
                                      onClick={() => handleUpdateTopicStatus(topic._id, 'Completed')}
                                    >
                                      Mark Completed
                                    </Button>
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleUpdateTopicStatus(topic._id, 'Not Started')}
                                      className="text-xs text-slate-400 hover:text-slate-600 underline"
                                    >
                                      Reset
                                    </button>
                                  </div>
                                ) : (
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    icon={Play}
                                    loading={isUpdating}
                                    onClick={() => handleUpdateTopicStatus(topic._id, 'In Progress')}
                                  >
                                    Start Learning
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
