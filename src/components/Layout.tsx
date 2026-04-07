import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Layers, 
  Briefcase, 
  Users, 
  CalendarClock, 
  LineChart, 
  Target, 
  FileBarChart, 
  ArrowRightLeft, 
  Settings,
  HelpCircle,
  Info,
  Menu,
  X,
  ChevronRight,
  Clock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { getAppData } from '../data/store';
import { Project } from '../types';

const navItems = [
  { name: 'Home', path: '/', icon: LayoutDashboard },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
  { name: 'Programmes', path: '/programmes', icon: Layers },
  { name: 'Portfolios', path: '/portfolios', icon: Briefcase },
  { name: 'Resources', path: '/resources', icon: Users },
  { name: 'Capacity', path: '/capacity', icon: CalendarClock },
  { name: 'Forecasts', path: '/forecasts', icon: LineChart },
  { name: 'Intake', path: '/intake', icon: Target },
  { name: 'Reports', path: '/reports', icon: FileBarChart },
];

const bottomNavItems = [
  { name: 'Settings', path: '/settings', icon: Settings },
  { name: 'Sample Data', path: '/sample-data', icon: HelpCircle },
  { name: 'About', path: '/about', icon: Info },
];

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const location = useLocation();

  useEffect(() => {
    const data = getAppData();
    if (data && data.projects) {
      const sorted = [...data.projects].sort((a, b) => {
        return new Date(b.updatedAt || b.plannedStart).getTime() - new Date(a.updatedAt || a.plannedStart).getTime();
      });
      setRecentProjects(sorted.slice(0, 5));
    }
  }, [location.pathname]); // Refresh when navigating

  // Generate breadcrumbs based on path
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0 flex flex-col",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800 justify-between shrink-0">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
            ProjectOps
          </span>
          <button className="md:hidden" onClick={() => setMobileMenuOpen(false)}>
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive && item.path === '/' && location.pathname !== '/' ? "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50" :
                  isActive 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50"
                )}
              >
                <item.icon className="mr-3 flex-shrink-0 h-5 w-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          {recentProjects.length > 0 && (
            <div className="mt-8 px-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                Recent Projects
              </h3>
              <div className="space-y-1">
                {recentProjects.map(project => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-1.5 text-sm text-slate-600 hover:text-blue-600 hover:bg-blue-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-blue-900/20 rounded-md truncate transition-colors"
                  >
                    {project.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <nav className="space-y-1">
            {bottomNavItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white" 
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50"
                )}
              >
                <item.icon className="mr-3 flex-shrink-0 h-5 w-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top bar */}
        <header className="h-16 flex-shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm flex items-center px-4 sm:px-6 lg:px-8 justify-between sticky top-0 z-30">
          <div className="flex items-center flex-1 min-w-0">
            <button 
              className="md:hidden mr-4 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 shrink-0"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Breadcrumbs */}
            <nav className="hidden sm:flex items-center text-sm text-slate-500 dark:text-slate-400 truncate">
              <Link to="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">Home</Link>
              {pathnames.map((value, index) => {
                const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                const isLast = index === pathnames.length - 1;
                
                // Try to find project name if it's a project ID
                let displayName = value.charAt(0).toUpperCase() + value.slice(1);
                if (pathnames[0] === 'projects' && index === 1) {
                  const project = recentProjects.find(p => p.id === value);
                  if (project) displayName = project.name;
                  else displayName = 'Project Details';
                }

                return (
                  <React.Fragment key={to}>
                    <ChevronRight className="w-4 h-4 mx-2 shrink-0" />
                    {isLast ? (
                      <span className="text-slate-900 dark:text-white font-medium truncate">{displayName}</span>
                    ) : (
                      <Link to={to} className="hover:text-slate-900 dark:hover:text-white transition-colors truncate">
                        {displayName}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center space-x-4 shrink-0 ml-4">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-medium text-sm shadow-sm">
              PM
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
