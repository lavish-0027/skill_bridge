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
import CareerClassifierCard from '../../components/ml/CareerClassifierCard';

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
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-between backdrop-blur-md shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>Target role successfully updated to <strong className="text-white">{selectedRoleTitle}</strong> in your database profile!</span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/student/dashboard')}
            className="bg-white hover:bg-amber-300 text-slate-950 font-bold"
          >
            Go to Dashboard
          </Button>
        </div>
      )}

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5 backdrop-blur-md">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Feature 3: Machine Learning Career Track Classifier (KNN & Naive Bayes) */}
      <CareerClassifierCard
        careerList={careerList}
        currentSelectedId={selectedRoleId}
        currentSelectedTitle={selectedRoleTitle}
        onSelectCareer={handleSelectRole}
      />

      {/* Loading state */}
      {loading ? (
        <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-amber-400/20 border-t-amber-400 rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-400">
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
                className={`flex flex-col justify-between transition-all duration-300 rounded-2xl ${
                  isSelected
                    ? 'border-amber-400/50 bg-[#0E1322] ring-1 ring-amber-400/30 shadow-[0_0_30px_rgba(245,158,11,0.18)]'
                    : 'border-white/[0.08] hover:border-amber-400/30 bg-[#0A0D15]/90'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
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

                  <h3 className="text-xl font-bold text-white mb-2 tracking-tight">
                    {career.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-4">
                    {career.description}
                  </p>

                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] mb-5 flex justify-between items-center text-xs">
                    <span className="text-slate-400">Fresher Bracket:</span>
                    <span className="font-mono font-bold text-emerald-400">{career.avgSalary}</span>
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

                <div className="pt-6 mt-6 border-t border-white/[0.08]">
                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    className={`w-full justify-center ${
                      isSelected
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                        : 'bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10'
                    }`}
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
