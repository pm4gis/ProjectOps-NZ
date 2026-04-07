import React, { useState, useEffect } from 'react';
import { getAppData, saveAppData } from '../data/store';
import { AppData, IntakeItem } from '../types';
import { Target, Plus, Search, Filter, MoreVertical, Sparkles, X } from 'lucide-react';
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { generateId, cn } from '../lib/utils';

export default function Intake() {
  const [data, setData] = useState<AppData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState<Partial<IntakeItem>>({
    title: '',
    description: '',
    sponsor: '',
    status: 'Draft',
    estimatedBudget: 0,
    strategicAlignmentScore: 5,
    riskScore: 5,
    roiScore: 5,
    weightedPriorityResult: 0,
    recommendedRank: 0,
  });

  useEffect(() => {
    setData(getAppData());
  }, []);

  if (!data) return null;

  const filteredItems = data.intakeItems.filter(i => 
    i.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.sponsor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const evaluatePrioritisation = async () => {
    setIsEvaluating(true);
    setEvaluationResult(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        You are an expert Portfolio Manager. Review the following intake items and provide a brief strategic evaluation of the portfolio's current demand. 
        Identify any imbalances or high-priority items that should be fast-tracked.
        
        Intake Items:
        ${JSON.stringify(data.intakeItems, null, 2)}
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
        }
      });
      
      setEvaluationResult(response.text || "No evaluation generated.");
    } catch (error) {
      console.error("Error evaluating prioritisation:", error);
      setEvaluationResult("Failed to generate evaluation. Please try again.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title || !newItem.sponsor) return;

    // Simple mock calculation for priority
    const priority = Math.round(((newItem.strategicAlignmentScore || 0) * 0.5 + (newItem.roiScore || 0) * 0.3 + (10 - (newItem.riskScore || 0)) * 0.2) * 10);

    const item: IntakeItem = {
      ...newItem,
      id: generateId(),
      weightedPriorityResult: priority,
      recommendedRank: data.intakeItems.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as IntakeItem;

    const newData = {
      ...data,
      intakeItems: [...data.intakeItems, item],
    };

    saveAppData(newData);
    setData(newData);
    setIsModalOpen(false);
    setNewItem({
      title: '',
      description: '',
      sponsor: '',
      status: 'Draft',
      estimatedBudget: 0,
      strategicAlignmentScore: 5,
      riskScore: 5,
      roiScore: 5,
      weightedPriorityResult: 0,
      recommendedRank: 0,
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Intake & Prioritisation</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage new demand and prioritize initiatives.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={evaluatePrioritisation}
            disabled={isEvaluating}
            className="inline-flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-700 shadow-sm text-sm font-medium rounded-md text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 mr-2 text-purple-500" />
            {isEvaluating ? 'Evaluating...' : 'AI Evaluation'}
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </button>
        </div>
      </div>

      {evaluationResult && (
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/50 rounded-xl p-6 shadow-sm">
          <div className="flex items-start space-x-3">
            <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400 mt-1 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-300 mb-2">AI Portfolio Evaluation</h3>
              <div className="prose prose-sm prose-purple dark:prose-invert max-w-none">
                {evaluationResult.split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md leading-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Search intake items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Intake Table */}
      <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Initiative</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sponsor</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Score</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rank</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-950 divide-y divide-slate-200 dark:divide-slate-800">
              {filteredItems.sort((a, b) => b.weightedPriorityResult - a.weightedPriorityResult).map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{item.description}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                      item.status === 'Approved' ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" :
                      item.status === 'Under Review' ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" :
                      "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    )}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                    {item.sponsor}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{item.weightedPriorityResult}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">/ 100</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                    #{item.recommendedRank}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-slate-400 hover:text-slate-500 dark:hover:text-slate-300">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Submit New Request</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-500 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Initiative Title</label>
                <input
                  type="text"
                  required
                  value={newItem.title}
                  onChange={e => setNewItem({...newItem, title: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={3}
                  required
                  value={newItem.description}
                  onChange={e => setNewItem({...newItem, description: e.target.value})}
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Sponsor</label>
                  <input
                    type="text"
                    required
                    value={newItem.sponsor}
                    onChange={e => setNewItem({...newItem, sponsor: e.target.value})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Estimated Budget</label>
                  <input
                    type="number"
                    value={newItem.estimatedBudget}
                    onChange={e => setNewItem({...newItem, estimatedBudget: Number(e.target.value)})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Strategic Alignment (1-10)</label>
                  <input
                    type="number"
                    min="1" max="10"
                    value={newItem.strategicAlignmentScore}
                    onChange={e => setNewItem({...newItem, strategicAlignmentScore: Number(e.target.value)})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">ROI Score (1-10)</label>
                  <input
                    type="number"
                    min="1" max="10"
                    value={newItem.roiScore}
                    onChange={e => setNewItem({...newItem, roiScore: Number(e.target.value)})}
                    className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Risk Score (1-10)</label>
                  <input
                    type="number"
                    min="1" max="10"
                    value={newItem.riskScore}
                    onChange={e => setNewItem({...newItem, riskScore: Number(e.target.value)})}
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
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
