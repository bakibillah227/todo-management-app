import React from 'react';
import {
  Menu,
  Plus,
  Search,
  X,
  User as UserIcon,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SyncStatusIndicator } from '../ui/SyncStatusIndicator';

interface NavbarProps {
  onToggleMobileSidebar: () => void;
  onOpenCreate: () => void;
  onOpenSettings?: () => void;
  onOpenAuth?: () => void;
  onRefresh?: () => void;
  loading?: boolean;
  currentSectionTitle?: string;
  search?: string;
  onSearchChange?: (val: string) => void;
  totalCount?: number;
  completedCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleMobileSidebar,
  onOpenCreate,
  onOpenSettings,
  onOpenAuth,
  onRefresh,
  loading = false,
  currentSectionTitle = 'Tasks',
  search,
  onSearchChange,
  totalCount = 0,
  completedCount = 0,
}) => {
  const { user } = useAuth();
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  const isMac =
    typeof navigator !== 'undefined' &&
    navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const modKey = isMac ? '⌘' : 'Ctrl';

  return (
    <header
      id="main-navbar"
      className="bg-white border-b border-neutral-200/80 sticky top-0 z-20 transition-all no-print"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu Trigger & Section Title */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Hamburger Drawer Trigger */}
          <button
            id="mobile-sidebar-toggle-btn"
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-1.5 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-200/80 cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-base font-semibold tracking-tight text-neutral-900 truncate">
              {currentSectionTitle}
            </h1>
            <SyncStatusIndicator />
          </div>
        </div>

        {/* Center: Search Bar (if passed directly) */}
        {onSearchChange !== undefined && (
          <div className="hidden sm:block flex-1 max-w-sm mx-2">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-neutral-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                id="navbar-search-input"
                type="text"
                value={search || ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-8 pr-7 py-1.5 bg-neutral-50/70 hover:bg-neutral-50 focus:bg-white border border-neutral-200/80 rounded-lg text-xs text-neutral-800 placeholder-neutral-400 focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none transition-colors"
              />
              <div className="absolute inset-y-0 right-0 pr-2 flex items-center">
                {search ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="p-0.5 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                ) : (
                  <kbd className="text-[10px] font-mono text-neutral-400 pointer-events-none">
                    /
                  </kbd>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Right: Actions (Refresh, New Task, User Profile) */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Subtle Refresh button */}
          {onRefresh && (
            <button
              id="navbar-refresh-btn"
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer disabled:opacity-50 focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
              title="Refresh workspace"
              aria-label="Refresh workspace"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-neutral-900' : ''}`} />
            </button>
          )}

          {/* Primary New Task Action */}
          <button
            id="navbar-create-task-btn"
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-white transition-colors cursor-pointer shadow-xs focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
            title={`New Task (${modKey}+K)`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Task</span>
          </button>

          {/* User Profile Avatar Trigger */}
          <button
            id="navbar-user-profile-btn"
            type="button"
            onClick={() => {
              if (onOpenSettings) onOpenSettings();
              else if (onOpenAuth) onOpenAuth();
            }}
            className="w-7 h-7 rounded-md bg-neutral-900 text-white flex items-center justify-center text-xs font-medium shadow-xs hover:opacity-90 transition-opacity cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
            title={user?.name ? `${user.name} (${user.email})` : 'Account'}
            aria-label="Account Settings"
          >
            {userInitial}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
