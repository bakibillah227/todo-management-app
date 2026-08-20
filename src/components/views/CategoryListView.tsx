import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Todo } from '../../types';
import { TodoCard } from '../todo/TodoCard';
import { TodoListSkeleton } from '../ui/Skeleton';
import { Plus, CheckCircle2, Circle, ListFilter, Inbox, Sparkles } from 'lucide-react';
import { getCategoryTheme } from '../../utils/categoryTheme';

interface CategoryListViewProps {
  categoryName: string;
  todos: Todo[];
  loading: boolean;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleSubtask?: (todoId: string, subtaskId: string) => void;
  onSelectCategory?: (category: string) => void;
  onSelectTag?: (tag: string) => void;
  togglingIds?: Set<string>;
  deletingIds?: Set<string>;
  onOpenCreate: (defaultCategory?: string) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

export const CategoryListView: React.FC<CategoryListViewProps> = ({
  categoryName,
  todos,
  loading,
  onToggle,
  onEdit,
  onDelete,
  onToggleSubtask,
  onSelectCategory,
  onSelectTag,
  togglingIds = new Set(),
  deletingIds = new Set(),
  onOpenCreate,
  hasActiveFilters = false,
  onResetFilters,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed'>('all');

  const theme = getCategoryTheme(categoryName);

  // Compute active & completed metrics
  const activeTasks = useMemo(() => todos.filter((t) => !t.completed), [todos]);
  const completedTasks = useMemo(() => todos.filter((t) => t.completed), [todos]);

  const displayTasks = useMemo(() => {
    if (activeTab === 'active') return activeTasks;
    if (activeTab === 'completed') return completedTasks;
    return todos;
  }, [todos, activeTab, activeTasks, completedTasks]);

  if (loading && todos.length === 0) {
    return <TodoListSkeleton count={4} />;
  }

  return (
    <div id="category-list-view" className="space-y-4 animate-in fade-in duration-200">
      {/* 1. Clean Workspace / List Header without oversized stats cards */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100">
          <div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${theme.dotColor} flex-shrink-0`} />
              <h1 className="text-xl sm:text-2xl font-medium text-neutral-900 tracking-tight">
                {categoryName}
              </h1>
            </div>
            {/* Simple typography and contextual information */}
            <div className="flex items-center gap-2 text-xs text-neutral-500 font-normal mt-1">
              <span>
                {todos.length} {todos.length === 1 ? 'task' : 'tasks'}
              </span>
              <span>&bull;</span>
              <span className="text-neutral-700 font-medium">{activeTasks.length} active</span>
              <span>&bull;</span>
              <span>{completedTasks.length} completed</span>
            </div>
          </div>

          {/* Quick Add for this specific category */}
          <button
            id="category-add-task-btn"
            type="button"
            onClick={() => onOpenCreate(categoryName)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-normal transition-colors cursor-pointer self-start sm:self-auto shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add task to {categoryName}</span>
          </button>
        </div>

        {/* 2. Sub-tabs: All, Active, Completed */}
        <div className="flex items-center gap-2 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer border ${
              activeTab === 'all'
                ? 'bg-neutral-900 text-white border-neutral-900 font-medium'
                : 'bg-neutral-50/80 text-neutral-600 border-neutral-200/70 hover:bg-neutral-100'
            }`}
          >
            All ({todos.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer border ${
              activeTab === 'active'
                ? 'bg-neutral-900 text-white border-neutral-900 font-medium'
                : 'bg-neutral-50/80 text-neutral-600 border-neutral-200/70 hover:bg-neutral-100'
            }`}
          >
            Active ({activeTasks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer border ${
              activeTab === 'completed'
                ? 'bg-neutral-900 text-white border-neutral-900 font-medium'
                : 'bg-neutral-50/80 text-neutral-600 border-neutral-200/70 hover:bg-neutral-100'
            }`}
          >
            Completed ({completedTasks.length})
          </button>
        </div>
      </div>

      {/* 3. Task List */}
      <div className="space-y-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {displayTasks.map((todo) => {
            const id = todo._id || todo.id || '';
            return (
              <TodoCard
                key={id}
                todo={todo}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onSelectCategory={onSelectCategory}
                onSelectTag={onSelectTag}
                isToggling={togglingIds.has(id)}
                isDeleting={deletingIds.has(id)}
              />
            );
          })}
        </AnimatePresence>

        {/* Empty State */}
        {displayTasks.length === 0 && (
          <div className="bg-white border border-dashed border-neutral-200/90 rounded-2xl p-8 sm:p-10 text-center">
            <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto mb-2.5">
              <Inbox className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-medium text-neutral-900">
              {activeTab === 'completed'
                ? `No completed tasks in ${categoryName}`
                : activeTab === 'active'
                ? `No active tasks in ${categoryName}`
                : `No tasks in ${categoryName}`}
            </h3>
            <p className="text-xs text-neutral-400 max-w-xs mx-auto mt-1 mb-4 font-normal">
              {activeTab === 'completed'
                ? 'Check off active items as you complete them.'
                : `Add tasks to organize your ${categoryName.toLowerCase()} workflow.`}
            </p>
            {activeTab !== 'completed' && (
              <button
                type="button"
                onClick={() => onOpenCreate(categoryName)}
                className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-normal transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Task</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryListView;
