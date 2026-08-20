import React, { useState } from 'react';
import { Sidebar, NavSection, ViewMode } from './Sidebar';
import { Navbar } from './Navbar';
import { OfflineBanner } from '../pwa/OfflineBanner';
import { ServerHealth, CategoryFilter, Todo } from '../../types';
import { SettingsModal } from '../settings/SettingsModal';
import { CreateTodoPayload } from '../../services/api';

interface MainLayoutProps {
  children: React.ReactNode;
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
  health?: ServerHealth | null;
  loading: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
  onOpenShortcuts?: () => void;
  onOpenAuth?: () => void;
  onOpenDataMobility?: () => void;
  onOpenSettings?: () => void;
  onNavigateToAdmin?: () => void;
  todos?: Todo[];
  onImportTasks?: (tasks: CreateTodoPayload[]) => Promise<number>;
  search?: string;
  onSearchChange?: (val: string) => void;
}

const sectionTitles: Record<NavSection, string> = {
  upcoming: 'Upcoming',
  today: 'Today',
  calendar: 'Calendar',
  sticky_wall: 'Sticky Wall',
  kanban: 'Board',
  all: 'All Tasks',
  active: 'Active Tasks',
  completed: 'Completed Tasks',
  high_priority: 'High Priority',
};

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  currentSection,
  onSelectSection,
  viewMode = 'tasks',
  onViewModeChange,
  selectedCategory = 'all',
  onSelectCategory,
  categoryCounts = {},
  stats,
  health,
  loading,
  onRefresh,
  onOpenCreate,
  onOpenShortcuts,
  onOpenAuth,
  onOpenDataMobility,
  onOpenSettings,
  onNavigateToAdmin,
  todos = [],
  onImportTasks = async () => 0,
  search,
  onSearchChange,
}) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const getHeaderTitle = () => {
    if (selectedCategory && selectedCategory !== 'all') {
      return `${selectedCategory}`;
    }
    if (viewMode === 'analytics') return 'Insights';
    if (viewMode === 'calendar') return 'Calendar';
    if (viewMode === 'sticky_wall') return 'Sticky Wall';
    if (viewMode === 'kanban') return 'Board';
    return sectionTitles[currentSection] || 'Tasks';
  };

  const handleOpenSettingsModal = () => {
    if (onOpenSettings) {
      onOpenSettings();
    } else {
      setIsSettingsOpen(true);
    }
  };

  const printableDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      id="main-layout-shell"
      className="min-h-screen bg-[#FBFBFA] flex flex-col lg:flex-row text-neutral-800 antialiased selection:bg-neutral-900 selection:text-white font-sans"
    >
      {/* Sidebar Navigation */}
      <Sidebar
        currentSection={currentSection}
        onSelectSection={onSelectSection}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        categoryCounts={categoryCounts}
        stats={stats}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenCreate={onOpenCreate}
        onOpenSettings={handleOpenSettingsModal}
        onOpenShortcuts={onOpenShortcuts}
        onOpenAuth={onOpenAuth}
        onOpenDataMobility={onOpenDataMobility}
        onNavigateToAdmin={onNavigateToAdmin}
      />

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Navbar */}
        <Navbar
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
          onOpenCreate={onOpenCreate}
          onOpenSettings={handleOpenSettingsModal}
          onOpenAuth={onOpenAuth}
          onRefresh={onRefresh}
          loading={loading}
          currentSectionTitle={getHeaderTitle()}
          search={search}
          onSearchChange={onSearchChange}
          totalCount={stats.total}
          completedCount={stats.completed}
        />

        {/* Offline Notification Strip */}
        <OfflineBanner />

        {/* Print-Only Header */}
        <div className="print-only hidden p-6 border-b border-neutral-300">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">TaskFlow</h1>
              <p className="text-xs text-neutral-500">{printableDate}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono text-neutral-600">
                {stats.completed}/{stats.total} Tasks Completed
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Viewport */}
        <main
          id="main-workspace-content"
          role="main"
          className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5"
        >
          {children}
        </main>
      </div>

      {/* Settings & Preferences Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        todos={todos}
        onImportTasks={onImportTasks}
      />
    </div>
  );
};

export default MainLayout;
