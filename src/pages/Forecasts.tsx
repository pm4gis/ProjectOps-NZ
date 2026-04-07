import React, { useState, useEffect } from 'react';
import { getAppData } from '../data/store';
import { AppData, Project, WorkItem, RaidItem } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, AlertCircle, ShieldCheck, Clock, Zap, Target, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Forecasts() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  // Generate month labels for the current year
  const currentYear = new Date().getFullYear();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Calculate Financial Forecast based on projects
  const financialData = months.map((month, index) => {
    let budget = 0;
    let actualSpend = 0;
    let forecastedSpend = 0;

    data.projects.forEach(project => {
      if (!project.plannedStart || !project.plannedFinish) return;
      
      const start = new Date(project.plannedStart);
      const end = new Date(project.plannedFinish);
      
      const monthStart = new Date(currentYear, index, 1);
      const monthEnd = new Date(currentYear, index + 1, 0);

      if (start <= monthEnd && end >= monthStart) {
        const overlapStart = start > monthStart ? start : monthStart;
        const overlapEnd = end < monthEnd ? end : monthEnd;
        const overlapDays = Math.max(0, (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 3600 * 24) + 1);
        
        const totalDays = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 3600 * 24) + 1);
        const proportion = overlapDays / totalDays;

        budget += (project.budgetBaseline || 0) * proportion;
        forecastedSpend += (project.budgetForecast || 0) * proportion;
        
        if (index <= 4) {
          actualSpend += (project.actualCost || 0) * proportion;
        }
      }
    });

    return {
      month,
      budget: Math.round(budget),
      forecastedSpend: Math.round(forecastedSpend),
      actualSpend: index <= 4 ? Math.round(actualSpend) : null
    };
  });

  // Project Health & Confidence Logic
  const getProjectForecast = (project: Project) => {
    const projectWork = data.workItems.filter(w => w.projectId === project.id);
    const projectRisks = data.raidItems.filter(r => r.projectId === project.id && r.type === 'Risk' && r.status === 'Open');
    const projectIssues = data.raidItems.filter(r => r.projectId === project.id && r.type === 'Issue' && r.status === 'Open');
    
    const totalItems = projectWork.length;
    const completedItems = projectWork.filter(w => w.status === 'Done').length;
    const blockedItems = projectWork.filter(w => w.status === 'Blocked').length;
    
    const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;
    
    // Confidence score (0-100)
    let confidence = 100;
    confidence -= projectRisks.length * 5;
    confidence -= projectIssues.length * 10;
    confidence -= blockedItems * 8;
    confidence = Math.max(0, Math.min(100, confidence));

    // Forecasted Finish Date Adjustment
    const today = new Date();
    const plannedFinish = new Date(project.plannedFinish);
    let forecastedFinish = new Date(plannedFinish);
    
    if (confidence < 80) {
      const delayDays = Math.round((100 - confidence) / 2);
      forecastedFinish.setDate(forecastedFinish.getDate() + delayDays);
    }

    return {
      progress,
      confidence,
      forecastedFinish,
      isDelayed: forecastedFinish > plannedFinish,
      riskCount: projectRisks.length,
      issueCount: projectIssues.length,
      blockedCount: blockedItems
    };
  };

  const projectForecasts = data.projects.map(p => ({
    project: p,
    forecast: getProjectForecast(p)
  }));

  const resourceDemandData = months.map((month, index) => {
    let demand = 0;
    const totalWeeklyCapacity = data.resources.reduce((acc, res) => acc + (res.weeklyCapacityHours || 0), 0);
    const monthlyCapacity = totalWeeklyCapacity * 4.33;

    data.workItems.forEach(item => {
      if (!item.startDate || !item.dueDate || !item.estimateHours) return;
      const start = new Date(item.startDate);
      const end = new Date(item.dueDate);
      const monthStart = new Date(currentYear, index, 1);
      const monthEnd = new Date(currentYear, index + 1, 0);
      if (start <= monthEnd && end >= monthStart) {
        const overlapStart = start > monthStart ? start : monthStart;
        const overlapEnd = end < monthEnd ? end : monthEnd;
        const overlapDays = Math.max(0, (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 3600 * 24) + 1);
        const totalDays = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 3600 * 24) + 1);
        demand += item.estimateHours * (overlapDays / totalDays);
      }
    });

    return { month, capacity: Math.round(monthlyCapacity), demand: Math.round(demand) };
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Predictive Forecasts</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">AI-driven insights into project timelines, budgets, and resource health.</p>
        </div>
        <div className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-800/50">
          <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">Live Analysis Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Financial Forecast */}
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Financial Trajectory</h2>
              <p className="text-xs text-slate-500">Projected spend vs baseline budget</p>
            </div>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={financialData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip 
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="budget" name="Baseline" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="actualSpend" name="Actuals" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
                <Line type="monotone" dataKey="forecastedSpend" name="Forecast" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="3 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Demand Forecast */}
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Capacity vs Demand</h2>
              <p className="text-xs text-slate-500">Projected workload against available hours</p>
            </div>
            <div className="p-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg">
              <BarChart3 className="w-5 h-5" />
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={resourceDemandData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="capacity" name="Capacity" stroke="#10b981" fill="#10b981" fillOpacity={0.05} strokeWidth={2} />
                <Area type="monotone" dataKey="demand" name="Demand" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Project Confidence & Health */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center">
          <ShieldCheck className="w-5 h-5 mr-2 text-blue-500" />
          Project Delivery Confidence
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projectForecasts.map(({ project, forecast }) => (
            <div key={project.id} className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 hover:border-blue-300 dark:hover:border-blue-900 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{project.name}</h3>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mt-0.5">{project.id}</p>
                </div>
                <div className={cn(
                  "px-2 py-1 rounded text-[10px] font-bold uppercase",
                  forecast.confidence > 85 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                  forecast.confidence > 60 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" :
                  "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                )}>
                  {forecast.confidence}% Confidence
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{Math.round(forecast.progress)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-blue-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${forecast.progress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center text-[10px] text-slate-500 font-bold uppercase mb-1">
                      <Clock className="w-3 h-3 mr-1" />
                      Forecast Finish
                    </div>
                    <p className={cn(
                      "text-xs font-bold",
                      forecast.isDelayed ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white"
                    )}>
                      {forecast.forecastedFinish.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center text-[10px] text-slate-500 font-bold uppercase mb-1">
                      <Target className="w-3 h-3 mr-1" />
                      Key Drivers
                    </div>
                    <div className="flex space-x-2">
                      {forecast.riskCount > 0 && <span className="text-[10px] font-bold text-amber-600">{forecast.riskCount}R</span>}
                      {forecast.issueCount > 0 && <span className="text-[10px] font-bold text-rose-600">{forecast.issueCount}I</span>}
                      {forecast.blockedCount > 0 && <span className="text-[10px] font-bold text-rose-600">{forecast.blockedCount}B</span>}
                      {forecast.riskCount === 0 && forecast.issueCount === 0 && forecast.blockedCount === 0 && <span className="text-[10px] font-bold text-emerald-600">Stable</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
