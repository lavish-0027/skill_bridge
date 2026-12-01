import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  TrendingUp, 
  ArrowRight, 
  AlertTriangle, 
  CheckCircle2, 
  Target, 
  Compass, 
  ClipboardCheck, 
  HelpCircle, 
  Sparkles, 
  RotateCcw,
  Loader2,
  AlertCircle,
  Filter,
  CheckCircle,
  Info
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import skillGapApi from '../../api/skillGapApi';

export default function SkillGap() {
  const navigate = useNavigate();

  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await skillGapApi.getSkillGap();
        setGapData(data);
      } catch (err) {
        console.error('Failed to load skill gap analysis:', err);
        setError(err.message || 'Unable to load your skill gap analysis. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, []);

  // 1. Loading State
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto animate-spin">
          <Loader2 className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Analyzing Your Skill Gaps...</h2>
        <p className="text-xs text-slate-500">Cross-referencing career requirements with verified diagnostic results.</p>
      </div>
    );
  }

  // 2. Network Error State
  if (error) {
    return (
      <div className="max-w-md mx-auto py-12">
        <Card padding="lg" className="text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Analysis Error</h2>
          <p className="text-xs text-slate-500">{error}</p>
          <Button variant="primary" size="sm" onClick={() => window.location.reload()}>
            Retry Analysis
          </Button>
        </Card>
      </div>
    );
  }

  // 3. Edge Case: No Target Career Selected
  if (!gapData?.careerSelected) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card padding="lg" className="text-center space-y-5 border-dashed border-2">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Target Career Required</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
              To calculate your skill gaps, SkillBridge needs to benchmark your skills against a specific career track.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/student/careers">
              <Button variant="primary" size="md" icon={Compass}>
                Choose Career Track
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // 4. Edge Case: Assessment Not Completed Yet
  if (!gapData?.assessmentCompleted) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card padding="lg" className="text-center space-y-5 border-brand-200 bg-gradient-to-b from-white to-brand-50/20">
          <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mx-auto">
            <ClipboardCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">
              Step 2 of 3: Assessment Required
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Benchmark Assessment Pending
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              You have selected <strong>{gapData.career?.title}</strong> as your target role ({gapData.career?.totalRequiredSkills || 0} core skills required).
              Take the quick 10-question diagnostic assessment to identify your high-priority skill gaps.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link to="/student/careers">
              <Button variant="secondary" size="sm">
                Change Career
              </Button>
            </Link>
            <Link to="/student/assessment">
              <Button variant="primary" size="sm" icon={ClipboardCheck}>
                Start Diagnostic Assessment
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const { career, summary, skills = [] } = gapData;

  // Filter skills based on selected priority tab
  const filteredSkills = skills.filter((item) => {
    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'High') return item.priority === 'High';
    if (selectedFilter === 'Medium') return item.priority === 'Medium';
    if (selectedFilter === 'Low') return item.priority === 'Low';
    if (selectedFilter === 'No Gap') return item.priority === 'None' || !item.gap;
    if (selectedFilter === 'Pending') return !item.assessmentAvailable;
    return true;
  });

  // Helpers for styling priorities
  const getPriorityBadge = (priority, gap) => {
    switch (priority) {
      case 'High':
        return <Badge variant="rose" size="sm">High Priority</Badge>;
      case 'Medium':
        return <Badge variant="amber" size="sm">Medium Priority</Badge>;
      case 'Low':
        return <Badge variant="blue" size="sm">Low Priority</Badge>;
      case 'None':
        return <Badge variant="emerald" size="sm">Benchmark Ready</Badge>;
      default:
        return <Badge variant="slate" size="sm">Pending Test</Badge>;
    }
  };

  const getBorderColor = (priority) => {
    switch (priority) {
      case 'High': return 'border-l-rose-500';
      case 'Medium': return 'border-l-amber-500';
      case 'Low': return 'border-l-blue-500';
      case 'None': return 'border-l-emerald-500';
      default: return 'border-l-slate-300';
    }
  };

  const getProgressBarColor = (percentage) => {
    if (percentage === null || percentage === undefined) return 'slate';
    if (percentage >= 80) return 'emerald';
    if (percentage >= 60) return 'brand';
    return 'amber';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* 1. Page Header */}
      <PageHeader
        badge="Placement Readiness Diagnostic"
        title="Skill Gap Matrix"
        subtitle={`Benchmarking your verified competencies against industry hiring standards for ${career?.title}.`}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() => navigate('/student/assessment')}
            >
              Retake Assessment
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/student/roadmap')}
            >
              Bridge Gaps in Roadmap
            </Button>
          </div>
        }
      />

      {/* 2. Top Summary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <Card padding="sm" className="text-center bg-[#0A0D15]/90 border border-white/[0.08] shadow-sm rounded-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Required
          </div>
          <div className="text-2xl font-black text-white font-mono mt-1">
            {summary.totalRequiredSkills}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Core Skills</div>
        </Card>

        <Card padding="sm" className="text-center bg-rose-500/10 border border-rose-500/30 shadow-sm rounded-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
            Need Action
          </div>
          <div className="text-2xl font-black text-rose-300 font-mono mt-1">
            {summary.skillsNeedingImprovement}
          </div>
          <div className="text-[10px] text-rose-400/80 mt-0.5">Gaps Detected</div>
        </Card>

        <Card padding="sm" className="text-center bg-rose-500/[0.06] border border-rose-500/20 rounded-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
            High Priority
          </div>
          <div className="text-2xl font-black text-rose-300 font-mono mt-1">
            {summary.highPriority}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">&lt; 50% Score</div>
        </Card>

        <Card padding="sm" className="text-center bg-amber-500/[0.06] border border-amber-500/20 rounded-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Medium Priority
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono mt-1">
            {summary.mediumPriority}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">50–69% Score</div>
        </Card>

        <Card padding="sm" className="text-center bg-cyan-500/[0.06] border border-cyan-500/20 rounded-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            Low Priority
          </div>
          <div className="text-2xl font-black text-cyan-300 font-mono mt-1">
            {summary.lowPriority}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">70–79% Score</div>
        </Card>

        <Card padding="sm" className="text-center bg-emerald-500/10 border border-emerald-500/30 rounded-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Benchmark Ready
          </div>
          <div className="text-2xl font-black text-emerald-300 font-mono mt-1">
            {summary.noGap}
          </div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5">&ge; 80% Score</div>
        </Card>
      </div>

      {/* 3. Priority Filter Pills */}
      <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <Filter className="w-3.5 h-3.5 text-amber-400" />
          <span>Filter by Priority:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'All', value: 'All', count: skills.length },
            { label: 'High Priority', value: 'High', count: summary.highPriority },
            { label: 'Medium Priority', value: 'Medium', count: summary.mediumPriority },
            { label: 'Low Priority', value: 'Low', count: summary.lowPriority },
            { label: 'No Major Gap', value: 'No Gap', count: summary.noGap },
            ...(summary.pendingAssessment > 0
              ? [{ label: 'Pending Test', value: 'Pending', count: summary.pendingAssessment }]
              : []),
          ].map((tab) => {
            const isSelected = selectedFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSelectedFilter(tab.value)}
                className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold transition-all inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                    : 'bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-slate-950 text-amber-400 font-bold' : 'bg-white/[0.08] text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Filtered Skill Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSkills.map((item) => {
          const isNoGap = !item.gap || item.priority === 'None';
          const hasScore = item.assessmentPercentage !== null;

          return (
            <Card
              key={item.skill.id}
              padding="md"
              className={`space-y-3.5 border-l-4 ${getBorderColor(item.priority)} bg-[#0A0D15]/90 border border-white/[0.08] rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]`}
            >
              {/* Card Header: Skill Name, Category, Priority Badge */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight">{item.skill.name}</h3>
                    <Badge variant="slate" size="sm">
                      {item.skill.category}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Industry Demand: <span className="font-semibold text-amber-400">{item.skill.demand}</span>
                  </div>
                </div>

                {getPriorityBadge(item.priority, item.gap)}
              </div>

              {/* Levels & Score Breakdown Grid */}
              <div className="grid grid-cols-3 gap-2 text-xs bg-white/[0.03] p-3 rounded-xl border border-white/[0.06]">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Hiring</span>
                  <span className="font-bold text-white">{item.requiredLevel}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Evaluated</span>
                  <span className={`font-bold ${isNoGap ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {item.currentLevel}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Self-Reported</span>
                  <span className="font-semibold text-slate-300">{item.selfReportedLevel}</span>
                </div>
              </div>

              {/* Progress Bar of Verified Score */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Diagnostic Benchmark</span>
                  <span className="font-bold text-amber-400 font-mono">
                    {hasScore ? `${item.assessmentPercentage}%` : 'Not Assessed'}
                  </span>
                </div>

                {hasScore ? (
                  <ProgressBar
                    value={item.assessmentPercentage}
                    color={getProgressBarColor(item.assessmentPercentage)}
                    height="sm"
                  />
                ) : (
                  <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
                    <div className="h-full bg-slate-500 w-1/4 rounded-full" />
                  </div>
                )}
              </div>

              {/* Recommendation Callout */}
              <div
                className={`p-3 rounded-xl text-xs leading-relaxed flex items-start gap-2.5 border ${
                  isNoGap
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                    : item.priority === 'High'
                    ? 'bg-rose-500/10 border-rose-500/25 text-rose-200'
                    : 'bg-amber-500/10 border-amber-500/25 text-amber-200'
                }`}
              >
                {isNoGap ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-bold">Next Action: </span>
                  {item.recommendation}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {filteredSkills.length === 0 && (
        <Card padding="lg" className="text-center py-8 text-slate-400 bg-[#0A0D15]/80 border border-white/[0.08]">
          <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold">No skills found under the "{selectedFilter}" filter.</p>
        </Card>
      )}

      {/* 5. Next Step: Learning Roadmap Teaser Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#0A0D15] to-purple-950/30 border border-indigo-500/30 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Next Stage Preview</span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Personalized Learning Roadmap
            </h3>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Based on these verified skill gaps ({summary.skillsNeedingImprovement} skills requiring improvement), SkillBridge will generate a sequential, module-by-module learning path tailored to your campus placement timeline.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={ArrowRight}
            iconPosition="right"
            onClick={() => navigate('/student/roadmap')}
            className="bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            Preview Roadmap Blueprint
          </Button>
        </div>
      </div>
    </div>
  );
}
