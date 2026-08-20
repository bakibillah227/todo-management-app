import React from 'react';
import {
  Menu,
  Calendar,
  Plus,
  RefreshCw,
  Terminal,
  Database,
  CheckCircle,
  Keyboard,
} from 'lucide-react';

export const Navbar = ({
  onToggleMobileSidebar = () => {},
  onOpenCreate = () => {},
  onOpenApiInspector = () => {},
  onOpenShortcuts = () => {},
  onRefresh = () => {},
  loading = false,
  health = null,
  currentSectionTitle = 'Workspace Dashboard',
  totalCount = 0,
  completedCount = 0,
}) => {
  const isDbConnected = health?.database?.connected;
  const isMac =
    typeof navigator !== 'undefined' &&
    navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const modKey = isMac ? '⌘' : 'Ctrl';

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header
      id="main-navbar"
      className="bg-white border-b border-[#E8ECEF] sticky top-0 z-20 transition-all"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          {/* Left: Mobile Toggle & Title / Date */}
          <div className="flex items-center gap-3.5">
            
            {/* Mobile Hamburger Button */}
            <button
              id="mobile-sidebar-toggle-btn"
              type="button"
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 rounded-2xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-[#E8ECEF] cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              aria-label="Open sidebar navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {currentSectionTitle}
                </h1>
                
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  <CheckCircle className="w-3 h-3 text-emerald-500" />
                  <span>{completedCount}/{totalCount} Done</span>
                </span>
              </div>

              {/* Subtitle & Date indicator */}
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                <span className="hidden md:inline">Track, organize, and execute your high-priority items</span>
                <span className="hidden md:inline text-slate-300">&bull;</span>
                <span className="flex items-center gap-1 font-medium text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {todayFormatted}
                </span>
              </div>
            </div>

          </div>

          {/* Right: Actions & Tools */}
          <div className="flex items-center gap-2.5 self-end sm:self-auto flex-wrap">
            
            {/* Database indicator */}
            <div
              id="db-pill-indicator"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                isDbConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-900 border-amber-200'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-current" />
              <span className="w-1.5 h-1.5 rounded-full animate-pulse bg-current" />
              <span>{isDbConnected ? 'MongoDB' : 'Fallback Engine'}</span>
            </div>

            {/* Shortcut Guide Popover Button */}
            {onOpenShortcuts && (
              <button
                id="navbar-shortcuts-guide-btn"
                type="button"
                onClick={onOpenShortcuts}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F6FA] hover:bg-slate-200/70 text-slate-700 border border-[#E8ECEF] transition-all cursor-pointer shadow-2xs focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
                title="Keyboard Shortcuts (Press ?)"
              >
                <Keyboard className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Shortcuts</span>
                <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white rounded border border-slate-200 text-slate-500">
                  ?
                </kbd>
              </button>
            )}

            {/* REST API Inspector Button */}
            <button
              id="navbar-api-explorer-btn"
              type="button"
              onClick={onOpenApiInspector}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F6FA] hover:bg-slate-200/70 text-slate-700 border border-[#E8ECEF] transition-all cursor-pointer shadow-2xs focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
            >
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">REST API</span>
              <span className="sm:hidden">API</span>
            </button>

            {/* Refresh Button */}
            <button
              id="navbar-refresh-btn"
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-[#F4F6FA] border border-[#E8ECEF] transition-all cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              title="Refresh todos"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#4F46E5]' : ''}`} />
            </button>

            {/* New Task Button */}
            <button
              id="navbar-create-task-btn"
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-md shadow-indigo-500/25 transition-all cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              title={`New Task (${modKey}+K)`}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Task</span>
              <kbd className="hidden xl:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-white/20 rounded text-white/90">
                {modKey}+K
              </kbd>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;

