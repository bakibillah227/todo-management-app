import React from 'react';
import { Todo } from '../../types';
import { TodoList } from '../todo/TodoList';
import { Plus, Calendar, CalendarDays, ChevronRight } from 'lucide-react';

interface UpcomingViewProps {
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

export const UpcomingView: React.FC<UpcomingViewProps> = ({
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
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const startOfWeekAfter = new Date(today);
  startOfWeekAfter.setDate(today.getDate() + 7);

  // Categorize tasks into date groups: Overdue, Today, Tomorrow, This Week, Next Week & Beyond, Someday (no due date)
  const overdueTasks: Todo[] = [];
  const todayTasks: Todo[] = [];
  const tomorrowTasks: Todo[] = [];
  const thisWeekTasks: Todo[] = [];
  const futureTasks: Todo[] = [];
  const somedayTasks: Todo[] = [];

  todos.forEach((todo) => {
    if (!todo.dueDate) {
      somedayTasks.push(todo);
      return;
    }
    const d = new Date(todo.dueDate);
    if (isNaN(d.getTime())) {
      somedayTasks.push(todo);
      return;
    }
    const taskDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());

    if (taskDate < today && !todo.completed) {
      overdueTasks.push(todo);
    } else if (taskDate.getTime() === today.getTime()) {
      todayTasks.push(todo);
    } else if (taskDate.getTime() === tomorrow.getTime()) {
      tomorrowTasks.push(todo);
    } else if (taskDate < startOfWeekAfter) {
      thisWeekTasks.push(todo);
    } else {
      futureTasks.push(todo);
    }
  });

  const sections = [
    {
      id: 'overdue',
      title: 'Overdue',
      subtitle: 'Tasks past their target deadline',
      tasks: overdueTasks,
      badgeColor: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'today',
      title: 'Today',
      subtitle: today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      tasks: todayTasks,
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'tomorrow',
      title: 'Tomorrow',
      subtitle: tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      tasks: tomorrowTasks,
      badgeColor: 'bg-neutral-100 text-neutral-700',
    },
    {
      id: 'thisWeek',
      title: 'This Week',
      subtitle: 'Upcoming in the next 7 days',
      tasks: thisWeekTasks,
      badgeColor: 'bg-neutral-100 text-neutral-700',
    },
    {
      id: 'future',
      title: 'Later',
      subtitle: 'Next week & beyond',
      tasks: futureTasks,
      badgeColor: 'bg-neutral-100 text-neutral-700',
    },
    {
      id: 'someday',
      title: 'No Due Date',
      subtitle: 'Tasks without a scheduled deadline',
      tasks: somedayTasks,
      badgeColor: 'bg-neutral-100 text-neutral-700',
    },
  ].filter((s) => s.tasks.length > 0);

  return (
    <div id="upcoming-view-container" className="space-y-6">
      {/* 1. Upcoming Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-neutral-200/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Upcoming
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-0.5">
            Organized by timeline and deadlines.
          </p>
        </div>

        <button
          id="upcoming-quick-add-btn"
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-medium transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add task</span>
        </button>
      </div>

      {/* Empty State if no tasks */}
      {todos.length === 0 ? (
        <TodoList
          todos={[]}
          loading={loading}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          onOpenCreate={onOpenCreate}
          section="upcoming"
          hasActiveFilters={hasActiveFilters}
          onResetFilters={onResetFilters}
          emptyTitle="Your schedule is clear."
          emptySubtitle="No upcoming deadlines on your radar."
        />
      ) : (
        /* 2. Structured Date Sections */
        <div className="space-y-6">
          {sections.map((sec) => (
            <div key={sec.id} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-semibold text-neutral-800 tracking-tight">
                    {sec.title}
                  </h2>
                  <span className="text-[11px] text-neutral-400 font-normal">
                    &middot; {sec.subtitle}
                  </span>
                </div>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${sec.badgeColor}`}
                >
                  {sec.tasks.length}
                </span>
              </div>

              <TodoList
                todos={sec.tasks}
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
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingView;
