import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  BrainCircuit, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Layers, 
  FileText,
  Search,
  ExternalLink
} from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import mlApi from '../../api/mlApi';

export default function ResumeSemanticMatcherCard({ resumeText, targetCareerTitle = 'Frontend Developer' }) {
  const [loading, setLoading] = useState(false);
  const [matchData, setMatchData] = useState(null);
  const [customJd, setCustomJd] = useState('');
  const [showJdInput, setShowJdInput] = useState(false);

  const defaultJd = `Looking for a ${targetCareerTitle} with solid experience in building responsive web applications, modern JavaScript ES6+, state management, component architecture, RESTful APIs, Git version control, and performance optimization.`;

  useEffect(() => {
    if (resumeText) {
      runSemanticMatch(customJd || defaultJd);
    }
  }, [resumeText, targetCareerTitle]);

  const runSemanticMatch = async (jdToUse) => {
    try {
      setLoading(true);
      const res = await mlApi.matchResumeSemantic({
        resume_text: resumeText,
        job_description: jdToUse || defaultJd,
      });
      if (res?.data) {
        setMatchData(res.data);
      }
    } catch (err) {
      console.error('Semantic match error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (customJd.trim()) {
      runSemanticMatch(customJd);
    }
  };

  const simScore = matchData?.semantic_similarity_percentage || 0;
  const tierColor = simScore >= 55 ? 'emerald' : simScore >= 35 ? 'amber' : 'rose';

  return (
    <Card padding="lg" className="bg-gradient-to-br from-[#0B0F19] via-[#0A0D15] to-[#121826] border border-indigo-500/20 rounded-2xl shadow-xl overflow-hidden relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 flex-shrink-0">
            <BrainCircuit className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xs font-mono font-bold tracking-wider uppercase text-indigo-400">
                Machine Learning NLP Engine
              </span>
              <Badge variant="indigo" size="sm">
                TF-IDF & Cosine Similarity
              </Badge>
            </div>
            <h3 className="text-base font-extrabold text-white mt-0.5">
              Semantic Resume-to-Job Fit
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Search}
            onClick={() => setShowJdInput(!showJdInput)}
            className="text-xs"
          >
            {showJdInput ? 'Hide Job Input' : 'Test Custom Job Description'}
          </Button>
          <button
            onClick={() => runSemanticMatch(customJd || defaultJd)}
            disabled={loading}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors border border-white/10"
            title="Re-compute semantic cosine similarity"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Custom JD Input Accordion */}
      {showJdInput && (
        <form onSubmit={handleCustomSubmit} className="mt-4 p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
          <label className="text-xs font-bold text-slate-300 block">
            Paste Any Target Job Description or Hiring Post:
          </label>
          <textarea
            rows={3}
            value={customJd}
            onChange={(e) => setCustomJd(e.target.value)}
            placeholder="Paste employer job requirements here to compute real-time mathematical TF-IDF cosine similarity..."
            className="w-full text-xs bg-[#0E121D] border border-white/10 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400/50"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setCustomJd('');
                runSemanticMatch(defaultJd);
              }}
            >
              Reset to Role Benchmark
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={loading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
            >
              Run TF-IDF Similarity
            </Button>
          </div>
        </form>
      )}

      {/* Main Results Grid */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Cosine Similarity Dial */}
        <div className="lg:col-span-5 bg-white/[0.02] border border-white/[0.06] p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Mathematical Vector Alignment
            </span>
            <div className="flex items-baseline gap-3 mt-2">
              <span className={`text-5xl font-black font-mono tracking-tight ${
                simScore >= 55 ? 'text-emerald-400' : simScore >= 35 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {simScore}%
              </span>
              <Badge variant={tierColor} size="sm">
                {matchData?.interpretation || 'Computing...'}
              </Badge>
            </div>

            <div className="mt-4">
              <ProgressBar value={simScore} color={tierColor} height="md" />
            </div>

            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              Unlike simple word matching, TF-IDF weighs the rarity and relevance of multi-word technical concepts against industry benchmark postings.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.08] text-2xs text-slate-400 font-mono flex justify-between">
            <span>Raw Cosine Sim: <strong className="text-white">{matchData?.cosine_similarity_raw || 0.0}</strong></span>
            <span>Vector Space: <strong className="text-indigo-400">4,000 N-Grams</strong></span>
          </div>
        </div>

        {/* Right: Overlapping & Missing Semantic Terms */}
        <div className="lg:col-span-7 space-y-4">
          {/* Matched Concepts */}
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Overlapping Semantic Keywords & N-Grams:
            </span>
            {matchData?.matched_semantic_terms && matchData.matched_semantic_terms.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {matchData.matched_semantic_terms.map((term, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-lg font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                  >
                    ✓ {term}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No significant overlap detected in vector space.</p>
            )}
          </div>

          {/* Missing Concepts */}
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <AlertCircle className="w-3.5 h-3.5" />
              High-Value Target Concepts Missing From Resume:
            </span>
            {matchData?.missing_jd_terms && matchData.missing_jd_terms.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {matchData.missing_jd_terms.map((term, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-lg font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30"
                  >
                    + {term}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Resume covers all primary target job concepts!</p>
            )}
          </div>

          <p className="text-2xs text-slate-400 pt-1 leading-relaxed">
            💡 <strong>Optimization Tip:</strong> Incorporate the missing high-value concepts above into your experience bullet points and re-run to boost your callback probability.
          </p>
        </div>
      </div>
    </Card>
  );
}

