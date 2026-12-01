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
  X,
  FileText,
  Globe,
  User,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import opportunityApi from '../../api/opportunityApi';
import resumeApi from '../../api/resumeApi';

export default function OpportunityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [opportunity, setOpportunity] = useState(null);
  const [latestResume, setLatestResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Apply Modal State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyTab, setApplyTab] = useState('direct'); // 'direct' | 'portal'
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState(null);
  const [applicationRef, setApplicationRef] = useState('');

  const [applyFormData, setApplyFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    degree: '',
    github: '',
    linkedin: '',
    portfolio: '',
    resumeName: '',
    coverNote: '',
  });

  useEffect(() => {
    fetchOpportunityDetails();
  }, [id, user]);

  const fetchOpportunityDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const [res, resumeRes] = await Promise.allSettled([
        opportunityApi.getOpportunityById(id),
        resumeApi.getLatestAnalysis(),
      ]);

      if (res.status === 'fulfilled' && res.value?.success && res.value?.data) {
        setOpportunity(res.value.data);
      } else {
        throw new Error(res.value?.message || 'Opportunity not found');
      }

      let resumeDoc = null;
      if (resumeRes.status === 'fulfilled' && resumeRes.value?.success && resumeRes.value?.data) {
        resumeDoc = resumeRes.value.data;
        setLatestResume(resumeDoc);
      }

      // Pre-fill application form with student credentials
      setApplyFormData({
        fullName: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '+91 98765 43210',
        college: user?.college || 'SkillBridge Partner Institute',
        degree: `${user?.education || 'B.Tech'} - ${user?.branch || 'CSE (AIML)'}`,
        github: user?.githubUrl || 'https://github.com/developer',
        linkedin: user?.linkedinUrl || 'https://linkedin.com/in/developer',
        portfolio: user?.portfolioUrl || '',
        resumeName: resumeDoc?.fileName || 'Verified_Student_Resume.pdf',
        coverNote: `Hi ${res.value?.data?.company || 'Hiring'} Team, I am excited to apply for the ${res.value?.data?.title} opening. I have completed relevant technical projects and assessments in modern development frameworks.`,
      });
    } catch (err) {
      console.error('Failed to fetch opportunity details:', err);
      setError(err.message || 'Failed to load opportunity details');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenApplyModal = () => {
    setApplyError(null);
    if (opportunity?.studentStatus === 'Applied') {
      setApplySuccess(true);
      setApplicationRef(opportunity?.applicationDetails?.applicationRef || 'APP-RECORDED');
    } else {
      setApplySuccess(false);
    }
    setIsApplyModalOpen(true);
  };

  const handleApplyFormChange = (e) => {
    const { name, value } = e.target;
    setApplyFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDirectSubmitApplication = async (e) => {
    e.preventDefault();
    if (!opportunity) return;

    try {
      setApplySubmitting(true);
      setApplyError(null);

      const payload = {
        fullName: applyFormData.fullName,
        email: applyFormData.email,
        phone: applyFormData.phone,
        github: applyFormData.github,
        linkedin: applyFormData.linkedin,
        portfolio: applyFormData.portfolio,
        resumeName: applyFormData.resumeName,
        coverNote: applyFormData.coverNote,
        mode: 'direct',
      };

      const res = await opportunityApi.applyForOpportunity(opportunity._id, payload);

      if (res.success && res.data) {
        const refId = res.data?.applicationDetails?.applicationRef || `APP-${Date.now().toString().slice(-6)}`;
        setApplicationRef(refId);
        setApplySuccess(true);

        setOpportunity((prev) => ({
          ...prev,
          studentStatus: 'Applied',
          appliedAt: new Date(),
          applicationDetails: res.data.applicationDetails,
        }));
      } else {
        throw new Error(res.message || 'Failed to submit application');
      }
    } catch (err) {
      console.error('Direct apply error:', err);
      setApplyError(err.message || 'Could not submit application');
    } finally {
      setApplySubmitting(false);
    }
  };

  const handleLaunchCompanyPortal = async () => {
    // Automatically track as Applied and open portal in new tab
    try {
      setStatusUpdating(true);
      await opportunityApi.updateOpportunityStatus(opportunity._id, 'Applied', 'Applied via Company Career Portal');
      setOpportunity((prev) => ({
        ...prev,
        studentStatus: 'Applied',
        appliedAt: new Date(),
      }));

      // Open internal simulated portal or configured company portal
      const portalUrl = `/student/opportunities/${opportunity._id}/portal`;
      window.open(portalUrl, '_blank');
      setIsApplyModalOpen(false);
    } catch (err) {
      console.error('Portal launch tracking error:', err);
      alert('Could not update application status: ' + err.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleToggleSave = async () => {
    if (!opportunity) return;
    try {
      setStatusUpdating(true);
      if (opportunity.studentStatus === 'Saved') {
        await opportunityApi.removeSavedOpportunity(opportunity._id);
        setOpportunity((prev) => ({ ...prev, studentStatus: null, savedAt: null }));
      } else {
        await opportunityApi.saveOpportunity(opportunity._id);
        setOpportunity((prev) => ({ ...prev, studentStatus: 'Saved', savedAt: new Date() }));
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
      setOpportunity((prev) => ({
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
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Loading opportunity details...</p>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="py-16 max-w-lg mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
          <Briefcase className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white">Opportunity Not Found</h3>
        <p className="text-xs text-slate-400">{error || 'This opportunity may have expired or been removed.'}</p>
        <Button variant="secondary" size="sm" icon={ArrowLeft} onClick={() => navigate('/student/opportunities')}>
          Back to Opportunities
        </Button>
      </div>
    );
  }

  const isApplied = opportunity.studentStatus === 'Applied';

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/student/opportunities" className="hover:text-amber-400 flex items-center gap-1 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Opportunities</span>
        </Link>
        <span>/</span>
        <span className="text-slate-200 font-medium truncate max-w-sm">{opportunity.title}</span>
      </div>

      {/* Role Header Card */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                opportunity.type === 'Internship'
                  ? 'bg-sky-500/10 text-sky-300 border border-sky-500/30'
                  : 'bg-amber-400/10 text-amber-300 border border-amber-400/30'
              }`}>
                {opportunity.type}
              </span>

              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-white/[0.04] text-slate-300 border border-white/10">
                {opportunity.mode}
              </span>

              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
                {opportunity.career?.title || 'Engineering'}
              </span>

              {isExpired ? (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/30">
                  Applications Closed
                </span>
              ) : isApplied ? (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Application Active
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  Active Opening
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {opportunity.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <Building2 className="w-4 h-4 text-amber-400" />
                {opportunity.company}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-500" />
                {opportunity.location}
              </span>
              {opportunity.stipend && (
                <span className="font-semibold text-emerald-400">
                  Stipend: {opportunity.stipend}
                </span>
              )}
              {opportunity.salary && (
                <span className="font-semibold text-emerald-400">
                  Salary: {opportunity.salary}
                </span>
              )}
            </div>
          </div>

          {/* Action Button Controls */}
          <div className="flex flex-wrap sm:flex-col gap-3 flex-shrink-0 w-full sm:w-60">
            {/* Primary Action Button: Opens Application Gateway */}
            <button
              onClick={handleOpenApplyModal}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md ${
                isApplied
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                  : 'bg-white text-slate-950 hover:bg-amber-300 shadow-[0_0_20px_rgba(255,255,255,0.2)]'
              }`}
            >
              <span>{isApplied ? 'Applied ✓ (View Application)' : 'Apply on Company Site'}</span>
              {isApplied ? <CheckCircle2 className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
            </button>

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
                variant={isApplied ? 'primary' : 'secondary'}
                size="sm"
                className={`flex-1 justify-center ${
                  isApplied
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold border-emerald-500/40'
                    : ''
                }`}
                icon={Send}
                onClick={handleMarkApplied}
                disabled={statusUpdating}
              >
                {isApplied ? 'Applied ✓' : 'Mark Applied'}
              </Button>
            </div>
          </div>
        </div>

        {/* Tracking Metadata Bar */}
        {opportunity.studentStatus && (
          <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Tracker Status:</span>
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                isApplied
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-400/10 text-amber-300 border border-amber-400/30'
              }`}>
                {opportunity.studentStatus}
              </span>
              {opportunity.appliedAt && (
                <span className="text-slate-400 text-[11px]">
                  Applied on {new Date(opportunity.appliedAt).toLocaleDateString()} at {new Date(opportunity.appliedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            <span className="text-slate-400 text-[11px]">
              Source: {opportunity.source}
            </span>
          </div>
        )}
      </Card>

      {/* When Applied: Show Detailed Application Confirmation Banner */}
      {isApplied && (
        <Card padding="md" className="bg-gradient-to-r from-emerald-500/10 via-transparent to-amber-500/10 border border-emerald-500/30 space-y-3 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Application Confirmed with {opportunity.company}</span>
                  <Badge variant="emerald" size="xs">Under Review</Badge>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ref: <span className="font-mono text-amber-400 font-semibold">{opportunity.applicationDetails?.applicationRef || 'APP-ACTIVE'}</span> · Candidate: {opportunity.applicationDetails?.fullName || user?.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                icon={FileText}
                onClick={handleOpenApplyModal}
              >
                View Submission
              </Button>
              <Link
                to={`/student/opportunities/${opportunity._id}/portal`}
                target="_blank"
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/15 text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span>Visit Company Portal</span>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Grid: Role Description & Eligibility vs Key Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description & Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* Role Description */}
          <Card padding="md" className="space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>Role Overview</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </Card>

          {/* Required Competencies & Technologies */}
          <Card padding="md" className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Required Competencies & Tools</span>
            </h3>

            {/* Target Skills Linked */}
            {opportunity.skills && opportunity.skills.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Target Technical Skills:
                </span>
                <div className="flex flex-wrap gap-2">
                  {opportunity.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5"
                    >
                      <Check className="w-3 h-3 text-emerald-400" />
                      {skill.name || skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Associated Technologies Array */}
            {opportunity.technologies && opportunity.technologies.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Associated Stack & Tools:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {opportunity.technologies.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-white/[0.04] text-slate-300 border border-white/10"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Eligibility Criteria */}
          {opportunity.eligibility && (
            <Card padding="md" className="space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>Eligibility & Academic Criteria</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {opportunity.eligibility}
              </p>
            </Card>
          )}
        </div>

        {/* Right 1 Column: Key Specs & Application Actions */}
        <div className="space-y-6">
          {/* Quick Specs Card */}
          <Card padding="md" className="space-y-4">
            <h3 className="text-sm font-bold text-white">Opening Details</h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Application Deadline
                </span>
                <span className={`font-semibold ${isExpired ? 'text-rose-400' : 'text-slate-200'}`}>
                  {formatDeadline(opportunity.deadline)}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                  Experience Level
                </span>
                <span className="font-semibold text-slate-200">
                  {opportunity.experienceLevel}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  Workplace Mode
                </span>
                <span className="font-semibold text-slate-200">
                  {opportunity.mode} ({opportunity.location})
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-slate-400">Drive Type</span>
                <span className="font-semibold text-amber-400">
                  {opportunity.type}
                </span>
              </div>
            </div>
          </Card>

          {/* Process Workflow Alert */}
          <Card padding="md" className="bg-amber-500/10 border border-amber-400/20 space-y-2">
            <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>How Application Tracking Works</span>
            </h4>
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              1. Click <strong>"Apply on Company Site"</strong> to submit your application directly through SkillBridge's 1-click gateway or open the official company career portal.
            </p>
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              2. Your application is automatically tracked with timestamp and reference ID on your dashboard.
            </p>
          </Card>

          {/* Disclaimer */}
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1.5 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Placement Drive Opening</span>
            </div>
            <p>
              This opening is curated for student career readiness simulation. Recommendation scoring evaluates curriculum alignment and provides direct employer routing.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* Interactive Company Application Modal (Apply Gateway)     */}
      {/* ========================================================= */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0D111C] border border-white/15 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 p-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>Apply to {opportunity.company}</span>
                    <Badge variant="amber" size="xs">Verified Gateway</Badge>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Position: <strong className="text-slate-200">{opportunity.title}</strong> · {opportunity.location}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsApplyModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* If Already Applied / Submission Successful: Show Receipt */}
            {applySuccess ? (
              <div className="text-center py-6 space-y-6">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <h4 className="text-xl font-extrabold text-white">Application Active & Confirmed!</h4>
                  <p className="text-xs text-slate-300 max-w-md mx-auto">
                    Your application for <strong>{opportunity.title}</strong> has been filed with <strong>{opportunity.company}</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-left space-y-2.5 text-xs max-w-md mx-auto">
                  <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                    <span>Application Ref:</span>
                    <span className="font-mono font-bold text-amber-400">{applicationRef}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                    <span>Candidate Name:</span>
                    <span className="text-slate-200 font-medium">{applyFormData.fullName || user?.name}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                    <span>Resume On File:</span>
                    <span className="text-slate-200">{applyFormData.resumeName || 'ATS Verified Resume'}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400 pt-1">
                    <span>Status:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Submitted · In Review
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    to={`/student/opportunities/${opportunity._id}/portal`}
                    target="_blank"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white inline-flex items-center gap-2 transition-colors"
                  >
                    <Globe className="w-4 h-4 text-amber-400" />
                    <span>View Company Career Page</span>
                  </Link>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsApplyModalOpen(false)}
                  >
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Mode Selector Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/10">
                  <button
                    type="button"
                    onClick={() => setApplyTab('direct')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      applyTab === 'direct'
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>1-Click Apply via SkillBridge</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setApplyTab('portal')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      applyTab === 'portal'
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Company Career Portal</span>
                  </button>
                </div>

                {applyError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                    {applyError}
                  </div>
                )}

                {/* Tab 1: 1-Click Direct Application */}
                {applyTab === 'direct' && (
                  <form onSubmit={handleDirectSubmitApplication} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={applyFormData.fullName}
                          onChange={handleApplyFormChange}
                          required
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={applyFormData.email}
                          onChange={handleApplyFormChange}
                          required
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="text"
                          name="phone"
                          value={applyFormData.phone}
                          onChange={handleApplyFormChange}
                          required
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Academic Branch
                        </label>
                        <input
                          type="text"
                          name="degree"
                          value={applyFormData.degree}
                          disabled
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-slate-400 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* Resume File Selector */}
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-amber-400" />
                          Attached Resume
                        </span>
                        {latestResume && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                            ATS Scored: {latestResume.atsScore}%
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <div className="w-8 h-8 rounded-lg bg-amber-400/10 text-amber-400 flex items-center justify-center font-bold">
                          PDF
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">
                            {applyFormData.resumeName || 'Verified_Profile_Resume.pdf'}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Pre-verified via SkillBridge ATS Diagnostic Suite
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Social Profiles */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          GitHub Profile
                        </label>
                        <input
                          type="url"
                          name="github"
                          value={applyFormData.github}
                          onChange={handleApplyFormChange}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          LinkedIn Profile
                        </label>
                        <input
                          type="url"
                          name="linkedin"
                          value={applyFormData.linkedin}
                          onChange={handleApplyFormChange}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    {/* Cover Note */}
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Note to Recruiter (Optional)
                      </label>
                      <textarea
                        name="coverNote"
                        rows={3}
                        value={applyFormData.coverNote}
                        onChange={handleApplyFormChange}
                        className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Form Action Controls */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsApplyModalOpen(false)}
                      >
                        Cancel
                      </Button>

                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        icon={Send}
                        loading={applySubmitting}
                        className="font-bold px-5"
                      >
                        {applySubmitting ? 'Submitting...' : 'Submit Application Now'}
                      </Button>
                    </div>
                  </form>
                )}

                {/* Tab 2: External Company Career Portal */}
                {applyTab === 'portal' && (
                  <div className="space-y-4 py-2">
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                      <div className="flex items-center gap-2 font-bold text-white text-sm">
                        <Globe className="w-4 h-4 text-amber-400" />
                        <span>Official {opportunity.company} Careers Portal</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        You can open the employer's dedicated careers gateway. When launched, SkillBridge will automatically record your application timestamp and reference.
                      </p>
                      <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 font-mono text-[11px] text-amber-300 break-all">
                        {opportunity.applicationUrl || `https://careers.${opportunity.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com/apply`}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsApplyModalOpen(false)}
                      >
                        Close
                      </Button>

                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        icon={ExternalLink}
                        onClick={handleLaunchCompanyPortal}
                        loading={statusUpdating}
                        className="font-bold px-5"
                      >
                        Launch Portal & Mark Applied
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
