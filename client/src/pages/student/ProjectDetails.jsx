import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  FolderGit2, 
  ExternalLink, 
  Award, 
  Check, 
  Play, 
  AlertCircle,
  Briefcase,
  Layers,
  Sparkles,
  Save
} from 'lucide-react';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import projectApi from '../../api/projectApi';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [projectData, setProjectData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [githubUrl, setGithubUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await projectApi.getProjectById(id);
      const payload = res?.data !== undefined ? res.data : res;
      setProjectData(payload);
      if (payload?.studentProgress) {
        setGithubUrl(payload.studentProgress.githubRepoUrl || '');
        setNotes(payload.studentProgress.notes || '');
      }
    } catch (err) {
      console.error('Failed to load project details:', err);
      setError(err.message || 'Could not load project blueprint');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      setSavingStatus(true);
      setStatusMessage('');
      const res = await projectApi.updateProjectStatus(id, newStatus, githubUrl, notes);
      setProjectData({
        ...projectData,
        studentProgress: {
          ...projectData.studentProgress,
          status: res.data.status,
          startedAt: res.data.startedAt,
          completedAt: res.data.completedAt,
          githubRepoUrl: res.data.githubRepoUrl,
        },
      });
      setStatusMessage(`Status saved: ${newStatus}`);
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err) {
      console.error('Failed to update project status:', err);
      setError(err.message || 'Could not update project status');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSaveRepo = async (e) => {
    e.preventDefault();
    const currentStatus = projectData?.studentProgress?.status || 'In Progress';
    await handleUpdateStatus(currentStatus);
  };

  const project = projectData?.project;
  const progress = projectData?.studentProgress?.status || 'Not Started';

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-1/4" />
        <Card padding="lg" className="h-48" />
        <Card padding="lg" className="h-64" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="space-y-6 max-w-4xl">
        <Link
          to="/student/projects"
          className="text-xs font-bold text-slate-400 hover:text-amber-400 inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Capstone Projects
        </Link>
        <Card padding="lg" className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">Project Not Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
            {error || 'This project blueprint could not be loaded.'}
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/student/projects')}>
            Return to Projects
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Back Link */}
      <Link
        to="/student/projects"
        className="text-xs font-bold text-slate-400 hover:text-amber-400 inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Recommended Projects
      </Link>

      {/* Main Blueprint Header Card */}
      <Card padding="lg" className="bg-gradient-to-r from-amber-500/10 via-[#0E121D] to-indigo-500/10 border border-amber-400/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Badge
              variant={
                project.difficulty === 'Beginner'
                  ? 'emerald'
                  : project.difficulty === 'Intermediate'
                  ? 'brand'
                  : 'purple'
              }
              size="md"
            >
              {project.difficulty}
            </Badge>
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              ~{project.estimatedHours} Estimated Hours
            </span>
            <Badge variant="slate" size="sm">
              {project.projectType} Track
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Status:</span>
            <Badge
              variant={
                progress === 'Completed'
                  ? 'emerald'
                  : progress === 'In Progress'
                  ? 'brand'
                  : 'slate'
              }
              size="sm"
            >
              {progress}
            </Badge>
          </div>
        </div>

        <h1 className="text-2xl font-black text-white mb-2">
          {project.title}
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed mb-6">
          {project.description}
        </p>

        {/* Progress Action Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
          {progress === 'Not Started' && (
            <Button
              variant="primary"
              size="sm"
              icon={Play}
              loading={savingStatus}
              onClick={() => handleUpdateStatus('In Progress')}
            >
              Start This Project
            </Button>
          )}

          {progress === 'In Progress' && (
            <>
              <Button
                variant="primary"
                size="sm"
                icon={Check}
                loading={savingStatus}
                onClick={() => handleUpdateStatus('Completed')}
              >
                Mark as Completed
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={savingStatus}
                onClick={() => handleUpdateStatus('Not Started')}
              >
                Reset to Not Started
              </Button>
            </>
          )}

          {progress === 'Completed' && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Portfolio Capstone Completed!
              </span>
              <Button
                variant="secondary"
                size="xs"
                loading={savingStatus}
                onClick={() => handleUpdateStatus('In Progress')}
              >
                Reopen
              </Button>
            </div>
          )}

          {statusMessage && (
            <span className="text-xs font-bold text-emerald-400 animate-fade-in">
              {statusMessage}
            </span>
          )}
        </div>
      </Card>

      {/* GitHub Repository Submission Box */}
      <Card padding="lg">
        <div className="flex items-center gap-2 mb-3">
          <FolderGit2 className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold text-white">Project Repository & Portfolio Link</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Provide your public GitHub repository URL once you start pushing code. This will be showcased on your placement profile.
        </p>

        <form onSubmit={handleSaveRepo} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              placeholder="https://github.com/username/project-repo"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="flex-1 px-3.5 py-2 text-xs bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 rounded-xl focus:outline-none focus:border-amber-400/50"
            />
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              icon={Save}
              loading={savingStatus}
            >
              Save Link
            </Button>
          </div>

          {githubUrl && (
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <span>Saved Repo:</span>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 underline font-semibold inline-flex items-center gap-1"
              >
                {githubUrl} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </form>
      </Card>

      {/* Two Column Blueprint Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Column: Key Deliverables & Implementation Checklist */}
        <div className="md:col-span-8 space-y-6">
          <Card padding="lg">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              Required Features & Architecture Deliverables
            </h3>

            <div className="space-y-3">
              {(project.features || []).map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">Milestone {idx + 1}: </span>
                    <span>{feat}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Placement Interview Discussion Tips */}
          <Card padding="lg" className="bg-amber-500/10 border border-amber-400/20">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-amber-300">How to Talk About This in an Interview</h4>
                <ul className="list-disc list-inside text-xs text-amber-200/90 mt-2 space-y-1">
                  <li>Explain your architectural design decisions and component hierarchy.</li>
                  <li>Discuss how you handled asynchronous edge cases, network timeouts, and state caching.</li>
                  <li>Mention trade-offs made between code simplicity and performance optimization.</li>
                  <li>Highlight your Git branching workflow and deployment pipeline.</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Required Skills & Target Role Alignment */}
        <div className="md:col-span-4 space-y-6">
          <Card padding="md">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Target Career Role
            </div>
            <div className="text-base font-black text-white">
              {project.career?.title}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Category: {project.career?.category}
            </p>
          </Card>

          <Card padding="md">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Technologies Exercised
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(project.skills || []).map((s) => (
                <Badge key={s._id || s.name} variant="slate" size="sm">
                  {s.name}
                </Badge>
              ))}
            </div>
          </Card>

          <Card padding="md" className="bg-amber-400/5 border border-amber-400/20 text-center py-5">
            <Award className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-white">Placement Portfolio Ready</h4>
            <p className="text-2xs text-slate-400 mt-1">
              Completing this capstone demonstrates practical depth to hiring managers.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
