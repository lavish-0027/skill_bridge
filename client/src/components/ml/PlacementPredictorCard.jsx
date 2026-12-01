import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  Award, 
  Sliders, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  RotateCcw,
  BookOpen,
  ArrowRight,
  BrainCircuit
} from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import mlApi from '../../api/mlApi';

export default function PlacementPredictorCard({ profile, latestAssessment, roadmap, completedProjectsCount = 1 }) {
  const [loading, setLoading] = useState(true);
  const [prediction, setPrediction] = useState(null);
  const [showSimulator, setShowSimulator] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Simulator Inputs
  const [simCgpa, setSimCgpa] = useState(8.0);
  const [simAssessment, setSimAssessment] = useState(70);
  const [simProjects, setSimProjects] = useState(completedProjectsCount || 1);
  const [simAts, setSimAts] = useState(70);
  const [simRoadmap, setSimRoadmap] = useState(roadmap?.progress || 35);

  // Fetch initial prediction
  useEffect(() => {
    fetchLivePrediction();
  }, [profile, latestAssessment, roadmap, completedProjectsCount]);

  const fetchLivePrediction = async () => {
    try {
      setLoading(true);
      const res = await mlApi.predictPlacement();
      if (res?.data) {
        setPrediction(res.data);
        const f = res.data.features_analyzed || {};
        setSimCgpa(f.cgpa || 8.0);
        setSimAssessment(f.assessment_score || 70);
        setSimProjects(f.projects_completed || 1);
        setSimAts(f.resume_ats_score || 70);
        setSimRoadmap(f.roadmap_progress || 35);
      }
    } catch (err) {
      console.error('Failed to load ML placement prediction:', err);
    } finally {
      setLoading(false);
    }
  };

  const runSimulation = async (cgpa, assess, proj, ats, road) => {
    try {
      setSimulating(true);
      const res = await mlApi.predictPlacement({
        cgpa,
        assessment_score: assess,
        projects_completed: proj,
        resume_ats_score: ats,
        roadmap_progress: road,
      });
      if (res?.data) {
        setPrediction(res.data);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleSliderChange = (setter, value, field) => {
    setter(value);
    const updated = {
      cgpa: field === 'cgpa' ? value : simCgpa,
      assess: field === 'assess' ? value : simAssessment,
      proj: field === 'proj' ? value : simProjects,
      ats: field === 'ats' ? value : simAts,
      road: field === 'road' ? value : simRoadmap,
    };
    runSimulation(updated.cgpa, updated.assess, updated.proj, updated.ats, updated.road);
  };

  const resetToLive = () => {
    fetchLivePrediction();
  };

  const prob = prediction?.placement_probability || 0;
  const tierColor = prob >= 75 ? 'emerald' : prob >= 50 ? 'amber' : 'rose';

  return (
    <Card padding="lg" className="bg-gradient-to-br from-[#0B0F19] via-[#0A0D15] to-[#121826] border border-amber-500/20 rounded-2xl shadow-xl overflow-hidden relative">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08] relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/20 flex-shrink-0">
            <BrainCircuit className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xs font-mono font-bold tracking-wider uppercase text-amber-400">
                Machine Learning Predictor
              </span>
              <Badge variant="amber" size="sm">
                Random Forest & Logistic Regression
              </Badge>
            </div>
            <h3 className="text-base font-extrabold text-white mt-0.5">
              Placement Probability Forecast
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Sliders}
            onClick={() => setShowSimulator(!showSimulator)}
            className="text-xs font-semibold"
          >
            {showSimulator ? 'Close Simulator' : 'What-If Simulator'}
          </Button>
          <button
            onClick={fetchLivePrediction}
            disabled={loading}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors border border-white/10"
            title="Re-run ML prediction"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Left Column: Probability Gauge & Tier */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-white/[0.02] border border-white/[0.06] p-5 rounded-2xl">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Ensemble Model Confidence
            </span>
            <div className="flex items-baseline gap-3 mt-2">
              <span className={`text-5xl font-black font-mono tracking-tight ${
                prob >= 75 ? 'text-emerald-400' : prob >= 50 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {prob}%
              </span>
              <Badge variant={tierColor} size="sm">
                {prediction?.readiness_tier || 'Evaluating...'}
              </Badge>
            </div>

            <div className="mt-4">
              <ProgressBar
                value={prob}
                color={tierColor}
                height="md"
              />
            </div>

            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              {prediction?.summary || 'Analyzing student telemetry...'}
            </p>
          </div>

          {/* Model Metrics Tag */}
          <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-2xs text-slate-400 font-mono">
            <span>RF Acc: <strong className="text-white">{prediction?.model_metrics?.rf_accuracy || 89.8}%</strong></span>
            <span>LR Acc: <strong className="text-white">{prediction?.model_metrics?.lr_accuracy || 92.8}%</strong></span>
            <span>ROC-AUC: <strong className="text-amber-400">{prediction?.model_metrics?.rf_auc || 0.957}</strong></span>
          </div>
        </div>

        {/* Right Column: Feature Importances or What-If Simulator */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          {!showSimulator ? (
            /* Standard View: Feature Importances & Action Tips */
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-slate-300">
                    Random Forest Feature Weight Distribution
                  </span>
                  <span className="text-2xs text-slate-400 font-mono">Normalized Importance</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Academic CGPA</span>
                    <span className="text-amber-300 font-mono font-bold">40.6%</span>
                  </div>
                  <ProgressBar value={40.6} color="amber" height="xs" />

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Capstone Projects Completed</span>
                    <span className="text-emerald-400 font-mono font-bold">21.3%</span>
                  </div>
                  <ProgressBar value={21.3} color="emerald" height="xs" />

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Diagnostic Assessment Score</span>
                    <span className="text-indigo-400 font-mono font-bold">19.5%</span>
                  </div>
                  <ProgressBar value={19.5} color="brand" height="xs" />

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Resume ATS Keyword Density</span>
                    <span className="text-amber-300 font-mono font-bold">7.6%</span>
                  </div>
                  <ProgressBar value={7.6} color="amber" height="xs" />
                </div>
              </div>

              {/* Actionable Tips */}
              {prediction?.recommendation_tips && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
                  <span className="text-2xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    How to Maximize Your Placement Probability:
                  </span>
                  {prediction.recommendation_tips.map((tip, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                      <span className="text-amber-400 font-bold mt-0.5">•</span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* What-If Simulator View */
            <div className="bg-white/[0.02] border border-white/[0.08] p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  Interactive "What-If" Scenario Simulator
                </span>
                <button
                  onClick={resetToLive}
                  className="text-2xs text-slate-400 hover:text-white flex items-center gap-1 underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Live Data
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-snug">
                Adjust the sliders below to see how improving specific skills or metrics boosts your placement probability!
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>CGPA:</span>
                    <strong className="text-amber-400 font-mono">{simCgpa.toFixed(1)}</strong>
                  </div>
                  <input
                    type="range"
                    min="5.5"
                    max="10.0"
                    step="0.1"
                    value={simCgpa}
                    onChange={(e) => handleSliderChange(setSimCgpa, parseFloat(e.target.value), 'cgpa')}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Diagnostic Score:</span>
                    <strong className="text-indigo-400 font-mono">{simAssessment}%</strong>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    step="5"
                    value={simAssessment}
                    onChange={(e) => handleSliderChange(setSimAssessment, parseInt(e.target.value), 'assess')}
                    className="w-full accent-indigo-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Completed Projects:</span>
                    <strong className="text-emerald-400 font-mono">{simProjects} repos</strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="6"
                    step="1"
                    value={simProjects}
                    onChange={(e) => handleSliderChange(setSimProjects, parseInt(e.target.value), 'proj')}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Resume ATS Score:</span>
                    <strong className="text-amber-400 font-mono">{simAts}%</strong>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    step="5"
                    value={simAts}
                    onChange={(e) => handleSliderChange(setSimAts, parseInt(e.target.value), 'ats')}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

