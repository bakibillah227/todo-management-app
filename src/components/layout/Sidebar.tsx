import React, { useState } from 'react';
import {
  Check,
  X,
  Calendar,
  CalendarCheck,
  Clock,
  ChevronsRight,
  Columns3,
  StickyNote,
  Settings,
  LogOut,
  Sliders,
  User as UserIcon,
  Tag,
  ListTodo,
  ShieldCheck,
} from 'lucide-react';
import { CategoryFilter } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';

export type NavSection =
  | 'upcoming'
  | 'today'
  | 'calendar'
  | 'sticky_wall'
  | 'kanban'
  | 'all'
  | 'active'
  | 'completed'
  | 'high_priority';

export type ViewMode = 'tasks' | 'kanban' | 'calendar' | 'sticky_wall' | 'analytics' | 'settings' | 'admin';

interface SidebarProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  selectedCategory?: CategoryFilter;
  onSelectCategory?: (cat: CategoryFilter) => void;
  categoryCounts?: Record<string, number>;
  stats: {
    total: number;
    active: number;
    completed: number;
    highPriority: number;
    upcoming?: number;
    today?: number;
  };
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  onOpenCreate?: () => void;
  onOpenSettings?: () => void;
  onOpenShortcuts?: () => void;
  onOpenAuth?: () => void;
  onOpenDataMobility?: () => void;
  onNavigateToAdmin?: () => void;
}

const CATEGORY_ITEMS: { id: string; label: string; dotColor: string }[] = [
  { id: 'Work', label: 'Work', dotColor: 'bg-indigo-400' },
  { id: 'Personal', label: 'Personal', dotColor: 'bg-emerald-400' },
  { id: 'Study', label: 'Study', dotColor: 'bg-purple-400' },
  { id: 'Finance', label: 'Finance', dotColor: 'bg-amber-400' },
  { id: 'General', label: 'General', dotColor: 'bg-neutral-400' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  viewMode = 'tasks',
  onViewModeChange,
  selectedCategory = 'all',
  onSelectCategory,
  categoryCounts = {},
  stats,
  isOpenMobile = false,
  onCloseMobile,
  onOpenCreate,
  onOpenSettings,
  onOpenShortcuts,
  onOpenAuth,
  onOpenDataMobility,
  onNavigateToAdmin,
}) => {
  const { user, logout, isSuperAdmin } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);

  // Dynamic user data
  const userName = user?.name || 'Workspace User';
  const userEmail = user?.email || 'Authenticated Session';
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  const upcomingCount = stats.upcoming ?? stats.active;
  const todayCount = stats.today ?? stats.active;

  const handleNavClick = (section: NavSection, targetView: ViewMode = 'tasks') => {
    if (onSelectCategory && selectedCategory !== 'all') {
      onSelectCategory('all');
    }
    if (onViewModeChange) {
      onViewModeChange(targetView);
    }
    onSelectSection(section);
    if (onCloseMobile) onCloseMobile();
  };

  const handleCategoryClick = (catId: string) => {
    if (onViewModeChange && viewMode !== 'tasks') {
      onViewModeChange('tasks');
    }
    if (onSelectCategory) {
      onSelectCategory(selectedCategory === catId ? 'all' : (catId as CategoryFilter));
    }
    if (onCloseMobile) onCloseMobile();
  };

  const isUpcomingActive =
    viewMode === 'tasks' &&
    (currentSection === 'upcoming' || currentSection === 'all' || currentSection === 'active') &&
    selectedCategory === 'all';

  const isTodayActive =
    viewMode === 'tasks' && currentSection === 'today' && selectedCategory === 'all';

  const isCalendarActive = viewMode === 'calendar';
  const isStickyWallActive = viewMode === 'sticky_wall';
  const isKanbanActive = viewMode === 'kanban';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FBFBFA] border-r border-neutral-200/80 select-none text-neutral-800">
      {/* 1. Brand Header */}
      <div className="px-5 py-4 border-b border-neutral-200/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-md bg-neutral-900 flex items-center justify-center text-white shadow-xs">
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <span className="font-semibold text-neutral-900 tracking-tight text-sm">
            TaskFlow
          </span>
        </div>

        {/* Mobile close button */}
        {onCloseMobile && (
          <button
            id="sidebar-mobile-close-btn"
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1 text-neutral-400 hover:text-neutral-600 rounded-md hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 2. Primary Navigation & Organization Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Primary Navigation */}
        <div>
          <div className="px-2.5 mb-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
              Tasks
            </span>
          </div>

          <nav className="space-y-0.5" aria-label="Primary navigation">
            {/* Upcoming */}
            <button
              id="sidebar-nav-upcoming"
              type="button"
              onClick={() => handleNavClick('upcoming', 'tasks')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                isUpcomingActive
                  ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ChevronsRight
                  className={`w-3.5 h-3.5 ${
                    isUpcomingActive
                      ? 'text-neutral-900'
                      : 'text-neutral-400 group-hover:text-neutral-700'
                  }`}
                />
                <span>Upcoming</span>
              </div>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                  isUpcomingActive
                    ? 'bg-white text-neutral-900 font-medium shadow-2xs'
                    : 'text-neutral-400 group-hover:text-neutral-600'
                }`}
              >
                {upcomingCount}
              </span>
            </button>

            {/* Today */}
            <button
              id="sidebar-nav-today"
              type="button"
              onClick={() => handleNavClick('today', 'tasks')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                isTodayActive
                  ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CalendarCheck
                  className={`w-3.5 h-3.5 ${
                    isTodayActive
                      ? 'text-neutral-900'
                      : 'text-neutral-400 group-hover:text-neutral-700'
                  }`}
                />
                <span>Today</span>
              </div>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                  isTodayActive
                    ? 'bg-white text-neutral-900 font-medium shadow-2xs'
                    : 'text-neutral-400 group-hover:text-neutral-600'
                }`}
              >
                {todayCount}
              </span>
            </button>

            {/* Calendar */}
            <button
              id="sidebar-nav-calendar"
              type="button"
              onClick={() => handleNavClick('calendar', 'calendar')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                isCalendarActive
                  ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Calendar
                  className={`w-3.5 h-3.5 ${
                    isCalendarActive
                      ? 'text-neutral-900'
                      : 'text-neutral-400 group-hover:text-neutral-700'
                  }`}
                />
                <span>Calendar</span>
              </div>
            </button>

            {/* Sticky Wall */}
            <button
              id="sidebar-nav-sticky-wall"
              type="button"
              onClick={() => handleNavClick('sticky_wall', 'sticky_wall')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                isStickyWallActive
                  ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <StickyNote
                  className={`w-3.5 h-3.5 ${
                    isStickyWallActive
                      ? 'text-neutral-900'
                      : 'text-neutral-400 group-hover:text-neutral-700'
                  }`}
                />
                <span>Sticky Wall</span>
              </div>
            </button>

            {/* Board / Kanban */}
            <button
              id="sidebar-nav-kanban"
              type="button"
              onClick={() => handleNavClick('kanban', 'kanban')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                isKanbanActive
                  ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Columns3
                  className={`w-3.5 h-3.5 ${
                    isKanbanActive
                      ? 'text-neutral-900'
                      : 'text-neutral-400 group-hover:text-neutral-700'
                  }`}
                />
                <span>Board</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Organization / Lists Section */}
        <div>
          <div className="px-2.5 mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
              Lists
            </span>
            {selectedCategory !== 'all' && onSelectCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="text-[10px] text-neutral-400 hover:text-neutral-900 font-normal cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="space-y-0.5" role="list">
            {CATEGORY_ITEMS.map((cat) => {
              const isSelected = selectedCategory === cat.id && viewMode === 'tasks';
              const count = categoryCounts[cat.id] || 0;

              return (
                <button
                  key={cat.id}
                  id={`sidebar-category-${cat.id.toLowerCase()}`}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                    isSelected
                      ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-normal'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full ${cat.dotColor}`} />
                    <span>{cat.label}</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                      isSelected
                        ? 'bg-white text-neutral-900 font-medium shadow-2xs'
                        : 'text-neutral-400 group-hover:text-neutral-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Utility Section */}
        <div className="pt-2 border-t border-neutral-200/50 space-y-0.5">
          {isSuperAdmin && (
            <button
              id="sidebar-admin-btn"
              type="button"
              onClick={() => {
                if (onNavigateToAdmin) {
                  onNavigateToAdmin();
                } else if (onViewModeChange) {
                  onViewModeChange('admin');
                }
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                viewMode === 'admin'
                  ? 'bg-neutral-900 text-white shadow-2xs'
                  : 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className={`w-3.5 h-3.5 ${viewMode === 'admin' ? 'text-emerald-400' : 'text-neutral-600'}`} />
                <span>Admin Console</span>
              </div>
              <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.2 rounded bg-neutral-200/60 text-neutral-700 group-hover:bg-neutral-200">
                Admin
              </span>
            </button>
          )}

          <button
            id="sidebar-settings-btn"
            type="button"
            onClick={() => {
              if (onOpenSettings) onOpenSettings();
              else if (onViewModeChange) onViewModeChange('settings');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
              viewMode === 'settings'
                ? 'bg-neutral-900 text-white font-medium shadow-2xs'
                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
            }`}
          >
            <Settings className={`w-3.5 h-3.5 ${viewMode === 'settings' ? 'text-white' : 'text-neutral-400'}`} />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* 3. Authenticated User Profile & Sign Out */}
      <div className="p-3 border-t border-neutral-200/70 bg-neutral-50">
        {showLogoutConfirm ? (
          <div className="p-2.5 bg-white rounded-lg border border-neutral-200 shadow-2xs space-y-2">
            <p className="text-[11px] font-medium text-neutral-800 text-center">
              Sign out of TaskFlow?
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  logout();
                  setShowLogoutConfirm(false);
                }}
                className="flex-1 py-1 px-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded text-[11px] font-medium transition-colors cursor-pointer"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="py-1 px-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded text-[11px] font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (onOpenSettings) onOpenSettings();
                else if (onViewModeChange) onViewModeChange('settings');
              }}
              className="flex items-center gap-2.5 text-left group cursor-pointer flex-1 min-w-0 p-1 rounded-lg hover:bg-neutral-200/50 transition-colors focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
              title="Account Settings"
            >
              <div className="w-7 h-7 rounded-md bg-neutral-900 text-white flex items-center justify-center font-medium text-xs flex-shrink-0 shadow-xs relative">
                {userInitial}
                {isSuperAdmin && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-neutral-900 truncate flex items-center gap-1">
                  <span>{userName}</span>
                </div>
                <div className="text-[10px] text-neutral-400 truncate">
                  {userEmail}
                </div>
              </div>
            </button>

            <button
              id="sidebar-logout-btn"
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-200/60 rounded-md transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        id="sidebar-nav"
        className="hidden lg:block w-60 xl:w-64 h-screen sticky top-0 flex-shrink-0 z-30 no-print"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-neutral-900/30 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#FBFBFA] shadow-xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
