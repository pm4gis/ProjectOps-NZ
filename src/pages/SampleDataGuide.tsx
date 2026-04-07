import React from 'react';
import { 
  Database, Info, CheckCircle2, AlertTriangle, 
  Layout, Target, Users, BarChart3, ArrowRight,
  Zap, Shield, Globe
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function SampleDataGuide() {
  const projects = [
    {
      id: 'PRJ-001',
      name: 'MS Office Upgrade',
      methodology: 'Hybrid',
      focus: 'Waterfall phases + Agile delivery',
      description: 'Demonstrates a mix of waterfall phases (Discovery, Packaging) with agile delivery sprints for testing and rollout waves.',
      color: 'blue'
    },
    {
      id: 'PRJ-002',
      name: 'Laptop Upgrade Rollout',
      methodology: 'Waterfall',
      focus: 'Strict dependencies & Procurement',
      description: 'A traditional infrastructure project with strict dependencies, procurement delays (see RAID log), and resource over-allocations.',
      color: 'amber'
    },
    {
      id: 'PRJ-003',
      name: 'Video Conference Toolset',
      methodology: 'Agile Scrum',
      focus: 'Backlog, Sprints & Velocity',
      description: 'A pure agile project with a structured backlog (Epics, Stories), sprints, story points, and velocity tracking.',
      color: 'emerald'
    },
    {
      id: 'PRJ-004',
      name: 'Workflow Tool Replacement',
      methodology: 'Kanban',
      focus: 'Continuous flow & WIP limits',
      description: 'A continuous flow project demonstrating WIP limits, blocked states, and priority-driven pull mechanics.',
      color: 'indigo'
    }
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-12 pb-20">
      {/* Hero Section */}
      <div className="relative rounded-3xl bg-slate-900 dark:bg-slate-950 p-8 md:p-12 overflow-hidden text-white">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/20 text-xs font-medium backdrop-blur-sm">
            <Database className="w-3.5 h-3.5" />
            Environment Seeded
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Understanding the Sample Data</h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            This application has been pre-seeded with a rich, realistic dataset to demonstrate its capabilities across different project management methodologies and portfolio scenarios.
          </p>
        </div>
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-emerald-500 rounded-full blur-3xl opacity-10" />
      </div>

      {/* Portfolio Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="sticky top-24 space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-500" />
                Portfolio Hierarchy
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Data is organized into a three-tier hierarchy to demonstrate complex rollups and cross-project insights.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Portfolio', value: 'Digital Workplace & Ops', icon: Layout, color: 'bg-indigo-500' },
                { label: 'Programme', value: 'Enterprise Productivity', icon: Target, color: 'bg-emerald-500' },
                { label: 'Projects', value: '4 Active Initiatives', icon: Zap, color: 'bg-amber-500' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className={cn("p-2 rounded-xl text-white", item.color)}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Active Projects</h2>
            <div className="grid grid-cols-1 gap-4">
              {projects.map((project) => (
                <div key={project.id} className="group bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-indigo-500 dark:hover:border-indigo-500 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                          {project.id}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{project.name}</h3>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium text-slate-900 dark:text-white">Methodology:</span>
                          <span className="text-slate-500 dark:text-slate-400">{project.methodology}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium text-slate-900 dark:text-white">Focus:</span>
                          <span className="text-slate-500 dark:text-slate-400">{project.focus}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                          {project.description}
                        </p>
                      </div>
                    </div>
                    <div className="hidden sm:block">
                      <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Scenarios */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Key Scenarios to Explore</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold">
                  <AlertTriangle className="w-5 h-5" />
                  Resource Conflicts
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Check the <strong>Capacity</strong> module to see how PRJ-002 and PRJ-003 compete for Cloud Engineers, causing over-allocations in May 2026.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                  <Zap className="w-5 h-5" />
                  Agile Velocity
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Visit the <strong>Sprints</strong> page for PRJ-003 to see how story points and burndown charts track delivery efficiency.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold">
                  <Shield className="w-5 h-5" />
                  RAID Impact
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Examine the <strong>RAID</strong> log for PRJ-002 to see how a procurement issue is directly impacting the forecast finish date.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold">
                  <BarChart3 className="w-5 h-5" />
                  Financial Variance
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  The <strong>Reports</strong> module highlights budget variance in PRJ-001 due to discovery phase scope changes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
