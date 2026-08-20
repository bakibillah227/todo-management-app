import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TodoCard } from './TodoCard.jsx';
import { TodoListSkeleton } from '../ui/Skeleton.jsx';
import { Sparkles, Plus, SearchX } from 'lucide-react';

export const TodoList = ({
  todos = [],
  loading = false,
  onToggle = () => {},
  onEdit = () => {},
  onDelete = () => {},
  togglingIds = new Set(),
  deletingIds = new Set(),
  hasActiveFilters = false,
  onResetFilters = () => {},
  onOpenCreate = () => {},
}) => {
  if (loading && todos.length === 0) {
    return <TodoListSkeleton count={4} />;
  }

  if (todos.length === 0) {
    if (hasActiveFilters) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          id="todo-empty-search-state"
          className="bg-white border border-dashed border-[#E8ECEF] rounded-3xl p-10 sm:p-12 text-center shadow-xs"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3.5 border border-amber-100">
            <SearchX className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">No matching tasks found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5 leading-relaxed">
            We couldn&apos;t find any tasks matching your active search or filters. Try adjusting your query or resetting filters.
          </p>
          {onResetFilters && (
            <button
              id="empty-state-reset-btn"
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-2xl transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        id="todo-empty-all-state"
        className="bg-white border border-dashed border-[#E8ECEF] rounded-3xl p-10 sm:p-12 text-center shadow-xs"
      >
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center mx-auto mb-3.5 border border-indigo-100">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">All caught up!</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5 leading-relaxed">
          You don&apos;t have any tasks in this view. Add a new item to keep your momentum going.
        </p>
        {onOpenCreate && (
          <button
            id="empty-state-create-btn"
            type="button"
            onClick={onOpenCreate}
            className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold rounded-2xl transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-500/25 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create First Task</span>
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <div id="todo-cards-container" className="space-y-3.5">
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
