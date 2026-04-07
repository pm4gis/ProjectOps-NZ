import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart, Scatter
} from 'recharts';
import { 
  TrendingUp, AlertCircle, CheckCircle2, Clock, DollarSign, 
  Filter, Download, Printer, FileText, LayoutDashboard, 
  Briefcase, Users, Target, ChevronDown, Search,
  AlertTriangle, ShieldAlert, Zap, Calendar,
  ArrowUpRight, ArrowDownRight, Minus
} from 'lucide-react';
import { getAppData } from '../data/store';
import { cn, formatCurrency } from '../lib/utils';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export default function Reports() {
  const data = getAppData();
  const [reportType, setReportType] = useState<'executive' | 'portfolio' | 'programme' | 'project' | 'raid'>('executive');
  const [filterPortfolio, setFilterPortfolio] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProgrammeId, setSelectedProgrammeId] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    return data.projects.filter(p => {
      const matchesPortfolio = filterPortfolio === 'All' || p.portfolioId === filterPortfolio;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.projectManager.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesPortfolio && matchesSearch;
    });
  }, [data.projects, filterPortfolio, searchQuery]);

  const stats = useMemo(() => {
    const totalBaseline = filteredProjects.reduce((sum, p) => sum + (p.budgetBaseline || 0), 0);
    const totalForecast = filteredProjects.reduce((sum, p) => sum + (p.budgetForecast || 0), 0);
    const totalActual = filteredProjects.reduce((sum, p) => sum + (p.actualCost || 0), 0);
    const variance = totalBaseline - totalForecast;
    
    const healthCounts = {
      Green: filteredProjects.filter(p => p.health === 'Green').length,
      Amber: filteredProjects.filter(p => p.health === 'Amber').length,
      Red: filteredProjects.filter(p => p.health === 'Red').length,
    };

    const statusCounts = filteredProjects.reduce((acc: any, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    const projectIds = filteredProjects.map(p => p.id);
    const filteredRaid = data.raidItems.filter(r => projectIds.includes(r.projectId));

    const totalRisks = filteredRaid.filter(r => r.type === 'Risk').length;
    const totalIssues = filteredRaid.filter(r => r.type === 'Issue').length;
    const totalActions = filteredRaid.filter(r => r.type === 'Action').length;
    const totalDecisions = filteredRaid.filter(r => r.type === 'Decision').length;

    return { 
      totalBaseline, totalForecast, totalActual, variance, 
      healthCounts, statusCounts,
      totalRisks, totalIssues, totalActions, totalDecisions
    };
  }, [filteredProjects]);

  const healthData = [
    { name: 'Green', value: stats.healthCounts.Green, color: '#10b981' },
    { name: 'Amber', value: stats.healthCounts.Amber, color: '#f59e0b' },
    { name: 'Red', value: stats.healthCounts.Red, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const statusData = Object.entries(stats.statusCounts).map(([name, value]) => ({ name, value }));

  const budgetData = filteredProjects.map(p => ({
    name: p.code,
    baseline: p.budgetBaseline,
    forecast: p.budgetForecast,
    actual: p.actualCost
  })).slice(0, 10);

  const handlePrint = () => {
    window.print();
  };

  const renderProgrammeReport = () => {
    const programme = data.programmes.find(p => p.id === selectedProgrammeId);
    if (!programme && data.programmes.length > 0 && !selectedProgrammeId) {
      setSelectedProgrammeId(data.programmes[0].id);
    }
    
    if (!programme) return (
      <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700">
        <p className="text-slate-500">No programmes found.</p>
      </div>
    );

    const pProjects = data.projects.filter(p => p.programmeId === programme.id);
    const totalBudget = pProjects.reduce((sum, p) => sum + (p.budgetBaseline || 0), 0);
    const totalForecast = pProjects.reduce((sum, p) => sum + (p.budgetForecast || 0), 0);
    const totalActual = pProjects.reduce((sum, p) => sum + (p.actualCost || 0), 0);
    const avgProgress = pProjects.length > 0 
      ? Math.round(pProjects.reduce((sum, p) => sum + (p.percentComplete || 0), 0) / pProjects.length)
      : 0;

    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{programme.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{programme.description}</p>
          </div>
          <select 
            value={selectedProgrammeId || ''} 
            onChange={(e) => setSelectedProgrammeId(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            {data.programmes.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Projects</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{pProjects.length}</div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Progress</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{avgProgress}%</div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Budget</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{formatCurrency(totalBudget)}</div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Variance</span>
            <div className={cn("text-2xl font-bold mt-1", totalBudget - totalForecast < 0 ? "text-rose-500" : "text-emerald-500")}>
              {formatCurrency(totalBudget - totalForecast)}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Programme Projects</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Project</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Health</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Budget</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Actual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {pProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{p.name}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                        p.health === 'Green' ? 'bg-emerald-100 text-emerald-800' : p.health === 'Amber' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      )}>
                        {p.health}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500" style={{ width: `${p.percentComplete}%` }} />
                        </div>
                        <span className="text-xs font-bold">{p.percentComplete}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">{formatCurrency(p.budgetBaseline)}</td>
                    <td className="px-6 py-4 text-sm font-medium">{formatCurrency(p.actualCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderProjectReport = () => {
    const project = data.projects.find(p => p.id === selectedProjectId);
    if (!project && data.projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(data.projects[0].id);
    }

    if (!project) return (
      <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700">
        <p className="text-slate-500">No projects found.</p>
      </div>
    );

    const pWorkItems = data.workItems.filter(wi => wi.projectId === project.id);
    const pRaidItems = data.raidItems.filter(ri => ri.projectId === project.id);
    const pSprints = data.sprints.filter(s => s.projectId === project.id);
    
    const completedTasks = pWorkItems.filter(wi => wi.status === 'Done').length;
    const taskProgress = pWorkItems.length > 0 ? Math.round((completedTasks / pWorkItems.length) * 100) : 0;

    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{project.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{project.code} • {project.projectManager}</p>
          </div>
          <select 
            value={selectedProjectId || ''} 
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            {data.projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Task Completion</h3>
            <div className="flex items-center justify-center h-32">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  <path className="text-slate-100 dark:text-slate-900 stroke-current" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-indigo-500 stroke-current" strokeWidth="3" strokeDasharray={`${taskProgress}, 100`} fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-bold text-lg text-slate-900 dark:text-white">
                  {taskProgress}%
                </div>
              </div>
            </div>
            <div className="text-center mt-2 text-xs text-slate-500">{completedTasks} of {pWorkItems.length} tasks completed</div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">RAID Summary</h3>
            <div className="space-y-3">
              {[
                { label: 'Risks', count: pRaidItems.filter(r => r.type === 'Risk').length, color: 'text-rose-500' },
                { label: 'Issues', count: pRaidItems.filter(r => r.type === 'Issue').length, color: 'text-amber-500' },
                { label: 'Actions', count: pRaidItems.filter(r => r.type === 'Issue').length, color: 'text-indigo-500' },
                { label: 'Decisions', count: pRaidItems.filter(r => r.type === 'Decision').length, color: 'text-emerald-500' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">{item.label}</span>
                  <span className={cn("text-sm font-bold", item.color)}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Budget Status</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Spend vs Forecast</span>
                  <span className="font-bold text-slate-900 dark:text-white">{Math.round((project.actualCost / project.budgetForecast) * 100)}%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${Math.min((project.actualCost / project.budgetForecast) * 100, 100)}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Actual</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(project.actualCost)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Forecast</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(project.budgetForecast)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent RAID Items</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Severity</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {pRaidItems.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                        item.type === 'Risk' ? 'bg-rose-100 text-rose-800' : item.type === 'Issue' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                      )}>
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">{item.title}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-xs font-bold",
                        item.severity === 'Critical' ? 'text-rose-600' : item.severity === 'High' ? 'text-amber-600' : 'text-slate-500'
                      )}>
                        {item.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium">{item.status}</td>
                    <td className="px-6 py-4 text-xs text-slate-500">{item.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderExecutiveReport = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Summary Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Baseline Budget</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
              <DollarSign className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalBaseline)}</div>
          <div className="mt-1 text-xs text-slate-400">Original approved funding</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Forecast</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-900/30 rounded-lg">
              <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalForecast)}</div>
          <div className="mt-1 text-xs flex items-center gap-1">
            <span className={cn("font-bold", stats.variance < 0 ? "text-rose-500" : "text-emerald-500")}>
              {formatCurrency(Math.abs(stats.variance))}
            </span>
            <span className="text-slate-400">{stats.variance < 0 ? "over baseline" : "under baseline"}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Actual Spend</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
              <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalActual)}</div>
          <div className="mt-1 text-xs text-slate-400">
            {Math.round((stats.totalActual / stats.totalForecast) * 100)}% of forecast spent
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Projects</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{filteredProjects.length}</div>
          <div className="mt-1 text-xs text-slate-400 flex gap-2">
            <span className="text-emerald-500 font-bold">{stats.healthCounts.Green}G</span>
            <span className="text-amber-500 font-bold">{stats.healthCounts.Amber}A</span>
            <span className="text-rose-500 font-bold">{stats.healthCounts.Red}R</span>
          </div>
        </div>
      </div>

      {/* Forecast Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 rounded-3xl text-white shadow-lg shadow-indigo-200 dark:shadow-none">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider opacity-80">Timeline Confidence</h4>
            <Zap className="w-5 h-5" />
          </div>
          <div className="text-4xl font-bold mb-2">84%</div>
          <div className="flex items-center gap-2 text-sm opacity-90">
            <ArrowUpRight className="w-4 h-4" />
            <span>+2.4% from last month</span>
          </div>
          <p className="mt-4 text-xs opacity-70 leading-relaxed">
            Based on current velocity and dependency health across {filteredProjects.length} projects.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Budget Pressure</h4>
            <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mb-2">High</div>
          <div className="flex items-center gap-2 text-sm text-rose-600 font-medium">
            <ArrowUpRight className="w-4 h-4" />
            <span>Increased risk in 3 projects</span>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Scope creep in Infrastructure Upgrade is the primary driver for budget variance.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resource Capacity</h4>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl">
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mb-2">92%</div>
          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
            <Minus className="w-4 h-4" />
            <span>Stable allocation levels</span>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Current staffing is sufficient for planned work, but over-allocation exists in DevOps.
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Portfolio Distribution</h3>
          <div className="grid grid-cols-2 gap-4 h-[250px]">
            <div className="flex flex-col items-center">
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
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <span className="text-xs font-bold text-slate-400 uppercase mt-2">Project Health</span>
            </div>
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <span className="text-xs font-bold text-slate-400 uppercase mt-2">Project Status</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Budget Performance (Top 10)</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.1} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" tickFormatter={(value) => `$${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '20px' }} />
                <Bar dataKey="baseline" name="Baseline" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="forecast" name="Forecast" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Project Performance Detail</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Project</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Health</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Baseline</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Forecast</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Actual</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredProjects.map((project) => {
                const variance = project.budgetBaseline - project.budgetForecast;
                return (
                  <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 dark:text-white">{project.name}</div>
                      <div className="text-xs text-slate-500">{project.code} • {project.projectManager}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border",
                        project.health === 'Green' ? "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-900/30 dark:text-emerald-400" :
                        project.health === 'Amber' ? "bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-400" :
                        "bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-900/20 dark:border-rose-900/30 dark:text-rose-400"
                      )}>
                        {project.health}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
                          <div 
                            className="h-full bg-indigo-500 rounded-full" 
                            style={{ width: `${project.percentComplete}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {project.percentComplete}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">{formatCurrency(project.budgetBaseline)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">{formatCurrency(project.budgetForecast)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">{formatCurrency(project.actualCost)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-sm font-bold",
                        variance < 0 ? "text-rose-500" : "text-emerald-500"
                      )}>
                        {formatCurrency(variance)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderPortfolioReport = () => {
    const portfolioData = data.portfolios.map(portfolio => {
      const pProjects = data.projects.filter(p => p.portfolioId === portfolio.id);
      const totalBudget = pProjects.reduce((sum, p) => sum + (p.budgetBaseline || 0), 0);
      const totalForecast = pProjects.reduce((sum, p) => sum + (p.budgetForecast || 0), 0);
      const avgProgress = pProjects.length > 0 
        ? Math.round(pProjects.reduce((sum, p) => sum + (p.percentComplete || 0), 0) / pProjects.length)
        : 0;
      
      return {
        name: portfolio.name,
        budget: totalBudget,
        forecast: totalForecast,
        progress: avgProgress,
        projectCount: pProjects.length,
        health: {
          green: pProjects.filter(p => p.health === 'Green').length,
          amber: pProjects.filter(p => p.health === 'Amber').length,
          red: pProjects.filter(p => p.health === 'Red').length,
        }
      };
    });

    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Portfolio Budget Comparison</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={portfolioData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.1} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `$${v/1000}k`} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={100} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Legend />
                  <Bar dataKey="budget" name="Baseline" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="forecast" name="Forecast" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Average Completion by Portfolio</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={portfolioData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} unit="%" />
                  <Tooltip />
                  <Bar dataKey="progress" name="Avg Progress" fill="#10b981" radius={[4, 4, 0, 0]} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Portfolio Performance Summary</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Portfolio</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Projects</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Health Mix</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Progress</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Budget Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {portfolioData.map((p, i) => {
                  const variance = p.budget - p.forecast;
                  return (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{p.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{p.projectCount} Initiatives</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <div className="h-2 w-8 bg-emerald-500 rounded-full" title="Green" style={{ opacity: p.health.green > 0 ? 1 : 0.2 }} />
                          <div className="h-2 w-8 bg-amber-500 rounded-full" title="Amber" style={{ opacity: p.health.amber > 0 ? 1 : 0.2 }} />
                          <div className="h-2 w-8 bg-rose-500 rounded-full" title="Red" style={{ opacity: p.health.red > 0 ? 1 : 0.2 }} />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: `${p.progress}%` }} />
                          </div>
                          <span className="text-xs font-bold">{p.progress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("text-sm font-bold", variance < 0 ? "text-rose-500" : "text-emerald-500")}>
                          {formatCurrency(variance)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderRAIDReport = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Risks', value: stats.totalRisks, color: 'text-rose-600', icon: AlertTriangle },
          { label: 'Issues', value: stats.totalIssues, color: 'text-rose-500', icon: ShieldAlert },
          { label: 'Actions', value: stats.totalActions, color: 'text-indigo-600', icon: CheckCircle2 },
          { label: 'Decisions', value: stats.totalDecisions, color: 'text-emerald-600', icon: Target },
        ].map((item, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
              <item.icon className={cn("w-4 h-4", item.color)} />
            </div>
            <div className={cn("text-3xl font-bold", item.color)}>{item.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active RAID Items by Project</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Project</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Risks</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Issues</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Decisions</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Criticality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredProjects.map((project) => {
                const projectRaid = data.raidItems.filter(r => r.projectId === project.id);
                const risks = projectRaid.filter(r => r.type === 'Risk').length;
                const issues = projectRaid.filter(r => r.type === 'Issue').length;
                const actions = projectRaid.filter(r => r.type === 'Action').length;
                const decisions = projectRaid.filter(r => r.type === 'Decision').length;
                const totalRAID = risks + issues;
                
                return (
                  <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 dark:text-white">{project.name}</div>
                      <div className="text-xs text-slate-500">{project.code}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-rose-600">{risks}</td>
                    <td className="px-6 py-4 text-sm font-bold text-rose-500">{issues}</td>
                    <td className="px-6 py-4 text-sm font-bold text-indigo-600">{actions}</td>
                    <td className="px-6 py-4 text-sm font-bold text-emerald-600">{decisions}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full", totalRAID > 5 ? "bg-rose-500" : totalRAID > 2 ? "bg-amber-500" : "bg-emerald-500")}
                            style={{ width: `${Math.min(totalRAID * 10, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-12 print:p-0 print:space-y-4">
      {/* Header - Hidden on Print */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reporting Centre</h1>
          <p className="text-slate-500 dark:text-slate-400">Portfolio and project performance insights</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none">
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Report Selector & Filters - Hidden on Print */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            {[
              { id: 'executive', label: 'Executive', icon: LayoutDashboard },
              { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
              { id: 'programme', label: 'Programme', icon: Target },
              { id: 'project', label: 'Project', icon: FileText },
              { id: 'raid', label: 'RAID', icon: AlertCircle },
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setReportType(type.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                  reportType === type.id 
                    ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm" 
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                <type.icon className="w-4 h-4" />
                {type.label}
              </button>
            ))}
          </div>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2" />

          <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search projects or PMs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none"
            />
          </div>

          <select
            value={filterPortfolio}
            onChange={(e) => setFilterPortfolio(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="All">All Portfolios</option>
            {data.portfolios.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Report Content */}
      <div className="space-y-6">
        {reportType === 'executive' && renderExecutiveReport()}
        {reportType === 'portfolio' && renderPortfolioReport()}
        {reportType === 'programme' && renderProgrammeReport()}
        {reportType === 'project' && renderProjectReport()}
        {reportType === 'raid' && renderRAIDReport()}
      </div>

      {/* Print Footer - Only visible on Print */}
      <div className="hidden print:block mt-8 pt-8 border-t border-slate-200 text-center text-xs text-slate-400">
        ProjectOps PM Suite • Report Generated on {new Date().toLocaleString()} • Confidential
      </div>
    </div>
  );
}
