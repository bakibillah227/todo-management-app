import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Calendar,
  Trash2,
  Edit3,
  AlertCircle,
  ListChecks,
  ChevronDown,
  ChevronUp,
  Tag,
  Bookmark,
  CloudOff,
  Clock,
  Flame,
} from 'lucide-react';
import { Todo, Priority } from '../../types';
import { getCategoryTheme } from '../../utils/categoryTheme';

interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleSubtask?: (todoId: string, subtaskId: string) => void;
  onSelectTag?: (tag: string) => void;
  onSelectCategory?: (category: string) => void;
  isToggling?: boolean;
  isDeleting?: boolean;
}

const priorityConfig: Record<
  Priority,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  high: {
    label: 'High',
    bg: 'bg-rose-50/80',
    text: 'text-rose-700',
    border: 'border-rose-200/60',
    dot: 'bg-rose-500',
  },
  medium: {
    label: 'Medium',
    bg: 'bg-amber-50/80',
    text: 'text-amber-700',
    border: 'border-amber-200/60',
    dot: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    bg: 'bg-neutral-100',
    text: 'text-neutral-600',
    border: 'border-neutral-200/60',
    dot: 'bg-neutral-400',
  },
};

export const TodoCard: React.FC<TodoCardProps> = ({
  todo,
  onToggle,
  onEdit,
  onDelete,
  onToggleSubtask,
  onSelectTag,
  onSelectCategory,
  isToggling = false,
  isDeleting = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const id = todo._id || todo.id || '';
  const isCompleted = Boolean(todo.completed);
  const priority = (todo.priority || 'medium') as Priority;
  const badgeConfig = priorityConfig[priority] || priorityConfig.medium;

  const categoryName = todo.category || 'Work';
  const tags = Array.isArray(todo.tags) ? todo.tags : [];
  const subtasks = todo.subtasks || [];
  const totalSubtasks = subtasks.length;
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  // Format Due Date & check overdue status
  let dueDateText: string | null = null;
  let dueTimeText: string | null = null;
  let isOverdue = false;
  let isToday = false;

  if (todo.dueDate) {
    const d = new Date(todo.dueDate);
    if (!isNaN(d.getTime())) {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const dueStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());

      if (dueStart.getTime() === todayStart.getTime()) {
        isToday = true;
        dueDateText = 'Today';
      } else {
        dueDateText = d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
        });
      }

      // If time has non-zero hour or minutes, show time
      if (d.getHours() !== 0 || d.getMinutes() !== 0) {
        dueTimeText = d.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
      }

      if (dueStart < todayStart && !isCompleted) {
        isOverdue = true;
      }
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -4 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      id={`todo-card-${id}`}
      className={`group relative bg-white border rounded-xl p-3 sm:px-4 sm:py-3 transition-all duration-150 shadow-2xs hover:shadow-xs hover:border-neutral-300 ${
        isCompleted
          ? 'border-neutral-200/60 bg-neutral-50/40 opacity-75'
          : 'border-neutral-200/80 bg-white'
      } ${isDeleting ? 'opacity-40 pointer-events-none' : ''}`}
    >
      <div className="flex items-start gap-3 sm:gap-3.5">
        {/* 1. Restrained, Smooth Minimal Checkbox */}
        <button
          id={`toggle-task-${id}`}
          type="button"
          onClick={() => onToggle(id)}
          disabled={isToggling}
          aria-label={isCompleted ? 'Mark task as incomplete' : 'Mark task as completed'}
          className={`relative flex items-center justify-center w-5 h-5 rounded-md border transition-all mt-0.5 flex-shrink-0 cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none ${
            isCompleted
              ? 'bg-neutral-900 border-neutral-900 text-white'
              : 'border-neutral-300 hover:border-neutral-600 bg-white hover:bg-neutral-50'
          }`}
        >
          {isCompleted && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <Check className="w-3 h-3 stroke-[2.5]" />
            </motion.div>
          )}
        </button>

        {/* 2. Task Row Main Content */}
        <div className="flex-1 min-w-0">
          {/* Title and inline details */}
          <div className="flex items-baseline justify-between gap-2">
            <h3
              className={`text-[13px] sm:text-sm font-medium tracking-tight leading-snug break-words transition-all duration-150 ${
                isCompleted
                  ? 'line-through text-neutral-400 font-normal'
                  : 'text-neutral-900'
              }`}
            >
              {todo.title}
            </h3>

            {/* Subtask Quick Badge */}
            {totalSubtasks > 0 && (
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-normal bg-neutral-100/80 hover:bg-neutral-200/80 text-neutral-600 border border-neutral-200/60 transition-colors cursor-pointer flex-shrink-0"
                title="Toggle checklist view"
                aria-label="Toggle checklist view"
              >
                <ListChecks className="w-2.5 h-2.5 text-neutral-400" />
                <span>
                  {completedSubtasks}/{totalSubtasks}
                </span>
                {isExpanded ? (
                  <ChevronUp className="w-2.5 h-2.5 text-neutral-400" />
                ) : (
                  <ChevronDown className="w-2.5 h-2.5 text-neutral-400" />
                )}
              </button>
            )}
          </div>

          {/* Contextual Subtitle Metadata Row (Due time · Category · Priority) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[11px] text-neutral-500 font-normal">
            {/* Due Time / Due Date */}
            {dueDateText && (
              <span
                className={`inline-flex items-center gap-1 ${
                  isOverdue
                    ? 'text-rose-600 font-medium'
                    : isCompleted
                    ? 'text-neutral-400'
                    : 'text-neutral-600'
                }`}
              >
                {isOverdue ? (
                  <AlertCircle className="w-3 h-3 text-rose-500" />
                ) : (
                  <Calendar className="w-3 h-3 text-neutral-400" />
                )}
                <span>
                  {isOverdue
                    ? `Overdue: ${dueDateText}`
                    : dueTimeText
                    ? `${dueDateText} at ${dueTimeText}`
                    : dueDateText}
                </span>
              </span>
            )}

            {dueDateText && categoryName && (
              <span className="text-neutral-300 select-none">&bull;</span>
            )}

            {/* Category / List */}
            {categoryName && (() => {
              const theme = getCategoryTheme(categoryName);
              return (
                <button
                  type="button"
                  onClick={() => onSelectCategory && onSelectCategory(categoryName)}
                  className="inline-flex items-center gap-1.5 hover:text-neutral-900 transition-colors cursor-pointer"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
                  <span className="text-neutral-600 hover:underline">{categoryName}</span>
                </button>
              );
            })()}

            {/* Priority Indicator (Progressive: only display badge if non-low or high priority) */}
            {priority && priority !== 'low' && (
              <>
                <span className="text-neutral-300 select-none">&bull;</span>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-normal border ${
                    badgeConfig.bg
                  } ${badgeConfig.text} ${badgeConfig.border} ${
                    isCompleted ? 'opacity-50 grayscale-50' : ''
                  }`}
                >
                  {priority === 'high' && <Flame className="w-2.5 h-2.5 text-rose-500" />}
                  <span>{badgeConfig.label}</span>
                </span>
              </>
            )}

            {/* Offline sync status */}
            {((todo as any)._isPendingSync || id.startsWith('temp_')) && (
              <>
                <span className="text-neutral-300 select-none">&bull;</span>
                <span
                  className="inline-flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/70"
                  title="Saved offline, syncing pending"
                >
                  <CloudOff className="w-2.5 h-2.5 text-amber-500" />
                  <span>Queued</span>
                </span>
              </>
            )}
          </div>

          {/* Description (Progressive disclosure: subtle line clamp) */}
          {todo.description && (
            <p
              className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                isCompleted ? 'text-neutral-400 line-through' : 'text-neutral-600'
              }`}
            >
              {todo.description}
            </p>
          )}

          {/* Tags (Subtle chips) */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag && onSelectTag(tag)}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-neutral-100 hover:bg-neutral-200/80 text-neutral-600 rounded text-[10px] font-normal transition-colors cursor-pointer border border-neutral-200/60"
                >
                  <Tag className="w-2.5 h-2.5 text-neutral-400" />
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          )}

          {/* Expandable Checklist Subtasks */}
          <AnimatePresence>
            {isExpanded && totalSubtasks > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className="mt-2.5 pt-2.5 border-t border-neutral-100 space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1">
                  <span>Checklist</span>
                  <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    className="text-neutral-400 hover:text-neutral-700 cursor-pointer text-[10px]"
                  >
                    Hide
                  </button>
                </div>

                <div className="space-y-1">
                  {subtasks.map((st) => {
                    const stId = st._id || st.id || '';
                    return (
                      <div
                        key={stId}
                        className="flex items-center gap-2 py-0.5 px-1 rounded hover:bg-neutral-50 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleSubtask && onToggleSubtask(id, stId)}
                          aria-label={st.completed ? `Mark subtask "${st.title}" as incomplete` : `Mark subtask "${st.title}" as completed`}
                          className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer ${
                            st.completed
                              ? 'bg-neutral-900 border-neutral-900 text-white'
                              : 'border-neutral-300 hover:border-neutral-600 bg-white'
                          }`}
                        >
                          {st.completed && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                        </button>
                        <span
                          className={`text-xs ${
                            st.completed
                              ? 'line-through text-neutral-400'
                              : 'text-neutral-700'
                          }`}
                        >
                          {st.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3. Action Buttons (Progressive disclosure: hover/focus visible) */}
        <div className="flex items-center gap-0.5 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150 flex-shrink-0 self-start">
          <button
            id={`edit-task-btn-${id}`}
            type="button"
            onClick={() => onEdit(todo)}
            className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
            title="Edit task"
            aria-label="Edit task"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          <button
            id={`delete-task-btn-${id}`}
            type="button"
            onClick={() => onDelete(id)}
            disabled={isDeleting}
            className="p-1.5 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-40"
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default TodoCard;
