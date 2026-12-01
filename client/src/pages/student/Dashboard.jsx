import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Compass, 
  TrendingUp, 
  Milestone, 
  FolderGit2, 
  Briefcase, 
  ClipboardCheck, 
  FileSearch, 
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Award,
  BookOpen,
  UserCheck,
  Target
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import assessmentApi from '../../api/assessmentApi';
import skillGapApi from '../../api/skillGapApi';
import roadmapApi from '../../api/roadmapApi';
import projectApi from '../../api/projectApi';
import opportunityApi from '../../api/opportunityApi';
import { projects as fallbackProjects } from '../../data/projects';
import PlacementPredictorCard from '../../components/ml/PlacementPredictorCard';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [latestAssessment, setLatestAssessment] = useState(null);
  const [skillGapData, setSkillGapData] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [recommendedProjects, setRecommendedProjects] = useState([]);
  const [recommendedOpportunities, setRecommendedOpportunities] = useState([]);
  const [opportunitySummary, setOpportunitySummary] = useState({ savedCount: 0, appliedCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [profileData, assessmentData, gapData, roadmapData, projectData, oppData, myOppData] = await Promise.allSettled([
          userApi.getProfile(),
          assessmentApi.getLatestResult(),
          skillGapApi.getSkillGap(),
          roadmapApi.getRoadmap(),
          projectApi.getRecommendedProjects(),
          opportunityApi.getRecommendedOpportunities(),
          opportunityApi.getMyOpportunities(),
        ]);

        if (profileData.status === 'fulfilled') {
          setProfile(profileData.value);
        } else {
          console.error('Failed to load profile for dashboard:', profileData.reason);
        }

        if (assessmentData.status === 'fulfilled' && assessmentData.value?.result) {
          setLatestAssessment(assessmentData.value.result);
        }

        if (gapData.status === 'fulfilled' && gapData.value?.success) {
          setSkillGapData(gapData.value.data);
        }

        if (roadmapData.status === 'fulfilled' && roadmapData.value?.data?.roadmapExists) {
          setRoadmap(roadmapData.value.data.roadmap);
        }

        if (projectData.status === 'fulfilled' && projectData.value?.data?.recommendations) {
          setRecommendedProjects(projectData.value.data.recommendations.slice(0, 3));
        }

        if (oppData.status === 'fulfilled' && oppData.value?.data?.opportunities) {
          setRecommendedOpportunities(oppData.value.data.opportunities.slice(0, 3));
        }

        if (myOppData.status === 'fulfilled' && myOppData.value?.summary) {
          setOpportunitySummary({
            savedCount: myOppData.value.summary.savedCount || 0,
            appliedCount: myOppData.value.summary.appliedCount || 0,
          });
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError(err.message || 'Could not load student data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate profile completion percentage
  const calculateProfileCompletion = (p) => {
    if (!p) return 0;
    let score = 0;
    if (p.name) score += 15;
    if (p.education) score += 10;
    if (p.college) score += 15;
    if (p.branch) score += 15;
    if (p.semester) score += 15;
    if (p.targetCareer) score += 15;
    if (p.skills && p.skills.length > 0) score += 15;
    return Math.min(score, 100);
  };

  const studentName = profile?.name || authUser?.name || 'Student';
  const targetCareer = profile?.targetCareer;
  const studentSkills = profile?.skills || [];
  const completionRate = calculateProfileCompletion(profile);

  const getLevelBadgeVariant = (level) => {
    switch (level) {
      case 'Advanced': return 'emerald';
      case 'Intermediate': return 'brand';
      case 'Beginner': return 'blue';
      default: return 'slate';
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Header with Welcome & Value Statement */}
      <PageHeader
        badge="Placement Readiness Console"
        title={
          <span className="flex flex-wrap items-baseline gap-2">
            <span>Welcome back,</span>
            <span className="gradient-text-iridescent font-serif italic text-3xl sm:text-4xl md:text-5xl font-normal">
              {studentName}
            </span>
            <span className="inline-block animate-wave origin-bottom-right">👋</span>
          </span>
        }
        subtitle="Let's continue building your career. Track competencies, resolve priority skill gaps, and prepare for high-impact placement drives."
        action={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              icon={Sparkles}
              onClick={() => navigate('/student/ai-assistant')}
              className="bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border border-white/10"
            >
              Ask AI Assistant
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ClipboardCheck}
              onClick={() => navigate('/student/assessment')}
              className="bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              Take Assessment
            </Button>
          </div>
        }
      />

      {error && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-300 text-sm flex items-center gap-3 backdrop-blur-md">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400" />
          <span>{error}. Displaying available cached data.</span>
        </div>
      )}

      {/* 2. Top Metric Cards: Target Career, Profile Completion, Active Skills & Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Target Career Card */}
        <Card hover className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-3">
              <span className="uppercase tracking-wider text-[11px] font-semibold text-slate-400">Target Role</span>
              <div className="w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                <Compass className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-extrabold text-white line-clamp-1 tracking-tight">
              {targetCareer ? targetCareer.title : 'No Career Selected'}
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {targetCareer 
                ? `${targetCareer.category || 'Tech'} · ${targetCareer.salaryRange || 'Industry Standard'}`
                : 'Select your target career to get custom roadmaps'
              }
            </p>
          </div>
          <Link
            to="/student/careers"
            className="mt-5 text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 group transition-colors"
          >
            <span>{targetCareer ? 'Change role goal' : 'Choose target career'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Card>

        {/* Profile Completion Card */}
        <Card hover className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-3">
              <span className="uppercase tracking-wider text-[11px] font-semibold text-slate-400">Profile Readiness</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-white flex items-baseline gap-1.5 tracking-tight">
              {completionRate}%
              <span className="text-xs font-medium text-slate-400">completed</span>
            </div>
            <div className="mt-3.5">
              <ProgressBar value={completionRate} color={completionRate >= 80 ? 'emerald' : 'brand'} height="md" />
            </div>
          </div>
          <Link
            to="/student/profile"
            className="mt-5 text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 group transition-colors"
          >
            <span>Complete profile</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Card>

        {/* Diagnostic Assessment Card */}
        <Card hover className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-3">
              <span className="uppercase tracking-wider text-[11px] font-semibold text-slate-400">Diagnostic Assessment</span>
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </div>
            {latestAssessment ? (
              <>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-white tracking-tight">
                    {latestAssessment.percentage}%
                  </span>
                  <Badge
                    variant={
                      latestAssessment.performance === 'Strong'
                        ? 'emerald'
                        : latestAssessment.performance === 'Good'
                        ? 'brand'
                        : latestAssessment.performance === 'Needs Improvement'
                        ? 'amber'
                        : 'rose'
                    }
                    size="sm"
                  >
                    {latestAssessment.performance}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  {latestAssessment.correctAnswers} of {latestAssessment.totalQuestions} questions correct
                </p>
              </>
            ) : (
              <>
                <div className="text-xl font-bold text-slate-300">
                  Not Taken
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  Verify your core technical competencies
                </p>
              </>
            )}
          </div>
          <Link
            to={latestAssessment ? "/student/assessment-result" : "/student/assessment"}
            className="mt-5 text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 group transition-colors"
          >
            <span>{latestAssessment ? 'View full score' : 'Start assessment'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Card>

        {/* Placement Skill Gaps Card */}
        <Card hover className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-3">
              <span className="uppercase tracking-wider text-[11px] font-semibold text-slate-400">Skill Gaps</span>
              <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            {skillGapData?.assessmentCompleted ? (
              <>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-white tracking-tight">
                    {skillGapData.summary.skillsNeedingImprovement}
                  </span>
                  <Badge
                    variant={skillGapData.summary.highPriorityCount > 0 ? 'rose' : skillGapData.summary.skillsNeedingImprovement > 0 ? 'amber' : 'emerald'}
                    size="sm"
                  >
                    {skillGapData.summary.highPriorityCount > 0 
                      ? `${skillGapData.summary.highPriorityCount} High Priority` 
                      : skillGapData.summary.skillsNeedingImprovement > 0 
                      ? `${skillGapData.summary.skillsNeedingImprovement} To Improve` 
                      : 'Benchmark Ready'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  {skillGapData.summary.benchmarkReadyCount} of {skillGapData.summary.totalRequiredSkills} required skills mastered
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-extrabold text-white flex items-baseline gap-1.5 tracking-tight">
                  {studentSkills.length}
                  <span className="text-xs font-normal text-slate-400">skills recorded</span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  Take assessment to calculate live role gaps
                </p>
              </>
            )}
          </div>
          <Link
            to={skillGapData?.assessmentCompleted ? "/student/skill-gap" : "/student/assessment"}
            className="mt-5 text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 group transition-colors"
          >
            <span>{skillGapData?.assessmentCompleted ? 'Analyze skill gaps' : 'Take quiz to evaluate'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Card>
      </div>

      {/* Feature 1: Machine Learning Placement Probability Predictor & What-If Simulator */}
      <PlacementPredictorCard
        profile={profile}
        latestAssessment={latestAssessment}
        roadmap={roadmap}
        completedProjectsCount={recommendedProjects?.filter(p => p.studentProgress?.status === 'Completed')?.length || 1}
      />

      {/* Latest Assessment Prominent Action Card */}
      {latestAssessment ? (
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-[#0A0D15] to-amber-950/20 p-5 sm:p-6 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center font-black text-xl flex-shrink-0 shadow-[0_0_25px_rgba(16,185,129,0.25)]">
                {latestAssessment.percentage}%
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Latest Skill Assessment
                  </span>
                  <Badge
                    variant={
                      latestAssessment.performance === 'Strong'
                        ? 'emerald'
                        : latestAssessment.performance === 'Good'
                        ? 'brand'
                        : latestAssessment.performance === 'Needs Improvement'
                        ? 'amber'
                        : 'rose'
                    }
                    size="sm"
                  >
                    {latestAssessment.performance}
                  </Badge>
                </div>
                <h3 className="text-base font-extrabold text-white mt-1">
                  {latestAssessment.career?.title || 'Technical Diagnostic Assessment'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Completed on {new Date(latestAssessment.completedAt).toLocaleDateString()} · {latestAssessment.correctAnswers} of {latestAssessment.totalQuestions} questions correct ({latestAssessment.skillResults?.length || 0} skills evaluated)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <Button
                variant="secondary"
                size="sm"
                icon={ClipboardCheck}
                onClick={() => navigate('/student/assessment')}
                className="bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/10"
              >
                Retake Quiz
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => navigate('/student/assessment-result')}
                className="bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                View Full Result
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-950/30 via-[#0A0D15] to-indigo-950/20 p-5 sm:p-6 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 rounded-2xl bg-amber-400/10 border border-amber-400/25 text-amber-400 flex items-center justify-center font-bold text-lg flex-shrink-0">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Diagnostic Evaluation Pending
                </div>
                <h3 className="text-base font-extrabold text-white mt-1">
                  You haven't completed your skill assessment yet
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Take a 10-question diagnostic quiz tailored to your target career to benchmark your technical foundation.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={ClipboardCheck}
              onClick={() => navigate('/student/assessment')}
              className="bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              Take Assessment
            </Button>
          </div>
        </div>
      )}

      {/* Skill Gap Analysis Highlight Card */}
      {skillGapData?.assessmentCompleted && (
        <div className="relative overflow-hidden rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-950/30 via-[#0A0D15] to-brand-950/20 p-5 sm:p-6 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Role Skill Gap Diagnosis
                  </span>
                  <Badge variant={skillGapData.summary.highPriorityCount > 0 ? 'rose' : 'amber'} size="sm">
                    {skillGapData.summary.highPriorityCount > 0
                      ? `${skillGapData.summary.highPriorityCount} Urgent Gaps`
                      : `${skillGapData.summary.skillsNeedingImprovement} Gaps Identified`}
                  </Badge>
                </div>
                <h3 className="text-base font-extrabold text-white mt-1">
                  {skillGapData.targetCareer?.title || 'Target Career Track'} · Readiness: {skillGapData.summary.readinessScore}%
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {skillGapData.summary.benchmarkReadyCount} of {skillGapData.summary.totalRequiredSkills} core competencies meet the 80% placement benchmark ({skillGapData.summary.highPriorityCount} High, {skillGapData.summary.mediumPriorityCount} Medium, {skillGapData.summary.lowPriorityCount} Low priority).
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/student/skill-gap')}
              className="bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/10"
            >
              Analyze Skill Gaps
            </Button>
          </div>
        </div>
      )}

      {/* 2.5 Personalized Learning Roadmap Widget */}
      {roadmap ? (
        <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-[#0A0D15] to-purple-950/30 p-5 sm:p-6 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-400 flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.25)]">
                <Milestone className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    Personalized Learning Roadmap
                  </span>
                  <Badge variant={roadmap.progress === 100 ? 'emerald' : roadmap.progress > 0 ? 'brand' : 'slate'} size="sm">
                    {roadmap.progress}% Completed
                  </Badge>
                </div>
                <h3 className="text-base font-extrabold text-white mt-1">
                  {roadmap.career?.title || targetCareer?.title || 'Target Track'} · {roadmap.completedTopics} of {roadmap.totalTopics} Modules Finished
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {(() => {
                    let focusTopic = null;
                    let focusSkill = null;
                    for (const s of (roadmap.skills || [])) {
                      const t = s.topics.find(x => x.status === 'In Progress') || s.topics.find(x => x.status === 'Not Started');
                      if (t) {
                        focusTopic = t;
                        focusSkill = s;
                        break;
                      }
                    }
                    if (focusTopic && focusSkill) {
                      return `Current Focus: ${focusSkill.skillName} — "${focusTopic.title}" (${focusTopic.estimatedHours || 4} hrs)`;
                    }
                    return roadmap.progress === 100 ? 'All modules completed! Great work!' : 'Click to continue your learning path';
                  })()}
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/student/roadmap')}
              className="bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              Continue Roadmap
            </Button>
          </div>
        </div>
      ) : skillGapData?.assessmentCompleted ? (
        <div className="rounded-2xl border border-dashed border-amber-400/30 bg-amber-400/[0.03] p-5 sm:p-6 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                <Milestone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Your personalized roadmap is ready to generate</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Convert your {skillGapData.summary.skillsNeedingImprovement} identified skill gaps into an actionable, step-by-step curriculum.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={Sparkles}
              onClick={() => navigate('/student/roadmap')}
              className="bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              Generate Roadmap
            </Button>
          </div>
        </div>
      ) : null}

      {/* 3. Quick Action Buttons Row */}
      <div className="bg-[#0A0D15]/90 border border-white/[0.08] p-5 sm:p-6 rounded-2xl backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3.5 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Quick Navigation</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={UserCheck}
            onClick={() => navigate('/student/profile')}
            className="bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 hover:border-amber-400/30 rounded-xl"
          >
            Edit Profile & Skills
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Compass}
            onClick={() => navigate('/student/careers')}
            className="bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 hover:border-amber-400/30 rounded-xl"
          >
            Choose Career Track
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={ClipboardCheck}
            onClick={() => navigate('/student/assessment')}
            className="bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 hover:border-amber-400/30 rounded-xl"
          >
            Take Assessment
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={TrendingUp}
            onClick={() => navigate('/student/skill-gap')}
            className="bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 hover:border-amber-400/30 rounded-xl"
          >
            View Skill Gap
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Milestone}
            onClick={() => navigate('/student/roadmap')}
            className="bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 hover:border-amber-400/30 rounded-xl"
          >
            Continue Roadmap
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Sparkles}
            onClick={() => navigate('/student/ai-assistant')}
            className="bg-gradient-to-r from-amber-400 via-orange-500 to-indigo-600 text-slate-950 font-bold hover:shadow-[0_0_20px_rgba(245,158,11,0.5)] border-0 rounded-xl"
          >
            Ask AI Assistant
          </Button>
        </div>
      </div>

      {/* 4. Current Profile Skills & Target Career Required Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Current Student Skills */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Current Competencies
              </h2>
              <p className="text-xs text-slate-400">Skills added to your student profile</p>
            </div>
            <Link to="/student/profile" className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors">
              Update skills &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-white/[0.04] border border-white/[0.06] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : studentSkills.length === 0 ? (
            <Card padding="lg" className="text-center py-8 bg-[#0A0D15]/80 border border-white/[0.08]">
              <BookOpen className="w-10 h-10 text-slate-500 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-200">No skills added yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                Add the technologies and programming languages you know to calculate your skill gaps.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/student/profile')}
                className="bg-white hover:bg-amber-300 text-slate-950 font-bold"
              >
                Add Skills in Profile
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {studentSkills.map((item, idx) => {
                const skillName = item.skill?.name || 'Skill';
                const skillCategory = item.skill?.category || 'General';
                return (
                  <div
                    key={item.skill?._id || idx}
                    className="p-3.5 rounded-xl bg-[#0A0D15]/80 border border-white/[0.08] hover:border-amber-400/30 transition-all duration-200 flex items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-amber-400 font-bold text-xs font-mono">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{skillName}</div>
                        <div className="text-xs text-slate-400">{skillCategory}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge variant={getLevelBadgeVariant(item.level)} size="sm">
                        {item.level || 'Beginner'}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Col: Target Career Benchmark Skills */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Career Benchmark Requirements
              </h2>
              <p className="text-xs text-slate-400">
                {targetCareer ? targetCareer.title : 'Target Career'}
              </p>
            </div>
            <Link to="/student/careers" className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors">
              All tracks &rarr;
            </Link>
          </div>

          {!targetCareer ? (
            <Card padding="lg" className="text-center py-8 border-dashed border border-white/20 bg-white/[0.02]">
              <Target className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-200">No Target Career Selected</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 mb-4">
                Choose your desired job role to see required placement skills and benchmark criteria.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/student/careers')}
                className="bg-white hover:bg-amber-300 text-slate-950 font-bold"
              >
                Choose Career Track
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#0E1322] border border-amber-400/20 shadow-sm">
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
                  Target Role
                </div>
                <div className="text-base font-extrabold text-white">
                  {targetCareer.title}
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {targetCareer.description}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Required Core Skills ({targetCareer.requiredSkills?.length || 0})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {targetCareer.requiredSkills && targetCareer.requiredSkills.length > 0 ? (
                    targetCareer.requiredSkills.map((reqSkill) => {
                      // Check if student already has this skill
                      const isAcquired = studentSkills.some(
                        s => (s.skill?._id === reqSkill._id) || (s.skill?.name === reqSkill.name)
                      );
                      return (
                        <span
                          key={reqSkill._id || reqSkill.name}
                          className={`text-xs px-2.5 py-1 rounded-lg font-medium inline-flex items-center gap-1.5 border transition-all ${
                            isAcquired
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-semibold shadow-xs'
                              : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:border-white/20'
                          }`}
                        >
                          {isAcquired ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                          )}
                          {reqSkill.name}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-xs text-slate-500">No specific skills listed</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. Recommended Projects Preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Recommended Projects</h2>
            <p className="text-xs text-slate-400">Hands-on capstones mapped to close your identified skill gaps</p>
          </div>
          <Link to="/student/projects" className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors">
            View all projects &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedProjects.length > 0 ? (
            recommendedProjects.map((rec) => {
              const proj = rec.project;
              return (
                <Card key={proj._id} hover padding="md" className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant={proj.difficulty === 'Beginner' ? 'emerald' : proj.difficulty === 'Intermediate' ? 'brand' : 'purple'}
                          size="sm"
                        >
                          {proj.difficulty}
                        </Badge>
                        <span className="text-xs text-slate-400 font-medium font-mono">~{proj.estimatedHours} hrs</span>
                      </div>
                      <span className="text-3xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                        Score: {rec.relevanceScore}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-1.5 hover:text-amber-300 transition-colors">{proj.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">{proj.description}</p>

                    {rec.reason && (
                      <p className="text-3xs text-amber-300 bg-amber-400/10 border border-amber-400/20 p-2.5 rounded-lg mb-3 line-clamp-2 leading-relaxed">
                        <strong className="text-amber-200">Why:</strong> {rec.reason}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1 mb-4">
                      {(proj.skills || []).slice(0, 3).map((s) => (
                        <Badge key={s._id || s.name || s} variant="slate" size="sm">
                          {s.name || s}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Link to={`/student/projects/${proj._id}`}>
                    <Button variant="secondary" size="sm" className="w-full justify-center bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10">
                      View Blueprint
                    </Button>
                  </Link>
                </Card>
              );
            })
          ) : (
            fallbackProjects.slice(0, 3).map((proj) => (
              <Card key={proj.id} hover padding="md" className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge
                      variant={proj.difficulty === 'Beginner' ? 'emerald' : proj.difficulty === 'Intermediate' ? 'brand' : 'purple'}
                      size="sm"
                    >
                      {proj.difficulty}
                    </Badge>
                    <span className="text-xs text-slate-400 font-medium font-mono">{proj.estimatedHours}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1.5 hover:text-amber-300 transition-colors">{proj.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">{proj.description}</p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {proj.skills.slice(0, 3).map((s) => (
                      <Badge key={s} variant="slate" size="sm">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Link to="/student/projects">
                  <Button variant="secondary" size="sm" className="w-full justify-center bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10">
                    View Blueprint
                  </Button>
                </Link>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* 5. Recommended Placement & Internship Opportunities Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Recommended Opportunities</h2>
              <span className="text-3xs font-bold uppercase tracking-wider text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 rounded-full">
                Live Drives
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Targeted internships and fresher roles matching your verified skills and learning roadmap.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Tracking Summary Badges */}
            <div className="flex items-center gap-1.5 text-xs mr-2">
              <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-slate-300 font-medium">
                Saved: <strong className="text-white font-mono">{opportunitySummary.savedCount}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-medium border border-emerald-500/30">
                Applied: <strong className="text-emerald-200 font-mono">{opportunitySummary.appliedCount}</strong>
              </span>
            </div>

            <Link
              to="/student/opportunities"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
            >
              <span>Explore All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedOpportunities.length > 0 ? (
            recommendedOpportunities.map((opp) => (
              <Card key={opp._id} hover padding="md" className="flex flex-col justify-between bg-[#0A0D15]/90 border border-white/[0.08] hover:border-amber-400/40 p-5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-3xs font-bold px-2 py-0.5 rounded-md ${
                      opp.type === 'Internship'
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    }`}>
                      {opp.type}
                    </span>

                    <span className="text-3xs font-bold text-amber-300 bg-amber-400/15 px-2 py-0.5 rounded-md flex items-center gap-1 border border-amber-400/30">
                      <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                      Score: {opp.relevanceScore}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1 line-clamp-1 hover:text-amber-300 transition-colors">{opp.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <span className="font-medium text-slate-300">{opp.company}</span>
                    <span>•</span>
                    <span>{opp.mode}</span>
                  </div>

                  {(opp.stipend || opp.salary) && (
                    <div className="text-xs font-semibold text-emerald-400 mb-2.5 font-mono">
                      {opp.stipend || opp.salary}
                    </div>
                  )}

                  {opp.reason && (
                    <p className="text-3xs text-amber-300 bg-amber-400/10 border border-amber-400/20 p-2.5 rounded-lg mb-3 line-clamp-2 leading-relaxed">
                      <strong className="text-amber-200">Why:</strong> {opp.reason}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1 mb-4">
                    {(opp.skills || []).slice(0, 3).map((s) => (
                      <Badge key={s._id || s.name || s} variant="slate" size="sm">
                        {s.name || s}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Link to={`/student/opportunities/${opp._id}`}>
                  <Button variant="secondary" size="sm" className="w-full justify-center bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10">
                    View Details
                  </Button>
                </Link>
              </Card>
            ))
          ) : (
            <div className="col-span-3 text-center py-8 bg-white/[0.03] rounded-2xl border border-white/[0.08] text-xs text-slate-400">
              Select a target career to see customized placement and internship drives.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

