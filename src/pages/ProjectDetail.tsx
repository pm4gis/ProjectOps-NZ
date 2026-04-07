import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAppData, saveAppData } from '../data/store';
import { AppData, Project, RaidItem } from '../types';
import KanbanBoard from '../components/KanbanBoard';
import BacklogView from '../components/BacklogView';
import SprintsView from '../components/SprintsView';
import { 
  ArrowLeft, 
  MoreVertical, 
  Calendar, 
  Users, 
  Target, 
  AlertTriangle,
  LayoutDashboard,
  KanbanSquare,
  ListTodo,
  IterationCcw,
  FileText,
  Activity,
  DollarSign,
  Link as LinkIcon,
  BarChart2
} from 'lucide-react';
import { cn } from '../lib/utils';

const tabs = [
  { id: 'overview', name: 'Overview', icon: LayoutDashboard },
  { id: 'schedule', name: 'Schedule', icon: Calendar },
  { id: 'board', name: 'Board', icon: KanbanSquare },
  { id: 'backlog', name: 'Backlog', icon: ListTodo },
  { id: 'sprints', name: 'Sprints', icon: IterationCcw },
  { id: 'raid', name: 'RAID', icon: AlertTriangle },
  { id: 'resources', name: 'Resources', icon: Users },
];

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AppData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const project = data.projects.find(p => p.id === id);

  if (!project) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Project not found</h2>
        <Link to="/projects" className="text-blue-600 hover:underline mt-4 inline-block">Return to Projects</Link>
      </div>
    );
  }

  const handleUpdateProject = (updatedProject: Project) => {
    const newData = { ...data };
    const index = newData.projects.findIndex(p => p.id === updatedProject.id);
    if (index > -1) {
      newData.projects[index] = updatedProject;
      setData(newData);
      saveAppData(newData);
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Project Header */}
      <div className="bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex-shrink-0 sticky top-0 z-20">
        <div className="px-6 py-4">
          <div className="flex items-center space-x-4 mb-4">
            <Link to="/projects" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex-1 min-w-0 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white truncate">{project.name}</h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                  {project.code}
                </span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  ${project.health === 'Green' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                    project.health === 'Amber' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' : 
                    'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                  {project.health}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex overflow-x-auto hide-scrollbar border-b border-slate-200 dark:border-slate-800">
            <nav className="flex space-x-8" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors",
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-700"
                  )}
                >
                  <tab.icon className={cn(
                    "w-4 h-4",
                    activeTab === tab.id ? "text-blue-500 dark:text-blue-400" : "text-slate-400 dark:text-slate-500"
                  )} />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900 p-6">
        <div className="max-w-7xl mx-auto h-full">
          {activeTab === 'overview' && <ProjectOverview project={project} data={data} onUpdate={handleUpdateProject} />}
          {activeTab === 'board' && <KanbanBoard project={project} data={data} setData={setData} />}
          {activeTab === 'schedule' && <ScheduleView project={project} data={data} />}
          {activeTab === 'backlog' && <BacklogView project={project} data={data} setData={setData} />}
          {activeTab === 'sprints' && <SprintsView project={project} data={data} setData={setData} />}
          {activeTab === 'raid' && <RaidLog project={project} data={data} setData={setData} />}
          {activeTab === 'resources' && <ProjectResources project={project} data={data} />}
        </div>
      </div>
    </div>
  );
}

function ProjectResources({ project, data }: { project: Project, data: AppData }) {
  // Find all unique assignees for this project's work items
  const projectWorkItems = data.workItems.filter(w => w.projectId === project.id);
  const assigneeIds = Array.from(new Set(projectWorkItems.map(w => w.assigneeId).filter(Boolean)));
  
  const resources = data.resources.filter(r => assigneeIds.includes(r.id));

  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Project Team</h3>
      </div>
      <div className="p-6">
        {resources.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No resources currently assigned to work items in this project.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map(resource => {
              const assignedItems = projectWorkItems.filter(w => w.assigneeId === resource.id);
              const totalPoints = assignedItems.reduce((sum, item) => sum + (item.storyPoints || 0), 0);
              
              return (
                <div key={resource.id} className="flex items-start space-x-4 p-4 border border-slate-200 dark:border-slate-800 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {resource.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-slate-900 dark:text-white">{resource.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{resource.role}</p>
                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-medium">{assignedItems.length}</span> active items
                      <span className="mx-2">&bull;</span>
                      <span className="font-medium">{totalPoints}</span> story points
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
function ScheduleView({ project, data }: { project: Project, data: AppData }) {
  const workItems = data.workItems.filter(w => w.projectId === project.id && w.startDate && w.dueDate);
  
  if (workItems.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
        <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No schedule data</h3>
        <p className="text-slate-500 mt-2">Add start and due dates to work items to see them on the schedule.</p>
      </div>
    );
  }

  // Very basic Gantt-like view
  // Find min start date and max due date
  const minDate = new Date(Math.min(...workItems.map(w => new Date(w.startDate!).getTime())));
  const maxDate = new Date(Math.max(...workItems.map(w => new Date(w.dueDate!).getTime())));
  const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 3600 * 24)) || 1;
  const today = new Date();

  // Summary metrics
  const overdueItems = workItems.filter(w => w.status !== 'Done' && new Date(w.dueDate!) < today);
  const upcomingMilestones = workItems.filter(w => w.type === 'Milestone' && w.status !== 'Done');

  return (
    <div className="space-y-6">
      {/* Summary Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Scheduled Items</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{workItems.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Overdue</span>
          <span className={cn("text-2xl font-bold mt-1", overdueItems.length > 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white")}>
            {overdueItems.length}
          </span>
        </div>
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Milestones</span>
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {upcomingMilestones.length}
          </span>
        </div>
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Timeline</span>
          <span className="text-sm font-medium text-slate-900 dark:text-white mt-1 truncate">
            {minDate.toLocaleDateString()} - {maxDate.toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Project Schedule</h3>
          <div className="flex space-x-2">
            <button className="px-3 py-1 text-xs font-medium rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">Week</button>
            <button className="px-3 py-1 text-xs font-medium rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Month</button>
            <button className="px-3 py-1 text-xs font-medium rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">Quarter</button>
          </div>
        </div>
        <div className="p-6 overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="flex border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
              <div className="w-1/3 font-medium text-slate-500 dark:text-slate-400 text-sm">Item</div>
              <div className="w-2/3 relative">
                <div className="absolute left-0 text-xs text-slate-400">{minDate.toLocaleDateString()}</div>
                <div className="absolute right-0 text-xs text-slate-400">{maxDate.toLocaleDateString()}</div>
              </div>
            </div>
            <div className="space-y-4">
              {workItems.sort((a, b) => new Date(a.startDate!).getTime() - new Date(b.startDate!).getTime()).map(item => {
                const start = new Date(item.startDate!);
                const end = new Date(item.dueDate!);
                const leftPercent = Math.max(0, (start.getTime() - minDate.getTime()) / (1000 * 3600 * 24) / totalDays * 100);
                const widthPercent = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 3600 * 24) / totalDays * 100);
                const isOverdue = item.status !== 'Done' && end < today;
                
                return (
                  <div key={item.id} className="flex items-center group">
                    <div className="w-1/3 pr-4 flex items-center justify-between">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-white flex items-center">
                        {item.type === 'Milestone' && <Target className="w-3.5 h-3.5 mr-1.5 text-blue-500" />}
                        <span className={cn(isOverdue && "text-rose-600 dark:text-rose-400")}>{item.title}</span>
                      </div>
                      <span className="text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        {start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div className="w-2/3 relative h-6 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "absolute top-0 bottom-0 rounded-full flex items-center justify-center text-[10px] text-white font-medium",
                          item.type === 'Milestone' ? 'bg-blue-600 w-4 h-4 top-1 -ml-2 !rounded-sm rotate-45' :
                          item.status === 'Done' ? 'bg-emerald-500' : 
                          isOverdue ? 'bg-rose-500' :
                          item.status === 'In Progress' ? 'bg-blue-500' : 'bg-slate-400'
                        )}
                        style={{ 
                          left: item.type === 'Milestone' ? `calc(${leftPercent}% - 8px)` : `${leftPercent}%`, 
                          width: item.type === 'Milestone' ? '16px' : `${widthPercent}%` 
                        }}
                      >
                        {item.type !== 'Milestone' && widthPercent > 10 && (
                          <span className="truncate px-2">{item.status}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RaidLog({ project, data, setData }: { project: Project, data: AppData, setData: (data: AppData) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState<Partial<RaidItem>>({
    type: 'Risk',
    title: '',
    description: '',
    severity: 'Medium',
    impact: 'Medium',
    likelihood: 'Medium',
    owner: '',
    status: 'Open',
  });

  const raidItems = data.raidItems.filter(r => r.projectId === project.id);

  const handleAdd = () => {
    if (!newItem.title) return;
    
    const item: RaidItem = {
      id: `RAID-${Math.floor(Math.random() * 10000)}`,
      projectId: project.id,
      type: newItem.type as any,
      title: newItem.title || '',
      description: newItem.description || '',
      severity: newItem.severity as any,
      impact: newItem.impact as any,
      likelihood: newItem.likelihood as any,
      owner: newItem.owner || '',
      status: newItem.status as any,
      relatedItemIds: []
    };

    const newData = {
      ...data,
      raidItems: [...data.raidItems, item]
    };
    
    setData(newData);
    saveAppData(newData);
    setIsModalOpen(false);
    setNewItem({
      type: 'Risk',
      title: '',
      description: '',
      severity: 'Medium',
      impact: 'Medium',
      likelihood: 'Medium',
      owner: '',
      status: 'Open',
    });
  };

  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">RAID Log</h3>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
        >
          Add Item
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-6 py-3 font-medium">Type</th>
              <th className="px-6 py-3 font-medium">Title</th>
              <th className="px-6 py-3 font-medium">Severity</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {raidItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No RAID items logged for this project.
                </td>
              </tr>
            ) : (
              raidItems.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                  <td className="px-6 py-4">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                      item.type === 'Risk' ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400' :
                      item.type === 'Issue' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                      item.type === 'Action' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                    )}>
                      {item.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{item.title}</td>
                  <td className="px-6 py-4">{item.severity}</td>
                  <td className="px-6 py-4">{item.status}</td>
                  <td className="px-6 py-4">{item.owner}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">New RAID Item</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
                <select 
                  value={newItem.type}
                  onChange={e => setNewItem({...newItem, type: e.target.value as any})}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="Risk">Risk</option>
                  <option value="Issue">Issue</option>
                  <option value="Action">Action</option>
                  <option value="Decision">Decision</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                <input 
                  type="text" 
                  value={newItem.title}
                  onChange={e => setNewItem({...newItem, title: e.target.value})}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  placeholder="Item title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Severity</label>
                <select 
                  value={newItem.severity}
                  onChange={e => setNewItem({...newItem, severity: e.target.value as any})}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Owner</label>
                <input 
                  type="text" 
                  value={newItem.owner}
                  onChange={e => setNewItem({...newItem, owner: e.target.value})}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  placeholder="Owner name"
                />
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end space-x-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button 
                onClick={handleAdd}
                disabled={!newItem.title}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectOverview({ project, data, onUpdate }: { project: Project, data: AppData, onUpdate: (p: Project) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProject, setEditedProject] = useState<Project>(project);

  // Sync state if project prop changes
  useEffect(() => {
    setEditedProject(project);
  }, [project]);

  const handleSave = () => {
    onUpdate(editedProject);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProject(project);
    setIsEditing(false);
  };

  const handleObjectiveChange = (index: number, value: string) => {
    const newObjectives = [...editedProject.objectives];
    newObjectives[index] = value;
    setEditedProject({ ...editedProject, objectives: newObjectives });
  };

  const addObjective = () => {
    setEditedProject({ ...editedProject, objectives: [...editedProject.objectives, ''] });
  };

  const removeObjective = (index: number) => {
    const newObjectives = [...editedProject.objectives];
    newObjectives.splice(index, 1);
    setEditedProject({ ...editedProject, objectives: newObjectives });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end mb-4">
        {isEditing ? (
          <div className="space-x-3">
            <button onClick={handleCancel} className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">Save Changes</button>
          </div>
        ) : (
          <button onClick={() => setIsEditing(true)} className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Edit Project</button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Description</h3>
            {isEditing ? (
              <div className="space-y-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Project Name</label>
                  <input
                    type="text"
                    value={editedProject.name}
                    onChange={e => setEditedProject({ ...editedProject, name: e.target.value })}
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Code</label>
                    <input
                      type="text"
                      value={editedProject.code}
                      onChange={e => setEditedProject({ ...editedProject, code: e.target.value })}
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                    <select
                      value={editedProject.status}
                      onChange={e => setEditedProject({ ...editedProject, status: e.target.value as any })}
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value="Pipeline">Pipeline</option>
                      <option value="In Delivery">In Delivery</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Health</label>
                    <select
                      value={editedProject.health}
                      onChange={e => setEditedProject({ ...editedProject, health: e.target.value as any })}
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value="Green">Green</option>
                      <option value="Amber">Amber</option>
                      <option value="Red">Red</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                  <textarea
                    value={editedProject.description}
                    onChange={e => setEditedProject({ ...editedProject, description: e.target.value })}
                    className="w-full p-3 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    rows={4}
                  />
                </div>
              </div>
            ) : (
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{project.description}</p>
            )}
          </div>
          
          <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Objectives</h3>
            {isEditing ? (
              <div className="space-y-3">
                {editedProject.objectives.map((obj, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={obj}
                      onChange={e => handleObjectiveChange(i, e.target.value)}
                      className="flex-1 p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                    />
                    <button onClick={() => removeObjective(i)} className="text-rose-500 hover:text-rose-700 text-sm font-medium px-2">Remove</button>
                  </div>
                ))}
                <button onClick={addObjective} className="text-blue-600 hover:text-blue-800 text-sm font-medium">+ Add Objective</button>
              </div>
            ) : (
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {project.objectives.map((obj, i) => <li key={i}>{obj}</li>)}
              </ul>
            )}
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">Key Details</h3>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Project Manager</dt>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProject.projectManager}
                    onChange={e => setEditedProject({ ...editedProject, projectManager: e.target.value })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">{project.projectManager}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Sponsor</dt>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProject.sponsor}
                    onChange={e => setEditedProject({ ...editedProject, sponsor: e.target.value })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">{project.sponsor}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Methodology</dt>
                {isEditing ? (
                  <select
                    value={editedProject.methodology}
                    onChange={e => setEditedProject({ ...editedProject, methodology: e.target.value as any })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="Waterfall">Waterfall</option>
                    <option value="Agile Scrum">Agile Scrum</option>
                    <option value="Kanban">Kanban</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">{project.methodology}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Planned Start</dt>
                {isEditing ? (
                  <input
                    type="date"
                    value={editedProject.plannedStart}
                    onChange={e => setEditedProject({ ...editedProject, plannedStart: e.target.value })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">{project.plannedStart}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Planned Finish</dt>
                {isEditing ? (
                  <input
                    type="date"
                    value={editedProject.plannedFinish}
                    onChange={e => setEditedProject({ ...editedProject, plannedFinish: e.target.value })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">{project.plannedFinish}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Budget Baseline</dt>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedProject.budgetBaseline || 0}
                    onChange={e => setEditedProject({ ...editedProject, budgetBaseline: Number(e.target.value) })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">${(project.budgetBaseline || 0).toLocaleString()}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Budget Forecast</dt>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedProject.budgetForecast || 0}
                    onChange={e => setEditedProject({ ...editedProject, budgetForecast: Number(e.target.value) })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">${(project.budgetForecast || 0).toLocaleString()}</dd>
                )}
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Actual Cost</dt>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedProject.actualCost || 0}
                    onChange={e => setEditedProject({ ...editedProject, actualCost: Number(e.target.value) })}
                    className="mt-1 w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                ) : (
                  <dd className="font-medium text-slate-900 dark:text-white mt-1">${(project.actualCost || 0).toLocaleString()}</dd>
                )}
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
