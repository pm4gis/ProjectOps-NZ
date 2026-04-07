import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { WorkItem, AppData, Project } from '../types';
import { saveAppData } from '../data/store';
import { MessageSquare, Paperclip, AlertCircle, Calendar, Plus, X, Clock, User } from 'lucide-react';
import { cn, generateId } from '../lib/utils';

const COLUMNS = ['To Do', 'Ready', 'In Progress', 'Review', 'Blocked', 'Done'];
const WIP_LIMITS: Record<string, number> = {
  'In Progress': 3,
  'Review': 2,
};

interface KanbanBoardProps {
  project: Project;
  data: AppData;
  setData: (data: AppData) => void;
}

export default function KanbanBoard({ project, data, setData }: KanbanBoardProps) {
  const [items, setItems] = useState<WorkItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null);
  const [newItem, setNewItem] = useState<Partial<WorkItem>>({
    type: 'Task',
    title: '',
    description: '',
    status: 'To Do',
    boardColumn: 'To Do',
    storyPoints: 1,
    priority: 'Medium',
    assigneeId: '',
    blocked: false,
    commentsCount: 0,
    dependencyIds: [],
  });

  useEffect(() => {
    setItems(data.workItems.filter(wi => wi.projectId === project.id && wi.type !== 'Milestone'));
  }, [data, project.id]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const itemToMove = items.find(i => i.id === draggableId);
    if (!itemToMove) return;

    // Update local state for optimistic UI
    const newItems = [...items];
    
    // Remove from old position
    const sourceItems = newItems.filter(i => i.boardColumn === source.droppableId);
    const [removed] = sourceItems.splice(source.index, 1);
    if (!removed) return;
    
    // Update column
    removed.boardColumn = destination.droppableId;
    if (destination.droppableId === 'Blocked') {
      removed.blocked = true;
    } else if (source.droppableId === 'Blocked') {
      removed.blocked = false;
    }
    if (destination.droppableId === 'Done') {
      removed.status = 'Done';
    } else {
      removed.status = destination.droppableId as any;
    }

    // Insert into new position (we don't strictly maintain order in the simple model, but we update the column)
    setItems(newItems);

    // Persist
    const newData = { ...data };
    const globalItemIndex = newData.workItems.findIndex(i => i.id === draggableId);
    if (globalItemIndex > -1) {
      newData.workItems[globalItemIndex] = { ...removed } as WorkItem;
      setData(newData);
      saveAppData(newData);
    }
  };

  const getItemsByColumn = (column: string) => {
    return items.filter(i => i.boardColumn === column);
  };

  const handleCreateWorkItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title) return;

    const workItem: WorkItem = {
      ...newItem,
      id: `WI-${Math.floor(Math.random() * 10000)}`,
      projectId: project.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as WorkItem;

    const newData = {
      ...data,
      workItems: [...data.workItems, workItem],
    };

    saveAppData(newData);
    setData(newData);
    setIsModalOpen(false);
    setNewItem({
      type: 'Task',
      title: '',
      description: '',
      status: 'To Do',
      boardColumn: 'To Do',
      storyPoints: 1,
      priority: 'Medium',
      assigneeId: '',
      blocked: false,
      commentsCount: 0,
      dependencyIds: [],
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4 flex justify-end">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="w-4 h-4 mr-1" />
          New Item
        </button>
      </div>
      <div className="flex-1 overflow-x-auto hide-scrollbar pb-4">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex space-x-4 h-full min-h-[500px] items-start">
            {COLUMNS.map(column => (
              <div key={column} className="flex-shrink-0 w-80 flex flex-col h-full max-h-full bg-slate-100 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">{column}</h3>
                  <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium px-2 py-0.5 rounded-full">
                    {getItemsByColumn(column).length}
                  </span>
                </div>
                
                <Droppable droppableId={column}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={cn(
                        "flex-1 p-3 overflow-y-auto space-y-3 transition-colors",
                        snapshot.isDraggingOver ? "bg-blue-50/50 dark:bg-blue-900/10" : ""
                      )}
                    >
                      {getItemsByColumn(column).map((item, index) => (
                        // @ts-ignore
                        <Draggable key={item.id} draggableId={item.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => setSelectedItem(item)}
                              className={cn(
                                "bg-white dark:bg-slate-950 p-4 rounded-lg border shadow-sm group cursor-pointer",
                                snapshot.isDragging ? "border-blue-500 shadow-md rotate-2" : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700",
                                item.blocked ? "border-l-4 border-l-rose-500" : ""
                              )}
                            >
                                  <div className="flex items-start justify-between mb-2">
                                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.id}</span>
                                    <div className="flex items-center space-x-1">
                                      {item.priority === 'Critical' && <span className="w-2 h-2 rounded-full bg-rose-500" title="Critical Priority" />}
                                      {item.priority === 'High' && <span className="w-2 h-2 rounded-full bg-amber-500" title="High Priority" />}
                                      <span className={cn(
                                        "text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm",
                                        item.type === 'Epic' ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" :
                                        item.type === 'Story' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                                        item.type === 'Bug' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                                        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                      )}>
                                        {item.type}
                                      </span>
                                    </div>
                                  </div>
                                  <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-3 line-clamp-2">{item.title}</h4>
                                  
                                  {/* Badges */}
                                  <div className="flex flex-wrap gap-1 mb-3">
                                    {item.dueDate && (
                                      <span className={cn(
                                        "inline-flex items-center text-[10px] px-1.5 py-0.5 rounded font-medium",
                                        new Date(item.dueDate) < new Date() && item.status !== 'Done' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                                      )}>
                                        <Clock className="w-3 h-3 mr-1" />
                                        {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                      </span>
                                    )}
                                    {item.blocked && (
                                      <span className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded font-medium bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">
                                        Blocked
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100 dark:border-slate-800/50">
                                    <div className="flex items-center space-x-3 text-slate-400 dark:text-slate-500">
                                      {item.commentsCount > 0 && (
                                        <div className="flex items-center text-xs">
                                          <MessageSquare className="w-3.5 h-3.5 mr-1" />
                                          {item.commentsCount}
                                        </div>
                                      )}
                                      {item.dependencyIds && item.dependencyIds.length > 0 && (
                                        <div className="flex items-center text-xs text-amber-500">
                                          <AlertCircle className="w-3.5 h-3.5 mr-1" />
                                          {item.dependencyIds.length}
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      {item.storyPoints && (
                                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300">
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
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>

      {/* Card Detail Panel */}
      {selectedItem && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 z-50 transform transition-transform duration-300 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-slate-500">{selectedItem.id}</span>
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded font-medium">{selectedItem.type}</span>
            </div>
            <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 flex-1 overflow-y-auto space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{selectedItem.title}</h2>
              <div className="flex items-center space-x-4 text-sm text-slate-500">
                <span className="flex items-center"><User className="w-4 h-4 mr-1" /> {data.resources.find(r => r.id === selectedItem.assigneeId)?.name || 'Unassigned'}</span>
                <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> {selectedItem.dueDate ? new Date(selectedItem.dueDate).toLocaleDateString() : 'No due date'}</span>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Description</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{selectedItem.description || 'No description provided.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Status</h3>
                <span className="text-sm text-slate-600 dark:text-slate-300">{selectedItem.status}</span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Priority</h3>
                <span className="text-sm text-slate-600 dark:text-slate-300">{selectedItem.priority}</span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Story Points</h3>
                <span className="text-sm text-slate-600 dark:text-slate-300">{selectedItem.storyPoints || '-'}</span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Blocked</h3>
                <span className={cn("text-sm", selectedItem.blocked ? "text-rose-600 font-medium" : "text-slate-600 dark:text-slate-300")}>
                  {selectedItem.blocked ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Create Work Item</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-500 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateWorkItem} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Title</label>
                  <input
                    type="text"
                    required
                    value={newItem.title}
                    onChange={e => setNewItem({...newItem, title: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
                  <select
                    value={newItem.type}
                    onChange={e => setNewItem({...newItem, type: e.target.value as any})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="Epic">Epic</option>
                    <option value="Story">Story</option>
                    <option value="Task">Task</option>
                    <option value="Bug">Bug</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={3}
                  value={newItem.description}
                  onChange={e => setNewItem({...newItem, description: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Assignee</label>
                  <select
                    value={newItem.assigneeId}
                    onChange={e => setNewItem({...newItem, assigneeId: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="">Unassigned</option>
                    {data.resources.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Story Points</label>
                  <input
                    type="number"
                    value={newItem.storyPoints}
                    onChange={e => setNewItem({...newItem, storyPoints: Number(e.target.value)})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Priority</label>
                  <select
                    value={newItem.priority}
                    onChange={e => setNewItem({...newItem, priority: e.target.value as any})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Start Date</label>
                  <input
                    type="date"
                    value={newItem.startDate || ''}
                    onChange={e => setNewItem({...newItem, startDate: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Due Date</label>
                  <input
                    type="date"
                    value={newItem.dueDate || ''}
                    onChange={e => setNewItem({...newItem, dueDate: e.target.value})}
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
                  Create Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
