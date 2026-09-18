import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Code,
  Briefcase,
  GraduationCap,
  Zap,
  ShieldAlert,
  Check,
  XCircle,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import ProgressBar from '../../components/common/ProgressBar';
import resumeApi from '../../api/resumeApi';

export default function ResumeAnalyzer() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);

  // Load existing student analysis on component mount
  useEffect(() => {
    fetchLatestAnalysis();
  }, []);

  const fetchLatestAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await resumeApi.getLatestAnalysis();
      if (res.success && res.data) {
        setAnalysis(res.data);
      }
    } catch (err) {
      console.error('Failed to load latest resume analysis:', err);
      // Non-blocking: If user has never uploaded a resume, keep dropzone active
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    // 1. Client-side validation: PDF extension & MIME type
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    if (!isPdf) {
      setError('Invalid file type. Please upload a valid PDF document (.pdf).');
      return;
    }

    // 2. Client-side validation: Max 5MB
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setError('File size exceeds 5MB. Please upload a smaller PDF resume.');
      return;
    }

    // 3. Prepare FormData & send to backend
    try {
      setAnalyzing(true);
      setError(null);

      const formData = new FormData();
      formData.append('resume', file);

      const res = await resumeApi.analyzeResume(formData);
      if (res.success && res.data) {
        setAnalysis(res.data);
      } else {
        throw new Error(res.message || 'Failed to analyze resume');
      }
    } catch (err) {
      console.error('Resume analysis error:', err);
      setError(err.message || 'Failed to extract and analyze resume. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const onFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset file input value so same file can be re-selected if desired
    e.target.value = '';
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setError(null);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb >= 1024) {
      return `${(kb / 1024).toFixed(2)} MB`;
    }
    return `${Math.round(kb)} KB`;
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <PageHeader
        badge="AI Document Diagnostics"
        title="Resume & ATS Analyzer"
        subtitle="Upload your PDF resume to extract real text, audit keyword alignment against your target career, and benchmark ATS parsability."
      />

      {/* Error Callout Banner */}
      {error && (
        <Card padding="md" className="border-rose-500/30 bg-rose-500/10 text-rose-300 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-rose-200">Upload & Parsing Error</h4>
            <p className="text-xs text-rose-300/90 mt-0.5">{error}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-400 hover:text-rose-200"
            onClick={() => setError(null)}
          >
            Dismiss
          </Button>
        </Card>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <Card padding="lg" className="text-center py-16">
          <RefreshCw className="w-8 h-8 text-brand-600 animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Loading previous resume analysis...</p>
        </Card>
      ) : !analysis ? (
        /* Real Upload Dropzone */
        <Card
          padding="lg"
          className={`border-2 border-dashed transition-all text-center p-12 relative ${
            dragActive
              ? 'border-brand-500 bg-brand-50/50 scale-[1.01]'
              : 'border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-100/50'
          }`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
        >
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={onFileInputChange}
            disabled={analyzing}
          />

          {analyzing ? (
            <div className="py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto animate-pulse">
                <Sparkles className="w-8 h-8 animate-spin" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Extracting & Analyzing Resume...</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Parsing text streams, evaluating section headers, detecting technical skills, and benchmarking against ATS recruitment standards.
              </p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200 flex items-center justify-center mx-auto mb-4 shadow-xs">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">
                Upload Your PDF Resume
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                Drag and drop your text-based PDF resume here, or browse from your computer to run automated diagnostic ATS analysis.
              </p>

              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  icon={FileText}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse PDF File
                </Button>
              </div>

              <div className="mt-6 text-xs text-slate-500 flex items-center justify-center gap-2">
                <span>Accepts: Text-based PDF (.pdf)</span>
                <span>•</span>
                <span>Max size: 5 MB</span>
                <span>•</span>
                <span>Encrypted or scanned PDFs without selectable text are rejected</span>
              </div>
            </>
          )}
        </Card>
      ) : (
        /* Real Dynamic Analysis Results */
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* File Card Header */}
          <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-bold text-slate-900">{analysis.fileName}</h4>
                  <Badge variant="emerald" size="xs">Parsed</Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Size: {formatFileSize(analysis.fileSize)} · Target: <span className="text-brand-600 font-semibold">{analysis.targetCareerTitle}</span> · Analyzed on {new Date(analysis.createdAt || Date.now()).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={RefreshCw}
                onClick={handleReset}
              >
                Upload Another
              </Button>
            </div>
          </Card>

          {/* Dynamic ATS Score Banner */}
          <Card padding="lg" className="bg-gradient-to-r from-brand-50/70 via-white to-emerald-50/50 border-brand-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    ATS Match Rating
                  </span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    analysis.atsScore >= 80
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : analysis.atsScore >= 60
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}>
                    {analysis.atsScore >= 80 ? 'Strong Candidate Alignment' : analysis.atsScore >= 60 ? 'Moderate Alignment' : 'Needs Optimization'}
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {analysis.atsScore} / 100 Overall Score
                </h3>
                <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                  {analysis.scoreSummary}
                </p>
              </div>

              {/* Score Dial & Progress */}
              <div className="w-40 flex-shrink-0 text-center lg:text-right">
                <div className="text-4xl font-extrabold text-brand-600">
                  {analysis.atsScore}%
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {analysis.atsScore >= 75 ? 'ATS Benchmark Met' : 'Action Required'}
                </div>
                <div className="mt-3">
                  <ProgressBar
                    progress={analysis.atsScore}
                    color={analysis.atsScore >= 80 ? 'emerald' : analysis.atsScore >= 60 ? 'amber' : 'rose'}
                    height="h-2"
                  />
                </div>
              </div>
            </div>

            {/* Category Score Breakdown */}
            {analysis.categoryScores && (
              <div className="mt-6 pt-6 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Skills Match</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {analysis.categoryScores.skillsMatch?.score} / {analysis.categoryScores.skillsMatch?.max}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Sections Layout</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {analysis.categoryScores.sections?.score} / {analysis.categoryScores.sections?.max}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Projects & Proof</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {analysis.categoryScores.projects?.score} / {analysis.categoryScores.projects?.max}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Action Verbs</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {analysis.categoryScores.actionVerbs?.score} / {analysis.categoryScores.actionVerbs?.max}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Formatting</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {analysis.categoryScores.formatting?.score} / {analysis.categoryScores.formatting?.max}
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Skills Detected */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Code className="w-4 h-4 text-emerald-600" />
                  <span>Skills Detected ({analysis.detectedSkills?.length || 0})</span>
                </h4>
                <span className="text-xs text-slate-500">Extracted from PDF</span>
              </div>

              {analysis.detectedSkills && analysis.detectedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {analysis.detectedSkills.map((s, idx) => (
                    <span
                      key={idx}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                        s.isTargetCareerSkill
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {s.isTargetCareerSkill ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : null}
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No recognized technical skills found in resume.</p>
              )}
            </Card>

            {/* Missing Keywords */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>Missing Target Keywords ({analysis.missingKeywords?.length || 0})</span>
                </h4>
                <span className="text-xs text-slate-500">Required by {analysis.targetCareerTitle}</span>
              </div>

              {analysis.missingKeywords && analysis.missingKeywords.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingKeywords.map((keyword, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1"
                      >
                        <XCircle className="w-3 h-3 text-amber-600" />
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Adding these skills can significantly increase automated ATS resume screening scores.
                  </p>
                </div>
              ) : (
                <div className="py-4 text-center text-emerald-600 text-xs font-medium flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  All core required keywords for {analysis.targetCareerTitle} detected!
                </div>
              )}
            </Card>

            {/* Projects Identified */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-sky-600" />
                  <span>Projects Identified ({analysis.detectedProjects?.length || 0})</span>
                </h4>
              </div>

              {analysis.detectedProjects && analysis.detectedProjects.length > 0 ? (
                <div className="space-y-3">
                  {analysis.detectedProjects.map((p, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                      <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>• {p.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{p.summary}</p>
                      {p.technologies && p.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {p.technologies.map((t, tIdx) => (
                            <span key={tIdx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No structured project headers detected in document.</p>
              )}
            </Card>

            {/* Education Recognized */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-purple-600" />
                  <span>Education Recognized</span>
                </h4>
              </div>

              {analysis.detectedEducation && analysis.detectedEducation.length > 0 ? (
                <div className="space-y-2">
                  {analysis.detectedEducation.map((edu, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs">
                      <div className="font-bold text-slate-900">{edu.degree}</div>
                      <div className="text-slate-600">{edu.institution}</div>
                      <div className="text-slate-500 flex items-center gap-2 text-[11px]">
                        {edu.year && <span>{edu.year}</span>}
                        {edu.score && <span>· {edu.score}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No explicit degree or college heading parsed.</p>
              )}
            </Card>

            {/* Action Verbs Found */}
            <Card padding="md" className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-600" />
                <span>Impact Action Verbs ({analysis.actionVerbs?.length || 0})</span>
              </h4>
              {analysis.actionVerbs && analysis.actionVerbs.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.actionVerbs.map((verb, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-xs bg-slate-100 text-emerald-700 font-mono border border-slate-200"
                    >
                      {verb}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No strong action verbs identified.</p>
              )}
            </Card>

            {/* AI Enhancement Suggestions */}
            <Card padding="md" className="space-y-4 border-brand-100 bg-brand-50/40">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-600" />
                <span>AI Enhancement Suggestions</span>
              </h4>
              {analysis.suggestions && analysis.suggestions.length > 0 ? (
                <ul className="space-y-2 text-xs text-slate-600">
                  {analysis.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-brand-600 font-bold">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 italic">No improvement suggestions at this time.</p>
              )}
            </Card>
          </div>

          {/* Strict Separation & Disclaimer Notice */}
          <div className="p-3 rounded-lg bg-slate-100/80 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
            <ShieldAlert className="w-4 h-4 text-brand-600 flex-shrink-0" />
            <span>
              <strong>Recruitment ATS Disclaimer:</strong> This score represents automated syntactic parsing, keyword density, and section layout against {analysis.targetCareerTitle} recruitment filters. It does not predict or guarantee interview selection or job placement.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
