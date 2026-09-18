import React from 'react';
import { 
  CheckCircle2, 
  BarChart3, 
  Map, 
  FolderGit2, 
  Briefcase, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import Badge from '../common/Badge';
import { featuresData } from '../../data/featuresData';

const iconMap = {
  CheckCircle2,
  BarChart3,
  Map,
  FolderGit2,
  Briefcase,
  Sparkles,
};

export default function Features() {
  return (
    <section id="features" className="py-20 bg-white dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeading
          badge="Platform Capabilities"
          title="Everything You Need to Get Placement-Ready"
          subtitle="SkillBridge combines diagnostic skill evaluations with targeted roadmaps to turn your college syllabus into industry-standard competency."
        />

        {/* 6 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {featuresData.map((feature) => {
            const IconComponent = iconMap[feature.iconName] || Sparkles;

            return (
              <div
                key={feature.id}
                className="group relative bg-slate-50/70 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-500/50 hover:shadow-soft dark:hover:shadow-glow transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Icon + Badge */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/60 group-hover:bg-brand-600 text-brand-600 dark:text-brand-400 group-hover:text-white flex items-center justify-center transition-all duration-200 shadow-xs">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <Badge variant={feature.accent} size="sm">
                      {feature.badge}
                    </Badge>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Bottom Link indicator */}
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  <span>Explore module</span>
                  <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
