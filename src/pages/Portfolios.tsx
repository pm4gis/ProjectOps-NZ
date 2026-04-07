import React, { useState, useEffect } from 'react';
import { getAppData } from '../data/store';
import { AppData, Project, Portfolio } from '../types';
import { Search, PieChart, TrendingUp, Target, BarChart3, Layers, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { cn } from '../lib/utils';

export default function Portfolios() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const portfolios = data.portfolios.map(port => {
    const projects = data.projects.filter(p => p.portfolioId === port.id);
    const totalBudget = projects.reduce((sum, p) => sum + (p.budgetBaseline || 0), 0);
    const totalSpend = projects.reduce((sum, p) => sum + (p.actualCost || 0), 0);
    
    // Mock value and effort for scatter plot
    const scatterData = projects.map(p => ({
      name: p.name,
      value: Math.floor(Math.random() * 100),
      effort: Math.floor(Math.random() * 100),
      health: p.health,
      budget: p.budgetBaseline || 0
    }));

    return {
      ...port,
      totalBudget,
      totalSpend,
      activeProjects: projects.filter(p => p.status === 'In Delivery').length,
      totalProjects: projects.length,
      healthBreakdown: {
        Green: projects.filter(p => p.health === 'Green').length,
        Amber: projects.filter(p => p.health === 'Amber').length,
        Red: projects.filter(p => p.health === 'Red').length,
      },
      projects: projects.sort((a, b) => (b.budgetBaseline || 0) - (a.budgetBaseline || 0)), // Rank by budget for now
      scatterData
    };
  });

  const portfolio = portfolios.length > 0 ? portfolios[0] : null;
  if (!portfolio) return null;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Portfolio Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Strategic alignment and investment performance tracking.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="inline-flex items-center px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold rounded-lg transition-colors shadow-sm">
            Export Report
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm">
            New Portfolio
          </button>
        </div>
      </div>

      {/* Portfolio Overview Card */}
      <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/20">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg shadow-sm">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{portfolio.name}</h2>
              <p className="text-xs text-slate-500">{portfolio.owner} • FY {new Date().getFullYear()}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Active Portfolio</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-6">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Total Budget</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">${(portfolio.totalBudget / 1000000).toFixed(2)}M</div>
            <div className="flex items-center mt-1 text-emerald-600 text-xs font-bold">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              4.2% vs LY
            </div>
          </div>
          <div className="p-6">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Total Spend</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">${(portfolio.totalSpend / 1000000).toFixed(2)}M</div>
            <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (portfolio.totalSpend / portfolio.totalBudget) * 100)}%` }}
              />
            </div>
          </div>
          <div className="p-6">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Active Projects</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{portfolio.activeProjects} / {portfolio.totalProjects}</div>
            <div className="flex items-center mt-1 text-slate-500 text-xs font-bold">
              <Minus className="w-3 h-3 mr-1" />
              Stable
            </div>
          </div>
          <div className="p-6">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Health Breakdown</div>
            <div className="flex items-center space-x-6 mt-2">
              <div className="flex flex-col">
                <span className="text-lg font-bold text-emerald-600">{portfolio.healthBreakdown.Green}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Green</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-amber-600">{portfolio.healthBreakdown.Amber}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Amber</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-rose-600">{portfolio.healthBreakdown.Red}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Red</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Value vs Effort Scatter Plot */}
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Value vs Effort</h3>
              <p className="text-xs text-slate-500">Investment prioritization matrix</p>
            </div>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <BarChart3 className="w-5 h-5" />
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                <XAxis type="number" dataKey="effort" name="Effort" unit="%" stroke="#64748b" fontSize={12} label={{ value: 'Effort', position: 'bottom', offset: 0, fontSize: 10 }} />
                <YAxis type="number" dataKey="value" name="Value" unit="%" stroke="#64748b" fontSize={12} label={{ value: 'Value', angle: -90, position: 'left', fontSize: 10 }} />
                <ZAxis type="number" dataKey="budget" range={[50, 400]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', color: '#f8fafc' }} />
                <Scatter name="Projects" data={portfolio.scatterData}>
                  {portfolio.scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={
                      entry.health === 'Green' ? '#10b981' : 
                      entry.health === 'Amber' ? '#f59e0b' : '#f43f5e'
                    } />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex justify-center space-x-6 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-2" /> On Track</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-amber-500 mr-2" /> At Risk</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-rose-500 mr-2" /> Delayed</div>
          </div>
        </div>

        {/* Project Ranking Table */}
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Investment Ranking</h3>
            <p className="text-xs text-slate-500">Projects ranked by total investment value</p>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[320px]">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Rank</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Project</th>
                  <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Budget</th>
                  <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {portfolio.projects.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-400">#{idx + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[180px]">{p.name}</div>
                      <div className="text-[10px] text-slate-500">{p.code}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-bold text-slate-900 dark:text-white">
                      ${((p.budgetBaseline || 0) / 1000).toFixed(0)}k
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={cn(
                        "w-2 h-2 rounded-full inline-block",
                        p.health === 'Green' ? "bg-emerald-500" :
                        p.health === 'Amber' ? "bg-amber-500" :
                        "bg-rose-500"
                      )} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
