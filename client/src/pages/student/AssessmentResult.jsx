import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ArrowRight, 
  TrendingUp, 
  Award, 
  Compass, 
  Calendar, 
  HelpCircle,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  LayoutDashboard
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import assessmentApi from '../../api/assessmentApi';

export default function AssessmentResult() {
  const location = useLocation();
  const navigate = useNavigate();

  // Initial state from navigation if just submitted
  const [result, setResult] = useState(location.state?.result || null);
  const [review, setReview] = useState(location.state?.review || null);
  const [loading, setLoading] = useState(!location.state?.result);
  const [error, setError] = useState('');
  const [showAllExplanations, setShowAllExplanations] = useState(true);

  // If page was refreshed directly, fetch latest result from backend
  useEffect(() => {
    if (result) return;

    const fetchLatest = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await assessmentApi.getLatestResult();

        if (data.result) {
          setResult(data.result);
          // If answers were saved and populated with question details
          if (data.result.answers && data.result.answers.length > 0) {
            const formattedReview = data.result.answers
              .map((ans) => {
                const qDoc = ans.question;
                if (!qDoc) return null;
                return {
                  questionId: qDoc._id,
                  question: qDoc.question,
                  options: qDoc.options || [],
                  difficulty: qDoc.difficulty || 'Medium',
                  skill: null, // Populated through result.skillResults
                  selectedAnswer: ans.selectedAnswer,
                  correctAnswer: qDoc.correctAnswer,
                  explanation: qDoc.explanation,
                  isCorrect: ans.isCorrect,
                };
              })
              .filter(Boolean);
            setReview(formattedReview);
          }
        } else {
          setError('No previous assessment results found. Please take an assessment first.');
        }
      } catch (err) {
        console.error('Failed to load latest result:', err);
        setError(err.message || 'Could not load your assessment results.');
      } finally {
        setLoading(false);
      }
    };

    fetchLatest();
  }, [result]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto animate-spin">
          <Loader2 className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Loading Diagnostic Results...</h2>
        <p className="text-xs text-slate-500">Retrieving server-evaluated competency scores and explanations.</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-md mx-auto py-12">
        <Card padding="lg" className="text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">No Assessment Found</h2>
          <p className="text-xs text-slate-500">{error || 'You have not completed any skill assessments yet.'}</p>
          <div className="pt-2">
            <Link to="/student/assessment">
              <Button variant="primary" size="sm">
                Take Skill Assessment
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // Performance Badge Variant Helper
  const getPerformanceBadgeVariant = (tier) => {
    switch (tier) {
      case 'Strong':
        return 'emerald';
      case 'Good':
        return 'brand';
      case 'Needs Improvement':
        return 'amber';
      default:
        return 'rose';
    }
  };

  const incorrectCount = result.totalQuestions - result.correctAnswers;
  const careerTitle = result.career?.title || 'Target Role';
  const completedDate = new Date(result.completedAt || Date.now()).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* 1. Header with Breadcrumbs & Action */}
      <PageHeader
        badge="Diagnostic Evaluation Completed"
        title="Assessment Results & Feedback"
        subtitle={`Verified performance benchmark for ${careerTitle}. Evaluated on ${completedDate}.`}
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
              icon={TrendingUp}
              onClick={() => navigate('/student/skill-gap')}
            >
              Inspect Skill Gaps
            </Button>
          </div>
        }
      />

      {/* 2. Top Summary Card: Overall Score, Tier & Statistics */}
      <Card padding="lg" className="bg-[#0A0D15]/90 border border-white/[0.08] rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Big Score Gauge */}
          <div className="md:col-span-5 text-center md:text-left space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Overall Benchmark Score
            </div>
            <div className="flex items-baseline justify-center md:justify-start gap-2.5">
              <span className="text-5xl sm:text-6xl font-black text-white tracking-tight">
                {result.percentage}%
              </span>
              <Badge variant={getPerformanceBadgeVariant(result.performance)} size="lg">
                {result.performance}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pt-1">
              {result.percentage >= 80
                ? 'Excellent foundation! You meet the benchmark criteria for this career track.'
                : result.percentage >= 60
                ? 'Solid understanding of core concepts. Address priority gaps to boost placement readiness.'
                : 'Foundational gaps detected. Follow your recommended learning roadmap to improve.'}
            </p>
          </div>

          {/* Detailed Statistics Metrics */}
          <div className="md:col-span-7 grid grid-cols-3 gap-3 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-white/[0.08] md:pl-6">
            <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-center">
              <div className="text-xs text-slate-400 font-medium">Total Questions</div>
              <div className="text-2xl font-extrabold text-white font-mono mt-1">
                {result.totalQuestions}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center">
              <div className="text-xs text-emerald-400 font-semibold flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Correct
              </div>
              <div className="text-2xl font-extrabold text-emerald-300 font-mono mt-1">
                {result.correctAnswers}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-center">
              <div className="text-xs text-rose-400 font-semibold flex items-center justify-center gap-1">
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                Incorrect
              </div>
              <div className="text-2xl font-extrabold text-rose-300 font-mono mt-1">
                {incorrectCount}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 3. Skill-Wise Competency Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Skill-Wise Performance</h2>
            <p className="text-xs text-slate-400">
              Granular breakdown of your strengths and focal areas across tested technical competencies
            </p>
          </div>
          <span className="text-xs font-semibold text-amber-400">
            {result.skillResults?.length || 0} Skills Evaluated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.skillResults && result.skillResults.map((sr, idx) => {
            const isStrong = sr.percentage >= 80;
            const isAverage = sr.percentage >= 60 && sr.percentage < 80;

            return (
              <Card key={idx} padding="md" className="space-y-3 bg-[#0A0D15]/80 border border-white/[0.08] hover:border-amber-400/30 transition-all rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">{sr.skillName}</h3>
                    <p className="text-[11px] text-slate-400">
                      {sr.correctAnswers} of {sr.totalQuestions} questions correct
                    </p>
                  </div>
                  <Badge
                    variant={isStrong ? 'emerald' : isAverage ? 'brand' : 'amber'}
                    size="sm"
                  >
                    {isStrong ? 'Strong' : isAverage ? 'Moderate' : 'Priority Gap'}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-300">
                    <span>Proficiency Score</span>
                    <span className="text-amber-400 font-mono">{sr.percentage}%</span>
                  </div>
                  <ProgressBar
                    value={sr.percentage}
                    color={isStrong ? 'emerald' : isAverage ? 'brand' : 'amber'}
                    height="sm"
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 4. Question-by-Question Review & Explanations */}
      {review && review.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Answer Review & Explanations</h2>
              <p className="text-xs text-slate-400">
                Study the underlying concepts to understand why answers were correct or incorrect
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllExplanations((prev) => !prev)}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              <span>{showAllExplanations ? 'Collapse All' : 'Expand All'}</span>
              {showAllExplanations ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showAllExplanations && (
            <div className="space-y-4">
              {review.map((item, idx) => (
                <Card
                  key={item.questionId || idx}
                  padding="md"
                  className={`space-y-3.5 border-l-4 bg-[#0A0D15]/90 border border-white/[0.08] rounded-xl ${
                    item.isCorrect ? 'border-l-emerald-500' : 'border-l-rose-500'
                  }`}
                >
                  {/* Top metadata */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-400 font-mono">Q{idx + 1}.</span>
                      {item.skill && (
                        <Badge variant="slate" size="sm">
                          {item.skill.name}
                        </Badge>
                      )}
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400 font-medium capitalize">
                        {item.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-bold">
                      {item.isCorrect ? (
                        <span className="text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Correct (+1)
                        </span>
                      ) : (
                        <span className="text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[11px]">
                          <XCircle className="w-3 h-3 text-rose-400" />
                          Incorrect (0)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Question Text */}
                  <h4 className="text-sm font-bold text-white leading-snug">
                    {item.question}
                  </h4>

                  {/* Comparison: Your Answer vs Correct Answer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div
                      className={`p-3 rounded-xl border ${
                        item.isCorrect
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                      }`}
                    >
                      <div className="font-bold text-[11px] uppercase tracking-wider mb-1 opacity-75">
                        Your Answer
                      </div>
                      <div className="font-semibold">
                        {item.selectedAnswer || '(No answer provided)'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white">
                      <div className="font-bold text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                        Correct Answer
                      </div>
                      <div className="font-semibold text-emerald-400">
                        {item.correctAnswer}
                      </div>
                    </div>
                  </div>

                  {/* Explanation Callout */}
                  {item.explanation && (
                    <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/20 text-xs text-slate-300 flex items-start gap-2.5">
                      <HelpCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="leading-relaxed">
                        <span className="font-bold text-amber-300">Why? </span>
                        {item.explanation}
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. Bottom Quick Action Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <Button
          variant="secondary"
          size="sm"
          icon={LayoutDashboard}
          onClick={() => navigate('/student/dashboard')}
        >
          Return to Dashboard
        </Button>

        <div className="flex items-center gap-3">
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
            onClick={() => navigate('/student/skill-gap')}
          >
            Go to Skill Gap Matrix
          </Button>
        </div>
      </div>
    </div>
  );
}
