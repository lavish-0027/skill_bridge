import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  Send,
  CheckCircle2,
  FileText,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Globe,
  Clock,
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import opportunityApi from '../../api/opportunityApi';
import resumeApi from '../../api/resumeApi';

export default function CompanyPortal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [opportunity, setOpportunity] = useState(null);
  const [latestResume, setLatestResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [applicationRef, setApplicationRef] = useState('');

  // Form State
  const [formData, setFormData] = useState({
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
    fetchData();
  }, [id, user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [oppRes, resumeRes] = await Promise.allSettled([
        opportunityApi.getOpportunityById(id),
        resumeApi.getLatestAnalysis(),
      ]);

      if (oppRes.status === 'fulfilled' && oppRes.value?.success && oppRes.value?.data) {
        const opp = oppRes.value.data;
        setOpportunity(opp);

        if (opp.studentStatus === 'Applied') {
          setSubmitted(true);
          setApplicationRef(opp.applicationDetails?.applicationRef || 'APP-PREVIOUS');
        }
      } else {
        throw new Error('Opportunity details not found');
      }

      let resumeData = null;
      if (resumeRes.status === 'fulfilled' && resumeRes.value?.success && resumeRes.value?.data) {
        resumeData = resumeRes.value.data;
        setLatestResume(resumeData);
      }

      // Prepopulate form data with logged in student profile
      setFormData({
        fullName: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '+91 98765 43210',
        college: user?.college || 'SkillBridge Partner Institute',
        degree: `${user?.education || 'B.Tech'} - ${user?.branch || 'CSE'}`,
        github: user?.githubUrl || 'https://github.com/developer',
        linkedin: user?.linkedinUrl || 'https://linkedin.com/in/developer',
        portfolio: user?.portfolioUrl || '',
        resumeName: resumeData?.fileName || 'Verified_Student_Resume.pdf',
        coverNote: `I am thrilled to apply for the ${oppRes.value?.data?.title} opening. Through SkillBridge, I have completed relevant technical projects and assessments in modern development frameworks.`,
      });
    } catch (err) {
      console.error('Failed to load company portal data:', err);
      setError(err.message || 'Could not load company portal');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!opportunity) return;

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        github: formData.github,
        linkedin: formData.linkedin,
        portfolio: formData.portfolio,
        resumeName: formData.resumeName,
        coverNote: formData.coverNote,
        mode: 'direct',
      };

      const res = await opportunityApi.applyForOpportunity(opportunity._id, payload);

      if (res.success) {
        setSubmitted(true);
        setApplicationRef(res.data?.applicationDetails?.applicationRef || `APP-${Date.now().toString().slice(-6)}`);
      } else {
        throw new Error(res.message || 'Application submission failed');
      }
    } catch (err) {
      console.error('Application submit error:', err);
      setError(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090E] text-slate-100 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-400">Connecting to Company Careers Gateway...</p>
        </div>
      </div>
    );
  }

  if (error && !opportunity) {
    return (
      <div className="min-h-screen bg-[#07090E] text-slate-100 flex items-center justify-center p-6">
        <Card padding="lg" className="max-w-md w-full text-center space-y-4">
          <Building2 className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Opening Unavailable</h2>
          <p className="text-xs text-slate-400">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => navigate('/student/opportunities')}>
            Return to Opportunities
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 font-sans selection:bg-amber-400/30 selection:text-white">
      {/* Company Portal Navigation Bar */}
      <header className="border-b border-white/10 bg-[#0A0D16]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-white tracking-wide">
                  {opportunity?.company}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/20">
                  Careers Portal
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Official Recruitment Gateway</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/student/opportunities/${opportunity?._id}`}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to SkillBridge</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Banner Alert */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-between gap-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>
              <strong>SkillBridge Verified Employer Portal:</strong> Applications submitted here are tracked directly in your student profile and routed to {opportunity?.company}'s talent acquisition team.
            </span>
          </div>
        </div>

        {/* Opportunity Summary Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant={opportunity.type === 'Internship' ? 'sky' : 'amber'} size="xs">
                  {opportunity.type}
                </Badge>
                <Badge variant="secondary" size="xs">
                  {opportunity.mode}
                </Badge>
                <Badge variant="emerald" size="xs">
                  Active Hiring
                </Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                {opportunity.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1 text-slate-300">
                  <Building2 className="w-3.5 h-3.5 text-amber-400" />
                  {opportunity.company}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {opportunity.location}
                </span>
                {opportunity.stipend && (
                  <span className="text-emerald-400 font-semibold">
                    Stipend: {opportunity.stipend}
                  </span>
                )}
                {opportunity.salary && (
                  <span className="text-emerald-400 font-semibold">
                    Salary: {opportunity.salary}
                  </span>
                )}
              </div>
            </div>

            {submitted && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Application Submitted</span>
              </div>
            )}
          </div>
        </div>

        {/* Success View or Application Form */}
        {submitted ? (
          <div className="p-8 rounded-2xl bg-gradient-to-b from-emerald-500/10 to-transparent border border-emerald-500/30 text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-white">
                Application Successfully Received!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
                Your application for <strong className="text-white">{opportunity.title}</strong> at <strong className="text-amber-400">{opportunity.company}</strong> has been filed and confirmed in the corporate talent pipeline.
              </p>
            </div>

            <div className="max-w-md mx-auto p-4 rounded-xl bg-white/[0.03] border border-white/10 text-left space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                <span>Application ID:</span>
                <span className="font-mono font-bold text-amber-400">{applicationRef}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                <span>Candidate:</span>
                <span className="font-medium text-slate-200">{formData.fullName || user?.name}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                <span>Email Address:</span>
                <span className="text-slate-200">{formData.email || user?.email}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 border-b border-white/[0.06] pb-2">
                <span>Resume Attached:</span>
                <span className="text-slate-200">{formData.resumeName || 'ATS Verified Resume'}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 pt-1">
                <span>Status:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Forwarded to Hiring Team
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate(`/student/opportunities/${opportunity._id}`)}
              >
                Return to Opportunity Overview
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate('/student/opportunities')}
              >
                Browse More Opportunities
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card padding="lg" className="space-y-6">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-400" />
                  <span>Candidate Information</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Review your verified SkillBridge profile credentials before submitting to {opportunity.company}.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  {error}
                </div>
              )}

              {/* Grid Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Academic Institution / Branch
                  </label>
                  <input
                    type="text"
                    name="college"
                    value={`${formData.college} (${formData.degree})`}
                    disabled
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Resume Attachment */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white">Attached Resume</span>
                  </div>
                  {latestResume && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      ATS Score: {latestResume.atsScore}/100
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-300">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">
                      {formData.resumeName || 'Default_Profile_Resume.pdf'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Verified text stream extracted & scored for ATS compliance
                    </p>
                  </div>
                </div>
              </div>

              {/* Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    GitHub Profile
                  </label>
                  <input
                    type="url"
                    name="github"
                    value={formData.github}
                    onChange={handleChange}
                    placeholder="https://github.com/username"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    LinkedIn Profile
                  </label>
                  <input
                    type="url"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
              </div>

              {/* Cover Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Message / Cover Note to Hiring Team
                </label>
                <textarea
                  name="coverNote"
                  rows={4}
                  value={formData.coverNote}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors leading-relaxed"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">
                  By applying, your profile telemetry and resume will be securely transmitted to {opportunity.company}.
                </span>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Send}
                  loading={submitting}
                  className="w-full sm:w-auto px-6 font-bold"
                >
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </Button>
              </div>
            </Card>
          </form>
        )}
      </main>
    </div>
  );
}

