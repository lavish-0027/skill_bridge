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
        title={`Welcome back, ${studentName} 👋`}
        subtitle="Let's continue building your career. Track competencies, resolve priority skill gaps, and prepare for placement drives."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={Sparkles}
              onClick={() => navigate('/student/ai-assistant')}
            >
              Ask AI Assistant
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ClipboardCheck}
              onClick={() => navigate('/student/assessment')}
            >
              Take Assessment
            </Button>
          </div>
        }
      />

      {error && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600" />
          <span>{error}. Displaying available cached data.</span>
        </div>
      )}

      {/* 2. Top Metric Cards: Target Career, Profile Completion, Active Skills & Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Target Career Card */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-2">
              <span>Target Role</span>
              <Compass className="w-4 h-4 text-brand-600" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 line-clamp-1">
              {targetCareer ? targetCareer.title : 'No Career Selected'}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {targetCareer 
                ? `${targetCareer.category || 'Tech'} · ${targetCareer.salaryRange || 'Industry Standard'}`
                : 'Select your target career to get custom roadmaps'
              }
            </p>
          </div>
          <Link
            to="/student/careers"
            className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            <span>{targetCareer ? 'Change role goal' : 'Choose target career'}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </Card>

        {/* Profile Completion Card */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-2">
              <span>Profile Readiness</span>
              <UserCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 flex items-baseline gap-1">
              {completionRate}%
              <span className="text-xs font-normal text-slate-500">completed</span>
            </div>
            <div className="mt-3">
              <ProgressBar value={completionRate} color={completionRate >= 80 ? 'emerald' : 'brand'} height="md" />
            </div>
          </div>
          <Link
            to="/student/profile"
            className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            <span>Complete profile</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </Card>

        {/* Diagnostic Assessment Card */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-2">
              <span>Diagnostic Assessment</span>
              <ClipboardCheck className="w-4 h-4 text-brand-600" />
            </div>
            {latestAssessment ? (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-slate-900">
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
                <p className="text-xs text-slate-500 mt-1">
                  {latestAssessment.correctAnswers} of {latestAssessment.totalQuestions} questions correct
                </p>
              </>
            ) : (
              <>
                <div className="text-lg font-bold text-slate-700">
                  Not Taken
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Verify your core technical competencies
                </p>
              </>
            )}
          </div>
          <Link
            to={latestAssessment ? "/student/assessment-result" : "/student/assessment"}
            className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            <span>{latestAssessment ? 'View full score' : 'Start assessment'}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </Card>

        {/* Placement Skill Gaps Card */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-2">
              <span>Skill Gaps</span>
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
            {skillGapData?.assessmentCompleted ? (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-slate-900">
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
                <p className="text-xs text-slate-500 mt-1">
                  {skillGapData.summary.benchmarkReadyCount} of {skillGapData.summary.totalRequiredSkills} required skills mastered
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-extrabold text-slate-900 flex items-baseline gap-1">
                  {studentSkills.length}
                  <span className="text-xs font-normal text-slate-500">skills recorded</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Take assessment to calculate live role gaps
                </p>
              </>
            )}
          </div>
          <Link
            to={skillGapData?.assessmentCompleted ? "/student/skill-gap" : "/student/assessment"}
            className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            <span>{skillGapData?.assessmentCompleted ? 'Analyze skill gaps' : 'Take quiz to evaluate'}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </Card>
      </div>

      {/* Latest Assessment Prominent Action Card */}
      {latestAssessment ? (
        <Card padding="md" className="bg-gradient-to-r from-emerald-50/50 via-white to-brand-50/30 border-emerald-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-lg flex-shrink-0 shadow-2xs">
                {latestAssessment.percentage}%
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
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
                <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {latestAssessment.career?.title || 'Technical Diagnostic Assessment'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Completed on {new Date(latestAssessment.completedAt).toLocaleDateString()} · {latestAssessment.correctAnswers} of {latestAssessment.totalQuestions} questions correct ({latestAssessment.skillResults?.length || 0} skills evaluated)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              <Button
                variant="secondary"
                size="sm"
                icon={ClipboardCheck}
                onClick={() => navigate('/student/assessment')}
              >
                Retake Quiz
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => navigate('/student/assessment-result')}
              >
                View Full Result
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card padding="md" className="bg-gradient-to-r from-brand-50/60 via-white to-indigo-50/40 border-brand-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-base flex-shrink-0">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-brand-800 uppercase tracking-wider">
                  Diagnostic Evaluation Pending
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
                  You haven't completed your skill assessment yet
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Take a 10-question diagnostic quiz tailored to your target career to benchmark your technical foundation.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={ClipboardCheck}
              onClick={() => navigate('/student/assessment')}
            >
              Take Assessment
            </Button>
          </div>
        </Card>
      )}

      {/* Skill Gap Analysis Highlight Card */}
      {skillGapData?.assessmentCompleted && (
        <Card padding="md" className="border-amber-200 bg-gradient-to-r from-amber-50/40 via-white to-brand-50/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-base flex-shrink-0 shadow-2xs">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                    Role Skill Gap Diagnosis
                  </span>
                  <Badge variant={skillGapData.summary.highPriorityCount > 0 ? 'rose' : 'amber'} size="sm">
                    {skillGapData.summary.highPriorityCount > 0
                      ? `${skillGapData.summary.highPriorityCount} Urgent Gaps`
                      : `${skillGapData.summary.skillsNeedingImprovement} Gaps Identified`}
                  </Badge>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {skillGapData.targetCareer?.title || 'Target Career Track'} · Readiness: {skillGapData.summary.readinessScore}%
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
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
            >
              Analyze Skill Gaps
            </Button>
          </div>
        </Card>
      )}

      {/* 2.5 Personalized Learning Roadmap Widget */}
      {roadmap ? (
        <Card padding="md" className="border-brand-200 bg-gradient-to-r from-brand-50/50 via-white to-purple-50/30">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-base flex-shrink-0 shadow-2xs">
                <Milestone className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-brand-800 uppercase tracking-wider">
                    Personalized Learning Roadmap
                  </span>
                  <Badge variant={roadmap.progress === 100 ? 'emerald' : roadmap.progress > 0 ? 'brand' : 'slate'} size="sm">
                    {roadmap.progress}% Completed
                  </Badge>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {roadmap.career?.title || targetCareer?.title || 'Target Track'} · {roadmap.completedTopics} of {roadmap.totalTopics} Modules Finished
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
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
            >
              Continue Roadmap
            </Button>
          </div>
        </Card>
      ) : skillGapData?.assessmentCompleted ? (
        <Card padding="md" className="border-dashed border-2 border-brand-200 bg-brand-50/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Milestone className="w-6 h-6 text-brand-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Your personalized roadmap is ready to generate</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Convert your {skillGapData.summary.skillsNeedingImprovement} identified skill gaps into an actionable, step-by-step curriculum.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={Sparkles}
              onClick={() => navigate('/student/roadmap')}
            >
              Generate Roadmap
            </Button>
          </div>
        </Card>
      ) : null}

      {/* 3. Quick Action Buttons Row */}
      <Card padding="md" className="bg-gradient-to-r from-brand-50/50 via-white to-indigo-50/30">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Quick Navigation
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={UserCheck}
            onClick={() => navigate('/student/profile')}
          >
            Edit Profile & Skills
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Compass}
            onClick={() => navigate('/student/careers')}
          >
            Choose Career Track
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={ClipboardCheck}
            onClick={() => navigate('/student/assessment')}
          >
            Take Assessment
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={TrendingUp}
            onClick={() => navigate('/student/skill-gap')}
          >
            View Skill Gap
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Milestone}
            onClick={() => navigate('/student/roadmap')}
          >
            Continue Roadmap
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Sparkles}
            onClick={() => navigate('/student/ai-assistant')}
          >
            Ask AI Assistant
          </Button>
        </div>
      </Card>

      {/* 4. Current Profile Skills & Target Career Required Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Current Student Skills */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Current Competencies
              </h2>
              <p className="text-xs text-slate-500">Skills added to your student profile</p>
            </div>
            <Link to="/student/profile" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Update skills &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : studentSkills.length === 0 ? (
            <Card padding="lg" className="text-center py-8">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-700">No skills added yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Add the technologies and programming languages you know to calculate your skill gaps.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/student/profile')}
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
                  <Card key={item.skill?._id || idx} padding="sm" className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{skillName}</div>
                        <div className="text-xs text-slate-400">{skillCategory}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge variant={getLevelBadgeVariant(item.level)} size="sm">
                        {item.level || 'Beginner'}
                      </Badge>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Col: Target Career Benchmark Skills */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Career Benchmark Requirements
              </h2>
              <p className="text-xs text-slate-500">
                {targetCareer ? targetCareer.title : 'Target Career'}
              </p>
            </div>
            <Link to="/student/careers" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              All tracks &rarr;
            </Link>
          </div>

          {!targetCareer ? (
            <Card padding="lg" className="text-center py-8 border-dashed border-2">
              <Target className="w-10 h-10 text-brand-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-700">No Target Career Selected</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 mb-4">
                Choose your desired job role to see required placement skills and benchmark criteria.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/student/careers')}
              >
                Choose Career Track
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              <Card padding="md" className="bg-brand-50/50 border-brand-200">
                <div className="text-xs font-bold text-brand-800 uppercase tracking-wider mb-1">
                  Target Role
                </div>
                <div className="text-base font-extrabold text-slate-900">
                  {targetCareer.title}
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {targetCareer.description}
                </p>
              </Card>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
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
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {isAcquired ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                          )}
                          {reqSkill.name}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-xs text-slate-400">No specific skills listed</span>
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
            <h2 className="text-lg font-bold text-slate-900">Recommended Projects</h2>
            <p className="text-xs text-slate-500">Hands-on capstones mapped to close your identified skill gaps</p>
          </div>
          <Link to="/student/projects" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
            View all projects &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedProjects.length > 0 ? (
            recommendedProjects.map((rec) => {
              const proj = rec.project;
              return (
                <Card key={proj._id} hover padding="md" className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant={proj.difficulty === 'Beginner' ? 'emerald' : proj.difficulty === 'Intermediate' ? 'brand' : 'purple'}
                          size="sm"
                        >
                          {proj.difficulty}
                        </Badge>
                        <span className="text-xs text-slate-400 font-medium">~{proj.estimatedHours} hrs</span>
                      </div>
                      <span className="text-3xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5 text-brand-500" />
                        Score: {rec.relevanceScore}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mb-1.5">{proj.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{proj.description}</p>

                    {rec.reason && (
                      <p className="text-3xs text-amber-800 bg-amber-50/70 border border-amber-100 p-2 rounded-lg mb-3 line-clamp-2">
                        <strong>Why:</strong> {rec.reason}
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
                    <Button variant="secondary" size="sm" className="w-full justify-center">
                      View Blueprint
                    </Button>
                  </Link>
                </Card>
              );
            })
          ) : (
            fallbackProjects.slice(0, 3).map((proj) => (
              <Card key={proj.id} hover padding="md" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge
                      variant={proj.difficulty === 'Beginner' ? 'emerald' : proj.difficulty === 'Intermediate' ? 'brand' : 'purple'}
                      size="sm"
                    >
                      {proj.difficulty}
                    </Badge>
                    <span className="text-xs text-slate-400 font-medium">{proj.estimatedHours}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">{proj.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3">{proj.description}</p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {proj.skills.slice(0, 3).map((s) => (
                      <Badge key={s} variant="slate" size="sm">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Link to="/student/projects">
                  <Button variant="secondary" size="sm" className="w-full justify-center">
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
              <h2 className="text-lg font-bold text-slate-900">Recommended Opportunities</h2>
              <span className="text-3xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-md">
                Live Drives
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Targeted internships and fresher roles matching your verified skills and learning roadmap.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Tracking Summary Badges */}
            <div className="flex items-center gap-1.5 text-xs mr-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                Saved: <strong className="text-slate-900">{opportunitySummary.savedCount}</strong>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium border border-emerald-100">
                Applied: <strong className="text-emerald-800">{opportunitySummary.appliedCount}</strong>
              </span>
            </div>

            <Link
              to="/student/opportunities"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-colors"
            >
              <span>Explore All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedOpportunities.length > 0 ? (
            recommendedOpportunities.map((opp) => (
              <Card key={opp._id} hover padding="md" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className={`text-3xs font-bold px-2 py-0.5 rounded-md ${
                      opp.type === 'Internship'
                        ? 'bg-sky-50 text-sky-700 border border-sky-200'
                        : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    }`}>
                      {opp.type}
                    </span>

                    <span className="text-3xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md flex items-center gap-1 border border-amber-200/60">
                      <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                      Score: {opp.relevanceScore}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-1 line-clamp-1">{opp.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-medium text-slate-700">{opp.company}</span>
                    <span>•</span>
                    <span>{opp.mode}</span>
                  </div>

                  {(opp.stipend || opp.salary) && (
                    <div className="text-xs font-semibold text-emerald-600 mb-2.5">
                      {opp.stipend || opp.salary}
                    </div>
                  )}

                  {opp.reason && (
                    <p className="text-3xs text-amber-900 bg-amber-50/80 border border-amber-200/60 p-2 rounded-lg mb-3 line-clamp-2">
                      <strong>Why:</strong> {opp.reason}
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
                  <Button variant="secondary" size="sm" className="w-full justify-center">
                    View Details
                  </Button>
                </Link>
              </Card>
            ))
          ) : (
            <div className="col-span-3 text-center py-8 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
              Select a target career to see customized placement and internship drives.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

