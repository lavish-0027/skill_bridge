import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  MapPin,
  Building2,
  Check,
  X,
  ArrowRight,
  ExternalLink,
  Bookmark,
  Send,
  Sparkles,
  Search,
  Filter,
  Calendar,
  AlertCircle,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import opportunityApi from '../../api/opportunityApi';

export default function Opportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [targetCareerTitle, setTargetCareerTitle] = useState('');
  const [isPersonalized, setIsPersonalized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedMode, setSelectedMode] = useState('All');
  const [trackedFilter, setTrackedFilter] = useState('All'); // 'All', 'Saved', 'Applied'

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await opportunityApi.getRecommendedOpportunities();
      if (res.success && res.data) {
        setOpportunities(res.data.opportunities || []);
        setTargetCareerTitle(res.data.targetCareerTitle || '');
        setIsPersonalized(res.data.personalized || false);
      } else {
        throw new Error(res.message || 'Failed to load recommendations');
      }
    } catch (err) {
      console.error('Failed to load opportunities:', err);
      setError(err.message || 'Failed to fetch opportunities from server');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (e, oppId, currentStatus) => {
    e.preventDefault();
    e.stopPropagation();

    // Optimistic UI update
    const nextStatus = currentStatus === 'Saved' ? null : 'Saved';
    setOpportunities(prev =>
      prev.map(o => (o._id === oppId ? { ...o, studentStatus: nextStatus } : o))
    );

    try {
      if (currentStatus === 'Saved') {
        await opportunityApi.removeSavedOpportunity(oppId);
      } else {
        await opportunityApi.saveOpportunity(oppId);
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
      // Revert optimistic update
      setOpportunities(prev =>
        prev.map(o => (o._id === oppId ? { ...o, studentStatus: currentStatus } : o))
      );
    }
  };

  const handleToggleApply = async (e, oppId, currentStatus) => {
    e.preventDefault();
    e.stopPropagation();

    const nextStatus = currentStatus === 'Applied' ? 'Saved' : 'Applied';
    setOpportunities(prev =>
      prev.map(o => (o._id === oppId ? { ...o, studentStatus: nextStatus } : o))
    );

    try {
      await opportunityApi.updateOpportunityStatus(oppId, nextStatus);
    } catch (err) {
      console.error('Failed to toggle apply status:', err);
      setOpportunities(prev =>
        prev.map(o => (o._id === oppId ? { ...o, studentStatus: currentStatus } : o))
      );
    }
  };

  // Client-side filtering
  const filteredOpportunities = opportunities.filter(opp => {
    // Type filter
    if (selectedType !== 'All' && opp.type !== selectedType) {
      return false;
    }

    // Mode filter
    if (selectedMode !== 'All' && opp.mode !== selectedMode) {
      return false;
    }

    // Tracked filter
    if (trackedFilter === 'Saved' && opp.studentStatus !== 'Saved') {
      return false;
    }
    if (trackedFilter === 'Applied' && opp.studentStatus !== 'Applied') {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = opp.title?.toLowerCase().includes(q);
      const matchCompany = opp.company?.toLowerCase().includes(q);
      const matchDesc = opp.description?.toLowerCase().includes(q);
      const matchTech = opp.technologies?.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchCompany && !matchDesc && !matchTech) {
        return false;
      }
    }

    return true;
  });

  const formatDeadline = (dateStr) => {
    if (!dateStr) return 'Deadline not specified';
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Expired';
    if (diffDays === 0) return 'Closes today';
    if (diffDays <= 7) return `Closes in ${diffDays} days`;
    return `Deadline: ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <PageHeader
        badge="Placement Drives & Internships"
        title="Internship & Job Opportunities"
        subtitle={
          targetCareerTitle
            ? `Personalized industry openings aligned with your target career in ${targetCareerTitle} and verified diagnostic skill path.`
            : 'Explore vetted industry openings and internships tailored to your technical profile.'
        }
      />

      {/* Target Track & Recommendation Mode Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-brand-50/70 border border-brand-200/80 text-xs text-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-600">Target Track:</span>
          <span className="font-bold text-brand-700">
            {targetCareerTitle || 'Software Engineer'}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600">Engine:</span>
          <span className="font-semibold text-slate-800">
            {isPersonalized ? 'Diagnostic Skill-Gap Matched' : 'Career Profile Baseline'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="xs" icon={RefreshCw} onClick={fetchOpportunities}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Search & Multi-Filter Toolbar */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by role title, company, or technology..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
            />
          </div>

          {/* Mode Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedMode}
              onChange={e => setSelectedMode(e.target.value)}
              aria-label="Filter opportunities by workplace mode"
              className="w-full sm:w-44 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 focus:outline-hidden focus:border-brand-500 transition-colors cursor-pointer"
            >
              <option value="All">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>
          </div>
        </div>

        {/* Filter Pills Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Type Tabs */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Type:
            </span>
            {['All', 'Internship', 'Full Time Job'].map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedType === type
                    ? 'bg-brand-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Tracked Filter (Saved / Applied) */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1">Status:</span>
            {['All', 'Saved', 'Applied'].map(status => (
              <button
                key={status}
                onClick={() => setTrackedFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  trackedFilter === status
                    ? 'bg-brand-50 text-brand-700 border border-brand-200 font-bold'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Error Callout */}
      {error && (
        <Card padding="md" className="border-rose-200 bg-rose-50 text-rose-700 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <p className="text-xs flex-1">{error}</p>
          <Button variant="ghost" size="xs" onClick={fetchOpportunities}>
            Retry
          </Button>
        </Card>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Loading personalized placement recommendations...</p>
        </div>
      ) : filteredOpportunities.length === 0 ? (
        /* Empty State */
        <Card padding="lg" className="text-center py-16 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No Opportunities Match Your Filters</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try clearing your search query, switching workplace modes, or resetting your status filter.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedType('All');
              setSelectedMode('All');
              setTrackedFilter('All');
            }}
          >
            Clear Filters
          </Button>
        </Card>
      ) : (
        /* Opportunity Cards List */
        <div className="space-y-4">
          {filteredOpportunities.map(opp => {
            const isSaved = opp.studentStatus === 'Saved';
            const isApplied = opp.studentStatus === 'Applied';

            return (
              <Card
                key={opp._id}
                padding="md"
                className="hover:border-slate-300 transition-all space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Role Info & Metadata */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        opp.type === 'Internship'
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'bg-brand-50 text-brand-700 border border-brand-200'
                      }`}>
                        {opp.type}
                      </span>

                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {opp.mode}
                      </span>

                      {opp.relevanceScore > 0 && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-brand-600" />
                          Relevance Score: {opp.relevanceScore}
                        </span>
                      )}

                      <span className="text-[11px] text-slate-500 flex items-center gap-1 ml-auto lg:ml-0">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formatDeadline(opp.deadline)}
                      </span>
                    </div>

                    <div>
                      <Link
                        to={`/student/opportunities/${opp._id}`}
                        className="text-lg font-bold text-slate-900 hover:text-brand-600 transition-colors inline-block"
                      >
                        {opp.title}
                      </Link>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1.5 font-medium text-slate-700">
                          <Building2 className="w-3.5 h-3.5 text-brand-600" />
                          {opp.company}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {opp.location}
                        </span>
                        {opp.stipend && (
                          <span className="font-semibold text-emerald-600">
                            Stipend: {opp.stipend}
                          </span>
                        )}
                        {opp.salary && (
                          <span className="font-semibold text-emerald-600">
                            Salary: {opp.salary}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {opp.description}
                    </p>

                    {/* Recommendation Reason Callout */}
                    {opp.reason && (
                      <div className="p-2 rounded-lg bg-brand-50/70 border border-brand-200/80 text-[11px] text-brand-800 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-brand-600 flex-shrink-0 mt-0.5" />
                        <span>{opp.reason}</span>
                      </div>
                    )}

                    {/* Required Skills Match Checklist */}
                    {opp.matchedSkills && opp.matchedSkills.length > 0 && (
                      <div className="pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {opp.matchedSkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                skill.matched
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {skill.matched ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <X className="w-3 h-3 text-slate-400" />
                              )}
                              <span>{skill.name}</span>
                              {skill.isGap && (
                                <span className="text-[9px] px-1 rounded bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                                  {skill.gapPriority} Gap
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Quick Tracker Actions & Blueprint Link */}
                  <div className="lg:w-48 flex-shrink-0 flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <Link
                      to={`/student/opportunities/${opp._id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 transition-colors shadow-xs"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="flex items-center gap-1.5">
                      {/* Save Button */}
                      <button
                        onClick={e => handleToggleSave(e, opp._id, opp.studentStatus)}
                        className={`p-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                          isSaved
                            ? 'bg-brand-50 text-brand-700 border border-brand-200'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-200'
                        }`}
                        title={isSaved ? 'Saved to your tracker' : 'Save opportunity'}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-brand-600 text-brand-600' : ''}`} />
                        <span className="hidden sm:inline text-[11px]">{isSaved ? 'Saved' : 'Save'}</span>
                      </button>

                      {/* Apply Button */}
                      <button
                        onClick={e => handleToggleApply(e, opp._id, opp.studentStatus)}
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                          isApplied
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700 font-bold'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-200'
                        }`}
                        title={isApplied ? 'Applied' : 'Mark as applied'}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isApplied ? 'Applied ✓' : 'Apply'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Transparency & Recruitment Disclaimer */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
        <ShieldAlert className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>SkillBridge Recommendation Disclaimer:</strong> Relevance scores reflect curriculum alignment and verified diagnostic skill gaps against employer criteria. Recommendations do not guarantee interview selection, placement, or employer ranking.
        </p>
      </div>
    </div>
  );
}
