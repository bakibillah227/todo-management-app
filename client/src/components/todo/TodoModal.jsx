import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Flag, AlignLeft, CheckCircle2, Flame, AlertCircle } from 'lucide-react';

export const TodoModal = ({
  isOpen = false,
  onClose = () => {},
  onSubmit = async () => {},
  initialData = null,
  isSubmitting = false,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setPriority(initialData.priority || 'medium');
      setCompleted(Boolean(initialData.completed));
      if (initialData.dueDate) {
        const d = new Date(initialData.dueDate);
        if (!isNaN(d.getTime())) {
          setDueDate(d.toISOString().split('T')[0]);
        } else {
          setDueDate('');
        }
      } else {
        setDueDate('');
      }
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setCompleted(false);
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title.');
      return;
    }

    try {
      setError(null);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        completed,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    }
  };

  const priorityOptions = [
    {
      value: 'low',
      label: 'Low',
      activeClasses: 'bg-sky-50 text-sky-700 border-sky-300 ring-2 ring-sky-200/50',
    },
    {
      value: 'medium',
      label: 'Medium',
      activeClasses: 'bg-amber-50 text-amber-700 border-amber-300 ring-2 ring-amber-200/50',
    },
    {
      value: 'high',
      label: 'High',
      activeClasses: 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-200/50',
      icon: Flame,
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            id="todo-modal-container"
            className="relative bg-white rounded-3xl border border-[#E8ECEF] shadow-2xl max-w-lg w-full overflow-hidden z-10 my-8"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E8ECEF] bg-[#F4F6FA]/50">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {initialData ? 'Edit Task' : 'Create New Task'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {initialData ? 'Update details, priority or deadlines' : 'Add a task to your workspace backlog'}
                </p>
              </div>
              <button
                id="close-todo-modal-button"
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4.5">
              {error && (
                <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Title */}
              <div>
                <label htmlFor="todo-modal-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Task Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="todo-modal-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Finalize Sprint 5 production release"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E8ECEF] rounded-2xl focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:outline-none text-slate-900 placeholder-slate-400 transition-all"
                  autoFocus
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="todo-modal-desc" className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <AlignLeft className="w-3.5 h-3.5 text-slate-400" />
                  Description (Optional)
                </label>
                <textarea
                  id="todo-modal-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add context, subtasks, or reference links..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E8ECEF] rounded-2xl focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:outline-none text-slate-900 placeholder-slate-400 resize-none transition-all"
                />
              </div>

              {/* Priority Segmented Button Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Flag className="w-3.5 h-3.5 text-slate-400" />
                  Priority Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {priorityOptions.map((opt) => {
                    const isSelected = priority === opt.value;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPriority(opt.value)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl text-xs font-semibold border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
                          isSelected
                            ? opt.activeClasses
                            : 'bg-white border-[#E8ECEF] text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {Icon && <Icon className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label htmlFor="todo-modal-duedate" className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Due Date (Optional)
                </label>
                <input
                  id="todo-modal-duedate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E8ECEF] rounded-2xl focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none text-slate-800"
                />
              </div>

              {initialData && (
                <div className="pt-2 border-t border-[#E8ECEF] flex items-center gap-2.5">
                  <input
                    id="todo-modal-completed-checkbox"
                    type="checkbox"
                    checked={completed}
                    onChange={(e) => setCompleted(e.target.checked)}
                    className="w-4 h-4 rounded-md text-[#4F46E5] focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none border-slate-300 cursor-pointer"
                  />
                  <label htmlFor="todo-modal-completed-checkbox" className="text-xs text-slate-700 font-medium cursor-pointer">
                    Mark task as completed
                  </label>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8ECEF]">
                <button
                  id="cancel-todo-modal-button"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
                >
                  Cancel
                </button>
                <button
                  id="submit-todo-modal-button"
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-bold bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-2xl transition-all flex items-center gap-1.5 shadow-md shadow-indigo-500/20 disabled:opacity-50 cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
                >
                  {isSubmitting ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isSubmitting ? 'Saving...' : initialData ? 'Update Task' : 'Create Task'}</span>
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TodoModal;
