import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Check, ArrowRight, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { careerApi } from '../../api/careerApi';
import { userApi } from '../../api/userApi';
import { careers as fallbackCareers } from '../../data/careers';

export default function CareerSelection() {
  const [careerList, setCareerList] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedRoleTitle, setSelectedRoleTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      // Fetch live careers and user profile in parallel
      const [careersData, profileData] = await Promise.all([
        careerApi.getCareers().catch(() => null),
        userApi.getProfile().catch(() => null),
      ]);

      if (careersData && careersData.length > 0) {
        setCareerList(careersData);
      } else {
        setCareerList(fallbackCareers);
      }

      if (profileData && profileData.targetCareer) {
        const targetId = profileData.targetCareer._id || profileData.targetCareer;
        setSelectedRoleId(targetId);
        const title = profileData.targetCareer.title || '';
        setSelectedRoleTitle(title);
      }
    } catch (err) {
      console.error('Error loading career tracks:', err);
      setErrorMessage('Unable to load live careers from the server. Using offline data.');
      setCareerList(fallbackCareers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectRole = async (career) => {
    setSavingId(career._id || career.id);
    setErrorMessage(null);
    try {
      const updatedUser = await userApi.updateProfile({
        targetCareer: career._id || career.id,
      });

      const newTargetId = updatedUser.targetCareer?._id || updatedUser.targetCareer || career._id || career.id;
      const newTitle = updatedUser.targetCareer?.title || career.title;

      setSelectedRoleId(newTargetId);
      setSelectedRoleTitle(newTitle);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      console.error('Failed to update target career:', err);
      setErrorMessage(err.message || 'Unable to update your target career. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Career Target Selector"
        title="Select Your Target Engineering Career"
        subtitle="Your chosen role calibrates your diagnostic skill assessments, gap matrix, and milestone projects in MongoDB."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={loadData}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/student/dashboard')}
            >
              View on Dashboard
            </Button>
          </div>
        }
      />

      {/* Success alert */}
      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>Target role successfully updated to <strong>{selectedRoleTitle}</strong> in your database profile!</span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/student/dashboard')}
          >
            Go to Dashboard
          </Button>
        </div>
      )}

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-600">
            Loading career pathways from SkillBridge API...
          </span>
        </div>
      ) : (
        /* Grid of Career Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {careerList.map((career) => {
            const careerId = career._id || career.id;
            const isSelected = selectedRoleId === careerId;
            const isSavingThis = savingId === careerId;

            // Handle both populated skill objects and string arrays
            const displaySkills = Array.isArray(career.requiredSkills)
              ? career.requiredSkills.map(s => (typeof s === 'object' ? s.name : s))
              : career.skills || [];

            return (
              <Card
                key={careerId}
                hover
                padding="lg"
                className={`flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'border-brand-600 ring-2 ring-brand-500/20 bg-brand-50/20 shadow-md'
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {career.category}
                    </span>
                    {isSelected ? (
                      <Badge variant="brand" size="sm" icon={Check}>
                        Active Goal
                      </Badge>
                    ) : (
                      <Badge variant="emerald" size="sm">
                        {career.demand || 'High Demand'}
                      </Badge>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {career.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {career.description}
                  </p>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 mb-5 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Fresher Bracket:</span>
                    <span className="font-extrabold text-slate-900">{career.avgSalary}</span>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Required Skills ({displaySkills.length}):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {displaySkills.slice(0, 6).map((skillName) => (
                        <Badge key={skillName} variant="slate" size="sm">
                          {skillName}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100">
                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    className="w-full justify-center"
                    disabled={isSavingThis}
                    icon={isSelected ? Check : undefined}
                    onClick={() => handleSelectRole(career)}
                  >
                    {isSavingThis
                      ? 'Saving to MongoDB...'
                      : isSelected
                      ? 'Selected as Target Role'
                      : 'Set as My Goal'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
