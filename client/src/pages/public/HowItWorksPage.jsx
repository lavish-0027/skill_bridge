import React from 'react';
import { Link } from 'react-router-dom';
import { 
  UserPlus, 
  Compass, 
  ClipboardCheck, 
  TrendingUp, 
  Milestone, 
  Award,
  ArrowRight
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { stepsData } from '../../data/stepsData';

const stepIconMap = {
  UserPlus,
  Compass,
  ClipboardCheck,
  TrendingUp,
  Milestone,
  Award,
};

export default function HowItWorksPage() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <PageHeader
        badge="Systematic Methodology"
        title="From First Semester to Campus Placement"
        subtitle="SkillBridge removes ambiguity from technical preparation by converting ambiguous job descriptions into a predictable 6-stage engineering process."
        action={
          <Link to="/student/dashboard">
            <Button variant="primary" icon={ArrowRight} iconPosition="right">
              Start Your Journey
            </Button>
          </Link>
        }
      />

      <div className="mt-8 space-y-6 max-w-4xl mx-auto">
        {stepsData.map((item, index) => {
          const Icon = stepIconMap[item.iconName] || Milestone;

          return (
            <Card key={item.step} hover padding="lg" className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center flex-shrink-0 font-extrabold text-2xl shadow-xs">
                {item.step}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                    Phase {index + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
