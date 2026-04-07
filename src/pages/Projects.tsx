import React, { useState, useEffect } from 'react';
import { getAppData, saveAppData } from '../data/store';
import { AppData, Project } from '../types';
import { Link } from 'react-router-dom';
import { 
  Search, Filter, Plus, MoreVertical, X, 
  CheckSquare, Square, Trash2, Archive, 
  Copy, ChevronDown, AlertCircle, Calendar,
  Target, Users, DollarSign, Info
} from 'lucide-react';
import { generateId, cn, formatCurrency } from '../lib/utils';

export default function Projects() {
  const [data, setData] = useState<AppData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [healthFilter, setHealthFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [newProject, setNewProject] = useState<Partial<Project>>({
    name: '',
    code: '',
    description: '',
    status: 'Planning',
    health: 'Green',
    methodology: 'Agile Scrum',
    budgetBaseline: 0,
    budgetForecast: 0,
    actualCost: 0,
    plannedStart: new Date().toISOString().split('T')[0],
    plannedFinish: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString().split('T')[0],
    priority: 'Medium',
    lifecycleStage: 'Initiation'
  });

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const filteredProjects = data.projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesHealth = healthFilter === 'All' || p.health === healthFilter;
    return matchesSearch && matchesStatus && matchesHealth;
  });

  const handleSelectAll = () => {
    if (selectedProjects.length === filteredProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(filteredProjects.map(p => p.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedProjects(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (!confirm(`Are you sure you want to delete ${selectedProjects.length} projects?`)) return;
    
    const newData = {
      ...data,
      projects: data.projects.filter(p => !selectedProjects.includes(p.id))
    };
    saveAppData(newData);
    setData(newData);
    setSelectedProjects([]);
  };

  const handleBulkArchive = () => {
    const newData = {
      ...data,
      projects: data.projects.map(p => 
        selectedProjects.includes(p.id) ? { ...p, status: 'On Hold' as const } : p
      )
    };
    saveAppData(newData);
    setData(newData);
    setSelectedProjects([]);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name || !newProject.code) return;

    const project: Project = {
      ...newProject,
      id: generateId(),
      projectManager: data.resources[0]?.name || '',
      sponsor: data.resources[1]?.name || '',
      objectives: [],
      outcomes: [],
      scopeSummary: '',
      percentComplete: 0,
      updatedAt: new Date().toISOString(),
    } as Project;

    const newData = {
      ...data,
      projects: [...data.projects, project],
    };

    saveAppData(newData);
    setData(newData);
    setIsModalOpen(false);
    setNewProject({
      name: '',
      code: '',
      description: '',
      status: 'Planning',
      health: 'Green',
      methodology: 'Agile Scrum',
      budgetBaseline: 0,
      budgetForecast: 0,
      actualCost: 0,
      plannedStart: new Date().toISOString().split('T')[0],
      plannedFinish: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString().split('T')[0],
      priority: 'Medium',
      lifecycleStage: 'Initiation'
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track all active and planned projects.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </button>
        </div>
      </div>

      {/* Summary Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: data.projects.length, color: 'text-slate-900 dark:text-white' },
          { label: 'In Delivery', value: data.projects.filter(p => p.status === 'In Delivery').length, color: 'text-blue-600 dark:text-blue-400' },
          { label: 'At Risk', value: data.projects.filter(p => p.health === 'Red').length, color: 'text-rose-600 dark:text-rose-400' },
          { label: 'Completed', value: data.projects.filter(p => p.status === 'Completed').length, color: 'text-emerald-600 dark:text-emerald-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</span>
            <div className={cn("text-2xl font-bold mt-1", stat.color)}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Filters and Bulk Actions */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="All">All Statuses</option>
              {['Draft', 'Planning', 'In Delivery', 'On Hold', 'Completed', 'Cancelled'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={healthFilter}
              onChange={(e) => setHealthFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="All">All Health</option>
              {['Green', 'Amber', 'Red'].map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedProjects.length > 0 && (
          <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-xl border border-indigo-100 dark:border-indigo-900/30 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {selectedProjects.length} projects selected
              </span>
              <div className="h-4 w-px bg-indigo-200 dark:bg-indigo-800" />
              <button 
                onClick={handleBulkArchive}
                className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
              >
                <Archive className="w-4 h-4" />
                Archive
              </button>
              <button 
                onClick={handleBulkDelete}
                className="flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
            <button 
              onClick={() => setSelectedProjects([])}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Deselect All
            </button>
          </div>
        )}
      </div>

      {/* Projects Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left">
                  <button onClick={handleSelectAll} className="text-slate-400 hover:text-indigo-500 transition-colors">
                    {selectedProjects.length === filteredProjects.length && filteredProjects.length > 0 
                      ? <CheckSquare className="w-5 h-5 text-indigo-600" /> 
                      : <Square className="w-5 h-5" />}
                  </button>
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Project</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Health</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Methodology</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</th>
                <th scope="col" className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredProjects.map((project) => (
                <tr key={project.id} className={cn(
                  "hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors",
                  selectedProjects.includes(project.id) && "bg-indigo-50/30 dark:bg-indigo-900/10"
                )}>
                  <td className="px-6 py-4">
                    <button onClick={() => toggleSelect(project.id)} className="text-slate-400 hover:text-indigo-500 transition-colors">
                      {selectedProjects.includes(project.id) 
                        ? <CheckSquare className="w-5 h-5 text-indigo-600" /> 
                        : <Square className="w-5 h-5" />}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <Link to={`/projects/${project.id}`} className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                        {project.name}
                      </Link>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{project.code}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      {project.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border",
                      project.health === 'Green' ? "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-900/30 dark:text-emerald-400" :
                      project.health === 'Amber' ? "bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-400" :
                      "bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-900/20 dark:border-rose-900/30 dark:text-rose-400"
                    )}>
                      <div className={cn("w-1.5 h-1.5 rounded-full mr-2", 
                        project.health === 'Green' ? "bg-emerald-500" : 
                        project.health === 'Amber' ? "bg-amber-500" : "bg-rose-500"
                      )} />
                      {project.health}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                    {project.methodology}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-200 dark:border-slate-700">
                        <div 
                          className={cn("h-full transition-all duration-500", 
                            project.health === 'Red' ? 'bg-rose-500' : project.health === 'Amber' ? 'bg-amber-500' : 'bg-emerald-500'
                          )} 
                          style={{ width: `${project.percentComplete}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{project.percentComplete}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProjects.length === 0 && (
            <div className="p-12 text-center">
              <div className="inline-flex p-4 bg-slate-50 dark:bg-slate-900 rounded-full mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No projects found</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1">Try adjusting your filters or search query to find what you're looking for.</p>
            </div>
          )}
        </div>
      </div>

      {/* New Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                  <Plus className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create New Project</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Initialize a new project within your portfolio.</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateProject} className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Info className="w-3.5 h-3.5" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Project Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cloud Migration Phase 2"
                      value={newProject.name}
                      onChange={e => setNewProject({...newProject, name: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Project Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. PRJ-101"
                      value={newProject.code}
                      onChange={e => setNewProject({...newProject, code: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe the project scope and objectives..."
                    value={newProject.description}
                    onChange={e => setNewProject({...newProject, description: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  />
                </div>
              </div>

              {/* Methodology & Status */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Target className="w-3.5 h-3.5" />
                  Methodology & Lifecycle
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Methodology</label>
                    <select
                      value={newProject.methodology}
                      onChange={e => setNewProject({...newProject, methodology: e.target.value as any})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="Agile Scrum">Agile Scrum</option>
                      <option value="Waterfall">Waterfall</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Kanban">Kanban</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Status</label>
                    <select
                      value={newProject.status}
                      onChange={e => setNewProject({...newProject, status: e.target.value as any})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Delivery">In Delivery</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Priority</label>
                    <select
                      value={newProject.priority}
                      onChange={e => setNewProject({...newProject, priority: e.target.value as any})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Timeline & Budget */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Timeline & Budget
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Planned Start
                    </label>
                    <input
                      type="date"
                      value={newProject.plannedStart}
                      onChange={e => setNewProject({...newProject, plannedStart: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Planned Finish
                    </label>
                    <input
                      type="date"
                      value={newProject.plannedFinish}
                      onChange={e => setNewProject({...newProject, plannedFinish: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                      Baseline Budget
                    </label>
                    <input
                      type="number"
                      value={newProject.budgetBaseline}
                      onChange={e => setNewProject({...newProject, budgetBaseline: Number(e.target.value)})}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Users className="text-slate-400 w-3.5 h-3.5" />
                      Project Manager
                    </label>
                    <select
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      {data.resources.map(r => (
                        <option key={r.id} value={r.name}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
