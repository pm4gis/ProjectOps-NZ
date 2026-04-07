import React, { useState, useEffect } from 'react';
import { getAppData, saveAppData } from '../data/store';
import { AppData, Project, Programme, WorkItem } from '../types';
import { Search, Filter, FolderKanban, TrendingUp, AlertTriangle, Calendar, Link as LinkIcon, CheckCircle2, Clock, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn, generateId } from '../lib/utils';

export default function Programmes() {
  const [data, setData] = useState<AppData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProgramme, setNewProgramme] = useState<Partial<Programme>>({
    name: '',
    description: '',
    sponsor: '',
    programmeManager: '',
    status: 'Active',
    health: 'Green',
    budgetBaseline: 0,
    budgetForecast: 0,
    actualCost: 0
  });

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const handleCreateProgramme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    const programme: Programme = {
      ...newProgramme as Programme,
      id: generateId('PROG'),
    };

    const updatedData = {
      ...data,
      programmes: [...data.programmes, programme]
    };

    saveAppData(updatedData);
    setData(updatedData);
    setIsModalOpen(false);
    setNewProgramme({
      name: '',
      description: '',
      sponsor: '',
      programmeManager: '',
      status: 'Active',
      health: 'Green',
      budgetBaseline: 0,
      budgetForecast: 0,
      actualCost: 0
    });
  };

  const programmes = data.programmes.map(prog => {
    const projects = data.projects.filter(p => p.programmeId === prog.id);
    const budget = projects.reduce((sum, p) => sum + (p.budgetBaseline || 0), 0);
    const spend = projects.reduce((sum, p) => sum + (p.actualCost || 0), 0);
    
    // Rollup health
    const redCount = projects.filter(p => p.health === 'Red').length;
    const amberCount = projects.filter(p => p.health === 'Amber').length;
    let health = 'Green';
    if (redCount > 0) health = 'Red';
    else if (amberCount > 0) health = 'Amber';

    // Shared Milestones (mocking for now, but could be derived from project milestones)
    const sharedMilestones = [
      { name: 'Phase 1 Review', date: '2026-06-15', status: 'On Track' },
      { name: 'Q3 Steering Committee', date: '2026-09-20', status: 'At Risk' },
    ];

    // Cross-project dependencies
    const crossProjectDeps = [
      { from: 'PRJ-01', to: 'PRJ-02', type: 'Finish-to-Start', status: 'Critical' },
    ];

    return {
      ...prog,
      health,
      budget,
      spend,
      projects,
      sharedMilestones,
      crossProjectDeps
    };
  });

  const filteredProgrammes = programmes.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Programmes</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Strategic oversight and shared delivery across related projects.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Programme
        </button>
      </div>

      {/* Create Programme Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create New Programme</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProgramme} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Programme Name</label>
                <input
                  type="text"
                  required
                  value={newProgramme.name}
                  onChange={e => setNewProgramme({ ...newProgramme, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Digital Transformation 2026"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  value={newProgramme.description}
                  onChange={e => setNewProgramme({ ...newProgramme, description: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
                  placeholder="What is this programme about?"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Sponsor</label>
                  <input
                    type="text"
                    value={newProgramme.sponsor}
                    onChange={e => setNewProgramme({ ...newProgramme, sponsor: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Programme Manager</label>
                  <input
                    type="text"
                    value={newProgramme.programmeManager}
                    onChange={e => setNewProgramme({ ...newProgramme, programmeManager: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
                >
                  Create Programme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md leading-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Search programmes by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Programmes List */}
      <div className="space-y-8">
        {filteredProgrammes.map(prog => (
          <div key={prog.id} className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                      <FolderKanban className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">{prog.name}</h2>
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider",
                      prog.health === 'Green' ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" :
                      prog.health === 'Amber' ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" :
                      "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400"
                    )}>
                      {prog.health} Health
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">{prog.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-6 mt-6">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-slate-400" />
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Budget:</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">${(prog.budget / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-slate-400" />
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Spend:</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">${(prog.spend / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Status:</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{prog.status}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row lg:flex-col gap-4 min-w-[240px]">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Shared Milestones
                    </h4>
                    <div className="space-y-2">
                      {prog.sharedMilestones.map(m => (
                        <div key={m.name} className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 dark:text-slate-300 truncate mr-2">{m.name}</span>
                          <span className={cn(
                            "font-bold",
                            m.status === 'On Track' ? "text-emerald-600" : "text-rose-600"
                          )}>{m.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                  Constituent Projects ({prog.projects.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {prog.projects.map(project => (
                    <Link key={project.id} to={`/projects/${project.id}`} className="block bg-white dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:shadow-md transition-all group">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{project.code}</span>
                        <span className={cn(
                          "w-2 h-2 rounded-full shadow-sm",
                          project.health === 'Green' ? "bg-emerald-500" :
                          project.health === 'Amber' ? "bg-amber-500" :
                          "bg-rose-500"
                        )} />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 truncate group-hover:text-blue-600 transition-colors">{project.name}</h4>
                      <div className="flex items-center justify-between mt-4 text-[10px] uppercase font-bold tracking-wider text-slate-500">
                        <span>{project.status}</span>
                        <span className="text-slate-900 dark:text-slate-300">{Math.round(((project.actualCost || 0) / (project.budgetBaseline || 1)) * 100)}% Spent</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-1 border-l border-slate-200 dark:border-slate-800 pl-8">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                  <LinkIcon className="w-4 h-4 mr-2 text-indigo-500" />
                  Cross-Project Deps
                </h3>
                <div className="space-y-4">
                  {prog.crossProjectDeps.map((dep, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-900 dark:text-white">{dep.from}</span>
                        <div className="h-px bg-slate-300 dark:bg-slate-700 flex-1 mx-2 relative">
                          <div className="absolute inset-y-0 right-0 -mt-1">
                            <div className="w-2 h-2 border-t border-r border-slate-300 dark:border-slate-700 transform rotate-45" />
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-900 dark:text-white">{dep.to}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                        <span className="text-slate-500">{dep.type}</span>
                        <span className="text-rose-600">{dep.status}</span>
                      </div>
                    </div>
                  ))}
                  {prog.crossProjectDeps.length === 0 && (
                    <p className="text-xs text-slate-500 italic">No critical cross-project dependencies identified.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
