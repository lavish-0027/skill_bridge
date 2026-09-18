import React from 'react';
import { 
  UserPlus, 
  Compass, 
  ClipboardCheck, 
  TrendingUp, 
  Milestone, 
  Award 
} from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { stepsData } from '../../data/stepsData';

const stepIconMap = {
  UserPlus,
  Compass,
  ClipboardCheck,
  TrendingUp,
  Milestone,
  Award,
};

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200/60 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeading
          badge="Structured Workflow"
          title="How SkillBridge Works"
          subtitle="A systematic, 6-phase journey engineered to take you from a curious student to an interview-ready software professional."
        />

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {stepsData.map((item, index) => {
            const IconComponent = stepIconMap[item.iconName] || Milestone;

            return (
              <div
                key={item.step}
                className="relative bg-white dark:bg-slate-900 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-soft dark:hover:shadow-glow transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Step Number & Icon */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-3xl font-extrabold tracking-tight text-slate-300 dark:text-slate-600 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-brand-50 dark:group-hover:bg-brand-950/60 text-slate-700 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 flex items-center justify-center transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Step Title & Description */}
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Progress Cue */}
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
                  <span>Phase {index + 1} of 6</span>
                  <div className="flex gap-1">
                    {[...Array(6)].map((_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${
                          i <= index ? 'w-3 bg-brand-600' : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
