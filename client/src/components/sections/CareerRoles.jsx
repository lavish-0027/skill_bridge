import React, { useState } from 'react';
import { Briefcase, ArrowRight, Check, Sparkles } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { careersData } from '../../data/careersData';

export default function CareerRoles() {
  const [selectedRole, setSelectedRole] = useState(careersData[0]);

  return (
    <section id="careers" className="py-20 bg-white dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeading
          badge="In-Demand Tracks"
          title="Explore High-Growth Tech Roles"
          subtitle="Select your intended specialization. SkillBridge breaks down industry job requirements into actionable, milestone-based learning objectives."
        />

        {/* Roles Filter / Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {careersData.map((career) => {
            const isSelected = selectedRole.id === career.id;
            return (
              <button
                key={career.id}
                onClick={() => setSelectedRole(career)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-brand-600 text-white shadow-sm scale-102'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {career.title}
              </button>
            );
          })}
        </div>

        {/* Highlighted Detail Showcase of Selected Role */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-800 relative overflow-hidden mb-12">
          {/* Subtle Background Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {selectedRole.category}
                </span>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {selectedRole.demand}
                </span>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 text-slate-300">
                  {selectedRole.experienceLevel}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {selectedRole.title}
              </h3>

              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                {selectedRole.description}
              </p>

              {/* Skills Pill List */}
              <div className="pt-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                  Core Skills Required by Industry:
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedRole.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800/90 text-slate-200 border border-slate-700"
                    >
                      <Check className="w-3.5 h-3.5 text-brand-400" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Compensation & Readiness Box */}
            <div className="lg:col-span-4 bg-slate-800/60 backdrop-blur-sm border border-slate-700/80 rounded-2xl p-6 space-y-4 text-center sm:text-left">
              <div>
                <div className="text-xs text-slate-400 font-medium">Fresher Package Range</div>
                <div className="text-2xl font-bold text-white mt-1">{selectedRole.avgSalary}</div>
              </div>
              <div className="pt-3 border-t border-slate-700/60">
                <div className="text-xs text-slate-400 font-medium">Stage 1 Status</div>
                <div className="text-sm font-semibold text-brand-300 mt-0.5">
                  Static Curated Benchmark
                </div>
              </div>
              <Button
                variant="primary"
                size="md"
                className="w-full justify-center"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => {
                  const el = document.getElementById('how-it-works');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Assess for this Role
              </Button>
            </div>
          </div>
        </div>

        {/* All Career Cards Quick Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {careersData.map((career) => {
            const isCurrent = selectedRole.id === career.id;

            return (
              <div
                key={career.id}
                onClick={() => setSelectedRole(career)}
                className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? 'border-brand-600 dark:border-brand-500 bg-brand-50/30 dark:bg-brand-950/40 ring-2 ring-brand-500/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                      {career.category}
                    </span>
                    <Badge variant={career.color || 'brand'} size="sm">
                      {career.demand}
                    </Badge>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                    {career.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {career.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
                  <span>{career.skills.length} core competencies</span>
                  <span className="text-slate-400">&rarr;</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
