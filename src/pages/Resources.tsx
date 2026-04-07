import React, { useState, useEffect } from 'react';
import { getAppData, saveAppData } from '../data/store';
import { AppData, Resource } from '../types';
import { Search, Filter, Plus, MoreVertical, MapPin, Briefcase, X, AlertCircle } from 'lucide-react';
import { cn, generateId } from '../lib/utils';

export default function Resources() {
  const [data, setData] = useState<AppData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [newResource, setNewResource] = useState<Partial<Resource>>({
    name: '',
    role: '',
    team: '',
    location: '',
    skills: [],
    availabilityStatus: 'Available',
    weeklyCapacityHours: 40,
  });
  const [skillsInput, setSkillsInput] = useState('');

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const teams = ['All', ...Array.from(new Set(data.resources.map(r => r.team)))];
  const roles = ['All', ...Array.from(new Set(data.resources.map(r => r.role)))];

  const filteredResources = data.resources.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         r.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         r.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         r.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTeam = teamFilter === 'All' || r.team === teamFilter;
    const matchesRole = roleFilter === 'All' || r.role === roleFilter;
    return matchesSearch && matchesTeam && matchesRole;
  });

  const getResourceStats = (resourceId: string) => {
    const assignedItems = data.workItems.filter(w => w.assigneeId === resourceId && w.status !== 'Done');
    const totalAssignedHours = assignedItems.reduce((acc, item) => acc + (item.estimateHours || 0), 0);
    const projects = Array.from(new Set(assignedItems.map(w => w.projectId)));
    return { totalAssignedHours, projectsCount: projects.length, assignedItems };
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.name || !newResource.role) return;

    const resource: Resource = {
      ...newResource,
      id: generateId(),
      skills: skillsInput.split(',').map(s => s.trim()).filter(s => s),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Resource;

    const newData = {
      ...data,
      resources: [...data.resources, resource],
    };

    saveAppData(newData);
    setData(newData);
    setIsModalOpen(false);
    setNewResource({
      name: '',
      role: '',
      team: '',
      location: '',
      skills: [],
      availabilityStatus: 'Available',
      weeklyCapacityHours: 40,
    });
    setSkillsInput('');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Resources</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your team members, roles, and skills.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Resource
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md leading-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Search by name, role, skill, or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {teams.map(team => <option key={team} value={team}>{team === 'All' ? 'All Teams' : team}</option>)}
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {roles.map(role => <option key={role} value={role}>{role === 'All' ? 'All Roles' : role}</option>)}
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredResources.map((resource) => {
          const stats = getResourceStats(resource.id);
          const monthlyCapacity = resource.weeklyCapacityHours * 4.33;
          const util = monthlyCapacity > 0 ? Math.round((stats.totalAssignedHours / monthlyCapacity) * 100) : 0;
          const isOverAllocated = util > 100;

          return (
            <div 
              key={resource.id} 
              onClick={() => setSelectedResource(resource)}
              className={cn(
                "bg-white dark:bg-slate-950 rounded-xl border shadow-sm overflow-hidden hover:shadow-md transition-all cursor-pointer group",
                isOverAllocated ? "border-rose-300 dark:border-rose-900/50" : "border-slate-200 dark:border-slate-800"
              )}
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                      {resource.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{resource.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{resource.role}</p>
                    </div>
                  </div>
                  <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                    <Briefcase className="w-4 h-4 mr-2 text-slate-400" />
                    {resource.team}
                  </div>
                  <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                    <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                    {resource.location}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Utilisation</span>
                    <span className={cn("font-medium", isOverAllocated ? "text-rose-600" : "text-slate-700 dark:text-slate-300")}>{util}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className={cn("h-1.5 rounded-full transition-all", isOverAllocated ? "bg-rose-500" : util > 80 ? "bg-amber-500" : "bg-blue-500")}
                      style={{ width: `${Math.min(util, 100)}%` }}
                    />
                  </div>
                  {isOverAllocated && (
                    <p className="text-[10px] text-rose-600 mt-1 font-medium flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Over-allocated by {stats.totalAssignedHours - Math.round(monthlyCapacity)}h
                    </p>
                  )}
                </div>

                <div className="mt-6">
                  <div className="flex flex-wrap gap-2">
                    {resource.skills.slice(0, 3).map(skill => (
                      <span key={skill} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                        {skill}
                      </span>
                    ))}
                    {resource.skills.length > 3 && (
                      <span className="text-[10px] text-slate-400">+{resource.skills.length - 3} more</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className={cn(
                  "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                  resource.availabilityStatus === 'Available' ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" :
                  resource.availabilityStatus === 'Partial' ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" :
                  "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400"
                )}>
                  {resource.availabilityStatus}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stats.projectsCount} Projects
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resource Detail Panel */}
      {selectedResource && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white dark:bg-slate-950 shadow-2xl border-l border-slate-200 dark:border-slate-800 z-50 transform transition-transform duration-300 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Resource Profile</h2>
            <button onClick={() => setSelectedResource(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 flex-1 overflow-y-auto space-y-8">
            <div className="flex flex-col items-center text-center">
              <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-3xl shadow-md mb-4">
                {selectedResource.name.charAt(0)}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedResource.name}</h3>
              <p className="text-slate-500 dark:text-slate-400">{selectedResource.role}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Team</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedResource.team}</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Location</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedResource.location}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Project Allocations</h4>
              <div className="space-y-3">
                {(() => {
                  const stats = getResourceStats(selectedResource.id);
                  const projects = Array.from(new Set(stats.assignedItems.map(i => i.projectId)));
                  
                  return projects.map(prjId => {
                    const prj = data.projects.find(p => p.id === prjId);
                    const prjItems = stats.assignedItems.filter(i => i.projectId === prjId);
                    const prjHours = prjItems.reduce((acc, i) => acc + (i.estimateHours || 0), 0);
                    
                    return (
                      <div key={prjId} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{prj?.name || prjId}</p>
                          <p className="text-xs text-slate-500">{prjItems.length} tasks assigned</p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{prjHours}h</p>
                          <p className="text-[10px] text-slate-400 uppercase">Total</p>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Skills & Expertise</h4>
              <div className="flex flex-wrap gap-2">
                {selectedResource.skills.map(skill => (
                  <span key={skill} className="px-3 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 rounded-full text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Resource Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Add New Resource</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-500 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateResource} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
                  <input
                    type="text"
                    required
                    value={newResource.name}
                    onChange={e => setNewResource({...newResource, name: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Role</label>
                  <input
                    type="text"
                    required
                    value={newResource.role}
                    onChange={e => setNewResource({...newResource, role: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Team</label>
                  <input
                    type="text"
                    value={newResource.team}
                    onChange={e => setNewResource({...newResource, team: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Location</label>
                  <input
                    type="text"
                    value={newResource.location}
                    onChange={e => setNewResource({...newResource, location: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Skills (comma separated)</label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={e => setSkillsInput(e.target.value)}
                  placeholder="e.g. React, Node.js, Agile"
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Availability</label>
                  <select
                    value={newResource.availabilityStatus}
                    onChange={e => setNewResource({...newResource, availabilityStatus: e.target.value as any})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Partial">Partial</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Weekly Capacity (Hours)</label>
                  <input
                    type="number"
                    value={newResource.weeklyCapacityHours}
                    onChange={e => setNewResource({...newResource, weeklyCapacityHours: Number(e.target.value)})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Add Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
