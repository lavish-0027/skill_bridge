import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  Clock,
  ExternalLink,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  GraduationCap,
  Layers,
  Send,
  Check,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import opportunityApi from '../../api/opportunityApi';

export default function OpportunityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    fetchOpportunityDetails();
  }, [id]);

  const fetchOpportunityDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await opportunityApi.getOpportunityById(id);
      if (res.success && res.data) {
        setOpportunity(res.data);
      } else {
        throw new Error(res.message || 'Opportunity not found');
      }
    } catch (err) {
      console.error('Failed to fetch opportunity details:', err);
      setError(err.message || 'Failed to load opportunity details');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!opportunity) return;
    try {
      setStatusUpdating(true);
      if (opportunity.studentStatus === 'Saved') {
        await opportunityApi.removeSavedOpportunity(opportunity._id);
        setOpportunity(prev => ({ ...prev, studentStatus: null, savedAt: null }));
      } else {
        await opportunityApi.saveOpportunity(opportunity._id);
        setOpportunity(prev => ({ ...prev, studentStatus: 'Saved', savedAt: new Date() }));
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
      alert('Could not update saved status: ' + err.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleMarkApplied = async () => {
    if (!opportunity) return;
    try {
      setStatusUpdating(true);
      const newStatus = opportunity.studentStatus === 'Applied' ? 'Saved' : 'Applied';
      await opportunityApi.updateOpportunityStatus(opportunity._id, newStatus);
      setOpportunity(prev => ({
        ...prev,
        studentStatus: newStatus,
        appliedAt: newStatus === 'Applied' ? new Date() : null,
      }));
    } catch (err) {
      console.error('Failed to update applied status:', err);
      alert('Could not update status: ' + err.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const isExpired = opportunity?.deadline && new Date(opportunity.deadline) < new Date();

  const formatDeadline = (dateStr) => {
    if (!dateStr) return 'Deadline not specified';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading opportunity details...</p>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="py-16 max-w-lg mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Briefcase className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Opportunity Not Found</h3>
        <p className="text-xs text-slate-500">{error || 'This opportunity may have expired or been removed.'}</p>
        <Button variant="secondary" size="sm" icon={ArrowLeft} onClick={() => navigate('/student/opportunities')}>
          Back to Opportunities
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/student/opportunities" className="hover:text-brand-600 flex items-center gap-1 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Opportunities</span>
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium truncate max-w-sm">{opportunity.title}</span>
      </div>

      {/* Role Header Card */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                opportunity.type === 'Internship'
                  ? 'bg-sky-50 text-sky-700 border border-sky-200'
                  : 'bg-brand-50 text-brand-700 border border-brand-200'
              }`}>
                {opportunity.type}
              </span>

              <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                {opportunity.mode}
              </span>

              <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                {opportunity.career?.title || 'Engineering'}
              </span>

              {isExpired ? (
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  Applications Closed
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Active Opening
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {opportunity.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Building2 className="w-4 h-4 text-brand-600" />
                {opportunity.company}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                {opportunity.location}
              </span>
              {opportunity.stipend && (
                <span className="font-semibold text-emerald-600">
                  Stipend: {opportunity.stipend}
                </span>
              )}
              {opportunity.salary && (
                <span className="font-semibold text-emerald-600">
                  Salary: {opportunity.salary}
                </span>
              )}
            </div>
          </div>

          {/* Action Button Controls */}
          <div className="flex flex-wrap sm:flex-col gap-3 flex-shrink-0 w-full sm:w-56">
            <a
              href={opportunity.applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-brand-600 text-white hover:bg-brand-700 transition-colors shadow-xs"
            >
              <span>Apply on Company Site</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <div className="flex items-center gap-2 w-full">
              <Button
                variant={opportunity.studentStatus === 'Saved' ? 'primary' : 'secondary'}
                size="sm"
                className="flex-1 justify-center"
                icon={Bookmark}
                onClick={handleToggleSave}
                disabled={statusUpdating}
              >
                {opportunity.studentStatus === 'Saved' ? 'Saved ✓' : 'Save'}
              </Button>

              <Button
                variant={opportunity.studentStatus === 'Applied' ? 'primary' : 'secondary'}
                size="sm"
                className={`flex-1 justify-center ${
                  opportunity.studentStatus === 'Applied'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                    : ''
                }`}
                icon={Send}
                onClick={handleMarkApplied}
                disabled={statusUpdating}
              >
                {opportunity.studentStatus === 'Applied' ? 'Applied ✓' : 'Mark Applied'}
              </Button>
            </div>
          </div>
        </div>

        {/* Tracking Metadata Bar */}
        {opportunity.studentStatus && (
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Tracker Status:</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                {opportunity.studentStatus}
              </span>
              {opportunity.appliedAt && (
                <span className="text-slate-500 text-[11px]">
                  Applied on {new Date(opportunity.appliedAt).toLocaleDateString()}
                </span>
              )}
            </div>
            <span className="text-slate-500 text-[11px]">
              Source: {opportunity.source}
            </span>
          </div>
        )}
      </Card>

      {/* Grid: Role Description & Eligibility vs Key Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description & Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* Role Description */}
          <Card padding="md" className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-600" />
              <span>Role Overview</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </Card>

          {/* Required Skills & Technologies */}
          <Card padding="md" className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Required Competencies & Tools</span>
            </h3>

            {opportunity.skills && opportunity.skills.length > 0 && (
              <div>
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Target Technical Skills:
                </div>
                <div className="flex flex-wrap gap-2">
                  {opportunity.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{skill.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {opportunity.technologies && opportunity.technologies.length > 0 && (
              <div className="pt-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Associated Stack & Tools:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {opportunity.technologies.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Eligibility Criteria */}
          <Card padding="md" className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-purple-600" />
              <span>Eligibility & Academic Criteria</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {opportunity.eligibility}
            </p>
          </Card>
        </div>

        {/* Right Column: Metadata & Important Disclaimer */}
        <div className="space-y-6">
          {/* Key Dates & Overview */}
          <Card padding="md" className="space-y-4">
            <h4 className="text-sm font-bold text-slate-900">Opening Details</h4>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Application Deadline
                </span>
                <span className={`font-semibold ${isExpired ? 'text-rose-600' : 'text-slate-800'}`}>
                  {formatDeadline(opportunity.deadline)}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  Experience Level
                </span>
                <span className="font-semibold text-slate-800">
                  {opportunity.experienceLevel}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Workplace Mode
                </span>
                <span className="font-semibold text-slate-800">
                  {opportunity.mode} ({opportunity.location})
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">Drive Type</span>
                <span className="font-semibold text-brand-600">
                  {opportunity.type}
                </span>
              </div>
            </div>
          </Card>

          {/* Process Workflow Alert */}
          <Card padding="md" className="bg-brand-50/60 border-brand-200/80 space-y-2">
            <h4 className="text-xs font-bold text-brand-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-brand-600" />
              <span>How Application Tracking Works</span>
            </h4>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              1. Click <strong>"Apply on Company Site"</strong> to submit your materials directly to the employer's official gateway.
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              2. Return to SkillBridge and click <strong>"Mark Applied"</strong> to track your progress and interview milestones on your dashboard.
            </p>
          </Card>

          {/* Disclaimer */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <ShieldAlert className="w-3.5 h-3.5 text-brand-600" />
              <span>Sample Placement Opening</span>
            </div>
            <p>
              This opening is curated for student career readiness simulation. Recommendation scoring evaluates curriculum alignment and does not represent an interview guarantee.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
