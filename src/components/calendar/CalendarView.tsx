import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Todo, Priority, CalendarViewType } from '../../types';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Clock,
  CheckCircle2,
  ListChecks,
  GripVertical,
  Inbox,
  Check,
} from 'lucide-react';
import { getCategoryTheme } from '../../utils/categoryTheme';

interface CalendarViewProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDateChange: (todoId: string, newDateIso: string | null) => Promise<void>;
  onCreateAtDate: (dateStr: string) => void;
  loading?: boolean;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  todos,
  onToggle,
  onEdit,
  onDateChange,
  onCreateAtDate,
  loading = false,
}) => {
  const [viewType, setViewType] = useState<CalendarViewType>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [draggedTodoId, setDraggedTodoId] = useState<string | null>(null);
  const [dropTargetDate, setDropTargetDate] = useState<string | null>(null);
  const [showUnscheduled, setShowUnscheduled] = useState<boolean>(false);

  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  }, []);

  // Group todos by date string (YYYY-MM-DD) and unscheduled
  const { todosByDate, unscheduledTodos } = useMemo(() => {
    const byDate: Record<string, Todo[]> = {};
    const unscheduled: Todo[] = [];

    todos.forEach((todo) => {
      if (todo.dueDate) {
        const d = new Date(todo.dueDate);
        if (!isNaN(d.getTime())) {
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
            d.getDate()
          ).padStart(2, '0')}`;
          if (!byDate[key]) byDate[key] = [];
          byDate[key].push(todo);
          return;
        }
      }
      unscheduled.push(todo);
    });

    return { todosByDate: byDate, unscheduledTodos: unscheduled };
  }, [todos]);

  // Navigation helpers
  const handlePrev = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewType === 'month') {
        next.setMonth(prev.getMonth() - 1);
      } else if (viewType === 'week') {
        next.setDate(prev.getDate() - 7);
      } else {
        next.setDate(prev.getDate() - 1);
      }
      return next;
    });
  };

  const handleNext = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewType === 'month') {
        next.setMonth(prev.getMonth() + 1);
      } else if (viewType === 'week') {
        next.setDate(prev.getDate() + 7);
      } else {
        next.setDate(prev.getDate() + 1);
      }
      return next;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Month days generation
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Monday as first day of week: 0 = Mon, ..., 6 = Sun
    const startDayIndex = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = lastDayOfMonth.getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const cells: Array<{
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      dateObj: Date;
    }> = [];

    // Overflow from previous month
    for (let i = startDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const dateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(dayNum).padStart(2, '0')}`;
      cells.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        dateObj: prevDate,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const thisDate = new Date(year, month, d);
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        dateObj: thisDate,
      });
    }

    // Overflow into next month to complete 5 or 6 weeks (multiple of 7)
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let n = 1; n <= remaining; n++) {
      const nextDate = new Date(year, month + 1, n);
      const dateStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(n).padStart(2, '0')}`;
      cells.push({
        dateStr,
        dayNumber: n,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        dateObj: nextDate,
      });
    }

    return cells;
  }, [currentDate, todayStr]);

  // Week days generation
  const weekDays = useMemo(() => {
    const curr = new Date(currentDate);
    const dayOfWeek = (curr.getDay() + 6) % 7; // Monday = 0
    const startOfWeek = new Date(curr);
    startOfWeek.setDate(curr.getDate() - dayOfWeek);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      days.push({
        dateStr,
        dayName: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        dayNumber: d.getDate(),
        isToday: dateStr === todayStr,
        dateObj: d,
      });
    }
    return days;
  }, [currentDate, todayStr]);

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, todoId: string) => {
    e.dataTransfer.setData('text/plain', todoId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTodoId(todoId);
  };

  const handleDragOver = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropTargetDate !== dateStr) {
      setDropTargetDate(dateStr);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, dateStr: string | null) => {
    e.preventDefault();
    setDropTargetDate(null);
    const todoId = e.dataTransfer.getData('text/plain') || draggedTodoId;
    setDraggedTodoId(null);

    if (!todoId) return;

    if (dateStr) {
      const targetDate = new Date(`${dateStr}T12:00:00.000Z`);
      await onDateChange(todoId, targetDate.toISOString());
    } else {
      await onDateChange(todoId, null);
    }
  };

  // Header Title
  const headerTitle = useMemo(() => {
    if (viewType === 'month') {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    if (viewType === 'week') {
      const first = weekDays[0].dateObj;
      const last = weekDays[6].dateObj;
      if (first.getMonth() === last.getMonth()) {
        return `${first.toLocaleDateString('en-US', {
          month: 'short',
        })} ${first.getDate()} – ${last.getDate()}, ${first.getFullYear()}`;
      }
      return `${first.toLocaleDateString('en-US', {
        month: 'short',
      })} ${first.getDate()} – ${last.toLocaleDateString('en-US', {
        month: 'short',
      })} ${last.getDate()}, ${first.getFullYear()}`;
    }
    return currentDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [currentDate, viewType, weekDays]);

  if (loading && todos.length === 0) {
    return (
      <div className="space-y-3.5" data-testid="calendar-loading-skeleton">
        <div className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-2xs">
          <div className="h-8 w-56 bg-neutral-200/70 animate-pulse rounded-lg" />
        </div>
        <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs overflow-hidden">
          <div className="grid grid-cols-7 gap-px bg-neutral-100">
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="bg-white p-2 min-h-[70px]">
                <div className="h-3 w-6 bg-neutral-200/60 animate-pulse rounded-md mb-2" />
                <div className="h-2.5 w-full bg-neutral-200/40 animate-pulse rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="calendar-view-container" className="space-y-3.5 animate-in fade-in duration-200">
      {/* 1. Minimal Top Calendar Header Controls */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-neutral-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Navigation & Month Hierarchy */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-neutral-100 rounded-lg p-0.5 border border-neutral-200/60">
            <button
              id="calendar-prev-btn"
              type="button"
              onClick={handlePrev}
              className="p-1 rounded-md hover:bg-white text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
              title="Previous"
              aria-label="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              id="calendar-today-btn"
              type="button"
              onClick={handleToday}
              className="px-2.5 py-0.5 text-xs font-normal text-neutral-700 hover:text-neutral-900 hover:bg-white rounded-md transition-all cursor-pointer font-mono"
            >
              Today
            </button>
            <button
              id="calendar-next-btn"
              type="button"
              onClick={handleNext}
              className="p-1 rounded-md hover:bg-white text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
              title="Next"
              aria-label="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-base font-medium text-neutral-900 tracking-tight flex items-center gap-2">
            <span>{headerTitle}</span>
          </h2>
        </div>

        {/* View Mode Switcher + Unscheduled Drawer Toggle */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Unscheduled toggle button */}
          <button
            type="button"
            onClick={() => setShowUnscheduled(!showUnscheduled)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-normal border transition-colors flex items-center gap-1.5 cursor-pointer ${
              showUnscheduled
                ? 'bg-neutral-900 text-white border-neutral-900 font-medium shadow-2xs'
                : 'bg-white text-neutral-600 border-neutral-200/80 hover:bg-neutral-50'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Unscheduled ({unscheduledTodos.length})</span>
          </button>

          {/* Segmented Month / Week / Day Switcher */}
          <div className="flex items-center p-0.5 bg-neutral-100 rounded-xl border border-neutral-200/60">
            {(['month', 'week', 'day'] as CalendarViewType[]).map((mode) => (
              <button
                key={mode}
                type="button"
                id={`calendar-view-${mode}-btn`}
                onClick={() => setViewType(mode)}
                className={`px-2.5 py-1 rounded-lg text-xs capitalize transition-colors cursor-pointer ${
                  viewType === mode
                    ? 'bg-white text-neutral-900 font-medium shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-900 font-normal'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Main Calendar Body with Optional Unscheduled Side Tray */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Calendar Grid Container */}
        <div className={showUnscheduled ? 'lg:col-span-9' : 'lg:col-span-12'}>
          {/* MONTH VIEW */}
          {viewType === 'month' && (
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs overflow-hidden">
              {/* Minimal Day Name Header */}
              <div className="grid grid-cols-7 border-b border-neutral-200/70 bg-neutral-50/50 text-center py-2 text-[11px] font-mono uppercase text-neutral-400">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                  <div key={day} className="tracking-wider">
                    {day}
                  </div>
                ))}
              </div>

              {/* Minimal Month Grid Cells */}
              <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-neutral-200/60">
                {monthDays.map((cell) => {
                  const dayTodos = todosByDate[cell.dateStr] || [];
                  const isDropTarget = dropTargetDate === cell.dateStr;

                  return (
                    <div
                      key={cell.dateStr}
                      id={`calendar-cell-${cell.dateStr}`}
                      onDragOver={(e) => handleDragOver(e, cell.dateStr)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, cell.dateStr)}
                      className={`min-h-[100px] sm:min-h-[110px] p-1.5 sm:p-2 flex flex-col justify-between transition-colors relative group ${
                        !cell.isCurrentMonth
                          ? 'bg-neutral-50/40 text-neutral-400'
                          : 'bg-white text-neutral-700'
                      } ${
                        isDropTarget
                          ? 'bg-neutral-100/90 ring-1 ring-neutral-400 ring-inset z-10'
                          : 'hover:bg-neutral-50/50'
                      }`}
                    >
                      {/* Cell Header: Day Number & Quick Add */}
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-mono inline-flex items-center justify-center w-5 h-5 rounded-md transition-all ${
                            cell.isToday
                              ? 'bg-neutral-900 text-white font-medium shadow-2xs'
                              : cell.isCurrentMonth
                              ? 'text-neutral-800'
                              : 'text-neutral-400'
                          }`}
                        >
                          {cell.dayNumber}
                        </span>

                        <button
                          type="button"
                          onClick={() => onCreateAtDate(cell.dateStr)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-800 transition-opacity cursor-pointer"
                          title={`Schedule task on ${cell.dateStr}`}
                          aria-label={`Add task on ${cell.dateStr}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Small task indicators: clean, integrated chips */}
                      <div className="flex-1 space-y-1 overflow-y-auto max-h-[80px] pr-0.5">
                        {dayTodos.map((todo) => {
                          const theme = getCategoryTheme(todo.category);
                          const subtasks = todo.subtasks || [];
                          const isBeingDragged = draggedTodoId === (todo._id || todo.id);

                          return (
                            <div
                              key={todo._id || todo.id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, todo._id || todo.id || '')}
                              onClick={() => onEdit(todo)}
                              className={`p-1 px-1.5 rounded-md border text-[11px] font-normal transition-all cursor-grab active:cursor-grabbing flex items-center justify-between gap-1 shadow-2xs ${
                                theme.pillBg
                              } ${theme.pillBorder} ${theme.pillText} ${
                                todo.completed ? 'opacity-50 line-through' : 'hover:border-neutral-400'
                              } ${isBeingDragged ? 'opacity-20 scale-95' : ''}`}
                            >
                              <div className="flex items-center gap-1 min-w-0 flex-1">
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} flex-shrink-0`}
                                />
                                <span className="truncate">{todo.title}</span>
                              </div>

                              {subtasks.length > 0 && (
                                <span className="text-[9px] font-mono px-1 rounded bg-white/80 flex-shrink-0">
                                  {subtasks.filter((s) => s.completed).length}/{subtasks.length}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* WEEK VIEW */}
          {viewType === 'week' && (
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs overflow-hidden">
              {/* Day Header */}
              <div className="grid grid-cols-7 border-b border-neutral-200/70 bg-neutral-50/50 text-center py-2.5 text-xs divide-x divide-neutral-200/60">
                {weekDays.map((d) => (
                  <div key={d.dateStr} className="px-1">
                    <div className="text-[10px] font-mono uppercase text-neutral-400">{d.dayName}</div>
                    <div
                      className={`text-xs font-mono mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-md ${
                        d.isToday ? 'bg-neutral-900 text-white font-medium' : 'text-neutral-800'
                      }`}
                    >
                      {d.dayNumber}
                    </div>
                  </div>
                ))}
              </div>

              {/* 7 Columns for the week */}
              <div className="grid grid-cols-7 min-h-[400px] divide-x divide-neutral-200/60">
                {weekDays.map((d) => {
                  const dayTodos = todosByDate[d.dateStr] || [];
                  const isDropTarget = dropTargetDate === d.dateStr;

                  return (
                    <div
                      key={d.dateStr}
                      onDragOver={(e) => handleDragOver(e, d.dateStr)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, d.dateStr)}
                      className={`p-2 flex flex-col justify-between transition-colors ${
                        isDropTarget ? 'bg-neutral-100/90 ring-1 ring-neutral-400' : 'hover:bg-neutral-50/30'
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[360px]">
                        {dayTodos.map((todo) => {
                          const theme = getCategoryTheme(todo.category);

                          return (
                            <div
                              key={todo._id || todo.id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, todo._id || todo.id || '')}
                              onClick={() => onEdit(todo)}
                              className={`p-2 rounded-lg border text-xs transition-all cursor-grab active:cursor-grabbing shadow-2xs ${
                                theme.pillBg
                              } ${theme.pillBorder} ${theme.pillText} ${
                                todo.completed ? 'opacity-50 line-through' : 'hover:border-neutral-400'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-1">
                                  <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
                                  <span className="text-[10px] uppercase font-mono tracking-wider opacity-80">
                                    {todo.category || 'General'}
                                  </span>
                                </div>
                                {todo.priority === 'high' && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                )}
                              </div>
                              <p className="line-clamp-2 leading-tight font-normal text-neutral-900 text-[11px]">
                                {todo.title}
                              </p>
                            </div>
                          );
                        })}

                        {dayTodos.length === 0 && (
                          <div className="text-[11px] text-neutral-300 text-center py-6 font-normal">
                            No tasks
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onCreateAtDate(d.dateStr)}
                        className="w-full mt-2 py-1 border border-dashed border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 text-neutral-400 hover:text-neutral-800 rounded-lg text-xs font-normal transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DAY VIEW */}
          {viewType === 'day' && (
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs p-5">
              {(() => {
                const dateKey = `${currentDate.getFullYear()}-${String(
                  currentDate.getMonth() + 1
                ).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
                const dayTodos = todosByDate[dateKey] || [];
                const isDropTarget = dropTargetDate === dateKey;

                return (
                  <div
                    onDragOver={(e) => handleDragOver(e, dateKey)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, dateKey)}
                    className={`rounded-xl transition-colors ${
                      isDropTarget ? 'bg-neutral-100/90 ring-1 ring-neutral-400' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100">
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900">
                          Scheduled Tasks ({dayTodos.length})
                        </h3>
                        <p className="text-xs text-neutral-400 font-normal mt-0.5">
                          Drag tasks here or click to edit/complete
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCreateAtDate(dateKey)}
                        className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-normal rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Schedule Task</span>
                      </button>
                    </div>

                    {dayTodos.length === 0 ? (
                      <div className="p-8 text-center border border-dashed border-neutral-200 rounded-xl bg-neutral-50/40">
                        <CalendarIcon className="w-6 h-6 text-neutral-300 mx-auto mb-2" />
                        <h4 className="text-xs font-medium text-neutral-700">
                          No tasks scheduled for this day
                        </h4>
                        <p className="text-xs text-neutral-400 mt-0.5 font-normal">
                          Drag a task from the unscheduled tray or create one above
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {dayTodos.map((todo) => {
                          const theme = getCategoryTheme(todo.category);
                          const subtasks = todo.subtasks || [];

                          return (
                            <div
                              key={todo._id || todo.id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, todo._id || todo.id || '')}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                                theme.pillBg
                              } ${theme.pillBorder} ${
                                todo.completed ? 'opacity-60' : 'hover:border-neutral-400'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onToggle(todo._id || todo.id || '')}
                                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
                                    todo.completed
                                      ? 'bg-neutral-900 border-neutral-900 text-white'
                                      : 'border-neutral-300 bg-white hover:border-neutral-900'
                                  }`}
                                  aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
                                >
                                  {todo.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </button>
                                <div className="min-w-0">
                                  <h4
                                    className={`text-xs font-medium ${
                                      todo.completed ? 'line-through text-neutral-400' : 'text-neutral-900'
                                    }`}
                                  >
                                    {todo.title}
                                  </h4>
                                  <div className="flex items-center gap-2 text-[10px] text-neutral-500 mt-0.5">
                                    <span className="flex items-center gap-1">
                                      <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
                                      <span>{todo.category || 'General'}</span>
                                    </span>
                                    <span>&bull;</span>
                                    <span className="capitalize">{todo.priority} Priority</span>
                                    {subtasks.length > 0 && (
                                      <>
                                        <span>&bull;</span>
                                        <span>
                                          {subtasks.filter((s) => s.completed).length}/{subtasks.length}{' '}
                                          subtasks
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => onEdit(todo)}
                                className="px-2.5 py-1 bg-white text-neutral-700 hover:bg-neutral-100 text-xs font-normal rounded-lg border border-neutral-200 transition-colors cursor-pointer"
                              >
                                Edit
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* 3. Unscheduled Tasks Tray */}
        {showUnscheduled && (
          <div className="lg:col-span-3 bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-neutral-600" />
                <h3 className="text-xs font-medium text-neutral-900">Unscheduled Tasks</h3>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-600">
                {unscheduledTodos.length}
              </span>
            </div>

            <p className="text-[11px] text-neutral-400 font-normal leading-relaxed">
              Drag any task onto a calendar cell to assign its due date.
            </p>

            {/* Drop target to remove due date */}
            <div
              onDragOver={(e) => handleDragOver(e, 'unscheduled')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, null)}
              className={`p-2.5 rounded-xl border-2 border-dashed text-center text-xs font-normal transition-all ${
                dropTargetDate === 'unscheduled'
                  ? 'border-neutral-900 bg-neutral-100 text-neutral-900'
                  : 'border-neutral-200 text-neutral-400 hover:border-neutral-300'
              }`}
            >
              Drop here to clear due date
            </div>

            {/* Unscheduled list */}
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {unscheduledTodos.map((todo) => {
                const theme = getCategoryTheme(todo.category);
                const isBeingDragged = draggedTodoId === (todo._id || todo.id);

                return (
                  <div
                    key={todo._id || todo.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, todo._id || todo.id || '')}
                    onClick={() => onEdit(todo)}
                    className={`p-2 rounded-xl border text-xs transition-all cursor-grab active:cursor-grabbing shadow-2xs ${
                      theme.pillBg
                    } ${theme.pillBorder} ${theme.pillText} ${
                      isBeingDragged ? 'opacity-30 scale-95' : 'hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1 text-[10px] opacity-80">
                      <div className="flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
                        <span>{todo.category || 'General'}</span>
                      </div>
                      <span className="capitalize font-mono text-[9px]">{todo.priority}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="w-3 h-3 opacity-40 flex-shrink-0" />
                      <p className="line-clamp-2 leading-tight flex-1 font-normal text-[11px] text-neutral-900">
                        {todo.title}
                      </p>
                    </div>
                  </div>
                );
              })}

              {unscheduledTodos.length === 0 && (
                <div className="text-xs text-neutral-400 text-center py-6 font-normal">
                  All tasks have scheduled dates!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarView;
