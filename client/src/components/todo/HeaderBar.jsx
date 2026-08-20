import React from 'react';
import {
  Search,
  X,
  Plus,
  ArrowUpDown,
  Filter,
  RotateCcw,
} from 'lucide-react';

export const HeaderBar = ({
  search = '',
  onSearchChange = () => {},
  priority = 'all',
  onPriorityChange = () => {},
  sort = 'newest',
  onSortChange = () => {},
  onOpenCreate = () => {},
  onResetFilters = () => {},
  hasActiveFilters = false,
}) => {
  return (
    <div
      id="todo-header-bar"
      className="bg-white border border-[#E8ECEF] rounded-3xl p-3.5 sm:p-4 mb-6 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        
        {/* Real-time search bar */}
        <div className="relative flex-1 min-w-[240px]">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="todo-header-search-input"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title or notes..."
            className="w-full pl-9 pr-14 py-2.5 bg-[#F4F6FA]/70 border border-[#E8ECEF] rounded-2xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:outline-none focus:bg-white transition-all"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
            {search ? (
              <button
                id="clear-search-btn"
                type="button"
                onClick={() => onSearchChange('')}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
                aria-label="Clear search text"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-white rounded border border-slate-200 shadow-2xs pointer-events-none">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Priority & Sort dropdowns + New Task button */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          
          <div className="relative flex-1 sm:flex-initial">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Filter className="w-3.5 h-3.5" />
            </div>
            <select
              id="priority-filter-dropdown"
              value={priority}
              onChange={(e) => onPriorityChange(e.target.value)}
              aria-label="Filter by priority"
              className="w-full sm:w-auto appearance-none pl-8.5 pr-8 py-2.5 bg-[#F4F6FA]/70 border border-[#E8ECEF] rounded-2xl text-xs font-semibold text-slate-700 hover:bg-slate-100/60 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none cursor-pointer transition-all"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          <div className="relative flex-1 sm:flex-initial">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <ArrowUpDown className="w-3.5 h-3.5" />
            </div>
            <select
              id="sort-menu-dropdown"
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort tasks"
              className="w-full sm:w-auto appearance-none pl-8.5 pr-8 py-2.5 bg-[#F4F6FA]/70 border border-[#E8ECEF] rounded-2xl text-xs font-semibold text-slate-700 hover:bg-slate-100/60 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none cursor-pointer transition-all"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              id="reset-filters-shortcut-btn"
              type="button"
              onClick={onResetFilters}
              className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-2xl border border-[#E8ECEF] transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              title="Reset all filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <button
            id="header-bar-create-btn"
            type="button"
            onClick={onOpenCreate}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-md shadow-indigo-500/25 transition-all cursor-pointer active:scale-95 whitespace-nowrap min-h-[40px] focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Task</span>
          </button>

        </div>

      </div>
    </div>
  );
};

export default HeaderBar;
