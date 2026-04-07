import React, { useState } from 'react';
import { 
  BookOpen, Search, ChevronRight, HelpCircle, 
  MessageSquare, ExternalLink, Play, Lightbulb,
  Layout, Database, BarChart3, Users, Target
} from 'lucide-react';
import { cn } from '../lib/utils';

const sections = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: Play,
    articles: [
      { id: 'overview', title: 'ProjectOps Overview', content: 'ProjectOps is a comprehensive Project Management Office (PMO) suite designed for portfolio, programme, and project management. It provides tools for tracking health, finances, resources, and RAID items.' },
      { id: 'navigation', title: 'Navigating the Suite', content: 'Use the sidebar to move between different modules. The Dashboard provides a high-level overview, while Projects and Programmes allow for detailed management.' },
      { id: 'data-model', title: 'Understanding the Data Model', content: 'Data is organized into Portfolios (highest level), Programmes (groups of related projects), and Projects (individual work initiatives).' }
    ]
  },
  {
    id: 'portfolio-management',
    title: 'Portfolio & Programmes',
    icon: Layout,
    articles: [
      { id: 'portfolio-health', title: 'Tracking Portfolio Health', content: 'Portfolio health is aggregated from the health of underlying programmes and projects. Use the Portfolio module to see rollups of budget and progress.' },
      { id: 'programme-benefits', title: 'Managing Benefits', content: 'Programmes focus on benefit realization. Track shared milestones and cross-project dependencies within the Programme module.' }
    ]
  },
  {
    id: 'project-execution',
    title: 'Project Execution',
    icon: Target,
    articles: [
      { id: 'raid-management', title: 'RAID Management', content: 'RAID stands for Risks, Actions, Issues, and Decisions. Every project should maintain an active RAID log to ensure transparency and mitigation.' },
      { id: 'work-items', title: 'Managing Work Items', content: 'Work items can be Tasks, Stories, or Bugs. They drive the project progress percentage and can be organized into Sprints.' },
      { id: 'milestones', title: 'Milestone Tracking', content: 'Milestones represent key delivery points. Their health is determined by their due date vs. current status.' }
    ]
  },
  {
    id: 'resources-capacity',
    title: 'Resources & Capacity',
    icon: Users,
    articles: [
      { id: 'resource-pool', title: 'Managing the Resource Pool', content: 'The Resource module lists all available staff, their roles, and skills. You can assign resources to projects to track utilization.' },
      { id: 'capacity-planning', title: 'Capacity Planning', content: 'The Capacity module shows a heatmap of resource allocations. Use this to identify over-allocated staff and resolve conflicts.' }
    ]
  },
  {
    id: 'reporting-insights',
    title: 'Reporting & Insights',
    icon: BarChart3,
    articles: [
      { id: 'executive-reports', title: 'Executive Reporting', content: 'The Reports module offers various views: Executive (high-level), Portfolio, and RAID summaries. All reports are print-friendly.' },
      { id: 'forecasting', title: 'Project Forecasting', content: 'Forecasts are calculated based on open work, historical velocity, and identified risks. The confidence score indicates the reliability of the forecast.' }
    ]
  }
];

export default function Help() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState(sections[0].id);
  const [activeArticle, setActiveArticle] = useState(sections[0].articles[0].id);

  const filteredSections = sections.map(section => ({
    ...section,
    articles: section.articles.filter(article => 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(section => section.articles.length > 0);

  const currentArticle = sections
    .flatMap(s => s.articles)
    .find(a => a.id === activeArticle);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="text-center space-y-4 py-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">How can we help you today?</h1>
        <div className="max-w-2xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text"
            placeholder="Search documentation, guides, and tutorials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="space-y-6">
          {filteredSections.map((section) => (
            <div key={section.id} className="space-y-2">
              <h3 className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <section.icon className="w-3.5 h-3.5" />
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.articles.map((article) => (
                  <button
                    key={article.id}
                    onClick={() => {
                      setActiveSection(section.id);
                      setActiveArticle(article.id);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2 rounded-xl text-sm transition-all flex items-center justify-between group",
                      activeArticle === article.id 
                        ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-medium" 
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    )}
                  >
                    {article.title}
                    <ChevronRight className={cn(
                      "w-4 h-4 transition-transform",
                      activeArticle === article.id ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    )} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-8">
          {currentArticle ? (
            <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 min-h-[500px]">
              <div className="max-w-3xl space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm font-medium">
                    <BookOpen className="w-4 h-4" />
                    Documentation
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{currentArticle.title}</h2>
                </div>
                
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentArticle.content}
                  </p>
                  
                  <div className="mt-12 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                    <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      Pro Tip
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      You can export any report to PDF using the print button in the Reports module. This is perfect for weekly stakeholder updates.
                    </p>
                  </div>
                </div>

                <div className="pt-12 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Was this helpful?</span>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-xs transition-colors">Yes</button>
                      <button className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-xs transition-colors">No</button>
                    </div>
                  </div>
                  <button className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                    Ask the community
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full">
                <Search className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No results found</h3>
                <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or browse the categories.</p>
              </div>
            </div>
          )}

          {/* Support Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-indigo-600 rounded-2xl p-6 text-white flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-xl">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="font-bold">Contact Support</h3>
                <p className="text-sm text-indigo-100">Need direct assistance? Our support team is available 24/7 for enterprise customers.</p>
                <button className="text-sm font-bold underline underline-offset-4">Open a ticket</button>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 flex items-start gap-4">
              <div className="p-3 bg-slate-100 dark:bg-slate-900 rounded-xl">
                <HelpCircle className="w-6 h-6 text-slate-600 dark:text-slate-400" />
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 dark:text-white">FAQ</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Quick answers to the most common questions about ProjectOps.</p>
                <button className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">View all FAQs</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
