import React, { useState, useEffect } from 'react';
import { getAppData } from '../data/store';
import { AppData } from '../types';
import { 
  FolderKanban, 
  AlertTriangle, 
  Clock, 
  Users, 
  TrendingUp,
  Activity,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '../lib/utils';

export default function Home() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const activeProjects = data.projects.filter(p => p.status === 'In Delivery');
  const atRiskProjects = data.projects.filter(p => p.health === 'Red' || p.health === 'Amber');
  const openRaid = data.raidItems.filter(r => r.status === 'Open' || r.status === 'In Progress');
  
  const healthData = [
    { name: 'Green', value: data.projects.filter(p => p.health === 'Green').length, color: '#10b981' },
    { name: 'Amber', value: data.projects.filter(p => p.health === 'Amber').length, color: '#f59e0b' },
    { name: 'Red', value: data.projects.filter(p => p.health === 'Red').length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Portfolio Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time performance across all active initiatives.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link 
            to="/reports" 
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
          >
            Detailed Reports
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Projects', value: activeProjects.length, icon: FolderKanban, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Projects At Risk', value: atRiskProjects.length, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Open RAID Items', value: openRaid.length, icon: Activity, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
          { label: 'Team Resources', value: data.resources.length, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{stat.value}</p>
              </div>
              <div className={cn("p-3 rounded-xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Key Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Priority Projects</h2>
            <Link to="/projects" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">View all projects</Link>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/50">
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Project</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Health</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {data.projects.slice(0, 5).map((project) => (
                    <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/projects/${project.id}`} className="block">
                          <div className="font-bold text-slate-900 dark:text-white">{project.name}</div>
                          <div className="text-xs text-slate-500">{project.code}</div>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold",
                          project.health === 'Green' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                          project.health === 'Amber' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' : 
                          'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                        )}>
                          {project.health}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden min-w-[60px]">
                            <div 
                              className={cn(
                                "h-full transition-all duration-500",
                                project.health === 'Red' ? 'bg-rose-500' : project.health === 'Amber' ? 'bg-amber-500' : 'bg-emerald-500'
                              )}
                              style={{ width: `${project.percentComplete}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{project.percentComplete}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                        {project.lifecycleStage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Health Distribution & Top Risks */}
        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-6 uppercase tracking-wider">Health Distribution</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {healthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4">
              {healthData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold text-slate-500">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-6 uppercase tracking-wider">Critical RAID Items</h2>
            <div className="space-y-4">
              {data.raidItems.filter(r => r.severity === 'Critical' || r.severity === 'High').slice(0, 4).map(raid => {
                const project = data.projects.find(p => p.id === raid.projectId);
                return (
                  <div key={raid.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                    <AlertTriangle className={cn("w-5 h-5 shrink-0 mt-0.5", raid.severity === 'Critical' ? 'text-rose-500' : 'text-amber-500')} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{raid.title}</p>
                      <p className="text-xs text-slate-500 mt-1 truncate">{project?.name}</p>
                    </div>
                  </div>
                );
              })}
              {data.raidItems.filter(r => r.severity === 'Critical' || r.severity === 'High').length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500">No critical items found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
