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
      const topicPayload = res?.data || res || {};
      
      // Update local state without full reload
      if (roadmapData?.roadmap) {
        let totalCount = 0;
        let completedCount = 0;
        let inProgressCount = 0;

        const updatedSkills = roadmapData.roadmap.skills.map((s) => {
          let sCompleted = 0;
          let sInProgress = 0;

          const updatedTopics = s.topics.map((t) => {
            const isTarget = t._id === topicId;
            const status = isTarget ? (topicPayload.status || newStatus) : t.status;
            const completedAt = isTarget ? (topicPayload.completedAt || (newStatus === 'Completed' ? new Date() : null)) : t.completedAt;

            if (status === 'Completed') {
              completedCount++;
              sCompleted++;
            } else if (status === 'In Progress') {
              inProgressCount++;
              sInProgress++;
            }
            totalCount++;

            return isTarget ? { ...t, status, completedAt } : t;
          });

          const skillDone = updatedTopics.length > 0 && sCompleted === updatedTopics.length;
          const skillStatus = skillDone ? 'Completed' : (sCompleted > 0 || sInProgress > 0) ? 'In Progress' : 'Not Started';

          return {
            ...s,
            status: skillStatus,
            topics: updatedTopics,
          };
        });

        const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        setRoadmapData({
          ...roadmapData,
          roadmap: {
            ...roadmapData.roadmap,
            skills: updatedSkills,
            progress: topicPayload.progress !== undefined ? topicPayload.progress : overallProgress,
            completedTopics: topicPayload.completedTopics !== undefined ? topicPayload.completedTopics : completedCount,
            totalTopics: topicPayload.totalTopics !== undefined ? topicPayload.totalTopics : totalCount,
            status: topicPayload.roadmapStatus || (overallProgress === 100 ? 'Completed' : overallProgress > 0 ? 'In Progress' : 'Not Started'),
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

  // Start learning: Open learning resource in new tab & mark as In Progress (50% progress)
  const handleStartLearning = async (topic) => {
    if (topic.resources && topic.resources.length > 0 && topic.resources[0].url) {
      window.open(topic.resources[0].url, '_blank');
    }
    await handleUpdateTopicStatus(topic._id, 'In Progress');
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
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button 
            onClick={() => setError('')} 
            className="text-xs text-rose-400 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 2. Loading State */}
      {loading ? (
        <div className="space-y-6">
          <Card padding="lg" className="animate-pulse">
            <div className="h-6 bg-white/[0.08] rounded w-1/3 mb-4" />
            <div className="h-4 bg-white/[0.04] rounded w-full mb-3" />
            <div className="h-3 bg-white/[0.08] rounded w-full" />
          </Card>
          {[1, 2, 3].map((i) => (
            <Card key={i} padding="md" className="animate-pulse">
              <div className="h-5 bg-white/[0.08] rounded w-1/4 mb-3" />
              <div className="h-16 bg-white/[0.04] rounded mb-2" />
              <div className="h-16 bg-white/[0.04] rounded" />
            </Card>
          ))}
        </div>
      ) : !roadmapData?.roadmapExists || !roadmap ? (
        /* 3. Empty State: No Roadmap Generated Yet */
        <Card padding="lg" className="text-center py-12 border-dashed border-2">
          <div className="w-16 h-16 rounded-2xl bg-amber-400/10 text-amber-400 border border-amber-400/20 flex items-center justify-center mx-auto mb-4">
            <Milestone className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-white mb-2">
            No Learning Roadmap Generated Yet
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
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
          <Card padding="lg" className="bg-gradient-to-r from-amber-500/10 via-[#0A0D15] to-indigo-500/10 border border-white/10 rounded-2xl shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Roadmap Curriculum Progress
                  </span>
                  <Badge
                    variant={roadmap.progress === 100 ? 'emerald' : roadmap.progress > 0 ? 'amber' : 'slate'}
                    size="sm"
                  >
                    {roadmap.status}
                  </Badge>
                </div>
                <h2 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
                  <span className="text-amber-400 font-mono">{roadmap.progress}%</span>
                  <span>Completed</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {roadmap.completedTopics} of {roadmap.totalTopics} learning modules finished · Total effort: ~{totalEstimatedHours} hours
                </p>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-semibold text-slate-400">Target Role</div>
                  <div className="text-sm font-extrabold text-white">{career?.title}</div>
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
              color={roadmap.progress === 100 ? 'emerald' : 'amber'}
              height="md"
            />

            {/* 100% Completion Callout */}
            {roadmap.progress === 100 && (
              <div className="mt-4 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-200 text-xs font-medium">
                <Award className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>
                  <strong>Roadmap Completed 🎉</strong> You have completed all learning modules in this path. Continue practicing and building real-world projects to solidify placement readiness.
                </span>
              </div>
            )}
          </Card>

          {/* No Major Gaps Notification (Mastery) */}
          {!roadmap.hasGaps && (
            <Card padding="md" className="bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-emerald-300">Benchmark Ready</h3>
                  <p className="text-xs text-emerald-200/90 mt-0.5">
                    Your current assessment scores meet industry placement benchmarks (≥80%). This roadmap provides advanced interview topics and system design concepts for continuous improvement.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Priority Filters Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['All', 'High', 'Medium', 'Low'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setPriorityFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    priorityFilter === filter
                      ? 'bg-amber-400 text-slate-950 font-black shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                      : 'bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:bg-white/[0.08] hover:text-white'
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
              const skillInProgress = skillGroup.topics.filter(t => t.status === 'In Progress').length;
              const skillTotal = skillGroup.topics.length;
              const isSkillDone = skillTotal > 0 && skillCompleted === skillTotal;

              // Completion percentage strictly based on modules marked done
              const skillPercentage = skillTotal > 0 ? Math.round((skillCompleted / skillTotal) * 100) : 0;

              return (
                <Card
                  key={skillGroup.skill?._id || skillGroup.skillName}
                  padding="lg"
                  className={`border-l-4 transition-all bg-[#0A0D15]/90 border border-white/[0.08] rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.5)] ${
                    isSkillDone
                      ? 'border-l-emerald-500'
                      : skillGroup.priority === 'High'
                      ? 'border-l-rose-500'
                      : skillGroup.priority === 'Medium'
                      ? 'border-l-amber-500'
                      : 'border-l-indigo-500'
                  }`}
                >
                  {/* Skill Group Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-xs font-mono font-bold text-amber-400">
                          Phase {skillIdx + 1}
                        </span>
                        <Badge variant={getPriorityBadgeVariant(skillGroup.priority)} size="sm">
                          {skillGroup.priority} Priority
                        </Badge>
                        <Badge variant={getLevelBadgeVariant(skillGroup.currentLevel)} size="sm">
                          Current: {skillGroup.currentLevel}
                        </Badge>
                        {skillGroup.percentage !== null && (
                          <span className="text-xs text-slate-400">
                            Assessment Baseline: <strong className="text-white font-mono">{skillGroup.percentage}%</strong>
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-black text-white tracking-tight">
                        {skillGroup.skillName}
                      </h3>
                    </div>

                    {/* Skill-Level Progress Mini Bar with live count & percentage */}
                    <div className="w-64 flex-shrink-0 bg-white/[0.03] p-3 rounded-xl border border-white/10 shadow-xs">
                      <div className="flex justify-between items-center text-xs mb-1.5 font-medium">
                        <span className="text-slate-400">Skill Completion</span>
                        <span className="font-bold text-amber-400 font-mono text-sm">
                          {skillPercentage}%
                        </span>
                      </div>
                      <ProgressBar
                        value={skillPercentage}
                        color={isSkillDone ? 'emerald' : skillPercentage > 0 ? 'amber' : 'brand'}
                        height="xs"
                      />
                      <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1.5 font-mono">
                        <span>{skillCompleted} of {skillTotal} finished</span>
                        {isSkillDone ? (
                          <span className="text-emerald-400 font-bold">Completed ✓</span>
                        ) : skillInProgress > 0 ? (
                          <span className="text-amber-300 font-semibold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            {skillInProgress} learning
                          </span>
                        ) : (
                          <span className="text-slate-500">Not Started</span>
                        )}
                      </div>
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
                            className={`p-4 rounded-xl border transition-all duration-200 ${
                              isDone
                                ? 'bg-emerald-500/10 border-emerald-500/30'
                                : isInProg
                                ? 'bg-amber-500/10 border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.12)]'
                                : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20'
                            }`}
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              {/* Left: Topic Info */}
                              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                                <div
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 font-mono ${
                                    isDone
                                      ? 'bg-emerald-500 text-slate-950 font-black shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                                      : isInProg
                                      ? 'bg-amber-400 text-slate-950 font-black shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                                      : 'bg-white/[0.06] text-slate-400 border border-white/10'
                                  }`}
                                >
                                  {isDone ? (
                                    <Check className="w-5 h-5 stroke-[2.5]" />
                                  ) : (
                                    String(topic.order || topicIdx + 1).padStart(2, '0')
                                  )}
                                </div>

                                <div className="space-y-1 min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className={`text-sm font-bold truncate ${isDone ? 'line-through text-slate-500' : 'text-white'}`}>
                                      {topic.title}
                                    </h4>
                                    <Badge variant={getLevelBadgeVariant(topic.level)} size="sm">
                                      {topic.level}
                                    </Badge>
                                    <span className="text-xs text-slate-400 inline-flex items-center gap-1 font-medium font-mono">
                                      <Clock className="w-3 h-3 text-amber-400" />
                                      {topic.estimatedHours || 4} hrs
                                    </span>

                                    {/* Topic Status Badges */}
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                                        isDone
                                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                          : isInProg
                                          ? 'bg-amber-400/15 text-amber-300 border-amber-400/30'
                                          : 'bg-white/[0.04] text-slate-400 border-white/10'
                                      }`}
                                    >
                                      {isDone ? '100%' : isInProg ? '50%' : '0%'}
                                    </span>

                                    {isDone ? (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                                        Completed ✓
                                      </span>
                                    ) : isInProg ? (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                        Learning in Progress
                                      </span>
                                    ) : null}
                                  </div>

                                  <p className="text-xs text-slate-400 leading-relaxed">
                                    {topic.description}
                                  </p>

                                  {/* External Learning Resource Link */}
                                  {topic.resources && topic.resources.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                      {topic.resources.map((res, rIdx) => (
                                        <a
                                          key={rIdx}
                                          href={res.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-xs text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1 hover:underline"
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
                                    <span className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                      Done ✓
                                    </span>
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleUpdateTopicStatus(topic._id, 'Not Started')}
                                      className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                                      title="Undo / Mark Not Done"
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
                                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)] border-emerald-400 px-4"
                                    >
                                      Mark Done
                                    </Button>
                                    {topic.resources && topic.resources.length > 0 && (
                                      <button
                                        onClick={() => window.open(topic.resources[0].url, '_blank')}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-xs font-medium transition-all"
                                        title="Open MDN Learning Resource"
                                      >
                                        <ExternalLink className="w-3 h-3 text-amber-400" />
                                        <span className="hidden sm:inline">Docs</span>
                                      </button>
                                    )}
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleUpdateTopicStatus(topic._id, 'Not Started')}
                                      className="text-xs text-slate-400 hover:text-slate-200 underline px-1"
                                      title="Cancel and mark as not started"
                                    >
                                      Reset
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleStartLearning(topic)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/20 bg-white/[0.04] hover:bg-white/[0.1] text-white text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xs"
                                    >
                                      <Play className="w-3.5 h-3.5 fill-white text-white" />
                                      <span>Start Learning</span>
                                    </button>
                                    <button
                                      disabled={isUpdating}
                                      onClick={() => handleUpdateTopicStatus(topic._id, 'Completed')}
                                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-300 hover:text-emerald-300 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                                      title="Mark this module as completed"
                                    >
                                      <Check className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
                                      <span>Mark Done</span>
                                    </button>
                                  </div>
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
