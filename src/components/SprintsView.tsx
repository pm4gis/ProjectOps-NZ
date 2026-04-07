import React, { useState } from 'react';
import { WorkItem, AppData, Project } from '../types';
import { saveAppData } from '../data/store';
import { Plus, GripVertical, Calendar, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '../lib/utils';

interface SprintsViewProps {
  project: Project;
  data: AppData;
  setData: (data: AppData) => void;
}

export default function SprintsView({ project, data, setData }: SprintsViewProps) {
  const [items, setItems] = useState<WorkItem[]>(
    data.workItems.filter(wi => wi.projectId === project.id && wi.type !== 'Milestone')
  );

  const sprints = data.sprints.filter(s => s.projectId === project.id);

  const getSprintItems = (sprintId: string) => {
    return items.filter(i => i.sprintId === sprintId);
  };

  return (
    <div className="space-y-6">
      {sprints.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-white">No sprints planned</h3>
          <p className="text-slate-500 mt-2">Create sprints to manage your project timeline.</p>
        </div>
      ) : (
        sprints.map(sprint => {
          const sprintItems = getSprintItems(sprint.id);
          const completedPoints = sprintItems.filter(i => i.status === 'Done').reduce((sum, i) => sum + (i.storyPoints || 0), 0);
          const totalPoints = sprintItems.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
          const progress = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

          return (
            <div key={sprint.id} className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{sprint.name}</h3>
                  <span className={cn(
                    "text-xs font-medium px-2 py-0.5 rounded-full",
                    sprint.status === 'Active' ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" : 
                    sprint.status === 'Completed' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                    "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  )}>
                    {sprint.status}
                  </span>
                  <span className="text-sm text-slate-500 flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(sprint.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {new Date(sprint.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Velocity</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{completedPoints} / {totalPoints} pts</span>
                  </div>
                  <div className="w-24 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="space-y-2">
                  {sprintItems.map(item => (
                    <div key={item.id} className="flex items-center p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg group hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                      <div className="mr-3">
                        {item.status === 'Done' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex items-center">
                        <span className="text-sm font-medium text-slate-900 dark:text-white truncate mr-4">{item.title}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-bold">{item.id}</span>
                      </div>
                      <div className="flex items-center space-x-4 shrink-0">
                        <span className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                          item.status === 'Done' ? 'bg-emerald-100 text-emerald-800' : 
                          item.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'
                        )}>
                          {item.status}
                        </span>
                        {item.storyPoints && (
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
                            {item.storyPoints}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {sprintItems.length === 0 && (
                    <div className="text-center py-8 text-slate-500 text-sm border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-lg">
                      No items assigned to this sprint.
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
