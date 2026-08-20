import React, { useState } from 'react';
import { Sidebar } from './Sidebar.jsx';
import { Navbar } from './Navbar.jsx';

const sectionTitles = {
  all: 'Workspace Dashboard',
  active: 'Active Tasks',
  completed: 'Completed Tasks',
  high_priority: 'High Priority Focus',
};

export const MainLayout = ({
  children,
  currentSection = 'all',
  onSelectSection = () => {},
  stats = { total: 0, active: 0, completed: 0, highPriority: 0 },
  health = null,
  loading = false,
  onRefresh = () => {},
  onOpenCreate = () => {},
  onOpenApiInspector = () => {},
  onOpenShortcuts = () => {},
}) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div id="main-layout-shell" className="min-h-screen bg-[#F4F6FA] flex flex-col lg:flex-row text-slate-800 antialiased selection:bg-[#4F46E5] selection:text-white">
      
      {/* Sidebar Navigation */}
      <Sidebar
        currentSection={currentSection}
        onSelectSection={onSelectSection}
        stats={stats}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenCreate={onOpenCreate}
        onOpenShortcuts={onOpenShortcuts}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        
        {/* Top Navbar */}
        <Navbar
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
          onOpenCreate={onOpenCreate}
          onOpenApiInspector={onOpenApiInspector}
          onOpenShortcuts={onOpenShortcuts}
          onRefresh={onRefresh}
          loading={loading}
          health={health}
          currentSectionTitle={sectionTitles[currentSection] || 'Workspace Dashboard'}
          totalCount={stats.total}
          completedCount={stats.completed}
        />

        {/* Content Container */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#E8ECEF] bg-white/60 py-4 px-6 text-center text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Focus Workspace &bull; Sprint 3 Layout Shell</span>
            <span className="font-mono text-[11px] text-slate-400">MERN REST API Architecture</span>
          </div>
        </footer>

      </div>

    </div>
  );
};

export default MainLayout;
