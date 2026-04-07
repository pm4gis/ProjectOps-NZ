import React, { useState, useEffect, useRef } from 'react';
import { resetAppData, getAppData, saveAppData } from '../data/store';
import { 
  RotateCcw, Download, Upload, Moon, Sun, Monitor,
  Layout, Coins, Calendar, Clock, Bell, Shield,
  CheckCircle2, AlertCircle, Trash2, Save,
  FileSpreadsheet, FileJson, AlertTriangle, X,
  ChevronRight, Search, Filter, Database,
  ArrowRight, Check, Info, HelpCircle
} from 'lucide-react';
import { cn, generateId } from '../lib/utils';
import { AppData, Project, WorkItem, RaidItem, Sprint, Comment, ChangeRequest } from '../types';

export default function Settings() {
  const [isDark, setIsDark] = useState(true);
  const [density, setDensity] = useState<'compact' | 'comfortable' | 'spacious'>('comfortable');
  const [currency, setCurrency] = useState('USD');
  const [weekStart, setWeekStart] = useState('Monday');
  const [effortUnit, setEffortUnit] = useState<'hours' | 'days'>('days');
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState('appearance');
  
  // Import/Export States
  const [importPreview, setImportPreview] = useState<any>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [exportProjectModal, setExportProjectModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<AppData | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const appData = getAppData();
    setData(appData);
    setIsDark(document.documentElement.classList.contains('dark'));
    if (appData.settings) {
      setDensity(appData.settings.density || 'comfortable');
      setCurrency(appData.settings.currency || 'USD');
      setWeekStart(appData.settings.weekStart || 'Monday');
      setEffortUnit(appData.settings.effortUnit || 'days');
    }
  }, []);

  const toggleDarkMode = (dark: boolean) => {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setIsDark(dark);
  };

  const handleSaveSettings = () => {
    if (!data) return;
    saveAppData({
      ...data,
      settings: {
        density,
        currency,
        weekStart,
        effortUnit,
        isDark
      }
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleExportJson = () => {
    const appData = getAppData();
    const blob = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projectops-full-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const appData = getAppData();
    if (!appData.projects.length) return;

    const csvData = appData.projects.map(p => ({
      ID: p.id,
      Code: p.code,
      Name: p.name,
      Status: p.status,
      Health: p.health,
      PM: p.projectManager,
      Sponsor: p.sponsor,
      'Planned Start': p.plannedStart,
      'Planned Finish': p.plannedFinish,
      'Baseline Budget': p.budgetBaseline,
      'Forecast Budget': p.budgetForecast,
      'Actual Cost': p.actualCost,
      'Percent Complete': p.percentComplete,
      Priority: p.priority,
      Methodology: p.methodology,
      Stage: p.lifecycleStage
    }));

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(row => Object.values(row).map(v => `"${v}"`).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projectops-projects-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const validateAppData = (json: any): string | null => {
    if (!json || typeof json !== 'object') return 'Invalid file format.';
    if (!Array.isArray(json.projects)) return 'Missing projects data.';
    if (!Array.isArray(json.resources)) return 'Missing resources data.';
    return null;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const error = validateAppData(json);
        if (error) {
          setImportError(error);
        } else {
          setImportPreview({
            type: 'full',
            data: json,
            stats: {
              projects: json.projects.length,
              workItems: (json.workItems || []).length,
              resources: json.resources.length,
              raidItems: (json.raidItems || []).length
            }
          });
          setImportError(null);
        }
      } catch (err) {
        setImportError('Error parsing JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (importPreview && importPreview.data) {
      setIsImporting(true);
      setTimeout(() => {
        saveAppData(importPreview.data);
        window.location.reload();
      }, 1000);
    }
  };

  const handleExportProject = (projectId: string) => {
    const appData = getAppData();
    const project = appData.projects.find(p => p.id === projectId);
    if (!project) return;

    const projectData = {
      version: '1.0',
      type: 'single-project',
      project,
      workItems: appData.workItems.filter(wi => wi.projectId === projectId),
      raidItems: appData.raidItems.filter(ri => ri.projectId === projectId),
      sprints: appData.sprints.filter(s => s.projectId === projectId),
      comments: appData.comments.filter(c => c.itemId === projectId || appData.workItems.filter(wi => wi.projectId === projectId).map(wi => wi.id).includes(c.itemId)),
      changeRequests: appData.changeRequests.filter(cr => cr.projectId === projectId)
    };

    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-export-${project.code}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportProjectModal(false);
  };

  const handleProjectFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.type === 'single-project' && json.project) {
          setImportPreview({
            type: 'project',
            data: json,
            stats: {
              name: json.project.name,
              code: json.project.code,
              workItems: json.workItems.length,
              raidItems: json.raidItems.length,
              sprints: json.sprints.length
            }
          });
          setImportError(null);
        } else {
          setImportError('Invalid project export file.');
        }
      } catch (err) {
        setImportError('Error parsing project file.');
      }
    };
    reader.readAsText(file);
  };

  const confirmProjectImport = () => {
    if (importPreview && importPreview.type === 'project') {
      const projectData = importPreview.data;
      const currentData = getAppData();
      
      // Check for duplicate ID/Code
      const existingProject = currentData.projects.find(p => p.id === projectData.project.id || p.code === projectData.project.code);
      
      let newProject = { ...projectData.project };
      if (existingProject) {
        // Generate new ID and Code if duplicate
        newProject.id = generateId();
        newProject.code = `${newProject.code}-COPY`;
        newProject.name = `${newProject.name} (Imported)`;
      }

      // Update all related items with new project ID
      const newWorkItems = projectData.workItems.map((wi: any) => ({ ...wi, projectId: newProject.id, id: generateId() }));
      const newRaidItems = projectData.raidItems.map((ri: any) => ({ ...ri, projectId: newProject.id, id: generateId() }));
      const newSprints = projectData.sprints.map((s: any) => ({ ...s, projectId: newProject.id, id: generateId() }));
      const newChangeRequests = projectData.changeRequests.map((cr: any) => ({ ...cr, projectId: newProject.id, id: generateId() }));
      
      const newData: AppData = {
        ...currentData,
        projects: [...currentData.projects, newProject],
        workItems: [...currentData.workItems, ...newWorkItems],
        raidItems: [...currentData.raidItems, ...newRaidItems],
        sprints: [...currentData.sprints, ...newSprints],
        changeRequests: [...currentData.changeRequests, ...newChangeRequests]
      };

      saveAppData(newData);
      window.location.reload();
    }
  };

  const handleResetData = () => {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      resetAppData();
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Configure your workspace and manage your data.</p>
        </div>
        <button 
          onClick={handleSaveSettings}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>

      {showSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl flex items-center gap-3 text-emerald-800 dark:text-emerald-400 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5" />
          <p className="text-sm font-medium">Settings saved successfully!</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Navigation Sidebar */}
        <div className="space-y-1">
          {[
            { id: 'appearance', label: 'Appearance', icon: Layout },
            { id: 'localization', label: 'Localization', icon: Coins },
            { id: 'data', label: 'Data Management', icon: Database },
            { id: 'help', label: 'Help & Support', icon: HelpCircle },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                activeSection === item.id 
                  ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400" 
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="md:col-span-2 space-y-8">
          {activeSection === 'appearance' && (
            <section className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Layout className="w-5 h-5 text-indigo-500" />
                Appearance
              </h2>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-slate-900 dark:text-white">Interface Theme</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Choose between light and dark mode.</p>
                    </div>
                    <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                      <button 
                        onClick={() => toggleDarkMode(false)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                          !isDark ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        <Sun className="w-3.5 h-3.5" />
                        Light
                      </button>
                      <button 
                        onClick={() => toggleDarkMode(true)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                          isDark ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        <Moon className="w-3.5 h-3.5" />
                        Dark
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-700">
                    <div>
                      <h3 className="text-sm font-medium text-slate-900 dark:text-white">Display Density</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Adjust the amount of information on screen.</p>
                    </div>
                    <select 
                      value={density}
                      onChange={(e) => setDensity(e.target.value as any)}
                      className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="compact">Compact</option>
                      <option value="comfortable">Comfortable</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'localization' && (
            <section className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-emerald-500" />
                Localization & Units
              </h2>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
                        <Coins className="w-4 h-4 text-slate-400" />
                        Currency
                      </label>
                      <select 
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="AUD">AUD (A$)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        Week Starts On
                      </label>
                      <select 
                        value={weekStart}
                        onChange={(e) => setWeekStart(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="Monday">Monday</option>
                        <option value="Sunday">Sunday</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        Effort Units
                      </label>
                      <select 
                        value={effortUnit}
                        onChange={(e) => setEffortUnit(e.target.value as any)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="days">Person Days</option>
                        <option value="hours">Person Hours</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'data' && (
            <section className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-500" />
                Data Management
              </h2>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-6">
                <div className="space-y-6">
                  {/* Full System Backup */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Full System Backup</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Export or restore the entire application dataset.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={handleExportJson}
                          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
                        >
                          <Download className="w-4 h-4" />
                          Export
                        </button>
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-sm"
                        >
                          <Upload className="w-4 h-4" />
                          Restore
                        </button>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          accept=".json" 
                          onChange={handleFileSelect} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Single Project Management */}
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Project Portability</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Export a single project with all its tasks, RAID, and sprints.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setExportProjectModal(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
                        >
                          <FileJson className="w-4 h-4" />
                          Export Project
                        </button>
                        <button 
                          onClick={() => projectFileInputRef.current?.click()}
                          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
                        >
                          <Upload className="w-4 h-4" />
                          Import Project
                        </button>
                        <input 
                          type="file" 
                          ref={projectFileInputRef} 
                          className="hidden" 
                          accept=".json" 
                          onChange={handleProjectFileSelect} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* CSV Export */}
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Spreadsheet Export</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Download project list as CSV for external analysis.</p>
                    </div>
                    <button 
                      onClick={handleExportCsv}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-sm font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-all"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Export CSV
                    </button>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-700">
                  <div className="flex items-start justify-between gap-4 p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl border border-rose-100 dark:border-rose-900/20">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Danger Zone
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Resetting will permanently delete all your data and restore the initial sample dataset.
                      </p>
                    </div>
                    <button 
                      onClick={handleResetData}
                      className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-xl text-sm font-bold hover:bg-rose-700 transition-all shadow-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset All Data
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'help' && (
            <section className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-500" />
                Help & Support
              </h2>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Quick Start Guide</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Welcome to ProjectOps! Start by adding your team members in the Resources tab, then create your first project. Use the Dashboard to track overall health and the Reports tab for deep dives.
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Keyboard Shortcuts</h3>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-500">New Project</span>
                        <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-sm text-slate-900 dark:text-white">N</kbd>
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-500">Search</span>
                        <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-sm text-slate-900 dark:text-white">/</kbd>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Export Project Modal */}
      {exportProjectModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Export Project</h2>
              <button onClick={() => setExportProjectModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search projects by name or code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                {data?.projects
                  .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(project => (
                    <button
                      key={project.id}
                      onClick={() => handleExportProject(project.id)}
                      className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-all group"
                    >
                      <div className="text-left">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{project.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{project.code} &bull; {project.status}</div>
                      </div>
                      <Download className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Import Preview Modal */}
      {importPreview && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-indigo-50 dark:bg-indigo-900/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Import Preview</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Review data before applying</p>
                </div>
              </div>
              <button onClick={() => setImportPreview(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {importPreview.type === 'full' ? (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Database className="w-4 h-4 text-indigo-500" />
                      Full System Restore
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Projects</div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white">{importPreview.stats.projects}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Resources</div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white">{importPreview.stats.resources}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Work Items</div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white">{importPreview.stats.workItems}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">RAID Items</div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white">{importPreview.stats.raidItems}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-xl">
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800 dark:text-amber-400 leading-relaxed">
                      This will <strong>overwrite all current data</strong>. We recommend taking a backup of your current state first.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileJson className="w-4 h-4 text-indigo-500" />
                      Single Project Import
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">Project Name</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{importPreview.stats.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">Code</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{importPreview.stats.code}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2">
                        <div className="text-center">
                          <div className="text-[10px] text-slate-500 font-bold">Tasks</div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">{importPreview.stats.workItems}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] text-slate-500 font-bold">RAID</div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">{importPreview.stats.raidItems}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] text-slate-500 font-bold">Sprints</div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">{importPreview.stats.sprints}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 rounded-xl">
                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800 dark:text-blue-400 leading-relaxed">
                      This project will be added to your current list. If the ID or Code already exists, a copy will be created.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
              <button 
                onClick={() => setImportPreview(null)}
                className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={importPreview.type === 'full' ? confirmImport : confirmProjectImport}
                disabled={isImporting}
                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-sm disabled:opacity-50"
              >
                {isImporting ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Confirm Import
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {importError && (
        <div className="fixed bottom-6 right-6 p-4 bg-rose-600 text-white rounded-xl shadow-xl flex items-center gap-3 animate-in slide-in-from-bottom-4 duration-300 z-[60]">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{importError}</p>
          <button onClick={() => setImportError(null)} className="ml-2 hover:bg-rose-500 p-1 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
