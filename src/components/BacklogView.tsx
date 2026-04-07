import React, { useState } from 'react';
import { WorkItem, AppData, Project } from '../types';
import { saveAppData } from '../data/store';
import { Plus, GripVertical, MessageSquare, AlertCircle, Clock, User } from 'lucide-react';
import { cn } from '../lib/utils';

interface BacklogViewProps {
  project: Project;
  data: AppData;
  setData: (data: AppData) => void;
}

export default function BacklogView({ project, data, setData }: BacklogViewProps) {
  const [items, setItems] = useState<WorkItem[]>(
    data.workItems.filter(wi => wi.projectId === project.id && wi.type !== 'Milestone')
  );

  const backlogItems = items.filter(i => i.status === 'To Do' || i.status === 'Ready');

  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Product Backlog</h3>
        <button className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-1.5" />
          Add Item
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-2">
          {backlogItems.map((item, index) => (
            <div key={item.id} className="flex items-center p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
              <div className="cursor-grab text-slate-400 hover:text-slate-600 mr-3">
                <GripVertical className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 flex items-center">
                <span className={cn(
                  "text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm mr-3 shrink-0",
                  item.type === 'Epic' ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" :
                  item.type === 'Story' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                  item.type === 'Bug' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                  "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                )}>
                  {item.type}
                </span>
                <span className="text-sm font-medium text-slate-900 dark:text-white truncate mr-4">{item.title}</span>
                <span className="text-xs text-slate-500 hidden sm:inline-block truncate max-w-xs">{item.id}</span>
              </div>
              <div className="flex items-center space-x-4 shrink-0">
                {item.storyPoints && (
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300" title="Story Points">
                    {item.storyPoints}
                  </span>
                )}
                {item.assigneeId ? (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold shadow-sm" title={data.resources.find(r => r.id === item.assigneeId)?.name}>
                    {data.resources.find(r => r.id === item.assigneeId)?.name.charAt(0)}
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                    <User className="w-3 h-3" />
                  </div>
                )}
              </div>
            </div>
          ))}
          {backlogItems.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              Backlog is empty. Add items to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
