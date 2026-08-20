import React, { useState } from 'react';
import {
  Search,
  X,
  Plus,
  ArrowUpDown,
  RotateCcw,
  List,
  Columns3,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import { PriorityFilter, SortOption, CategoryFilter, AppViewMode } from '../../types';

interface HeaderBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  priority: PriorityFilter;
  onPriorityChange: (val: PriorityFilter) => void;
  category?: CategoryFilter;
  onCategoryChange?: (val: CategoryFilter) => void;
  tag?: string;
  onTagChange?: (val: string) => void;
  sort: SortOption;
  onSortChange: (val: SortOption) => void;
  viewMode?: AppViewMode;
  onViewModeChange?: (mode: AppViewMode) => void;
  onOpenCreate: () => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  search,
  onSearchChange,
  priority,
  onPriorityChange,
  category = 'all',
  onCategoryChange,
  tag = '',
  onTagChange,
  sort,
  onSortChange,
  viewMode = 'list',
  onViewModeChange,
  onOpenCreate,
  onResetFilters,
  hasActiveFilters,
}) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const isCategoryFiltered = category && category !== 'all';
  const isTagFiltered = tag && tag !== 'all';
  const isPriorityFiltered = priority && priority !== 'all';
  const isSearchFiltered = search && search.trim().length > 0;

  return (
    <div
      id="todo-header-bar"
      className="bg-white border border-neutral-200/80 rounded-2xl p-3 mb-4 shadow-2xs space-y-2.5 transition-all"
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        {/* 1. Clean Search input */}
        <div className="relative flex-1 min-w-[180px]">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            id="todo-header-search-input"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, notes..."
            className="w-full pl-8.5 pr-8 py-2 bg-neutral-50/70 border border-neutral-200/70 rounded-xl text-xs text-neutral-900 placeholder-neutral-400 focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none focus:bg-white transition-colors"
          />
          <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center">
            {search ? (
              <button
                id="clear-search-btn"
                type="button"
                onClick={() => onSearchChange('')}
                className="p-0.5 rounded text-neutral-400 hover:text-neutral-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[9px] font-mono text-neutral-400 bg-neutral-100 rounded border border-neutral-200 pointer-events-none">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* 2. Controls & Actions Group */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Compact Filter Popover/Toggle */}
          <button
            id="toggle-filters-btn"
            type="button"
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-normal border transition-colors cursor-pointer ${
              hasActiveFilters || isFiltersOpen
                ? 'bg-neutral-900 text-white border-neutral-900 font-medium'
                : 'bg-neutral-50/80 border-neutral-200/70 text-neutral-600 hover:bg-neutral-100'
            }`}
            title="Filter & sort options"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filter</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>

          {/* View Mode Switcher */}
          {onViewModeChange && (
            <div className="flex items-center bg-neutral-100/90 rounded-xl p-0.5 border border-neutral-200/60">
              <button
                id="view-mode-list-btn"
                type="button"
                onClick={() => onViewModeChange('list')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-neutral-900 shadow-2xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
                title="List View"
                aria-label="List"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden md:inline">List</span>
              </button>

              <button
                id="view-mode-kanban-btn"
                type="button"
                onClick={() => onViewModeChange('kanban')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'kanban'
                    ? 'bg-white text-neutral-900 shadow-2xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
                title="Board View"
                aria-label="Board"
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Board</span>
              </button>

              <button
                id="view-mode-calendar-btn"
                type="button"
                onClick={() => onViewModeChange('calendar')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-white text-neutral-900 shadow-2xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
                title="Calendar View"
                aria-label="Calendar"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Calendar</span>
              </button>
            </div>
          )}

          {/* Quick Create Task */}
          <button
            id="todo-header-create-btn"
            type="button"
            onClick={onOpenCreate}
            aria-label="New Task"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-medium transition-colors cursor-pointer shadow-xs focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add task</span>
          </button>
        </div>
      </div>

      {/* Progressively Disclosed Compact Filter & Sort Bar (only open on demand or if filtered) */}
      {(isFiltersOpen || hasActiveFilters) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100 text-xs animate-in fade-in duration-150">
          <div className="flex flex-wrap items-center gap-2">
            {/* Priority filter */}
            <select
              id="todo-filter-priority"
              value={priority}
              onChange={(e) => onPriorityChange(e.target.value as PriorityFilter)}
              className={`px-2.5 py-1 bg-neutral-50/70 border rounded-lg text-xs transition-colors focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
                isPriorityFiltered
                  ? 'border-neutral-900 text-neutral-900 font-medium bg-white'
                  : 'border-neutral-200/80 text-neutral-600'
              }`}
              aria-label="Filter by priority"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            {/* Sort Option */}
            <div className="flex items-center gap-1 bg-neutral-50/70 border border-neutral-200/80 rounded-lg px-2 py-1">
              <ArrowUpDown className="w-3 h-3 text-neutral-400" />
              <select
                id="todo-sort-select"
                value={sort}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="bg-transparent text-xs text-neutral-700 focus:outline-none cursor-pointer"
                aria-label="Sort tasks by"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority Level</option>
              </select>
            </div>

            {/* Reset Filters */}
            {hasActiveFilters && (
              <button
                id="reset-filters-btn"
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
                title="Reset all filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Active Filter Pill Summary */}
          {hasActiveFilters && (
            <div className="flex items-center gap-1 text-[11px] text-neutral-400">
              <span>Filtered View</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HeaderBar;
