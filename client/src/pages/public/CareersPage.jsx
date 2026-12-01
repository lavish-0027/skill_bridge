import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Sparkles, RefreshCw, AlertCircle, Database } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { careers as fallbackCareers } from '../../data/careers';

export default function CareersPage() {
  const [careerList, setCareerList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiveFromBackend, setIsLiveFromBackend] = useState(false);

  const fetchCareersFromAPI = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiBase = import.meta.env.VITE_API_URL || '/api';
      const res = await fetch(`${apiBase}/careers`);
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        // Map backend document to display format
        const mapped = data.data.map(item => ({
          id: item._id,
          title: item.title,
          category: item.category,
          description: item.description,
          demand: item.demand || 'High Demand',
          avgSalary: item.avgSalary || '₹5 - 10 LPA',
          skills: item.requiredSkills || [],
        }));
        setCareerList(mapped);
        setIsLiveFromBackend(true);
      } else {
        setCareerList(fallbackCareers);
        setIsLiveFromBackend(false);
      }
    } catch (err) {
      console.warn('Backend unavailable, falling back to local dataset:', err.message);
      setError('Backend API is currently offline. Loaded fallback records.');
      setCareerList(fallbackCareers);
      setIsLiveFromBackend(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareersFromAPI();
  }, []);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        badge="Career Taxonomies"
        title="Explore High-Demand Engineering Tracks"
        subtitle="Live role benchmarks dynamically fetched from our Express.js backend and MongoDB database."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchCareersFromAPI}
            >
              Refresh API Data
            </Button>
            <Link to="/student/careers">
              <Button variant="primary" size="sm" icon={ArrowRight} iconPosition="right">
                Select Career in Portal
              </Button>
            </Link>
          </div>
        }
      />

      {/* Backend Connection Status Pill Banner */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-900 shadow-2xs">
        <div className="flex items-center gap-2">
          <Database className={`w-4 h-4 ${isLiveFromBackend ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`} />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {isLiveFromBackend
              ? 'Connected to Express.js REST API (MongoDB Live Collection)'
              : 'Offline Fallback Active (Local Fixture)'}
          </span>
          <span className="text-slate-400 dark:text-slate-500">· Endpoint: GET /api/careers</span>
        </div>
        <Badge variant={isLiveFromBackend ? 'emerald' : 'amber'} size="sm">
          {isLiveFromBackend ? '200 OK Live' : 'Fallback'}
        </Badge>
      </div>

      {/* Error alert if backend unreachable */}
      {error && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchCareersFromAPI}
            className="underline font-semibold hover:text-amber-900 cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Loading State Spinner */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-600">
            Loading careers from SkillBridge Express API...
          </p>
        </div>
      ) : (
        /* Careers Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
          {careerList.map((career) => (
            <Card key={career.id} hover padding="lg" className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {career.category}
                  </span>
                  <Badge variant="emerald" size="sm">
                    {career.demand}
                  </Badge>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {career.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {career.description}
                </p>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 mb-5">
                  <div className="text-xs text-slate-500 font-medium">Fresher Package</div>
                  <div className="text-base font-extrabold text-slate-900">{career.avgSalary}</div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Prerequisite Competencies:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {career.skills.map((skill) => (
                      <Badge key={skill} variant="slate" size="sm">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <Link to="/student/careers">
                  <Button variant="secondary" size="sm" className="w-full justify-center">
                    Set as Target Goal
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
