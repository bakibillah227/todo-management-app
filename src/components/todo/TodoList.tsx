import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TodoCard } from './TodoCard';
import { TodoListSkeleton } from '../ui/Skeleton';
import { Todo } from '../../types';
import { Plus, SearchX, Inbox, CalendarCheck, Sparkles } from 'lucide-react';

interface TodoListProps {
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
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  onOpenCreate?: () => void;
  section?: string;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export const TodoList: React.FC<TodoListProps> = ({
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
  hasActiveFilters = false,
  onResetFilters,
  onOpenCreate,
  section = 'all',
  emptyTitle,
  emptySubtitle,
}) => {
  // Loading skeleton during initial fetch
  if (loading && todos.length === 0) {
    return <TodoListSkeleton count={4} />;
  }

  // Dynamic Empty State calculation according to specification
  if (todos.length === 0) {
    if (hasActiveFilters) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          id="todo-empty-search-state"
          className="bg-white border border-dashed border-neutral-200/90 rounded-xl p-8 sm:p-10 text-center"
        >
          <div className="w-9 h-9 rounded-lg bg-neutral-100 text-neutral-500 flex items-center justify-center mx-auto mb-2.5 border border-neutral-200/60">
            <SearchX className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-medium text-neutral-900">
            {emptyTitle || 'No matching tasks'}
          </h3>
          <p className="text-xs text-neutral-500 max-w-xs mx-auto mt-1 mb-4 leading-relaxed font-normal">
            {emptySubtitle || 'Try adjusting your search query or removing active filters.'}
          </p>
          {onResetFilters && (
            <button
              id="empty-state-reset-btn"
              type="button"
              onClick={onResetFilters}
              className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200/80 text-neutral-800 text-xs font-normal rounded-lg transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </motion.div>
      );
    }

    // Context-sensitive empty copy
    let defaultTitle = 'All caught up';
    let defaultSubtitle = 'No tasks remaining in this view.';
    let icon = <Inbox className="w-4 h-4" />;

    if (section === 'today') {
      defaultTitle = 'Nothing planned for today.';
      defaultSubtitle = 'Add a task or enjoy a restful focus day.';
      icon = <CalendarCheck className="w-4 h-4 text-emerald-600" />;
    } else if (section === 'upcoming') {
      defaultTitle = 'Your schedule is clear.';
      defaultSubtitle = 'No upcoming deadlines or scheduled events.';
      icon = <Sparkles className="w-4 h-4 text-neutral-500" />;
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        id="todo-empty-all-state"
        className="bg-white border border-dashed border-neutral-200/90 rounded-xl p-8 sm:p-10 text-center"
      >
        <div className="w-9 h-9 rounded-lg bg-neutral-100 text-neutral-500 flex items-center justify-center mx-auto mb-2.5 border border-neutral-200/60">
          {icon}
        </div>
        <h3 className="text-xs font-medium text-neutral-900">
          {emptyTitle || defaultTitle}
        </h3>
        <p className="text-xs text-neutral-500 max-w-xs mx-auto mt-1 mb-4 leading-relaxed font-normal">
          {emptySubtitle || defaultSubtitle}
        </p>
        {onOpenCreate && (
          <button
            id="empty-state-create-btn"
            type="button"
            onClick={onOpenCreate}
            className="px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add task</span>
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <div id="todo-cards-container" className="space-y-1.5">
      <AnimatePresence mode="popLayout" initial={false}>
        {todos.map((todo) => {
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
    </div>
  );
};

export default TodoList;
