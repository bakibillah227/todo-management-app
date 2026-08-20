import React from 'react';
import { Todo } from '../../types';
import { TodoList } from '../todo/TodoList';
import { Plus, Sun, Sunrise, Sunset, Moon, CalendarCheck2 } from 'lucide-react';

interface TodayViewProps {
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
  onOpenCreate: () => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  todos,
  loading,
  onToggle,
  onEdit,
  onDelete,
  onToggleSubtask,
  onSelectCategory,
  onSelectTag,
  togglingIds,
  deletingIds,
  onOpenCreate,
  hasActiveFilters = false,
  onResetFilters,
}) => {
  // Format current date
  const now = new Date();
  const dateFormatted = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Group tasks into contextual day sections (Morning, Afternoon, Evening, Anytime)
  const morningTasks: Todo[] = [];
  const afternoonTasks: Todo[] = [];
  const eveningTasks: Todo[] = [];
  const anytimeTasks: Todo[] = [];

  todos.forEach((todo) => {
    if (!todo.dueDate) {
      anytimeTasks.push(todo);
      return;
    }
    const d = new Date(todo.dueDate);
    const hours = d.getHours();
    const minutes = d.getMinutes();

    if (hours === 0 && minutes === 0) {
      anytimeTasks.push(todo);
    } else if (hours < 12) {
      morningTasks.push(todo);
    } else if (hours < 17) {
      afternoonTasks.push(todo);
    } else {
      eveningTasks.push(todo);
    }
  });

  const hasAnySections =
    morningTasks.length > 0 ||
    afternoonTasks.length > 0 ||
    eveningTasks.length > 0;

  return (
    <div id="today-view-container" className="space-y-6">
      {/* 1. Page Title & Contextual Subtitle Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-neutral-200/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Today
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-0.5">
            {dateFormatted} &middot; Your tasks for today.
          </p>
        </div>

        {/* Quick add button directly under hierarchy */}
        <button
          id="today-quick-add-btn"
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-medium transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add task</span>
        </button>
      </div>

      {/* Empty State if no tasks for today */}
      {todos.length === 0 ? (
        <TodoList
          todos={[]}
          loading={loading}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          onOpenCreate={onOpenCreate}
          section="today"
          hasActiveFilters={hasActiveFilters}
          onResetFilters={onResetFilters}
          emptyTitle="Nothing planned for today."
          emptySubtitle="Your schedule is clear. Take a breath or add a new task."
        />
      ) : hasAnySections ? (
        /* 2. Structured Time Sections: Morning, Afternoon, Evening, Anytime */
        <div className="space-y-6">
          {morningTasks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600 px-1">
                <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                <span>Morning</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  ({morningTasks.length})
                </span>
              </div>
              <TodoList
                todos={morningTasks}
                loading={false}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onSelectCategory={onSelectCategory}
                onSelectTag={onSelectTag}
                togglingIds={togglingIds}
                deletingIds={deletingIds}
              />
            </div>
          )}

          {afternoonTasks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600 px-1">
                <Sun className="w-3.5 h-3.5 text-amber-600" />
                <span>Afternoon</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  ({afternoonTasks.length})
                </span>
              </div>
              <TodoList
                todos={afternoonTasks}
                loading={false}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onSelectCategory={onSelectCategory}
                onSelectTag={onSelectTag}
                togglingIds={togglingIds}
                deletingIds={deletingIds}
              />
            </div>
          )}

          {eveningTasks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600 px-1">
                <Sunset className="w-3.5 h-3.5 text-neutral-500" />
                <span>Evening</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  ({eveningTasks.length})
                </span>
              </div>
              <TodoList
                todos={eveningTasks}
                loading={false}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onSelectCategory={onSelectCategory}
                onSelectTag={onSelectTag}
                togglingIds={togglingIds}
                deletingIds={deletingIds}
              />
            </div>
          )}

          {anytimeTasks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600 px-1">
                <CalendarCheck2 className="w-3.5 h-3.5 text-neutral-400" />
                <span>Anytime Today</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  ({anytimeTasks.length})
                </span>
              </div>
              <TodoList
                todos={anytimeTasks}
                loading={false}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onSelectCategory={onSelectCategory}
                onSelectTag={onSelectTag}
                togglingIds={togglingIds}
                deletingIds={deletingIds}
              />
            </div>
          )}
        </div>
      ) : (
        /* If all tasks have no specific time set, render directly in one unified list */
        <TodoList
          todos={todos}
          loading={loading}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleSubtask={onToggleSubtask}
          onSelectCategory={onSelectCategory}
          onSelectTag={onSelectTag}
          togglingIds={togglingIds}
          deletingIds={deletingIds}
          onOpenCreate={onOpenCreate}
        />
      )}
    </div>
  );
};

export default TodayView;
