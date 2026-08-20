import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Todo, Priority } from '../../types';
import {
  Plus,
  GripVertical,
  CheckCircle2,
  Clock,
  ListChecks,
  Tag,
  Check,
} from 'lucide-react';
import { getCategoryTheme } from '../../utils/categoryTheme';

interface KanbanBoardProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onStatusChange: (todoId: string, completed: boolean) => Promise<void>;
  onPriorityChange?: (todoId: string, priority: Priority) => Promise<void>;
  onOpenCreate: (defaultStatus?: 'active' | 'completed') => void;
  loading?: boolean;
}

type KanbanColumnId = 'todo' | 'inprogress' | 'completed';

interface KanbanColumn {
  id: KanbanColumnId;
  title: string;
  count: number;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  todos,
  onToggle,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenCreate,
  loading = false,
}) => {
  const [draggedTodoId, setDraggedTodoId] = useState<string | null>(null);
  const [activeDropCol, setActiveDropCol] = useState<KanbanColumnId | null>(null);

  // Categorize tasks into 3 columns:
  // 1. Todo: Active tasks with 0 completed subtasks
  // 2. In Progress: Active tasks with subtasks partially done or high priority
  // 3. Completed: completed === true
  const { todoTasks, inProgressTasks, completedTasks } = useMemo(() => {
    const todo: Todo[] = [];
    const inProgress: Todo[] = [];
    const completed: Todo[] = [];

    todos.forEach((t) => {
      if (t.completed) {
        completed.push(t);
      } else {
        const subtasks = t.subtasks || [];
        const hasCompletedSubtasks = subtasks.some((s) => s.completed);
        if (hasCompletedSubtasks || t.priority === 'high') {
          inProgress.push(t);
        } else {
          todo.push(t);
        }
      }
    });

    return {
      todoTasks: todo,
      inProgressTasks: inProgress,
      completedTasks: completed,
    };
  }, [todos]);

  const columns: KanbanColumn[] = [
    {
      id: 'todo',
      title: 'To Do',
      count: todoTasks.length,
    },
    {
      id: 'inprogress',
      title: 'In Progress',
      count: inProgressTasks.length,
    },
    {
      id: 'completed',
      title: 'Completed',
      count: completedTasks.length,
    },
  ];

  const getColumnTasks = (colId: KanbanColumnId) => {
    switch (colId) {
      case 'todo':
        return todoTasks;
      case 'inprogress':
        return inProgressTasks;
      case 'completed':
        return completedTasks;
    }
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, todoId: string) => {
    e.dataTransfer.setData('text/plain', todoId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTodoId(todoId);
  };

  const handleDragOver = (e: React.DragEvent, colId: KanbanColumnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDropCol !== colId) {
      setActiveDropCol(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, colId: KanbanColumnId) => {
    e.preventDefault();
    setActiveDropCol(null);
    const todoId = e.dataTransfer.getData('text/plain') || draggedTodoId;
    setDraggedTodoId(null);

    if (!todoId) return;

    if (colId === 'completed') {
      await onStatusChange(todoId, true);
    } else {
      await onStatusChange(todoId, false);
    }
  };

  if (loading && todos.length === 0) {
    return (
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start"
        data-testid="kanban-loading-skeleton"
      >
        {['To Do', 'In Progress', 'Completed'].map((col) => (
          <div key={col} className="rounded-2xl border border-neutral-200/80 bg-neutral-50/60 p-4 space-y-3">
            <div className="h-4 w-24 bg-neutral-200/70 animate-pulse rounded-lg" />
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-neutral-200/80 p-4 space-y-2">
                <div className="h-3 w-3/4 bg-neutral-200/70 animate-pulse rounded-md" />
                <div className="h-3 w-1/2 bg-neutral-200/50 animate-pulse rounded-md" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div id="kanban-board-container" className="animate-in fade-in duration-200">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        {columns.map((col) => {
          const tasks = getColumnTasks(col.id);
          const isDropActive = activeDropCol === col.id;

          return (
            <div
              key={col.id}
              id={`kanban-col-${col.id}`}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`bg-[#FBFBFA] rounded-2xl p-3.5 border border-neutral-200/80 flex flex-col min-h-[500px] transition-colors ${
                isDropActive ? 'bg-neutral-100/90 ring-1 ring-neutral-400' : ''
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-neutral-200/70">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-medium text-neutral-900">
                    {col.title}
                  </h3>
                  <span className="text-[11px] font-mono px-1.5 py-0.2 rounded-full bg-white border border-neutral-200/80 text-neutral-600">
                    {col.count}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCreate(col.id === 'completed' ? 'completed' : 'active')}
                  className="p-1 hover:bg-neutral-200/70 text-neutral-400 hover:text-neutral-900 rounded-lg transition-colors cursor-pointer"
                  title={`Add task to ${col.title}`}
                  aria-label={`Add task to ${col.title}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Task Cards Column */}
              <div className="flex-1 space-y-2 overflow-y-auto max-h-[600px] pr-0.5">
                {tasks.map((todo) => {
                  const theme = getCategoryTheme(todo.category);
                  const subtasks = todo.subtasks || [];
                  const completedSubtasksCount = subtasks.filter((s) => s.completed).length;
                  const isBeingDragged = draggedTodoId === (todo._id || todo.id);

                  return (
                    <motion.div
                      layout
                      key={todo._id || todo.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, todo._id || todo.id || '')}
                      onClick={() => onEdit(todo)}
                      className={`bg-white rounded-xl p-3 border border-neutral-200/80 shadow-2xs hover:border-neutral-300 transition-all cursor-grab active:cursor-grabbing relative group ${
                        isBeingDragged ? 'opacity-30 scale-95' : ''
                      }`}
                    >
                      {/* Category dot & Priority */}
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
                          <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">
                            {todo.category || 'General'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {todo.priority === 'high' && (
                            <span className="text-[9px] font-medium px-1.5 py-0.2 rounded bg-rose-50 text-rose-700 border border-rose-200/80">
                              High
                            </span>
                          )}
                          <GripVertical className="w-3 h-3 text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>

                      {/* Title */}
                      <h4
                        className={`text-xs font-medium text-neutral-900 leading-snug mb-1 ${
                          todo.completed ? 'line-through text-neutral-400' : ''
                        }`}
                      >
                        {todo.title}
                      </h4>

                      {/* Description preview */}
                      {todo.description && (
                        <p className="text-[11px] text-neutral-500 line-clamp-2 mb-2 font-normal leading-relaxed">
                          {todo.description}
                        </p>
                      )}

                      {/* Tags */}
                      {todo.tags && todo.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {todo.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[9px] text-neutral-600 bg-neutral-100 px-1.5 py-0.2 rounded font-normal"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer: Subtasks & Due Date */}
                      <div className="flex items-center justify-between text-[10px] text-neutral-400 pt-1.5 border-t border-neutral-100">
                        {subtasks.length > 0 ? (
                          <div className="flex items-center gap-1 font-mono text-neutral-600">
                            <ListChecks className="w-3 h-3 text-neutral-400" />
                            <span>
                              {completedSubtasksCount}/{subtasks.length}
                            </span>
                          </div>
                        ) : (
                          <div />
                        )}

                        {todo.dueDate && (
                          <div className="flex items-center gap-1 font-mono text-neutral-500">
                            <Clock className="w-3 h-3 text-neutral-400" />
                            <span>
                              {new Date(todo.dueDate).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {tasks.length === 0 && (
                  <div className="h-32 border border-dashed border-neutral-200 rounded-xl flex flex-col items-center justify-center p-3 text-center">
                    <p className="text-xs text-neutral-400 font-normal">No tasks in {col.title}</p>
                    <p className="text-[10px] text-neutral-300 mt-0.5">Drag tasks here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KanbanBoard;
