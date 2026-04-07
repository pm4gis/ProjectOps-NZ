import React, { useState, useEffect } from 'react';
import { getAppData } from '../data/store';
import { AppData } from '../types';
import { cn } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Capacity() {
  const [data, setData] = useState<AppData | null>(null);
  const [selectedTeam, setSelectedTeam] = useState('All');

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const teams = ['All', ...Array.from(new Set(data.resources.map(r => r.team)))];

  // Filter resources by team
  const filteredResources = selectedTeam === 'All' 
    ? data.resources 
    : data.resources.filter(r => r.team === selectedTeam);

  // Generate month labels for the current year
  const currentYear = new Date().getFullYear();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Calculate Resource Demand based on work items and resources
  const totalWeeklyCapacity = filteredResources.reduce((acc, res) => acc + (res.weeklyCapacityHours || 0), 0);
  const monthlyCapacity = totalWeeklyCapacity * 4.33; // Approx weeks in a month

  const chartData = months.map((month, index) => {
    let demand = 0;

    data.workItems.forEach(item => {
      // Only count items assigned to resources in the filtered list
      if (selectedTeam !== 'All' && !filteredResources.some(r => r.id === item.assigneeId)) return;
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
        const proportion = overlapDays / totalDays;

        demand += item.estimateHours * proportion;
      }
    });

    return {
      name: month,
      capacity: Math.round(monthlyCapacity),
      demand: Math.round(demand)
    };
  }).slice(0, 6); // Show next 6 months

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Capacity Planning</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Visualize resource demand versus available capacity.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {teams.map(team => <option key={team} value={team}>{team === 'All' ? 'All Teams' : team}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">6-Month Demand Forecast</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend />
                <Bar dataKey="capacity" name="Total Capacity (hrs)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="demand" name="Project Demand (hrs)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Capacity Summary</h3>
          <div className="space-y-6">
            <div>
              <p className="text-sm text-slate-500 mb-1">Total Monthly Capacity</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{Math.round(monthlyCapacity)}h</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">Avg. Monthly Demand</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {Math.round(chartData.reduce((acc, d) => acc + d.demand, 0) / chartData.length)}h
              </p>
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Team Health</h4>
              <div className="space-y-3">
                {teams.filter(t => t !== 'All').map(team => {
                  const teamResources = data.resources.filter(r => r.team === team);
                  const teamCapacity = teamResources.reduce((acc, r) => acc + r.weeklyCapacityHours, 0) * 4.33;
                  const teamDemand = data.workItems
                    .filter(w => teamResources.some(r => r.id === w.assigneeId) && w.status !== 'Done')
                    .reduce((acc, w) => acc + (w.estimateHours || 0), 0);
                  const util = teamCapacity > 0 ? Math.round((teamDemand / teamCapacity) * 100) : 0;

                  return (
                    <div key={team}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600 dark:text-slate-400">{team}</span>
                        <span className={cn("font-medium", util > 100 ? "text-rose-600" : "text-slate-700 dark:text-slate-300")}>{util}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5">
                        <div 
                          className={cn("h-1.5 rounded-full", util > 100 ? "bg-rose-500" : util > 80 ? "bg-amber-500" : "bg-emerald-500")}
                          style={{ width: `${Math.min(util, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Resource Heatmap</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Current allocation levels across the team.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Resource</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Current Utilisation</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-950 divide-y divide-slate-200 dark:divide-slate-800">
              {filteredResources.map((resource) => {
                // Calculate actual utilisation based on assigned work items
                const assignedItems = data.workItems.filter(w => w.assigneeId === resource.id && w.status !== 'Done');
                const totalAssignedHours = assignedItems.reduce((acc, item) => acc + (item.estimateHours || 0), 0);
                // Assume these hours are spread over a month (4.33 weeks) for a rough utilisation %
                const monthlyCapacityForResource = resource.weeklyCapacityHours * 4.33;
                let util = monthlyCapacityForResource > 0 ? Math.round((totalAssignedHours / monthlyCapacityForResource) * 100) : 0;
                
                return (
                  <tr key={resource.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                      {resource.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                      {resource.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-full max-w-[8rem] bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${util > 100 ? 'bg-rose-500' : util > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${Math.min(util, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 w-8 text-right">{util}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${util > 100 ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400' : 
                          util > 80 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' : 
                          'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                        {util > 100 ? 'Over-allocated' : util > 80 ? 'Optimal' : 'Under-utilised'}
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
}
