import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ClipboardCheck, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Compass, 
  RotateCcw,
  Check,
  AlertTriangle,
  Loader2,
  HelpCircle
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import assessmentApi from '../../api/assessmentApi';

export default function SkillAssessment() {
  const navigate = useNavigate();

  // API State
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [noCareer, setNoCareer] = useState(false);

  // Assessment Interaction State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { [questionId]: selectedOptionString }
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Fetch career-tailored questions on mount
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setLoading(true);
        setError('');
        setNoCareer(false);

        const data = await assessmentApi.getQuestions();
        if (data.questions && data.questions.length > 0) {
          setQuestions(data.questions);
        } else {
          setError('No diagnostic questions found for your career track.');
        }
      } catch (err) {
        console.error('Failed to load assessment questions:', err);
        const errMsg = err.message || '';
        if (errMsg.toLowerCase().includes('select a target career') || errMsg.toLowerCase().includes('target career')) {
          setNoCareer(true);
        } else {
          setError(errMsg || 'Failed to load assessment questions. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, []);

  const totalQuestions = questions.length;
  const currentQ = questions[currentIndex] || null;

  // Answer tracking
  const handleSelectOption = (option) => {
    if (!currentQ) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ._id]: option,
    }));
  };

  const answeredCount = Object.keys(selectedAnswers).filter((k) => selectedAnswers[k]).length;
  const unansweredCount = totalQuestions - answeredCount;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  // Navigation handlers
  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleJumpTo = (index) => {
    if (index >= 0 && index < totalQuestions) {
      setCurrentIndex(index);
    }
  };

  // Submit flow
  const handleOpenSubmitModal = () => {
    setSubmitError('');
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    try {
      setIsSubmitting(true);
      setSubmitError('');

      // Build answer payload
      const answersPayload = questions.map((q) => ({
        questionId: q._id,
        selectedAnswer: selectedAnswers[q._id] || '',
      }));

      const response = await assessmentApi.submitAssessment(answersPayload);

      // Navigate to results page with populated server results
      navigate('/student/assessment-result', {
        state: {
          result: response.result,
          review: response.review,
        },
      });
    } catch (err) {
      console.error('Submission failed:', err);
      setSubmitError(err.message || 'Failed to submit assessment. Please check your connection.');
      setIsSubmitting(false);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto animate-spin">
          <Loader2 className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Loading Diagnostic Questions...</h2>
        <p className="text-xs text-slate-500">Preparing customized questions for your selected career track.</p>
      </div>
    );
  }

  // 2. No Career Selected State
  if (noCareer) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card padding="lg" className="text-center space-y-5 border-dashed border-2">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Target Career Required</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
              SkillBridge diagnostic assessments are customized to your specific target job role. Please select your desired career path to begin.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/student/careers">
              <Button variant="primary" size="md" icon={Compass}>
                Explore & Select Career Track
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // 3. Error / Empty State
  if (error || !currentQ) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card padding="lg" className="text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Assessment Unavailable</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">{error}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
              Retry
            </Button>
            <Link to="/student/careers">
              <Button variant="primary" size="sm">
                Change Career Track
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const isCurrentAnswered = Boolean(selectedAnswers[currentQ._id]);
  const careerTitle = currentQ.career?.title || 'Target Role';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <PageHeader
        badge="Placement Readiness Diagnostic"
        title="Technical Skill Assessment"
        subtitle={`Career Track: ${careerTitle}. Evaluates your core competencies through targeted multiple-choice questions.`}
      />

      {/* Top Status Bar: Progress & Answer Stats */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-3">
            <span className="text-slate-900 font-bold">
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              {answeredCount} Answered
            </span>
            {unansweredCount > 0 && (
              <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                {unansweredCount} Left
              </span>
            )}
          </div>
          <div className="text-slate-500">
            {progressPercent}% Complete
          </div>
        </div>
        <ProgressBar value={progressPercent} color="brand" height="sm" />
      </Card>

      {/* Interactive Question Navigator Pills */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
          Quick Question Navigator
        </div>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const hasAnswered = Boolean(selectedAnswers[q._id]);
            const isCurrent = idx === currentIndex;

            return (
              <button
                key={q._id || idx}
                type="button"
                onClick={() => handleJumpTo(idx)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-0.5 ${
                  isCurrent
                    ? 'bg-brand-600 text-white ring-2 ring-brand-400 ring-offset-1 shadow-sm'
                    : hasAnswered
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
                title={`Question ${idx + 1} (${hasAnswered ? 'Answered' : 'Unanswered'})`}
              >
                <span>{idx + 1}</span>
                {hasAnswered && !isCurrent && <Check className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Question Card */}
      <Card padding="lg" className="space-y-6">
        {/* Metadata Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="sm">
              Skill: {currentQ.skill?.name || 'General'}
            </Badge>
            <Badge
              variant={
                currentQ.difficulty === 'Easy'
                  ? 'emerald'
                  : currentQ.difficulty === 'Medium'
                  ? 'blue'
                  : 'purple'
              }
              size="sm"
            >
              {currentQ.difficulty || 'Medium'}
            </Badge>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Single Choice · 1 Mark
          </span>
        </div>

        {/* Question Text */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
          {currentQ.question}
        </h3>

        {/* Options List */}
        <div className="space-y-3 pt-1">
          {currentQ.options.map((option, optIdx) => {
            const isSelected = selectedAnswers[currentQ._id] === option;
            const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

            return (
              <label
                key={optIdx}
                onClick={() => handleSelectOption(option)}
                className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/40 ring-1 ring-brand-500 shadow-xs'
                    : 'border-slate-200/90 hover:bg-slate-50/80 hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {letter}
                </div>

                <div className="flex-1 text-sm text-slate-800 font-medium pt-0.5 leading-snug">
                  {option}
                </div>

                <input
                  type="radio"
                  name={`question-${currentQ._id}`}
                  checked={isSelected}
                  onChange={() => handleSelectOption(option)}
                  className="sr-only"
                />
              </label>
            );
          })}
        </div>

        {/* Bottom Navigation Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            icon={ArrowLeft}
            disabled={currentIndex === 0}
            onClick={handlePrev}
          >
            Previous
          </Button>

          <div className="flex items-center gap-3">
            {currentIndex === totalQuestions - 1 ? (
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle2}
                iconPosition="right"
                onClick={handleOpenSubmitModal}
              >
                Submit Assessment
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleOpenSubmitModal}
                >
                  Finish Early
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={handleNext}
                >
                  Next Question
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-5 border border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
              <ClipboardCheck className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">
                Submit Assessment?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Your answers will be evaluated on the server. You will not be able to modify them after submission.
              </p>
            </div>

            {/* Answered Summary Alert */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>Total Questions:</span>
                <span>{totalQuestions}</span>
              </div>
              <div className="flex justify-between font-semibold text-emerald-700">
                <span>Answered:</span>
                <span>{answeredCount}</span>
              </div>
              {unansweredCount > 0 && (
                <div className="flex justify-between font-semibold text-amber-700 pt-1 border-t border-slate-200">
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Unanswered:
                  </span>
                  <span>{unansweredCount}</span>
                </div>
              )}
            </div>

            {unansweredCount > 0 && (
              <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-center">
                ⚠️ You have {unansweredCount} unanswered questions. Unanswered questions will be scored as 0 marks.
              </p>
            )}

            {submitError && (
              <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200 text-center">
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={() => setShowConfirmModal(false)}
              >
                Go Back & Review
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={isSubmitting ? Loader2 : CheckCircle2}
                disabled={isSubmitting}
                onClick={handleConfirmSubmit}
              >
                {isSubmitting ? 'Evaluating...' : 'Confirm & Submit'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
