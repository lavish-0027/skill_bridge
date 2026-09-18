import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Code2, GraduationCap, ShieldCheck, ArrowRight } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

export default function AboutPage() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <PageHeader
        badge="About SkillBridge"
        title="Engineering Education Aligned with Industry Demands"
        subtitle="SkillBridge was conceived as a 5th-semester B.Tech CSE (AIML) project with the ambitious goal of evolving into a production-grade career platform."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        <div className="lg:col-span-8 space-y-6">
          <Card padding="lg">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">The Problem We Are Solving</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
              College curriculums often move at a different pace than the fast-evolving tech industry. Students frequently enter their final year unsure of their exact skill deficits, which projects to highlight on their resume, or how their preparation measures up against live recruitment benchmarks.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base mt-4">
              SkillBridge solves this through **diagnostic self-assessment, transparent skill gap visualization, personalized roadmaps, and AI-assisted guidance**.
            </p>
          </Card>

          <Card padding="lg">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Architecture & Technology Stack</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="font-bold text-slate-900 dark:text-white mb-1">Frontend Layer</div>
                <div className="text-slate-600 dark:text-slate-300 text-xs">React 19, Vite, Tailwind CSS, Lucide Icons, React Router v7</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="font-bold text-slate-900 dark:text-white mb-1">Backend Layer</div>
                <div className="text-slate-600 dark:text-slate-300 text-xs">Node.js, Express.js REST APIs, JWT Authentication</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="font-bold text-slate-900 dark:text-white mb-1">Database</div>
                <div className="text-slate-600 dark:text-slate-300 text-xs">MongoDB with Mongoose schemas for Students, Roles & Roadmaps</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="font-bold text-slate-900 dark:text-white mb-1">AI & Analytics</div>
                <div className="text-slate-600 dark:text-slate-300 text-xs">Resume semantic parsing, ATS scoring, and LLM career assistant</div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card padding="lg" className="bg-gradient-to-br from-brand-900 to-indigo-950 text-white border-0">
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-400/30 flex items-center justify-center text-brand-300 mb-4">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Academic Project Scope</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Developed by a 3rd-year B.Tech CSE (AIML) student as a 5th-semester project, with an engineering design intended for capstone deployment.
            </p>
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
              <div>Status: Stage 2 (Frontend Architecture)</div>
              <div>Stage 3: Node/Express & MongoDB</div>
            </div>
          </Card>

          <Card padding="lg">
            <h3 className="text-base font-bold text-slate-900 mb-2">Ready to explore?</h3>
            <p className="text-xs text-slate-500 mb-4">
              Jump straight into the interactive student portal to test the dashboard, quiz, and roadmaps.
            </p>
            <Link to="/student/dashboard">
              <Button variant="primary" size="sm" className="w-full justify-center" icon={ArrowRight} iconPosition="right">
                Enter Student Dashboard
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
