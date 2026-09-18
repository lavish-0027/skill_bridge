import React from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  BarChart3, 
  Map, 
  FolderGit2, 
  Briefcase, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { featuresData } from '../../data/featuresData';

const iconMap = {
  CheckCircle2,
  BarChart3,
  Map,
  FolderGit2,
  Briefcase,
  Sparkles,
};

export default function FeaturesPage() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <PageHeader
        badge="Platform Architecture"
        title="Features Engineered for Career Readiness"
        subtitle="SkillBridge integrates diagnostic skill assessments, real-time gap discovery, structured learning roadmaps, and intelligent student mentoring."
        action={
          <Link to="/student/dashboard">
            <Button variant="primary" icon={ArrowRight} iconPosition="right">
              Explore Student Dashboard
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
        {featuresData.map((feature, idx) => {
          const Icon = iconMap[feature.iconName] || Sparkles;

          return (
            <Card key={feature.id} hover padding="lg" className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center shadow-xs">
                    <Icon className="w-6 h-6" />
                  </div>
                  <Badge variant={feature.accent} size="sm">
                    {feature.badge}
                  </Badge>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {feature.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Core Module {idx + 1} of 6</span>
                <Link
                  to="/student/dashboard"
                  className="font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 inline-flex items-center gap-1"
                >
                  <span>Launch In Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
