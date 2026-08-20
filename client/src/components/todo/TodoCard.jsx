import React from 'react';
import { motion } from 'motion/react';
import { Check, Calendar, Trash2, Edit3, Flame, Clock, AlertCircle } from 'lucide-react';

const priorityBadgeStyles = {
  high: {
    label: 'High',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200/80',
    icon: Flame,
  },
  medium: {
    label: 'Medium',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200/80',
  },
  low: {
    label: 'Low',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200/80',
  },
};

export const TodoCard = ({
  todo,
  onToggle = () => {},
  onEdit = () => {},
  onDelete = () => {},
  isToggling = false,
  isDeleting = false,
}) => {
  const id = todo._id || todo.id || '';
  const isCompleted = Boolean(todo.completed);
  const priority = todo.priority || 'medium';
  const badgeConfig = priorityBadgeStyles[priority] || priorityBadgeStyles.medium;
  const PriorityIcon = badgeConfig.icon;

  let dueDateText = null;
  let isOverdue = false;

  if (todo.dueDate) {
    const d = new Date(todo.dueDate);
    if (!isNaN(d.getTime())) {
      dueDateText = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (d < today && !isCompleted) {
        isOverdue = true;
      }
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      id={`todo-card-${id}`}
      className={`group relative bg-white border rounded-3xl p-4.5 sm:p-5 transition-all duration-200 shadow-xs hover:shadow-md ${
        isCompleted
          ? 'border-slate-200/80 bg-slate-50/50'
          : 'border-[#E8ECEF] hover:border-indigo-200/80'
      } ${isDeleting ? 'opacity-40 pointer-events-none' : ''}`}
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        
        {/* Custom Radial Check Circle */}
        <button
          id={`toggle-task-${id}`}
          type="button"
          onClick={() => onToggle(id)}
          disabled={isToggling}
          aria-label={isCompleted ? 'Mark task as incomplete' : 'Mark task as completed'}
          className={`relative flex items-center justify-center w-6 h-6 rounded-full border-2 transition-all duration-200 mt-0.5 flex-shrink-0 cursor-pointer min-w-[24px] min-h-[24px] focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
            isCompleted
              ? 'bg-[#4F46E5] border-[#4F46E5] text-white shadow-xs'
              : 'border-slate-300 hover:border-[#4F46E5] bg-white group-hover:border-slate-400'
          }`}
        >
          {isCompleted ? (
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </motion.div>
          ) : (
            <div className="w-2 h-2 rounded-full bg-transparent group-hover:bg-indigo-100 transition-colors" />
          )}
        </button>


        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3
              className={`text-sm font-semibold tracking-tight leading-snug break-words transition-all duration-200 ${
                isCompleted
                  ? 'line-through text-slate-400 font-medium'
                  : 'text-slate-900'
              }`}
            >
              {todo.title}
            </h3>

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wide uppercase ${
                badgeConfig.bg
              } ${badgeConfig.text} ${badgeConfig.border} ${
                isCompleted ? 'opacity-60 grayscale-50' : ''
              }`}
            >
              {PriorityIcon && <PriorityIcon className="w-3 h-3 text-rose-500 fill-rose-500/20" />}
              <span>{badgeConfig.label}</span>
            </span>
          </div>

          {todo.description && (
            <p
              className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                isCompleted ? 'text-slate-400/80 line-through' : 'text-slate-600'
              }`}
            >
              {todo.description}
            </p>
          )}

          {/* Footer Metadata */}
          <div className="flex flex-wrap items-center gap-3 mt-3 pt-2 text-[11px] font-medium text-slate-500">
            {dueDateText && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-medium transition-colors ${
                  isOverdue
                    ? 'bg-rose-50 text-rose-700 border-rose-200 font-semibold'
                    : isCompleted
                    ? 'bg-slate-100/70 text-slate-400 border-slate-200/60'
                    : 'bg-[#F4F6FA] text-slate-600 border-[#E8ECEF]'
                }`}
              >
                {isOverdue ? (
                  <AlertCircle className="w-3 h-3 text-rose-600" />
                ) : (
                  <Calendar className="w-3 h-3 text-slate-400" />
                )}
                <span>
                  {isOverdue ? `Overdue: ${dueDateText}` : `Due: ${dueDateText}`}
                </span>
              </span>
            )}

            {isCompleted ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                <Check className="w-3 h-3 stroke-[2.5]" />
                <span>Completed</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="w-3 h-3" />
                <span>In Progress</span>
              </span>
            )}
          </div>

        </div>

        {/* Hover Actions */}
        <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150 flex-shrink-0 self-start sm:self-center">
          <button
            id={`edit-task-btn-${id}`}
            type="button"
            onClick={() => onEdit(todo)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
            title="Edit task"
            aria-label="Edit task"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            id={`delete-task-btn-${id}`}
            type="button"
            onClick={() => onDelete(id)}
            disabled={isDeleting}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>


      </div>
    </motion.div>
  );
};

export default TodoCard;
