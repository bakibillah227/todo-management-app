import React from 'react';
import {
  LayoutDashboard,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  Sparkles,
  X,
  Zap,
  Keyboard,
} from 'lucide-react';

export const Sidebar = ({
  currentSection = 'all',
  onSelectSection = () => {},
  stats = { total: 0, active: 0, completed: 0, highPriority: 0 },
  isOpenMobile = false,
  onCloseMobile = () => {},
  onOpenCreate = () => {},
  onOpenShortcuts = () => {},
}) => {
  const completionPercentage =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const navItems = [
    {
      id: 'all',
      label: 'Dashboard',
      description: 'All tasks view',
      icon: LayoutDashboard,
      count: stats.total,
    },
    {
      id: 'active',
      label: 'Active Tasks',
      description: 'In progress',
      icon: Clock,
      count: stats.active,
    },
    {
      id: 'completed',
      label: 'Completed',
      description: 'Finished items',
      icon: CheckCircle2,
      count: stats.completed,
    },
    {
      id: 'high_priority',
      label: 'High Priority',
      description: 'Urgent focus',
      icon: Flame,
      count: stats.highPriority,
      isFlame: true,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E8ECEF] select-none">
      
      {/* 1. Workspace Branding Header */}
      <div className="p-5 border-b border-[#E8ECEF]/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-[#4F46E5] to-[#6366F1] flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Zap className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 tracking-tight text-sm">
                Focus Workspace
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-[#4F46E5] font-semibold text-[10px] uppercase tracking-wider border border-indigo-100">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Personal Task Engine</p>
          </div>
        </div>

        {/* Mobile close button */}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* 2. Main Navigation Menu */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5">
        <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentSection === item.id;

          return (
            <button
              key={item.id}
              id={`sidebar-nav-${item.id}`}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-150 group cursor-pointer ${
                isActive
                  ? 'bg-indigo-50/90 text-[#4F46E5] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`p-1.5 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-[#4F46E5] text-white'
                      : item.isFlame
                      ? 'bg-rose-50 text-rose-600 group-hover:bg-rose-100'
                      : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/70 group-hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="leading-tight">{item.label}</div>
                </div>
              </div>

              {/* Dynamic Task Count Badge */}
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                  isActive
                    ? 'bg-[#4F46E5] text-white shadow-2xs'
                    : item.isFlame && item.count > 0
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/80'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}

        {/* Shortcut reference link */}
        {onOpenShortcuts && (
          <div className="pt-3">
            <button
              id="sidebar-shortcuts-guide-btn"
              type="button"
              onClick={() => {
                onOpenShortcuts();
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-2xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100/60 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
            >
              <div className="flex items-center space-x-3">
                <div className="p-1.5 rounded-xl bg-slate-100 text-slate-500">
                  <Keyboard className="w-4 h-4" />
                </div>
                <span>Shortcuts</span>
              </div>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-white rounded border border-slate-200">
                ?
              </kbd>
            </button>
          </div>
        )}
      </div>

      {/* 3. Bottom Weekly Goal Progress Card */}
      <div className="p-4 border-t border-[#E8ECEF]/80">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-4 shadow-lg shadow-indigo-950/10 border border-slate-800 relative overflow-hidden">
          
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#6366F1]/20 rounded-full blur-xl pointer-events-none" />

          <div className="flex items-center justify-between mb-2.5 relative z-10">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-white/10 rounded-xl">
                <Target className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-slate-100">Weekly Goal</span>
            </div>
            <span className="text-xs font-extrabold text-indigo-300 font-mono">
              {completionPercentage}%
            </span>
          </div>

          <p className="text-[11px] text-slate-300 mb-3 relative z-10">
            {stats.completed} of {stats.total} total tasks finished this week.
          </p>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden mb-3 relative z-10">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-indigo-400 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, completionPercentage)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 relative z-10">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <Sparkles className="w-3 h-3" />
              {completionPercentage >= 100
                ? 'All goals achieved!'
                : completionPercentage >= 50
                ? 'Great progress!'
                : 'Keep pushing!'}
            </span>
            {onOpenCreate && (
              <button
                type="button"
                onClick={onOpenCreate}
                className="text-white hover:text-indigo-200 font-semibold cursor-pointer underline underline-offset-2"
              >
                + Add task
              </button>
            )}
          </div>

        </div>
      </div>

    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 xl:w-72 h-screen sticky top-0 flex-shrink-0 z-30">
        {sidebarContent}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
